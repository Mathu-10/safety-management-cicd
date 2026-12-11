from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_, desc, and_
from typing import Optional, List
from datetime import datetime, date, timedelta, timezone
from app.database.session import get_db
from app.models.training import TrainingProgram, TrainingRecord
from app.models.employee import Employee
from app.models.user import User
from app.schemas.training import (
    TrainingProgramCreate, TrainingProgramUpdate, TrainingProgramOut,
    TrainingRecordCreate, TrainingRecordBulkAssign, TrainingRecordUpdate, TrainingRecordComplete, TrainingRecordOut, TrainingRecordListResponse
)
from app.core.dependencies import get_current_user, require_safety_officer_or_admin
from app.services.audit_service import log_audit
from app.services.notification_service import create_notification

router = APIRouter(prefix="/trainings", tags=["Training Management"])

def format_program(p: TrainingProgram, db: Session) -> TrainingProgramOut:
    total_records = db.query(TrainingRecord).filter(TrainingRecord.program_id == p.id).count()
    completed_records = db.query(TrainingRecord).filter(
        TrainingRecord.program_id == p.id,
        TrainingRecord.status == "Completed"
    ).count()
    compliance_rate = (completed_records / total_records * 100.0) if total_records > 0 else 100.0

    return TrainingProgramOut(
        id=p.id,
        code=p.code,
        title=p.title,
        description=p.description,
        category=p.category,
        duration_hours=p.duration_hours,
        validity_months=p.validity_months,
        is_mandatory=p.is_mandatory,
        target_departments=p.target_departments,
        created_at=p.created_at,
        updated_at=p.updated_at,
        enrolled_count=total_records,
        completed_count=completed_records,
        compliance_rate=round(compliance_rate, 1)
    )

def format_record(r: TrainingRecord) -> TrainingRecordOut:
    today = date.today()
    status_val = r.status
    
    # Auto status computation for Overdue / Expired if not explicitly marked
    if r.status in ["Not Started", "In Progress"] and r.due_date < today:
        status_val = "Overdue"
    elif r.status == "Completed" and r.expiry_date and r.expiry_date < today:
        status_val = "Expired"

    return TrainingRecordOut(
        id=r.id,
        program_id=r.program_id,
        employee_id=r.employee_id,
        status=status_val,
        completion_percentage=r.completion_percentage,
        score=r.score,
        assigned_date=r.assigned_date,
        due_date=r.due_date,
        completed_date=r.completed_date,
        expiry_date=r.expiry_date,
        certificate_url=r.certificate_url,
        notes=r.notes,
        verified_by_id=r.verified_by_id,
        created_at=r.created_at,
        updated_at=r.updated_at,
        program_title=r.program.title if r.program else None,
        program_category=r.program.category if r.program else None,
        program_code=r.program.code if r.program else None,
        duration_hours=r.program.duration_hours if r.program else None,
        validity_months=r.program.validity_months if r.program else None,
        employee_name=f"{r.employee.first_name} {r.employee.last_name}" if r.employee else None,
        employee_code=r.employee.employee_code if r.employee else None,
        employee_email=r.employee.email if r.employee else None,
        department_name=r.employee.department.name if r.employee and r.employee.department else None
    )

# --- PROGRAM ENDPOINTS ---

