
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import os
from .database import get_db
from .models import Photo
from pydantic import BaseModel
from typing import List

# ALWAYS create router first
router = APIRouter(prefix="/photos", tags=["Photos"])

UPLOAD_DIR = "uploads/events"
# ---------------- PUBLISH PHOTOS FOR EVENT ----------------
@router.post("/publish/{event_id}")
def publish_event_photos(event_id: int, db: Session = Depends(get_db)):
    photos = db.query(Photo).filter(Photo.event_id == event_id).all()
    for photo in photos:
        photo.is_published = 1
    db.commit()
    return {"message": "Photos published successfully"}

# Request model for bulk delete
class BulkDeleteRequest(BaseModel):
    photo_ids: List[int]

# ---------------- DELETE MULTIPLE PHOTOS ----------------
@router.post("/bulk-delete")
def bulk_delete_photos(request: BulkDeleteRequest, db: Session = Depends(get_db)):
    deleted = 0
    for pid in request.photo_ids:
        photo = db.query(Photo).filter(Photo.id == pid).first()
        if photo:
            if photo.file_path and os.path.exists(photo.file_path):
                os.remove(photo.file_path)
            db.delete(photo)
            deleted += 1
    db.commit()
    return {"deleted": deleted}


# ---------------- DELETE SINGLE PHOTO ----------------
@router.delete("/{photo_id}")
def delete_single_photo(photo_id: int, db: Session = Depends(get_db)):
    photo = db.query(Photo).filter(Photo.id == photo_id).first()

    if not photo:
        raise HTTPException(status_code=404, detail="Photo not found")

    if photo.file_path and os.path.exists(photo.file_path):
        os.remove(photo.file_path)

    db.delete(photo)
    db.commit()

    return {"message": "Photo deleted"}
