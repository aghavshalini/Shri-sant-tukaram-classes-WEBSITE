from sqlalchemy.orm import Session
import models
import schemas

def create_enquiry(db: Session, enquiry: schemas.StudentEnquiryCreate):

    new_enquiry = models.StudentEnquiry(
        student_name=enquiry.student_name,
        student_class=enquiry.student_class,
        student_mobile=enquiry.student_mobile,
        parent_mobile=enquiry.parent_mobile,
        subject=enquiry.subject,
        status="Pending"
    )

    db.add(new_enquiry)
    db.commit()
    db.refresh(new_enquiry)

    return new_enquiry
def delete_enquiry(db: Session, enquiry_id: int):
    enquiry = db.query(models.StudentEnquiry).filter(
        models.StudentEnquiry.id == enquiry_id
    ).first()

    if enquiry:
        db.delete(enquiry)
        db.commit()
        return True

    return False

def update_enquiry(
    db: Session,
    enquiry_id: int,
    enquiry: schemas.StudentEnquiryCreate
):
    student = db.query(models.StudentEnquiry).filter(
        models.StudentEnquiry.id == enquiry_id
    ).first()

    if student:
        student.student_name = enquiry.student_name
        student.student_class = enquiry.student_class
        student.student_mobile = enquiry.student_mobile
        student.parent_mobile = enquiry.parent_mobile
        student.subject = enquiry.subject

        db.commit()
        db.refresh(student)

        return student

    return None

def update_enquiry_status(db: Session, enquiry_id: int, status: str):
    student = db.query(models.StudentEnquiry).filter(
        models.StudentEnquiry.id == enquiry_id
    ).first()

    if student:
        student.status = status
        db.commit()
        db.refresh(student)
        return student

    return None
