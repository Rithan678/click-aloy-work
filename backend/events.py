from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, Body, BackgroundTasks
from sqlalchemy.orm import Session
from sqlalchemy import text, func, or_
import os, shutil, uuid
from PIL import Image
import pillow_heif
pillow_heif.register_heif_opener()
from .database import get_db
from .models import Event, Photo, User, PhotoMatch
from .models.models import Photo as PhotoModel, User as UserModel
from .schemas import AddParticipant, EventCreate
from pydantic import BaseModel
from datetime import date as dt_date, datetime as dt_datetime, datetime, date
from typing import Optional

router = APIRouter(prefix="/events", tags=["Events"])

@router.get("/my-photos/{student_id}")
def get_all_my_photos(student_id: int, db: Session = Depends(get_db)):
    matches = (
        db.query(Photo, Event)
        .join(PhotoMatch, Photo.id == PhotoMatch.photo_id)
        .join(Event, Photo.event_id == Event.id)
        .filter(PhotoMatch.student_id == student_id, Event.published == True, Photo.status == "approved")
        .all()
    )
    result = []
    for photo, event in matches:
        result.append({
            "photo_id": photo.id,
            "image_url": photo.file_path,
            "event_id": event.id,
            "event_title": event.title,
            "event_date": event.date,
            "student_id": student_id
        })
    return result

@router.get("/home-feed")
def get_home_feed(db: Session = Depends(get_db)):
    today = date.today()
    now = datetime.utcnow()

    # UPCOMING EVENTS (NOT published yet)
    upcoming = db.query(Event).filter(
        Event.date > today,
        Event.published == False
    ).order_by(Event.date.asc()).all()

    # ONGOING UPLOAD EVENTS (still collecting photos)
    ongoing = db.query(Event).filter(
        Event.date <= today,
        Event.upload_deadline >= now,
        Event.published == False
    ).order_by(Event.date.asc()).all()

    # PUBLISHED EVENTS (gallery visible)
    published = db.query(Event).filter(
        Event.published == True
    ).order_by(Event.date.desc()).all()

    def serialize(event):
        return {
            "id": event.id,
            "title": event.title,
            "description": getattr(event, "description", None),
            "date": getattr(event, "date", None),
            "upload_deadline": getattr(event, "upload_deadline", None),
            "cover_image": getattr(event, "cover_image", None),
            "published": getattr(event, "published", None),
        }

    return {
        "upcoming": [serialize(e) for e in upcoming] if upcoming else [],
        "ongoing": [serialize(e) for e in ongoing] if ongoing else [],
        "published": [serialize(e) for e in published] if published else [],
        "message": "No upcoming events" if not upcoming else None
    }

import os, shutil, uuid
from PIL import Image
import pillow_heif
pillow_heif.register_heif_opener()
from .database import get_db
from .models import Event, Photo, User, PhotoMatch
from .models.models import Photo as PhotoModel, User as UserModel
from .schemas import AddParticipant, EventCreate
from pydantic import BaseModel
from datetime import date as dt_date, datetime as dt_datetime, datetime
from typing import Optional

# Pending uploads for an event
@router.get("/{event_id}/pending")
def get_pending_uploads(event_id: int, db: Session = Depends(get_db)):
    pending_photos = (
        db.query(PhotoModel)
        .join(UserModel, PhotoModel.uploaded_by == UserModel.id)
        .filter(PhotoModel.event_id == event_id)
        .filter(PhotoModel.status == "pending")
        .all()
    )

    return {
        "pending_photos": [
            {
                "photo_id": photo.id,
                "file_path": photo.file_path,
                "uploaded_by": photo.uploaded_by,
                "student_name": photo.user.name,
                "status": photo.status
            }
            for photo in pending_photos
        ]
    }

# Staff review events (created by them)
@router.get("/staff/{staff_id}/review-events")
def get_staff_review_events(staff_id: int, db: Session = Depends(get_db)):
    events = db.query(Event).filter(Event.created_by == staff_id).all()
    return events

# All Published Events Feed API
@router.get("/published")
def get_all_published_events(db: Session = Depends(get_db)):
    events = db.execute(text("""
        SELECT id, title, description, date, upload_deadline, cover_image
        FROM events
        WHERE published = 1
        ORDER BY date DESC
    """)).fetchall()
    return {
        "events": [
            {
                "id": e.id,
                "title": e.title,
                "description": e.description,
                "date": e.date,
                "upload_deadline": e.upload_deadline,
                "cover_image": e.cover_image
            }
            for e in events
        ]
    }


