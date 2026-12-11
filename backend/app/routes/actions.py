from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_, desc
from typing import Optional, List
from datetime import datetime, date, timezone
from app.database.session import get_db
from app.models.corrective_action import CorrectiveAction
from app.models.user import User
from app.models.hazard import HazardReport
from app.models.incident import IncidentReport
from app.schemas.corrective_action import (
    CorrectiveActionCreate, CorrectiveActionUpdate, CorrectiveActionStatusUpdate, CorrectiveActionOut, CorrectiveActionListResponse
)
from app.core.dependencies import get_current_user, require_safety_officer_or_admin
from app.services.audit_service import log_audit
from app.services.notification_service import create_notification

router = APIRouter(prefix="/actions", tags=["Corrective Actions"])

def format_action(act: CorrectiveAction) -> CorrectiveActionOut:
    is_overdue = False
    if act.status in ["Pending", "In Progress"] and act.due_date < date.today():
        is_overdue = True

    return CorrectiveActionOut(
        id=act.id,
        action_code=act.action_code,
        title=act.title,
        description=act.description,
        hazard_id=act.hazard_id,
        incident_id=act.incident_id,
        assigned_to_id=act.assigned_to_id,
        assigned_by_id=act.assigned_by_id,
        priority=act.priority,
        status="Overdue" if is_overdue and act.status != "Completed" else act.status,
        due_date=act.due_date,
        completed_at=act.completed_at,
        completion_notes=act.completion_notes,
        created_at=act.created_at,
        updated_at=act.updated_at,
        assigned_to_name=act.assigned_to.full_name if act.assigned_to else None,
        assigned_to_email=act.assigned_to.email if act.assigned_to else None,
        assigned_by_name=act.assigned_by.full_name if act.assigned_by else None,
        hazard_code=act.hazard.hazard_code if act.hazard else None,
        hazard_title=act.hazard.title if act.hazard else None,
        incident_code=act.incident.incident_code if act.incident else None,
        incident_title=act.incident.title if act.incident else None,
        is_overdue=is_overdue
    )

@router.get("", response_model=CorrectiveActionListResponse)
def get_actions(
    search: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    priority: Optional[str] = Query(None),
    hazard_id: Optional[int] = Query(None),
    incident_id: Optional[int] = Query(None),
    assigned_to_id: Optional[int] = Query(None),
    my_actions_only: Optional[bool] = Query(False),
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(CorrectiveAction)
    
    if my_actions_only:
        query = query.filter(CorrectiveAction.assigned_to_id == current_user.id)
    elif assigned_to_id:
        query = query.filter(CorrectiveAction.assigned_to_id == assigned_to_id)
        
    if search:
        s = f"%{search.strip()}%"
        query = query.filter(
            or_(
                CorrectiveAction.title.ilike(s),
                CorrectiveAction.action_code.ilike(s),
                CorrectiveAction.description.ilike(s)
            )
        )
        
    if hazard_id:
        query = query.filter(CorrectiveAction.hazard_id == hazard_id)
    if incident_id:
        query = query.filter(CorrectiveAction.incident_id == incident_id)
    if priority:
        query = query.filter(CorrectiveAction.priority == priority)
        
    today = date.today()
    if status == "Overdue":
        query = query.filter(CorrectiveAction.status.in_(["Pending", "In Progress"]), CorrectiveAction.due_date < today)
    elif status:
        query = query.filter(CorrectiveAction.status == status)
        
    total = query.count()
    offset = (page - 1) * page_size
    actions = query.order_by(desc(CorrectiveAction.created_at)).offset(offset).limit(page_size).all()
    
    total_pages = (total + page_size - 1) // page_size if total > 0 else 1
    
    return CorrectiveActionListResponse(
        items=[format_action(a) for a in actions],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages
    )

@router.post("", response_model=CorrectiveActionOut, status_code=status.HTTP_201_CREATED)
def create_action(
    req: CorrectiveActionCreate,
    current_user: User = Depends(require_safety_officer_or_admin),
    db: Session = Depends(get_db)
):
    count = db.query(CorrectiveAction).count() + 1
    year = datetime.now(timezone.utc).year
    action_code = f"ACT-{year}-{count:04d}"
    
    action = CorrectiveAction(
        action_code=action_code,
        title=req.title.strip(),
        description=req.description.strip(),
        hazard_id=req.hazard_id,
        incident_id=req.incident_id,
        assigned_to_id=req.assigned_to_id,
        assigned_by_id=current_user.id,
        priority=req.priority,
        status="Pending",
        due_date=req.due_date
    )
    db.add(action)
    db.commit()
    db.refresh(action)
    
    # Notify assigned user
    if action.assigned_to_id:
        create_notification(
            db,
            user_id=action.assigned_to_id,
            title=f"New Corrective Action Assigned: {action.title}",
            message=f"You have been assigned corrective action [{action.action_code}] due on {action.due_date.isoformat()}.",
            type="warning" if action.priority in ["High", "Critical"] else "info",
            link="/actions"
        )
        
    log_audit(db, action="CREATE", entity_type="Action", entity_id=str(action.id), details=f"Created corrective action {action.action_code}: {action.title}", user=current_user)
    return format_action(action)

@router.get("/{action_id}", response_model=CorrectiveActionOut)
def get_action_detail(
    action_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    act = db.query(CorrectiveAction).filter(CorrectiveAction.id == action_id).first()
    if not act:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Corrective action not found.")
    return format_action(act)

@router.patch("/{action_id}/status", response_model=CorrectiveActionOut)
def update_action_status(
    action_id: int,
    req: CorrectiveActionStatusUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    act = db.query(CorrectiveAction).filter(CorrectiveAction.id == action_id).first()
    if not act:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Corrective action not found.")
        
    # Check permissions: assignee or safety/admin
    if current_user.role == "employee" and act.assigned_to_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You can only update actions assigned to you.")
        
    act.status = req.status
    if req.completion_notes:
        act.completion_notes = req.completion_notes
        
    if req.status == "Completed":
        act.completed_at = datetime.now(timezone.utc)
        
    db.commit()
    db.refresh(act)
    
    # If assigned by someone else, notify the creator
    if act.assigned_by_id and act.assigned_by_id != current_user.id:
        create_notification(
            db,
            user_id=act.assigned_by_id,
            title=f"Action Status Updated: {act.action_code}",
            message=f"{current_user.full_name} changed status to '{act.status}'.",
            type="success" if act.status == "Completed" else "info",
            link="/actions"
        )
        
    log_audit(db, action="STATUS_CHANGE", entity_type="Action", entity_id=str(act.id), details=f"Status changed to {act.status}", user=current_user)
    return format_action(act)

@router.delete("/{action_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_action(
    action_id: int,
    current_user: User = Depends(require_safety_officer_or_admin),
    db: Session = Depends(get_db)
):
    act = db.query(CorrectiveAction).filter(CorrectiveAction.id == action_id).first()
    if not act:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Action not found.")
    
    code = act.action_code
    db.delete(act)
    db.commit()
    log_audit(db, action="DELETE", entity_type="Action", entity_id=str(action_id), details=f"Action {code} deleted", user=current_user)
    return None
