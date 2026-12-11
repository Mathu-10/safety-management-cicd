from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import date, datetime

class EmployeeBase(BaseModel):
    first_name: str
    last_name: str
    email: EmailStr
    phone: Optional[str] = None
    job_title: str
    department_id: int
    hire_date: Optional[date] = None
    status: str = "Active"
    emergency_contact: Optional[str] = None

class EmployeeCreate(EmployeeBase):
    create_user_account: Optional[bool] = False
    role: Optional[str] = "employee"
    password: Optional[str] = None

class EmployeeUpdate(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    job_title: Optional[str] = None
    department_id: Optional[int] = None
    hire_date: Optional[date] = None
    status: Optional[str] = None
    emergency_contact: Optional[str] = None

class EmployeeOut(EmployeeBase):
    id: int
    user_id: Optional[int] = None
    employee_code: str
    created_at: datetime
    updated_at: datetime
    department_name: Optional[str] = None
    completed_trainings: Optional[int] = 0
    pending_trainings: Optional[int] = 0
    training_compliance_rate: Optional[float] = 0.0

    class Config:
        from_attributes = True
