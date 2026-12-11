from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_, desc
from typing import Optional, List
from datetime import datetime, timezone
from app.database.session import get_db
from app.models.incident import IncidentReport
from app.models.user import User
from app.models.department import Department
from app.schemas.incident import (
    IncidentCreate, IncidentUpdate, IncidentInvestigationUpdate, IncidentOut, IncidentListResponse
)
from app.core.dependencies import get_current_user, require_safety_officer_or_admin
from app.services.audit_service import log_audit
from app.services.notification_service import create_notification, notify_safety_team

router = APIRouter(prefix="/incidents", tags=["Incidents"])

def format_incident(inc: IncidentReport) -> IncidentOut:
    return IncidentOut(
        id=inc.id,
        incident_code=inc.incident_code,
        title=inc.title,
        description=inc.description,
        incident_type=inc.incident_type,
        severity=inc.severity,
        location=inc.location,
        incident_date=inc.incident_date,
        people_involved=inc.people_involved,
        root_cause=inc.root_cause,
        immediate_action=inc.immediate_action,
        status=inc.status,
        reported_by_id=inc.reported_by_id,
        assigned_officer_id=inc.assigned_officer_id,
        department_id=inc.department_id,
        investigation_notes=inc.investigation_notes,
        resolved_at=inc.resolved_at,
        created_at=inc.created_at,
        updated_at=inc.updated_at,
        reported_by_name=inc.reported_by.full_name if inc.reported_by else "Unknown",
        reported_by_email=inc.reported_by.email if inc.reported_by else "Unknown",
        assigned_officer_name=inc.assigned_officer.full_name if inc.assigned_officer else None,
        department_name=inc.department.name if inc.department else None,
        corrective_actions_count=len(inc.corrective_actions) if inc.corrective_actions else 0
    )

