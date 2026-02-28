from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from .database import get_db
from sqlalchemy.orm import Session
from fastapi import Depends
from .models import User, Photo
import os, shutil

router = APIRouter(prefix="/profile", tags=["profile"])

UPLOAD_DIR = "uploads/profiles"
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.post("/complete")
def complete_profile(user_id: int = Form(...), photo: UploadFile = File(...), db: Session = Depends(get_db)):
    # Create directory if doesn't exist (Student profiles)
    student_dir: str = os.path.join(UPLOAD_DIR, "students")
    os.makedirs(student_dir, exist_ok=True)
    file_extension = os.path.splitext(photo.filename)[1]
    filename = f"student_{user_id}{file_extension}"
    path = os.path.join(student_dir, filename)
    with open(path, "wb") as buffer:
        shutil.copyfileobj(photo.file, buffer)
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.profile_completed = True
    user.profile_image = path
    db.commit()
    db.refresh(user)
    return {"message": "Profile setup completed", "profile_image": path}

@router.post("/upload")
def upload_staff_photo(user_id: int = Form(...), photo: UploadFile = File(...), db: Session = Depends(get_db)):
    # Create directory if doesn't exist (Staff photos)
    staff_dir = os.path.join(UPLOAD_DIR, "staff")
    os.makedirs(staff_dir, exist_ok=True)
    file_extension = os.path.splitext(photo.filename)[1]
    filename = f"staff_{user_id}{file_extension}"
    path = os.path.join(staff_dir, filename)
    with open(path, "wb") as buffer:
        shutil.copyfileobj(photo.file, buffer)
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.profile_image = path
    db.commit()
    db.refresh(user)
    return {"message": "Photo updated", "profile_image": path}
