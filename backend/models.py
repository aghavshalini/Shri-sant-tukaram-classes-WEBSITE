from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.sql import func
from database import Base

class StudentEnquiry(Base):
    __tablename__ = "student_enquiries"

    id = Column(Integer, primary_key=True, index=True)
    student_name = Column(String(100))
    student_class = Column(String(50))
    student_mobile = Column(String(15))
    parent_mobile = Column(String(15))
    subject = Column(String(100))
    status = Column(String(20), default="Pending")
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class Admin(Base):
    __tablename__ = "admins"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
        

    