from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from app.database.base import Base

class IncidentReport(Base):
    __tablename__ = "incidents"

    id = Column(Integer, primary_key=True, index=True)
    incident_code = Column(String(50), unique=True, index=True, nullable=False)
    title = Column(String(255), nullable=False, index=True)
    description = Column(Text, nullable=False)
    incident_type = Column(String(100), nullable=False, index=True)  # Injury, Near Miss, Property Damage, Equipment Failure, Unsafe Behavior
    severity = Column(String(50), nullable=False, default="Moderate")  # Minor, Moderate, Severe, Critical
    location = Column(String(255), nullable=False, index=True)
    incident_date = Column(DateTime, nullable=False)
    
    people_involved = Column(Text, nullable=True)  # Names / roles of involved employees
    root_cause = Column(Text, nullable=True)
    immediate_action = Column(Text, nullable=True)
    
    status = Column(String(50), nullable=False, index=True, default="Reported")  # Reported, Investigating, Action Required, Resolved, Closed
    
    reported_by_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    assigned_officer_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    department_id = Column(Integer, ForeignKey("departments.id", ondelete="SET NULL"), nullable=True)
    
    investigation_notes = Column(Text, nullable=True)
    resolved_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc), nullable=False)

    # Relationships
    reported_by = relationship("User", back_populates="reported_incidents", foreign_keys=[reported_by_id])
    assigned_officer = relationship("User", back_populates="assigned_incidents", foreign_keys=[assigned_officer_id])
    department = relationship("Department", back_populates="incidents")
    corrective_actions = relationship("CorrectiveAction", back_populates="incident", cascade="all, delete-orphan")
