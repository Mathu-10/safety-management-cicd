from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class DepartmentBase(BaseModel):
    name: str
    code: str
    description: Optional[str] = None
    head_name: Optional[str] = None
    location: Optional[str] = None

class DepartmentCreate(DepartmentBase):
    pass

class DepartmentUpdate(BaseModel):
    name: Optional[str] = None
    code: Optional[str] = None
    description: Optional[str] = None
    head_name: Optional[str] = None
    location: Optional[str] = None

class DepartmentOut(DepartmentBase):
    id: int
    created_at: datetime
    updated_at: datetime
    employee_count: Optional[int] = 0
    open_hazards_count: Optional[int] = 0
    incidents_count: Optional[int] = 0
    compliance_rate: Optional[float] = 100.0

    class Config:
        from_attributes = True