# Student Events API
@router.get("/student/{student_id}")
def get_student_events(student_id: int, db: Session = Depends(get_db)):
    public_events = db.execute(text("""
        SELECT id, title, description, date, cover_image, published
        FROM events
        WHERE published = 1
        ORDER BY date DESC
    """)).mappings().all()

    assigned_events = db.execute(text("""
        SELECT e.id, e.title, e.description, e.date, e.cover_image, e.published
        FROM events e
        JOIN event_students es ON e.id = es.event_id
        WHERE es.student_id = :student_id
        ORDER BY e.date DESC
    """), {"student_id": student_id}).mappings().all()

    return {
        "public_events": public_events,
        "assigned_events": assigned_events
    }

# ---------------- REVIEW PANEL ENDPOINTS ----------------



# List all events staff can review (created by them only)
@router.get("/staff/{user_id}/review")
def get_staff_review_events(user_id: int, db: Session = Depends(get_db)):
    events = db.query(Event).filter(Event.created_by == user_id).all()
    return [
        {
            "id": e.id,
            "title": e.title,
            "description": e.description,
            "date": e.date,
            "upload_deadline": e.upload_deadline,
            "cover_image": e.cover_image,
            "published": e.published
        }
        for e in events
    ]

# Approve or reject a photo upload
class ReviewPhotoRequest(BaseModel):
    photo_id: int
    action: str  # 'approve' or 'reject'



@router.put("/photos/{photo_id}/reject")
def reject_photo(photo_id: int, db: Session = Depends(get_db)):
    photo = db.query(Photo).filter(Photo.id == photo_id).first()
    if not photo:
        raise HTTPException(status_code=404, detail="Photo not found")
    photo.status = "rejected"
    db.commit()
    return {"message": "Photo rejected"}

from datetime import datetime, timezone

# Unified event status engine
def get_event_status(event):
    now = datetime.now()

    # No deadline -> draft (cannot upload)
    if not event.upload_deadline:
        return "draft"

    # If current time is before or equal to deadline -> upload allowed
    if now <= event.upload_deadline:
        return "upload_open"

    # After deadline -> review phase (uploads blocked)
    return "review"

# ---------------- STUDENT JOIN EVENT ----------------

# STUDENT JOIN EVENT
@router.post("/join/{event_id}/{student_id}")
def join_event(event_id: int, student_id: int, db: Session = Depends(get_db)):
    db.execute(
        text("""
            INSERT IGNORE INTO event_students (event_id, student_id)
            VALUES (:event_id, :student_id)
        """),
        {"event_id": event_id, "student_id": student_id}
    )
    db.commit()
    return {"message": "Joined event"}

# PUBLIC EVENTS (for students)
@router.get("/public")
def get_public_events(db: Session = Depends(get_db)):
    events = db.query(Event).order_by(Event.date.desc()).all()
    result = []
    for event in events:
        result.append({
            "id": event.id,
            "title": event.title,
            "description": event.description,
            "date": event.date,
            "upload_deadline": event.upload_deadline,
            "cover_image": event.cover_image,
            "status": get_event_status(event)
        })
    return result
# ================= STAFF EVENTS =================
@router.get("/staff/{staff_id}")
def get_staff_events(staff_id: int, db: Session = Depends(get_db)):
    events = (
        db.query(Event)
        .filter(Event.created_by == staff_id)
        .order_by(Event.date.desc())
        .all()
    )
    result = []
    for event in events:
        result.append({
            "id": event.id,
            "title": event.title,
            "description": event.description,
            "date": event.date,
            "upload_deadline": event.upload_deadline,
            "cover_image": event.cover_image,
            "status": get_event_status(event)
        })
    return result


# ---------------- CREATE EVENT ----------------



from datetime import datetime

@router.post("/create")
async def create_event(
    title: str = Form(...),
    description: str = Form(...),
    date: str = Form(...),
    upload_deadline: str = Form(None),
    deadline: str = Form(None),
    image: UploadFile = File(...),
    staff_id: int = None,
    db: Session = Depends(get_db)
):
    # Accept either 'upload_deadline' or 'deadline' from frontend
    actual_deadline = upload_deadline or deadline
    if not actual_deadline:
        raise HTTPException(status_code=422, detail="Deadline not provided by frontend")

    parsed_event_date = datetime.strptime(date, "%Y-%m-%d").date()
    parsed_deadline = datetime.strptime(actual_deadline, "%Y-%m-%dT%H:%M")

    # Step 1: Create event without image
    new_event = Event(
        title=title,
        description=description,
        date=parsed_event_date,
        upload_deadline=parsed_deadline,
        cover_image="",  # placeholder
        created_by=staff_id
    )
    db.add(new_event)
    db.commit()
    db.refresh(new_event)

    # Step 2: Create folder uploads/events/<event_id>/
    event_folder = f"uploads/events/{new_event.id}"
    os.makedirs(event_folder, exist_ok=True)

    # Step 3: Save image inside event folder
    file_path = f"{event_folder}/{image.filename}"
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(image.file, buffer)

    # Step 4: Update DB path
    new_event.cover_image = file_path
    db.commit()
    db.refresh(new_event)

    return {"message": "Event created", "id": new_event.id}

