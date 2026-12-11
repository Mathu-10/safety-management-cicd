from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class IncidentBase(BaseModel):
    title: str
    description: str
    incident_type: str
    severity: str = "Moderate"
    location: str
    incident_date: datetime
    people_involved: Optional[str] = None
    root_cause: Optional[str] = None
    immediate_action: Optional[str] = None
    department_id: Optional[int] = None

class IncidentCreate(IncidentBase):
    assigned_officer_id: Optional[int] = None

class IncidentUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    incident_type: Optional[str] = None
    severity: Optional[str] = None
    location: Optional[str] = None
    incident_date: Optional[datetime] = None
    people_involved: Optional[str] = None
    root_cause: Optional[str] = None
    immediate_action: Optional[str] = None
    status: Optional[str] = None
    assigned_officer_id: Optional[int] = None
    department_id: Optional[int] = None
    investigation_notes: Optional[str] = None

class IncidentInvestigationUpdate(BaseModel):
    root_cause: str
    immediate_action: Optional[str] = None
    investigation_notes: Optional[str] = None
    status: str = "Investigating"
    assigned_officer_id: Optional[int] = None

class IncidentOut(IncidentBase):
    id: int
    incident_code: str
    status: str
    reported_by_id: int
    assigned_officer_id: Optional[int] = None
    investigation_notes: Optional[str] = None
    resolved_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime
    
    # Extra fields
    reported_by_name: Optional[str] = None
    reported_by_email: Optional[str] = None
    assigned_officer_name: Optional[str] = None
    department_name: Optional[str] = None
    corrective_actions_count: Optional[int] = 0

    class Config:
        from_attributes = True

class IncidentListResponse(BaseModel):
    items: List[IncidentOut]
    total: int
    page: int
    page_size: int
    total_pages: int
