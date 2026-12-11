from fastapi import APIRouter, Depends, HTTPException, status, Query, Request
from sqlalchemy.orm import Session
from sqlalchemy import or_, desc
from typing import Optional, List
from datetime import datetime, timezone
from app.database.session import get_db
from app.models.hazard import HazardReport
from app.models.user import User
from app.models.department import Department
from app.models.corrective_action import CorrectiveAction
from app.schemas.hazard import HazardCreate, HazardUpdate, HazardStatusUpdate, HazardOut, HazardListResponse
from app.core.dependencies import get_current_user, require_safety_officer_or_admin, require_any_user
from app.services.audit_service import log_audit
from app.services.notification_service import create_notification, notify_safety_team

router = APIRouter(prefix="/hazards", tags=["Hazards"])

def format_hazard(h: HazardReport) -> HazardOut:
    return HazardOut(
        id=h.id,
        hazard_code=h.hazard_code,
        title=h.title,
        description=h.description,
        category=h.category,
        location=h.location,
        severity=h.severity,
        status=h.status,
        reported_by_id=h.reported_by_id,
        assigned_to_id=h.assigned_to_id,
        department_id=h.department_id,
        photo_url=h.photo_url,
        resolution_notes=h.resolution_notes,
        resolved_at=h.resolved_at,
        reported_at=h.reported_at,
        created_at=h.created_at,
        updated_at=h.updated_at,
        reported_by_name=h.reported_by.full_name if h.reported_by else "Unknown",
        reported_by_email=h.reported_by.email if h.reported_by else "Unknown",
        assigned_to_name=h.assigned_to.full_name if h.assigned_to else None,
        department_name=h.department.name if h.department else None,
        actions_count=len(h.corrective_actions) if h.corrective_actions else 0
    )

