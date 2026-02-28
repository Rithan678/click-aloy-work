import os
import shutil
from fastapi import APIRouter, HTTPException, UploadFile, File, Form
from .database import get_db
from sqlalchemy.orm import Session
from fastapi import Depends
from .models import User, Photo, Classes
from .image_utils import save_image

router = APIRouter(prefix="/students", tags=["students"])


UPLOAD_PROFILE_DIR = "uploads/profiles"

# Event photo upload directory
UPLOAD_EVENT_DIR = "uploads/events"

from typing import List

@router.post("/upload-photo")
def upload_photos(event_id: int = Form(...), student_id: int = Form(...), files: List[UploadFile] = File(...), db: Session = Depends(get_db)):
    # Check permission
    from sqlalchemy import text
    allowed = db.execute(
        text("SELECT id FROM event_students WHERE event_id=:event_id AND student_id=:student_id"),
        {"event_id": event_id, "student_id": student_id}
    ).fetchone()
    if not allowed:
        raise HTTPException(status_code=403, detail="Not allowed to upload to this event")
    folder = f"uploads/events/{event_id}"
    uploaded = []
    for file in files:
        file_location = save_image(file, folder)
        file_location = file_location.replace("\\", "/")
        photo = Photo(
            event_id=event_id,
            uploaded_by=student_id,
            file_path=file_location,
            status="pending"
        )
        db.add(photo)
        db.commit()
        db.refresh(photo)
        uploaded.append(photo.id)
    return {"uploaded": uploaded}

@router.post("/profile")
def create_profile(
    user_id: int = Form(...),
    usn: str = Form(...),
    class_id: int = Form(...),
    photo: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    # Check if user exists
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    # Save photo
    file_extension = os.path.splitext(photo.filename)[1]
    file_name = f"profile_{user_id}{file_extension}"
    file_path = os.path.join(UPLOAD_PROFILE_DIR, file_name)
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(photo.file, buffer)

    # Extract face embedding
    from ai.face_engine import get_face_embedding
    import json
    embedding = get_face_embedding(file_path)
    if embedding is None:
        os.remove(file_path)
        raise HTTPException(status_code=400, detail="No face detected. Upload clear selfie.")

    # Store embedding in DB
    from .models.models import FaceEmbedding
    face_row = db.query(FaceEmbedding).filter(FaceEmbedding.user_id == user_id).first()
    if face_row:
        face_row.embedding = json.dumps(embedding)
    else:
        face_row = FaceEmbedding(user_id=user_id, embedding=json.dumps(embedding))
        db.add(face_row)
    db.commit()

    # Upsert profile
    from models import StudentProfile
    profile = db.query(StudentProfile).filter(StudentProfile.user_id == user_id).first()
    if profile:
        profile.usn = usn
        profile.class_id = class_id
        profile.profile_photo = file_path
    else:
        profile = StudentProfile(user_id=user_id, usn=usn, class_id=class_id, profile_photo=file_path)
        db.add(profile)
    db.commit()
    db.refresh(profile)
    return {"message": "Student profile updated successfully", "photo_url": f"/uploads/profiles/{file_name}"}

@router.get("/me/{user_id}")
def get_student_profile(user_id: int, db: Session = Depends(get_db)):
    from models import StudentProfile, Department
    profile = db.query(StudentProfile).filter(StudentProfile.user_id == user_id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    class_obj = db.query(Class).filter(Class.id == profile.class_id).first()
    dept = db.query(Department).filter(Department.id == class_obj.department_id).first() if class_obj else None
    user = db.query(User).filter(User.id == user_id).first()
    return {
        "profile": profile,
        "class": class_obj,
        "department": dept,
        "student_name": user.name if user else None
    }
