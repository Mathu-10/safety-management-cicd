from pydantic import BaseModel
from typing import Optional, List
from datetime import date, datetime

# Program schemas
class TrainingProgramBase(BaseModel):
    title: str
    description: str
    category: str
    duration_hours: float = 1.0
    validity_months: int = 12
    is_mandatory: bool = True
    target_departments: Optional[str] = "All"

class TrainingProgramCreate(TrainingProgramBase):
    pass

class TrainingProgramUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    duration_hours: Optional[float] = None
    validity_months: Optional[int] = None
    is_mandatory: Optional[bool] = None
    target_departments: Optional[str] = None

class TrainingProgramOut(TrainingProgramBase):
    id: int
    code: str
    created_at: datetime
    updated_at: datetime
    enrolled_count: Optional[int] = 0
    completed_count: Optional[int] = 0
    compliance_rate: Optional[float] = 0.0

    class Config:
        from_attributes = True

# Record schemas
class TrainingRecordBase(BaseModel):
    program_id: int
    employee_id: int
    due_date: date

class TrainingRecordCreate(TrainingRecordBase):
    assigned_date: Optional[date] = None

class TrainingRecordBulkAssign(BaseModel):
    program_id: int
    employee_ids: List[int]
    due_date: date

class TrainingRecordUpdate(BaseModel):
    status: Optional[str] = None
    completion_percentage: Optional[int] = None
    score: Optional[float] = None
    completed_date: Optional[date] = None
    notes: Optional[str] = None
    certificate_url: Optional[str] = None

class TrainingRecordComplete(BaseModel):
    score: Optional[float] = 100.0
    notes: Optional[str] = None
    certificate_url: Optional[str] = None

class TrainingRecordOut(TrainingRecordBase):
    id: int
    status: str
    completion_percentage: int
    score: Optional[float] = None
    assigned_date: date
    completed_date: Optional[date] = None
    expiry_date: Optional[date] = None
    certificate_url: Optional[str] = None
    notes: Optional[str] = None
    verified_by_id: Optional[int] = None
    created_at: datetime
    updated_at: datetime
    
    # Extra fields
    program_title: Optional[str] = None
    program_category: Optional[str] = None
    program_code: Optional[str] = None
    duration_hours: Optional[float] = None
    validity_months: Optional[int] = None
    employee_name: Optional[str] = None
    employee_code: Optional[str] = None
    employee_email: Optional[str] = None
    department_name: Optional[str] = None

    class Config:
        from_attributes = True

class TrainingRecordListResponse(BaseModel):
    items: List[TrainingRecordOut]
    total: int
    page: int
    page_size: int
    total_pages: int
