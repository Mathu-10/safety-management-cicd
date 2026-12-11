from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime

class UserBase(BaseModel):
    email: EmailStr
    full_name: str
    role: str = "employee"
    is_active: bool = True
    avatar_url: Optional[str] = None

class UserCreate(UserBase):
    password: str
    department_id: Optional[int] = None
    job_title: Optional[str] = None

class UserUpdate(BaseModel):
    email: Optional[EmailStr] = None
    full_name: Optional[str] = None
    role: Optional[str] = None
    is_active: Optional[bool] = None
    avatar_url: Optional[str] = None
    password: Optional[str] = None

class UserOut(UserBase):
    id: int
    created_at: datetime
    updated_at: datetime
    employee_id: Optional[int] = None
    department_id: Optional[int] = None
    department_name: Optional[str] = None
    job_title: Optional[str] = None

    class Config:
        from_attributes = True
