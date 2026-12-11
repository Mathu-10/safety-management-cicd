from pydantic import BaseModel
from typing import Optional, List
from datetime import date, datetime

class CorrectiveActionBase(BaseModel):
    title: str
    description: str
    priority: str = "Medium"  # Low, Medium, High, Critical
    due_date: date
    hazard_id: Optional[int] = None
    incident_id: Optional[int] = None
    assigned_to_id: Optional[int] = None

class CorrectiveActionCreate(CorrectiveActionBase):
    pass

class CorrectiveActionUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    priority: Optional[str] = None
    status: Optional[str] = None
    due_date: Optional[date] = None
    assigned_to_id: Optional[int] = None
    completion_notes: Optional[str] = None

class CorrectiveActionStatusUpdate(BaseModel):
    status: str  # Pending, In Progress, Completed, Overdue
    completion_notes: Optional[str] = None

class CorrectiveActionOut(CorrectiveActionBase):
    id: int
    action_code: str
    status: str
    assigned_by_id: int
    completed_at: Optional[datetime] = None
    completion_notes: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    
    assigned_to_name: Optional[str] = None
    assigned_to_email: Optional[str] = None
    assigned_by_name: Optional[str] = None
    hazard_code: Optional[str] = None
    hazard_title: Optional[str] = None
    incident_code: Optional[str] = None
    incident_title: Optional[str] = None
    is_overdue: Optional[bool] = False

    class Config:
        from_attributes = True

class CorrectiveActionListResponse(BaseModel):
    items: List[CorrectiveActionOut]
    total: int
    page: int
    page_size: int
    total_pages: int
