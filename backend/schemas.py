from pydantic import BaseModel
from datetime import datetime

class StudentEnquiryCreate(BaseModel):
    student_name: str
    student_class: str
    student_mobile: str
    parent_mobile: str
    subject: str
class StudentEnquiryResponse(BaseModel):
    id: int
    student_name: str
    student_class: str
    student_mobile: str
    parent_mobile: str
    subject: str
    created_at: datetime
    status: str

    class Config:
        from_attributes = True

class AdminLogin(BaseModel):
    username: str
    password: str
    