from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database.session import get_db
from app.models.department import Department
from app.models.employee import Employee
from app.models.hazard import HazardReport
from app.models.incident import IncidentReport
from app.models.training import TrainingRecord
from app.schemas.department import DepartmentCreate, DepartmentUpdate, DepartmentOut
from app.core.dependencies import get_current_user, require_admin
from app.models.user import User
from app.services.audit_service import log_audit

router = APIRouter(prefix="/departments", tags=["Departments"])

def format_department(dept: Department, db: Session) -> DepartmentOut:
    emp_count = db.query(Employee).filter(Employee.department_id == dept.id, Employee.status == "Active").count()
    open_hazards = db.query(HazardReport).filter(HazardReport.department_id == dept.id, HazardReport.status.in_(["Open", "Under Review", "In Progress"])).count()
    inc_count = db.query(IncidentReport).filter(IncidentReport.department_id == dept.id).count()
    
    # Calculate training compliance
    emp_ids = [e.id for e in db.query(Employee.id).filter(Employee.department_id == dept.id).all()]
    if emp_ids:
        total_trn = db.query(TrainingRecord).filter(TrainingRecord.employee_id.in_(emp_ids)).count()
        comp_trn = db.query(TrainingRecord).filter(TrainingRecord.employee_id.in_(emp_ids), TrainingRecord.status == "Completed").count()
        rate = (comp_trn / total_trn * 100.0) if total_trn > 0 else 100.0
    else:
        rate = 100.0

    return DepartmentOut(
        id=dept.id,
        name=dept.name,
        code=dept.code,
        description=dept.description,
        head_name=dept.head_name,
        location=dept.location,
        created_at=dept.created_at,
        updated_at=dept.updated_at,
        employee_count=emp_count,
        open_hazards_count=open_hazards,
        incidents_count=inc_count,
        compliance_rate=round(rate, 1)
    )

@router.get("", response_model=List[DepartmentOut])
def get_departments(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    departments = db.query(Department).order_by(Department.name).all()
    return [format_department(d, db) for d in departments]

@router.post("", response_model=DepartmentOut, status_code=status.HTTP_201_CREATED)
def create_department(
    req: DepartmentCreate,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    existing = db.query(Department).filter(Department.name.ilike(req.name.strip())).first()
    if existing:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Department with this name already exists.")
        
    code_check = db.query(Department).filter(Department.code.ilike(req.code.strip())).first()
    if code_check:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Department with this code already exists.")

    dept = Department(
        name=req.name.strip(),
        code=req.code.strip().upper(),
        description=req.description,
        head_name=req.head_name,
        location=req.location
    )
    db.add(dept)
    db.commit()
    db.refresh(dept)
    
    log_audit(db, action="CREATE", entity_type="Department", entity_id=str(dept.id), details=f"Department created: {dept.name}", user=current_user)
    return format_department(dept, db)

@router.get("/{dept_id}", response_model=DepartmentOut)
def get_department_detail(
    dept_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    dept = db.query(Department).filter(Department.id == dept_id).first()
    if not dept:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Department not found.")
    return format_department(dept, db)

@router.put("/{dept_id}", response_model=DepartmentOut)
def update_department(
    dept_id: int,
    req: DepartmentUpdate,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    dept = db.query(Department).filter(Department.id == dept_id).first()
    if not dept:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Department not found.")
        
    for k, v in req.model_dump(exclude_unset=True).items():
        if k == "code" and v:
            setattr(dept, k, v.upper())
        else:
            setattr(dept, k, v)
            
    db.commit()
    db.refresh(dept)
    log_audit(db, action="UPDATE", entity_type="Department", entity_id=str(dept.id), details=f"Department updated: {dept.name}", user=current_user)
    return format_department(dept, db)

@router.delete("/{dept_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_department(
    dept_id: int,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    dept = db.query(Department).filter(Department.id == dept_id).first()
    if not dept:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Department not found.")
        
    emp_count = db.query(Employee).filter(Employee.department_id == dept_id).count()
    if emp_count > 0:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f"Cannot delete department with {emp_count} assigned employees. Please reassign them first.")
        
    name = dept.name
    db.delete(dept)
    db.commit()
    log_audit(db, action="DELETE", entity_type="Department", entity_id=str(dept_id), details=f"Department deleted: {name}", user=current_user)
    return None
