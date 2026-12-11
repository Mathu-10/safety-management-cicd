from sqlalchemy.orm import Session
from typing import Optional, List
from app.models.notification import Notification
from app.models.user import User

def create_notification(
    db: Session,
    user_id: int,
    title: str,
    message: str,
    type: str = "info",
    link: Optional[str] = None
) -> Notification:
    notif = Notification(
        user_id=user_id,
        title=title,
        message=message,
        type=type,
        link=link,
        is_read=False
    )
    db.add(notif)
    db.commit()
    db.refresh(notif)
    return notif

def notify_safety_team(
    db: Session,
    title: str,
    message: str,
    type: str = "warning",
    link: Optional[str] = None
) -> List[Notification]:
    """Send notification to all safety officers and admins"""
    officers = db.query(User).filter(User.role.in_(["safety_officer", "admin"]), User.is_active == True).all()
    created = []
    for officer in officers:
        notif = Notification(
            user_id=officer.id,
            title=title,
            message=message,
            type=type,
            link=link,
            is_read=False
        )
        db.add(notif)
        created.append(notif)
    db.commit()
    return created
