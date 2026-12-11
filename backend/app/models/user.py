from sqlalchemy import Column, Integer, String, Boolean, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from app.database.base import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(255), nullable=False)
    role = Column(String(50), nullable=False, default="employee")  # admin, safety_officer, employee
    is_active = Column(Boolean, default=True, nullable=False)
    avatar_url = Column(String(500), nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc), nullable=False)

    # Relationships
    employee_profile = relationship("Employee", back_populates="user", uselist=False, cascade="all, delete-orphan")
    reported_hazards = relationship("HazardReport", back_populates="reported_by", foreign_keys="HazardReport.reported_by_id")
    assigned_hazards = relationship("HazardReport", back_populates="assigned_to", foreign_keys="HazardReport.assigned_to_id")
    reported_incidents = relationship("IncidentReport", back_populates="reported_by", foreign_keys="IncidentReport.reported_by_id")
    assigned_incidents = relationship("IncidentReport", back_populates="assigned_officer", foreign_keys="IncidentReport.assigned_officer_id")
    assigned_actions = relationship("CorrectiveAction", back_populates="assigned_to", foreign_keys="CorrectiveAction.assigned_to_id")
    notifications = relationship("Notification", back_populates="user", cascade="all, delete-orphan")
    audit_logs = relationship("AuditLog", back_populates="user")
