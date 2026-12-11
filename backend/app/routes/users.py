from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_
from typing import List, Optional
from app.database.session import get_db
from app.models.user import User
from app.schemas.user import UserCreate, UserUpdate, UserOut
from app.core.dependencies import require_admin, get_current_user
from app.core.security import get_password_hash
from app.services.audit_service import log_audit

router = APIRouter(prefix="/users", tags=["User Management"])

def format_user(u: User) -> UserOut:
    user_out = UserOut(
        id=u.id,
        email=u.email,
        full_name=u.full_name,
        role=u.role,
        is_active=u.is_active,
        avatar_url=u.avatar_url,
        created_at=u.created_at,
        updated_at=u.updated_at
    )
    if u.employee_profile:
        user_out.employee_id = u.employee_profile.id
        user_out.department_id = u.employee_profile.department_id
        user_out.job_title = u.employee_profile.job_title
        if u.employee_profile.department:
            user_out.department_name = u.employee_profile.department.name
    return user_out

@router.get("", response_model=List[UserOut])
def get_users(
    search: Optional[str] = Query(None),
    role: Optional[str] = Query(None),
    is_active: Optional[bool] = Query(None),
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    query = db.query(User)
    if search:
        s = f"%{search.strip()}%"
        query = query.filter(or_(User.email.ilike(s), User.full_name.ilike(s)))
    if role:
        query = query.filter(User.role == role)
    if is_active is not None:
        query = query.filter(User.is_active == is_active)
        
    users = query.order_by(User.full_name).all()
    return [format_user(u) for u in users]

@router.post("", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def create_user(
    req: UserCreate,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    email = req.email.lower().strip()
    existing = db.query(User).filter(User.email == email).first()
    if existing:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email already exists.")
        
    new_user = User(
        email=email,
        hashed_password=get_password_hash(req.password),
        full_name=req.full_name.strip(),
        role=req.role,
        is_active=req.is_active,
        avatar_url=req.avatar_url
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    log_audit(db, action="CREATE", entity_type="User", entity_id=str(new_user.id), details=f"User created: {new_user.email} (Role: {new_user.role})", user=current_user)
    return format_user(new_user)

@router.get("/{user_id}", response_model=UserOut)
def get_user_detail(
    user_id: int,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    u = db.query(User).filter(User.id == user_id).first()
    if not u:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")
    return format_user(u)

@router.put("/{user_id}", response_model=UserOut)
def update_user(
    user_id: int,
    req: UserUpdate,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    u = db.query(User).filter(User.id == user_id).first()
    if not u:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")
        
    for k, v in req.model_dump(exclude_unset=True).items():
        if k == "password" and v:
            u.hashed_password = get_password_hash(v)
        elif k == "email" and v:
            u.email = v.lower().strip()
        elif k != "password":
            setattr(u, k, v)
            
    db.commit()
    db.refresh(u)
    log_audit(db, action="UPDATE", entity_type="User", entity_id=str(u.id), details=f"User updated: {u.email}", user=current_user)
    return format_user(u)

@router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_user(
    user_id: int,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    if user_id == current_user.id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="You cannot delete your own admin account.")
        
    u = db.query(User).filter(User.id == user_id).first()
    if not u:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")
        
    email = u.email
    db.delete(u)
    db.commit()
    log_audit(db, action="DELETE", entity_type="User", entity_id=str(user_id), details=f"User deleted: {email}", user=current_user)
    return None
