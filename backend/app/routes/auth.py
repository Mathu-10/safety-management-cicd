from fastapi import APIRouter, Depends, HTTPException, status, Request
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from typing import Optional
from app.database.session import get_db
from app.models.user import User
from app.models.employee import Employee
from app.models.department import Department
from app.schemas.auth import LoginRequest, RegisterRequest, TokenResponse, ChangePasswordRequest
from app.schemas.user import UserOut
from app.core.security import verify_password, get_password_hash, create_access_token
from app.core.dependencies import get_current_user
from app.services.audit_service import log_audit

router = APIRouter(prefix="/auth", tags=["Authentication"])

def format_user_out(user: User, db: Session) -> UserOut:
    user_out = UserOut(
        id=user.id,
        email=user.email,
        full_name=user.full_name,
        role=user.role,
        is_active=user.is_active,
        avatar_url=user.avatar_url,
        created_at=user.created_at,
        updated_at=user.updated_at
    )
    if user.employee_profile:
        user_out.employee_id = user.employee_profile.id
        user_out.department_id = user.employee_profile.department_id
        user_out.job_title = user.employee_profile.job_title
        if user.employee_profile.department:
            user_out.department_name = user.employee_profile.department.name
    return user_out

@router.post("/login", response_model=TokenResponse)
def login(
    request: Request,
    login_data: LoginRequest,
    db: Session = Depends(get_db)
):
    email = login_data.email.lower().strip()
    password = login_data.password
        
    user = db.query(User).filter(User.email == email).first()
    if not user or not verify_password(password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )
        
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is inactive. Please contact your system administrator."
        )
        
    access_token = create_access_token(subject=user.id)
    
    # Audit log login
    client_ip = request.client.host if request.client else None
    log_audit(db, action="LOGIN", entity_type="User", entity_id=str(user.id), details=f"User {user.email} logged in successfully.", user=user, ip_address=client_ip)
    
    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        user=format_user_out(user, db)
    )

@router.post("/register", response_model=TokenResponse)
def register(
    request: Request,
    reg_data: RegisterRequest,
    db: Session = Depends(get_db)
):
    email = reg_data.email.lower().strip()
    existing_user = db.query(User).filter(User.email == email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A user with this email address is already registered."
        )
        
    # Department default or validation
    dept_id = reg_data.department_id
    if not dept_id:
        default_dept = db.query(Department).first()
        dept_id = default_dept.id if default_dept else 1

    # Create User
    new_user = User(
        email=email,
        hashed_password=get_password_hash(reg_data.password),
        full_name=reg_data.full_name.strip(),
        role=reg_data.role or "employee",
        is_active=True
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    # Create matching Employee profile
    name_parts = reg_data.full_name.strip().split(" ", 1)
    first_name = name_parts[0]
    last_name = name_parts[1] if len(name_parts) > 1 else ""
    
    emp = Employee(
        user_id=new_user.id,
        employee_code=f"EMP-{1000 + new_user.id}",
        first_name=first_name,
        last_name=last_name,
        email=email,
        phone=reg_data.phone,
        job_title=reg_data.job_title or "Safety Associate",
        department_id=dept_id,
        status="Active"
    )
    db.add(emp)
    db.commit()
    db.refresh(new_user)
    
    access_token = create_access_token(subject=new_user.id)
    
    client_ip = request.client.host if request.client else None
    log_audit(db, action="CREATE", entity_type="User", entity_id=str(new_user.id), details=f"New user registered: {new_user.email} with role {new_user.role}", user=new_user, ip_address=client_ip)
    
    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        user=format_user_out(new_user, db)
    )

@router.get("/me", response_model=UserOut)
def get_me(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return format_user_out(current_user, db)

@router.post("/change-password")
def change_password(
    req: ChangePasswordRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not verify_password(req.current_password, current_user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Incorrect current password."
        )
    if len(req.new_password) < 6:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="New password must be at least 6 characters long."
        )
    current_user.hashed_password = get_password_hash(req.new_password)
    db.commit()
    log_audit(db, action="UPDATE", entity_type="User", entity_id=str(current_user.id), details="Password changed successfully", user=current_user)
    return {"message": "Password updated successfully."}