UPLOAD_DIR = "uploads/events"
os.makedirs(UPLOAD_DIR, exist_ok=True)

# Delete Event API
@router.delete("/delete/{event_id}")
def delete_event(event_id: int, db: Session = Depends(get_db)):
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    db.delete(event)
    db.commit()
    folder = f"uploads/events/{event_id}"
    if os.path.exists(folder):
        shutil.rmtree(folder)
    return {"message": "Event deleted"}

# Update Event API

# Correct UpdateEvent schema for proper types
class UpdateEvent(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    date: Optional[dt_date] = None
    upload_deadline: Optional[dt_datetime] = None


# Correct update logic for Event
@router.put("/update/{event_id}")
def update_event(event_id: int, data: UpdateEvent, db: Session = Depends(get_db)):
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    if data.title is not None:
        event.title = data.title
    if data.description is not None:
        event.description = data.description
    if data.date is not None:
        event.date = data.date
    if data.upload_deadline is not None:
        event.upload_deadline = data.upload_deadline
    db.commit()
    db.refresh(event)
    return {"message": "Event updated", "date": event.date, "upload_deadline": event.upload_deadline}


# ---------------- PUBLISH EVENT & GALLERY ENDPOINTS ----------------

# Publish/unpublish an event (toggle published status)

# Use Pydantic model for publish request
from pydantic import BaseModel


class PublishRequest(BaseModel):
    publish: bool

from fastapi import Body
@router.post("/{event_id}/publish")
def publish_event(event_id: int, data: PublishRequest = Body(...), db: Session = Depends(get_db)):
    print("PUBLISH BODY RECEIVED:", data)
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")

    # 1️⃣ publish event
    event.published = data.publish

    # 2️⃣ approve all remaining pending photos
    if data.publish:
        db.query(Photo).filter(
            Photo.event_id == event_id,
            Photo.status == "pending"
        ).update({"status": "approved"}, synchronize_session=False)

    db.commit()
    return {"message": "Event published and photos approved" if data.publish else "Event unpublished"}

# Get gallery of approved photos for an event (only if published)
@router.get("/{event_id}/gallery")
def get_event_gallery(event_id: int, db: Session = Depends(get_db)):
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event or not getattr(event, 'published', False):
        raise HTTPException(status_code=403, detail="Event not published")
    photos = db.query(Photo).filter(Photo.event_id == event_id, Photo.status == "approved").all()
    result = []
    for photo in photos:
        student = db.query(User).filter(User.id == photo.uploaded_by).first()
        result.append({
            "photo_id": photo.id,
            "file_path": photo.file_path,
            "uploaded_by": photo.uploaded_by,
            "student_name": student.name if student else None
        })
    return {"gallery": result}

# 1️⃣ UPLOAD (MOST SPECIFIC FIRST)
@router.post("/{event_id}/upload")
async def upload_photos(
    event_id: int,
    student_id: int = Form(...),
    files: list[UploadFile] = File(...),
    db: Session = Depends(get_db),
    background_tasks: BackgroundTasks = None
):
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")

    upload_dir = f"uploads/events/{event_id}"
    os.makedirs(upload_dir, exist_ok=True)
    uploaded = []
    from backend.ai.face_engine import match_faces_to_students
    photo_ids_and_paths = []
    for file in files:
        original_name = file.filename.lower()
        unique = uuid.uuid4().hex

        # Convert HEIC/HEIF -> JPG
        if original_name.endswith(".heic") or file.content_type in ["image/heic", "image/heif"]:
            temp_path = os.path.join(upload_dir, f"{unique}.heic")
            with open(temp_path, "wb") as buffer:
                shutil.copyfileobj(file.file, buffer)

            image = Image.open(temp_path).convert("RGB")
            filename = f"{unique}.jpg"
            file_path = os.path.join(upload_dir, filename)
            image.save(file_path, "JPEG", quality=90)
            os.remove(temp_path)
        else:
            filename = f"{unique}_{file.filename}"
            file_path = os.path.join(upload_dir, filename)
            with open(file_path, "wb") as buffer:
                shutil.copyfileobj(file.file, buffer)
        photo = Photo(
            event_id=event_id,
            uploaded_by=student_id,
            file_path=file_path,
            status="pending"
        )
        db.add(photo)
        db.flush()  # get photo.id before commit
        photo_ids_and_paths.append((photo.id, file_path))
        uploaded.append(filename)
    db.commit()
    # Run face recognition in background after commit
    for pid, path in photo_ids_and_paths:
        background_tasks.add_task(match_faces_to_students, pid, path)
    return {"uploaded": uploaded}