@router.get("", response_model=HazardListResponse)
def get_hazards(
    search: Optional[str] = Query(None, description="Search by title, code, description, location"),
    category: Optional[str] = Query(None),
    severity: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    department_id: Optional[int] = Query(None),
    my_reports_only: Optional[bool] = Query(False),
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(HazardReport)
    
    # Filter by user if requested or if employee viewing only own unless safety/admin
    if my_reports_only:
        query = query.filter(HazardReport.reported_by_id == current_user.id)
    elif current_user.role == "employee" and my_reports_only:
        query = query.filter(HazardReport.reported_by_id == current_user.id)
        
    if search:
        search_filter = f"%{search.strip()}%"
        query = query.filter(
            or_(
                HazardReport.title.ilike(search_filter),
                HazardReport.hazard_code.ilike(search_filter),
                HazardReport.description.ilike(search_filter),
                HazardReport.location.ilike(search_filter),
                HazardReport.category.ilike(search_filter)
            )
        )
        
    if category:
        query = query.filter(HazardReport.category == category)
    if severity:
        query = query.filter(HazardReport.severity == severity)
    if status:
        query = query.filter(HazardReport.status == status)
    if department_id:
        query = query.filter(HazardReport.department_id == department_id)
        
    total = query.count()
    offset = (page - 1) * page_size
    hazards = query.order_by(desc(HazardReport.created_at)).offset(offset).limit(page_size).all()
    
    total_pages = (total + page_size - 1) // page_size if total > 0 else 1
    
    return HazardListResponse(
        items=[format_hazard(h) for h in hazards],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages
    )

@router.post("", response_model=HazardOut, status_code=status.HTTP_201_CREATED)
def report_hazard(
    req: HazardCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Generate unique hazard code e.g. HAZ-2026-0042
    count = db.query(HazardReport).count() + 1
    year = datetime.now(timezone.utc).year
    hazard_code = f"HAZ-{year}-{count:04d}"
    
    # Department default from employee profile if not supplied
    dept_id = req.department_id
    if not dept_id and current_user.employee_profile:
        dept_id = current_user.employee_profile.department_id

    hazard = HazardReport(
        hazard_code=hazard_code,
        title=req.title.strip(),
        description=req.description.strip(),
        category=req.category,
        location=req.location.strip(),
        severity=req.severity,
        status="Open",
        reported_by_id=current_user.id,
        assigned_to_id=req.assigned_to_id,
        department_id=dept_id,
        photo_url=req.photo_url,
        reported_at=datetime.now(timezone.utc)
    )
    db.add(hazard)
    db.commit()
    db.refresh(hazard)
    
    # Notify safety team
    notify_safety_team(
        db,
        title=f"New {hazard.severity} Hazard Reported: {hazard.title}",
        message=f"{current_user.full_name} reported a {hazard.category} hazard at {hazard.location} [{hazard.hazard_code}].",
        type="danger" if hazard.severity in ["High", "Critical"] else "warning",
        link=f"/hazards/{hazard.id}"
    )
    
    log_audit(db, action="CREATE", entity_type="Hazard", entity_id=str(hazard.id), details=f"Hazard {hazard.hazard_code} reported: {hazard.title}", user=current_user)
    
    return format_hazard(hazard)

@router.get("/{hazard_id}", response_model=HazardOut)
def get_hazard_detail(
    hazard_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    hazard = db.query(HazardReport).filter(HazardReport.id == hazard_id).first()
    if not hazard:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Hazard report not found.")
    return format_hazard(hazard)

@router.put("/{hazard_id}", response_model=HazardOut)
def update_hazard(
    hazard_id: int,
    req: HazardUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    hazard = db.query(HazardReport).filter(HazardReport.id == hazard_id).first()
    if not hazard:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Hazard report not found.")
        
    # Check permissions: reporter can edit if still Open, Safety/Admin can always edit
    if current_user.role == "employee" and hazard.reported_by_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You can only edit hazards you reported.")
        
    for key, value in req.model_dump(exclude_unset=True).items():
        if key == "status" and value in ["Resolved", "Closed"] and hazard.status not in ["Resolved", "Closed"]:
            hazard.resolved_at = datetime.now(timezone.utc)
        setattr(hazard, key, value)
        
    db.commit()
    db.refresh(hazard)
    
    log_audit(db, action="UPDATE", entity_type="Hazard", entity_id=str(hazard.id), details=f"Hazard {hazard.hazard_code} updated", user=current_user)
    return format_hazard(hazard)

@router.patch("/{hazard_id}/status", response_model=HazardOut)
def update_hazard_status(
    hazard_id: int,
    req: HazardStatusUpdate,
    current_user: User = Depends(require_safety_officer_or_admin),
    db: Session = Depends(get_db)
):
    hazard = db.query(HazardReport).filter(HazardReport.id == hazard_id).first()
    if not hazard:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Hazard report not found.")
        
    hazard.status = req.status
    if req.resolution_notes:
        hazard.resolution_notes = req.resolution_notes
    if req.assigned_to_id is not None:
        hazard.assigned_to_id = req.assigned_to_id
        
    if req.status in ["Resolved", "Closed"]:
        hazard.resolved_at = datetime.now(timezone.utc)
        
    db.commit()
    db.refresh(hazard)
    
    # Notify reporter
    create_notification(
        db,
        user_id=hazard.reported_by_id,
        title=f"Hazard Status Updated: {hazard.hazard_code}",
        message=f"Your hazard report '{hazard.title}' has been moved to '{hazard.status}'.",
        type="success" if hazard.status in ["Resolved", "Closed"] else "info",
        link=f"/hazards/{hazard.id}"
    )
    
    log_audit(db, action="STATUS_CHANGE", entity_type="Hazard", entity_id=str(hazard.id), details=f"Status changed to {hazard.status}", user=current_user)
    return format_hazard(hazard)

@router.delete("/{hazard_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_hazard(
    hazard_id: int,
    current_user: User = Depends(require_safety_officer_or_admin),
    db: Session = Depends(get_db)
):
    hazard = db.query(HazardReport).filter(HazardReport.id == hazard_id).first()
    if not hazard:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Hazard report not found.")
    
    code = hazard.hazard_code
    db.delete(hazard)
    db.commit()
    log_audit(db, action="DELETE", entity_type="Hazard", entity_id=str(hazard_id), details=f"Hazard {code} deleted", user=current_user)
    return None
