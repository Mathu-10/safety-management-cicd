from app.routes.auth import router as auth_router
from app.routes.users import router as users_router
from app.routes.employees import router as employees_router
from app.routes.departments import router as departments_router
from app.routes.hazards import router as hazards_router
from app.routes.incidents import router as incidents_router
from app.routes.actions import router as actions_router
from app.routes.trainings import router as trainings_router
from app.routes.dashboard import router as dashboard_router
from app.routes.compliance import router as compliance_router
from app.routes.notifications import router as notifications_router
from app.routes.audit_logs import router as audit_logs_router

__all__ = [
    "auth_router",
    "users_router",
    "employees_router",
    "departments_router",
    "hazards_router",
    "incidents_router",
    "actions_router",
    "trainings_router",
    "dashboard_router",
    "compliance_router",
    "notifications_router",
    "audit_logs_router"
]