@router.get("", response_model=IncidentListResponse)
def get_incidents(
    search: Optional[str] = Query(None),
    incident_type: Optional[str] = Query(None),
    severity: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    department_id: Optional[int] = Query(None),
    my_reports_only: Optional[bool] = Query(False),
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(IncidentReport)
    
    if my_reports_only:
        query = query.filter(IncidentReport.reported_by_id == current_user.id)
        
    if search:
        s = f"%{search.strip()}%"
        query = query.filter(
            or_(
                IncidentReport.title.ilike(s),
                IncidentReport.incident_code.ilike(s),
                IncidentReport.description.ilike(s),
                IncidentReport.location.ilike(s),
                IncidentReport.incident_type.ilike(s),
                IncidentReport.people_involved.ilike(s)
            )
        )
        
    if incident_type:
        query = query.filter(IncidentReport.incident_type == incident_type)
    if severity:
        query = query.filter(IncidentReport.severity == severity)
    if status:
        query = query.filter(IncidentReport.status == status)
    if department_id:
        query = query.filter(IncidentReport.department_id == department_id)
        
    total = query.count()
    offset = (page - 1) * page_size
    incidents = query.order_by(desc(IncidentReport.created_at)).offset(offset).limit(page_size).all()
    
    total_pages = (total + page_size - 1) // page_size if total > 0 else 1
    
    return IncidentListResponse(
        items=[format_incident(inc) for inc in incidents],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages
    )

@router.post("", response_model=IncidentOut, status_code=status.HTTP_201_CREATED)
def report_incident(
    req: IncidentCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    count = db.query(IncidentReport).count() + 1
    year = datetime.now(timezone.utc).year
    incident_code = f"INC-{year}-{count:04d}"
    
    dept_id = req.department_id
    if not dept_id and current_user.employee_profile:
        dept_id = current_user.employee_profile.department_id

    incident = IncidentReport(
        incident_code=incident_code,
        title=req.title.strip(),
        description=req.description.strip(),
        incident_type=req.incident_type,
        severity=req.severity,
        location=req.location.strip(),
        incident_date=req.incident_date,
        people_involved=req.people_involved,
        root_cause=req.root_cause,
        immediate_action=req.immediate_action,
        status="Reported",
        reported_by_id=current_user.id,
        assigned_officer_id=req.assigned_officer_id,
        department_id=dept_id
    )
    db.add(incident)
    db.commit()
    db.refresh(incident)
    
    # Notify safety team
    notify_safety_team(
        db,
        title=f"Incident Reported: {incident.incident_type} - {incident.title}",
        message=f"{current_user.full_name} reported an incident at {incident.location} [{incident.incident_code}]. Immediate action: {incident.immediate_action or 'None reported'}.",
        type="danger" if incident.severity in ["Severe", "Critical"] else "warning",
        link=f"/incidents/{incident.id}"
    )
    
    log_audit(db, action="CREATE", entity_type="Incident", entity_id=str(incident.id), details=f"Incident {incident.incident_code} created: {incident.title}", user=current_user)
    
    return format_incident(incident)

@router.get("/{incident_id}", response_model=IncidentOut)
def get_incident_detail(
    incident_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    incident = db.query(IncidentReport).filter(IncidentReport.id == incident_id).first()
    if not incident:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Incident report not found.")
    return format_incident(incident)

@router.put("/{incident_id}", response_model=IncidentOut)
def update_incident(
    incident_id: int,
    req: IncidentUpdate,
    current_user: User = Depends(require_safety_officer_or_admin),
    db: Session = Depends(get_db)
):
    incident = db.query(IncidentReport).filter(IncidentReport.id == incident_id).first()
    if not incident:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Incident report not found.")
        
    for key, value in req.model_dump(exclude_unset=True).items():
        if key == "status" and value in ["Resolved", "Closed"] and incident.status not in ["Resolved", "Closed"]:
            incident.resolved_at = datetime.now(timezone.utc)
        setattr(incident, key, value)
        
    db.commit()
    db.refresh(incident)
    
    log_audit(db, action="UPDATE", entity_type="Incident", entity_id=str(incident.id), details=f"Incident {incident.incident_code} updated", user=current_user)
    return format_incident(incident)

@router.patch("/{incident_id}/investigate", response_model=IncidentOut)
def update_investigation(
    incident_id: int,
    req: IncidentInvestigationUpdate,
    current_user: User = Depends(require_safety_officer_or_admin),
    db: Session = Depends(get_db)
):
    incident = db.query(IncidentReport).filter(IncidentReport.id == incident_id).first()
    if not incident:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Incident report not found.")
        
    incident.root_cause = req.root_cause
    if req.immediate_action:
        incident.immediate_action = req.immediate_action
    if req.investigation_notes:
        incident.investigation_notes = req.investigation_notes
    if req.assigned_officer_id:
        incident.assigned_officer_id = req.assigned_officer_id
    incident.status = req.status
    
    if req.status in ["Resolved", "Closed"]:
        incident.resolved_at = datetime.now(timezone.utc)
        
    db.commit()
    db.refresh(incident)
    
    create_notification(
        db,
        user_id=incident.reported_by_id,
        title=f"Incident Investigation Updated: {incident.incident_code}",
        message=f"Investigation status changed to '{incident.status}'.",
        type="info",
        link=f"/incidents/{incident.id}"
    )
    
    log_audit(db, action="INVESTIGATION_UPDATE", entity_type="Incident", entity_id=str(incident.id), details=f"Investigation updated with root cause: {req.root_cause[:50]}...", user=current_user)
    return format_incident(incident)

@router.delete("/{incident_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_incident(
    incident_id: int,
    current_user: User = Depends(require_safety_officer_or_admin),
    db: Session = Depends(get_db)
):
    incident = db.query(IncidentReport).filter(IncidentReport.id == incident_id).first()
    if not incident:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Incident report not found.")
    
    code = incident.incident_code
    db.delete(incident)
    db.commit()
    log_audit(db, action="DELETE", entity_type="Incident", entity_id=str(incident_id), details=f"Incident {code} deleted", user=current_user)
    return None
