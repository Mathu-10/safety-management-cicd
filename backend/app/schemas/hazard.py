from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class HazardBase(BaseModel):
    title: str
    description: str
    category: str
    location: str
    severity: str = "Medium"
    department_id: Optional[int] = None
    photo_url: Optional[str] = None

class HazardCreate(HazardBase):
    assigned_to_id: Optional[int] = None

class HazardUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    location: Optional[str] = None
    severity: Optional[str] = None
    status: Optional[str] = None
    assigned_to_id: Optional[int] = None
    department_id: Optional[int] = None
    photo_url: Optional[str] = None
    resolution_notes: Optional[str] = None

class HazardStatusUpdate(BaseModel):
    status: str
    resolution_notes: Optional[str] = None
    assigned_to_id: Optional[int] = None

class HazardOut(HazardBase):
    id: int
    hazard_code: str
    status: str
    reported_by_id: int
    assigned_to_id: Optional[int] = None
    resolution_notes: Optional[str] = None
    resolved_at: Optional[datetime] = None
    reported_at: datetime
    created_at: datetime
    updated_at: datetime
    
    # Nested info
    reported_by_name: Optional[str] = None
    reported_by_email: Optional[str] = None
    assigned_to_name: Optional[str] = None
    department_name: Optional[str] = None
    actions_count: Optional[int] = 0

    class Config:
        from_attributes = True

class HazardListResponse(BaseModel):
    items: List[HazardOut]
    total: int
    page: int
    page_size: int
    total_pages: int
