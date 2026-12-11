from app.schemas.auth import LoginRequest, RegisterRequest, TokenResponse, ChangePasswordRequest
from app.schemas.user import UserBase, UserCreate, UserUpdate, UserOut
from app.schemas.department import DepartmentBase, DepartmentCreate, DepartmentUpdate, DepartmentOut
from app.schemas.employee import EmployeeBase, EmployeeCreate, EmployeeUpdate, EmployeeOut
from app.schemas.hazard import HazardBase, HazardCreate, HazardUpdate, HazardStatusUpdate, HazardOut, HazardListResponse
from app.schemas.incident import IncidentBase, IncidentCreate, IncidentUpdate, IncidentInvestigationUpdate, IncidentOut, IncidentListResponse
from app.schemas.corrective_action import CorrectiveActionBase, CorrectiveActionCreate, CorrectiveActionUpdate, CorrectiveActionStatusUpdate, CorrectiveActionOut, CorrectiveActionListResponse
from app.schemas.training import (
    TrainingProgramBase, TrainingProgramCreate, TrainingProgramUpdate, TrainingProgramOut,
    TrainingRecordBase, TrainingRecordCreate, TrainingRecordBulkAssign, TrainingRecordUpdate, TrainingRecordComplete, TrainingRecordOut, TrainingRecordListResponse
)
from app.schemas.dashboard import DashboardDataResponse, ComplianceScoreSummary, DepartmentCompliance, CategoryCount, TrendPoint, RecentActivityItem
from app.schemas.notification import NotificationBase, NotificationCreate, NotificationOut, AuditLogOut

__all__ = [
    "LoginRequest", "RegisterRequest", "TokenResponse", "ChangePasswordRequest",
    "UserBase", "UserCreate", "UserUpdate", "UserOut",
    "DepartmentBase", "DepartmentCreate", "DepartmentUpdate", "DepartmentOut",
    "EmployeeBase", "EmployeeCreate", "EmployeeUpdate", "EmployeeOut",
    "HazardBase", "HazardCreate", "HazardUpdate", "HazardStatusUpdate", "HazardOut", "HazardListResponse",
    "IncidentBase", "IncidentCreate", "IncidentUpdate", "IncidentInvestigationUpdate", "IncidentOut", "IncidentListResponse",
    "CorrectiveActionBase", "CorrectiveActionCreate", "CorrectiveActionUpdate", "CorrectiveActionStatusUpdate", "CorrectiveActionOut", "CorrectiveActionListResponse",
    "TrainingProgramBase", "TrainingProgramCreate", "TrainingProgramUpdate", "TrainingProgramOut",
    "TrainingRecordBase", "TrainingRecordCreate", "TrainingRecordBulkAssign", "TrainingRecordUpdate", "TrainingRecordComplete", "TrainingRecordOut", "TrainingRecordListResponse",
    "DashboardDataResponse", "ComplianceScoreSummary", "DepartmentCompliance", "CategoryCount", "TrendPoint", "RecentActivityItem",
    "NotificationBase", "NotificationCreate", "NotificationOut", "AuditLogOut"
]
