from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc, or_
from typing import List, Optional
from app.database.session import get_db
from app.models.audit_log import AuditLog
from app.models.user import User
from app.schemas.notification import AuditLogOut
from app.core.dependencies import require_safety_officer_or_admin

router = APIRouter(prefix="/audit-logs", tags=["Audit Logs"])

@router.get("", response_model=List[AuditLogOut])
def get_audit_logs(
    entity_type: Optional[str] = Query(None),
    action: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    limit: int = Query(50, ge=1, le=200),
    current_user: User = Depends(require_safety_officer_or_admin),
    db: Session = Depends(get_db)
):
    query = db.query(AuditLog)
    if entity_type:
        query = query.filter(AuditLog.entity_type == entity_type)
    if action:
        query = query.filter(AuditLog.action == action.upper())
    if search:
        s = f"%{search.strip()}%"
        query = query.filter(
            or_(
                AuditLog.details.ilike(s),
                AuditLog.user_email.ilike(s),
                AuditLog.entity_id.ilike(s)
            )
        )
    logs = query.order_by(desc(AuditLog.created_at)).limit(limit).all()
    return logs
