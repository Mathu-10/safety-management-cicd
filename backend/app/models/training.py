from sqlalchemy import Column, Integer, String, Text, DateTime, Date, ForeignKey, Boolean, Float
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from app.database.base import Base

class TrainingProgram(Base):
    __tablename__ = "training_programs"

    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(50), unique=True, index=True, nullable=False)
    title = Column(String(255), nullable=False, index=True)
    description = Column(Text, nullable=False)
    category = Column(String(100), nullable=False, index=True)  # Fire Safety, HazMat, First Aid, Ergonomics, Equipment Safety, OSHA General
    duration_hours = Column(Float, default=1.0, nullable=False)
    validity_months = Column(Integer, default=12, nullable=False)  # e.g., expires after 12 months
    is_mandatory = Column(Boolean, default=True, nullable=False)
    target_departments = Column(String(255), nullable=True)  # Comma-separated or 'All'
    
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc), nullable=False)

    # Relationships
    records = relationship("TrainingRecord", back_populates="program", cascade="all, delete-orphan")


class TrainingRecord(Base):
    __tablename__ = "training_records"

    id = Column(Integer, primary_key=True, index=True)
    program_id = Column(Integer, ForeignKey("training_programs.id", ondelete="CASCADE"), nullable=False)
    employee_id = Column(Integer, ForeignKey("employees.id", ondelete="CASCADE"), nullable=False)
    
    status = Column(String(50), default="Not Started", nullable=False, index=True)  # Not Started, In Progress, Completed, Expired, Overdue
    completion_percentage = Column(Integer, default=0, nullable=False)  # 0 to 100
    score = Column(Float, nullable=True)  # Exam/Assessment score if applicable
    
    assigned_date = Column(Date, nullable=False)
    due_date = Column(Date, nullable=False)
    completed_date = Column(Date, nullable=True)
    expiry_date = Column(Date, nullable=True)
    
    certificate_url = Column(String(500), nullable=True)
    notes = Column(Text, nullable=True)
    verified_by_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc), nullable=False)

    # Relationships
    program = relationship("TrainingProgram", back_populates="records")
    employee = relationship("Employee", back_populates="training_records")
    verified_by = relationship("User", foreign_keys=[verified_by_id])