@router.get("/programs", response_model=List[TrainingProgramOut])
def get_programs(
    search: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(TrainingProgram)
    if search:
        s = f"%{search.strip()}%"
        query = query.filter(or_(TrainingProgram.title.ilike(s), TrainingProgram.code.ilike(s), TrainingProgram.description.ilike(s)))
    if category:
        query = query.filter(TrainingProgram.category == category)
    programs = query.order_by(TrainingProgram.title).all()
    return [format_program(p, db) for p in programs]

@router.post("/programs", response_model=TrainingProgramOut, status_code=status.HTTP_201_CREATED)
def create_program(
    req: TrainingProgramCreate,
    current_user: User = Depends(require_safety_officer_or_admin),
    db: Session = Depends(get_db)
):
    count = db.query(TrainingProgram).count() + 1
    code = f"TRN-{count:03d}"
    
    prog = TrainingProgram(
        code=code,
        title=req.title.strip(),
        description=req.description.strip(),
        category=req.category,
        duration_hours=req.duration_hours,
        validity_months=req.validity_months,
        is_mandatory=req.is_mandatory,
        target_departments=req.target_departments
    )
    db.add(prog)
    db.commit()
    db.refresh(prog)
    
    log_audit(db, action="CREATE", entity_type="TrainingProgram", entity_id=str(prog.id), details=f"Program created: {prog.title}", user=current_user)
    return format_program(prog, db)

@router.put("/programs/{program_id}", response_model=TrainingProgramOut)
def update_program(
    program_id: int,
    req: TrainingProgramUpdate,
    current_user: User = Depends(require_safety_officer_or_admin),
    db: Session = Depends(get_db)
):
    prog = db.query(TrainingProgram).filter(TrainingProgram.id == program_id).first()
    if not prog:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Training program not found.")
    for k, v in req.model_dump(exclude_unset=True).items():
        setattr(prog, k, v)
    db.commit()
    db.refresh(prog)
    log_audit(db, action="UPDATE", entity_type="TrainingProgram", entity_id=str(prog.id), details=f"Program updated: {prog.title}", user=current_user)
    return format_program(prog, db)

@router.delete("/programs/{program_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_program(
    program_id: int,
    current_user: User = Depends(require_safety_officer_or_admin),
    db: Session = Depends(get_db)
):
    prog = db.query(TrainingProgram).filter(TrainingProgram.id == program_id).first()
    if not prog:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Training program not found.")
    title = prog.title
    db.delete(prog)
    db.commit()
    log_audit(db, action="DELETE", entity_type="TrainingProgram", entity_id=str(program_id), details=f"Program deleted: {title}", user=current_user)
    return None

# --- RECORD ENDPOINTS ---

@router.get("/records", response_model=TrainingRecordListResponse)
def get_records(
    search: Optional[str] = Query(None),
    status: Optional[str] = Query(None),  # Not Started, In Progress, Completed, Expired, Overdue
    program_id: Optional[int] = Query(None),
    employee_id: Optional[int] = Query(None),
    department_id: Optional[int] = Query(None),
    my_records_only: Optional[bool] = Query(False),
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(TrainingRecord).join(Employee).join(TrainingProgram)
    today = date.today()
    
    if my_records_only or (current_user.role == "employee" and current_user.employee_profile and not employee_id):
        if current_user.employee_profile:
            query = query.filter(TrainingRecord.employee_id == current_user.employee_profile.id)
    elif employee_id:
        query = query.filter(TrainingRecord.employee_id == employee_id)
        
    if department_id:
        query = query.filter(Employee.department_id == department_id)
        
    if program_id:
        query = query.filter(TrainingRecord.program_id == program_id)
        
    if search:
        s = f"%{search.strip()}%"
        query = query.filter(
            or_(
                TrainingProgram.title.ilike(s),
                Employee.first_name.ilike(s),
                Employee.last_name.ilike(s),
                Employee.employee_code.ilike(s)
            )
        )
        
    if status == "Overdue":
        query = query.filter(TrainingRecord.status.in_(["Not Started", "In Progress"]), TrainingRecord.due_date < today)
    elif status == "Expired":
        query = query.filter(TrainingRecord.status == "Completed", TrainingRecord.expiry_date < today)
    elif status:
        query = query.filter(TrainingRecord.status == status)
        
    total = query.count()
    offset = (page - 1) * page_size
    records = query.order_by(desc(TrainingRecord.created_at)).offset(offset).limit(page_size).all()
    
    total_pages = (total + page_size - 1) // page_size if total > 0 else 1
    
    return TrainingRecordListResponse(
        items=[format_record(r) for r in records],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages
    )

@router.post("/records/assign", response_model=List[TrainingRecordOut], status_code=status.HTTP_201_CREATED)
def assign_training(
    req: TrainingRecordBulkAssign,
    current_user: User = Depends(require_safety_officer_or_admin),
    db: Session = Depends(get_db)
):
    program = db.query(TrainingProgram).filter(TrainingProgram.id == req.program_id).first()
    if not program:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Training program not found.")
        
    created_records = []
    today = date.today()
    
    for emp_id in req.employee_ids:
        # Check if already assigned active record
        existing = db.query(TrainingRecord).filter(
            TrainingRecord.program_id == program.id,
            TrainingRecord.employee_id == emp_id,
            TrainingRecord.status.in_(["Not Started", "In Progress"])
        ).first()
        
        if existing:
            continue
            
        rec = TrainingRecord(
            program_id=program.id,
            employee_id=emp_id,
            status="Not Started",
            completion_percentage=0,
            assigned_date=today,
            due_date=req.due_date
        )
        db.add(rec)
        db.flush()
        
        # Notify employee if user account exists
        emp = db.query(Employee).filter(Employee.id == emp_id).first()
        if emp and emp.user_id:
            create_notification(
                db,
                user_id=emp.user_id,
                title=f"New Safety Training Assigned: {program.title}",
                message=f"You have been assigned '{program.title}'. Please complete by {req.due_date.isoformat()}.",
                type="info",
                link="/trainings"
            )
        created_records.append(rec)
        
    db.commit()
    for r in created_records:
        db.refresh(r)
        
    log_audit(db, action="ASSIGN_TRAINING", entity_type="TrainingRecord", entity_id=str(program.id), details=f"Assigned program {program.title} to {len(created_records)} employees", user=current_user)
    return [format_record(r) for r in created_records]

@router.patch("/records/{record_id}/complete", response_model=TrainingRecordOut)
def complete_training_record(
    record_id: int,
    req: TrainingRecordComplete,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    rec = db.query(TrainingRecord).filter(TrainingRecord.id == record_id).first()
    if not rec:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Training record not found.")
        
    # Check permissions
    if current_user.role == "employee":
        if not current_user.employee_profile or current_user.employee_profile.id != rec.employee_id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You can only complete your own assigned trainings.")
            
    today = date.today()
    rec.status = "Completed"
    rec.completion_percentage = 100
    rec.score = req.score or 100.0
    rec.completed_date = today
    
    # Calculate expiration date based on program validity_months
    if rec.program and rec.program.validity_months:
        rec.expiry_date = today + timedelta(days=rec.program.validity_months * 30)
        
    if req.certificate_url:
        rec.certificate_url = req.certificate_url
    if req.notes:
        rec.notes = req.notes
        
    if current_user.role in ["admin", "safety_officer"]:
        rec.verified_by_id = current_user.id
        
    db.commit()
    db.refresh(rec)
    
    log_audit(db, action="COMPLETE_TRAINING", entity_type="TrainingRecord", entity_id=str(rec.id), details=f"Training record {rec.id} marked complete with score {rec.score}%", user=current_user)
    return format_record(rec)

@router.put("/records/{record_id}", response_model=TrainingRecordOut)
def update_training_record(
    record_id: int,
    req: TrainingRecordUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    rec = db.query(TrainingRecord).filter(TrainingRecord.id == record_id).first()
    if not rec:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Training record not found.")
        
    for k, v in req.model_dump(exclude_unset=True).items():
        setattr(rec, k, v)
        
    if req.completion_percentage == 100 and rec.status != "Completed":
        rec.status = "Completed"
        rec.completed_date = date.today()
        if rec.program and rec.program.validity_months:
            rec.expiry_date = date.today() + timedelta(days=rec.program.validity_months * 30)
            
    db.commit()
    db.refresh(rec)
    return format_record(rec)
