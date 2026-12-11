from pydantic import BaseModel
from typing import List, Optional, Dict, Any

class ComplianceScoreSummary(BaseModel):
    overall_score: float
    training_compliance_rate: float
    hazard_resolution_rate: float
    incident_closure_rate: float
    action_completion_rate: float
    open_hazards_count: int
    critical_hazards_count: int
    active_incidents_count: int
    overdue_actions_count: int
    total_employees: int
    total_departments: int

class DepartmentCompliance(BaseModel):
    id: int
    name: str
    code: str
    employee_count: int
    compliance_score: float
    open_hazards: int
    active_incidents: int
    training_rate: float

class CategoryCount(BaseModel):
    name: str
    count: int

class TrendPoint(BaseModel):
    month: str
    hazards: int
    incidents: int
    trainings_completed: int
    compliance_score: float

class RecentActivityItem(BaseModel):
    id: int
    type: str  # hazard, incident, training, action
    title: str
    description: str
    status: str
    severity: Optional[str] = None
    time_ago: str
    created_at: str
    user_name: Optional[str] = None

class DashboardDataResponse(BaseModel):
    summary: ComplianceScoreSummary
    department_compliance: List[DepartmentCompliance]
    hazards_by_category: List[CategoryCount]
    hazards_by_severity: List[CategoryCount]
    hazards_by_status: List[CategoryCount]
    incidents_by_type: List[CategoryCount]
    training_status_breakdown: List[CategoryCount]
    monthly_trend: List[TrendPoint]
    recent_activity: List[RecentActivityItem]
