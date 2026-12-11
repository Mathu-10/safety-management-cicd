from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from app.database.base import Base

class HazardReport(Base):
    __tablename__ = "hazards"

    id = Column(Integer, primary_key=True, index=True)
    hazard_code = Column(String(50), unique=True, index=True, nullable=False)
    title = Column(String(255), nullable=False, index=True)
    description = Column(Text, nullable=False)
    category = Column(String(100), nullable=False, index=True)  # Slip/Trip/Fall, Chemical, Electrical, Ergonomic, Fire Safety, Machinery, Biological, Environmental, Other
    location = Column(String(255), nullable=False, index=True)
    severity = Column(String(50), nullable=False, index=True, default="Medium")  # Low, Medium, High, Critical
    status = Column(String(50), nullable=False, index=True, default="Open")  # Open, Under Review, In Progress, Resolved, Closed
    
    reported_by_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    assigned_to_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    department_id = Column(Integer, ForeignKey("departments.id", ondelete="SET NULL"), nullable=True)
    
    photo_url = Column(String(500), nullable=True)
    resolution_notes = Column(Text, nullable=True)
    resolved_at = Column(DateTime, nullable=True)
    
    reported_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc), nullable=False)

    # Relationships
    reported_by = relationship("User", back_populates="reported_hazards", foreign_keys=[reported_by_id])
    assigned_to = relationship("User", back_populates="assigned_hazards", foreign_keys=[assigned_to_id])
    department = relationship("Department", back_populates="hazards")
    corrective_actions = relationship("CorrectiveAction", back_populates="hazard", cascade="all, delete-orphan")
