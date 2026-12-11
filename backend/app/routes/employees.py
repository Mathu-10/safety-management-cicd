from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_, desc
from typing import List, Optional
from app.database.session import get_db
from app.models.employee import Employee
from app.models.department import Department
from app.models.user import User
from app.models.training import TrainingRecord
from app.schemas.employee import EmployeeCreate, EmployeeUpdate, EmployeeOut
from app.core.dependencies import get_current_user, require_admin, require_safety_officer_or_admin
from app.core.security import get_password_hash
from app.services.audit_service import log_audit

router = APIRouter(prefix="/employees", tags=["Employees"])

def format_employee(emp: Employee, db: Session) -> EmployeeOut:
    total_trn = db.query(TrainingRecord).filter(TrainingRecord.employee_id == emp.id).count()
    comp_trn = db.query(TrainingRecord).filter(TrainingRecord.employee_id == emp.id, TrainingRecord.status == "Completed").count()
    rate = (comp_trn / total_trn * 100.0) if total_trn > 0 else 0.0

    return EmployeeOut(
        id=emp.id,
        user_id=emp.user_id,
        employee_code=emp.employee_code,
        first_name=emp.first_name,
        last_name=emp.last_name,
        email=emp.email,
        phone=emp.phone,
        job_title=emp.job_title,
        department_id=emp.department_id,
        hire_date=emp.hire_date,
        status=emp.status,
        emergency_contact=emp.emergency_contact,
        created_at=emp.created_at,
        updated_at=emp.updated_at,
        department_name=emp.department.name if emp.department else None,
        completed_trainings=comp_trn,
        pending_trainings=total_trn - comp_trn,
        training_compliance_rate=round(rate, 1)
    )

@router.get("", response_model=List[EmployeeOut])
def get_employees(
    search: Optional[str] = Query(None),
    department_id: Optional[int] = Query(None),
    status: Optional[str] = Query(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(Employee)
    if search:
        s = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Employee.first_name.ilike(s),
                Employee.last_name.ilike(s),
                Employee.email.ilike(s),
                Employee.employee_code.ilike(s),
                Employee.job_title.ilike(s)
            )
        )
    if department_id:
        query = query.filter(Employee.department_id == department_id)
    if status:
        query = query.filter(Employee.status == status)
        
    employees = query.order_by(Employee.first_name).all()
    return [format_employee(e, db) for e in employees]

@router.post("", response_model=EmployeeOut, status_code=status.HTTP_201_CREATED)
def create_employee(
    req: EmployeeCreate,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    email = req.email.lower().strip()
    existing = db.query(Employee).filter(Employee.email == email).first()
    if existing:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Employee with this email already exists.")
        
    dept = db.query(Department).filter(Department.id == req.department_id).first()
    if not dept:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid department ID.")

    count = db.query(Employee).count() + 1
    emp_code = f"EMP-{count:04d}"
    
    user_id = None
    if req.create_user_account:
        pwd = req.password or "Password123!"
        new_user = User(
            email=email,
            hashed_password=get_password_hash(pwd),
            full_name=f"{req.first_name} {req.last_name}".strip(),
            role=req.role or "employee",
            is_active=True
        )
        db.add(new_user)
        db.commit()
        db.refresh(new_user)
        user_id = new_user.id
        
    emp = Employee(
        user_id=user_id,
        employee_code=emp_code,
        first_name=req.first_name.strip(),
        last_name=req.last_name.strip(),
        email=email,
        phone=req.phone,
        job_title=req.job_title.strip(),
        department_id=req.department_id,
        hire_date=req.hire_date,
        status=req.status,
        emergency_contact=req.emergency_contact
    )
    db.add(emp)
    db.commit()
    db.refresh(emp)
    
    log_audit(db, action="CREATE", entity_type="Employee", entity_id=str(emp.id), details=f"Created employee: {emp.first_name} {emp.last_name} ({emp.employee_code})", user=current_user)
    return format_employee(emp, db)

@router.get("/{employee_id}", response_model=EmployeeOut)
def get_employee_detail(
    employee_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    emp = db.query(Employee).filter(Employee.id == employee_id).first()
    if not emp:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Employee not found.")
    return format_employee(emp, db)

@router.put("/{employee_id}", response_model=EmployeeOut)
def update_employee(
    employee_id: int,
    req: EmployeeUpdate,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    emp = db.query(Employee).filter(Employee.id == employee_id).first()
    if not emp:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Employee not found.")
        
    for k, v in req.model_dump(exclude_unset=True).items():
        setattr(emp, k, v)
        
    db.commit()
    db.refresh(emp)
    log_audit(db, action="UPDATE", entity_type="Employee", entity_id=str(emp.id), details=f"Updated employee: {emp.first_name} {emp.last_name}", user=current_user)
    return format_employee(emp, db)

@router.delete("/{employee_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_employee(
    employee_id: int,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    emp = db.query(Employee).filter(Employee.id == employee_id).first()
    if not emp:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Employee not found.")
        
    name = f"{emp.first_name} {emp.last_name}"
    db.delete(emp)
    db.commit()
    log_audit(db, action="DELETE", entity_type="Employee", entity_id=str(employee_id), details=f"Deleted employee: {name}", user=current_user)
    return None
