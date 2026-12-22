from fastapi import FastAPI, Depends, HTTPException
import os
from dotenv import load_dotenv
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import models
import schemas
import crud
import auth
from database import engine, SessionLocal

models.Base.metadata.create_all(bind=engine)
load_dotenv()

ADMIN_USERNAME = os.getenv("ADMIN_USERNAME")
ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD")

db = SessionLocal()

try:
    existing_admin = db.query(models.Admin).filter(
        models.Admin.username == ADMIN_USERNAME
    ).first()

    if not existing_admin:
        new_admin = models.Admin(
            username=ADMIN_USERNAME,
            hashed_password=auth.hash_password(ADMIN_PASSWORD)
        )

        db.add(new_admin)

    else:
        existing_admin.hashed_password = auth.hash_password(ADMIN_PASSWORD)

    db.commit()

finally:
    db.close()

load_dotenv()
app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"]
)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

security = HTTPBearer()

def get_current_admin(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    token = credentials.credentials

    payload = auth.verify_access_token(token)

    if payload is None:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token"
        )

    return payload

@app.get("/")
def home():
    return {"message": "Welcome to Shri Sant Tukaram Classes!"}

@app.post("/login")
def admin_login(
    login_data: schemas.AdminLogin,
    db: Session = Depends(get_db)
):
    admin = db.query(models.Admin).filter(
        models.Admin.username == login_data.username
    ).first()

    if not admin or not auth.verify_password(
        login_data.password,
        admin.hashed_password
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid username or password"
        )

    token = auth.create_access_token(
        {"sub": admin.username}
    )

    return {"access_token": token, "token_type": "bearer"}

@app.post("/admission")
def create_admission(
    enquiry: schemas.StudentEnquiryCreate,
    db: Session = Depends(get_db)
):
    return crud.create_enquiry(db, enquiry)

@app.get("/admissions", response_model=list[schemas.StudentEnquiryResponse])
def get_admissions(
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin)
):
    return db.query(models.StudentEnquiry).all()


@app.get("/admissions")
def get_admissions(
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin)
):
    return db.query(models.StudentEnquiry).all()
    
@app.delete("/admissions/{enquiry_id}")
def delete_admission(
    enquiry_id: int,
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin)
):
    deleted = crud.delete_enquiry(db, enquiry_id)

    if not deleted:
        raise HTTPException(
            status_code=404,
            detail="Enquiry not found"
        )

    return {"message": "Enquiry deleted successfully"}
@app.put("/admissions/{enquiry_id}")
def update_admission(
    enquiry_id: int,
    enquiry: schemas.StudentEnquiryCreate,
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin)
):
    updated = crud.update_enquiry(db, enquiry_id, enquiry)

    if not updated:
        raise HTTPException(
            status_code=404,
            detail="Enquiry not found"
        )

    return updated
@app.patch("/admissions/{enquiry_id}/status")
def update_status(
    enquiry_id: int,
    status: str,
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin)
):
    if status not in ["Pending", "Contacted"]:
        raise HTTPException(
            status_code=400,
            detail="Invalid status"
        )

    updated = crud.update_enquiry_status(db, enquiry_id, status)

    if not updated:
        raise HTTPException(
            status_code=404,
            detail="Enquiry not found"
        )

    return {"message": "Status updated successfully"}