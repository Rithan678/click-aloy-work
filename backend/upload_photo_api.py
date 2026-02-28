from fastapi import APIRouter, UploadFile, File, Form, HTTPException
import shutil, os
from database import get_connection

router = APIRouter(prefix="/students", tags=["Students"])

@router.post("/upload-photo")
def upload_photo(event_id:int = Form(...),
                 student_id:int = Form(...),
                 file:UploadFile = File(...)):

    db = get_connection()
    cursor = db.cursor()

    # 🔒 CHECK PERMISSION
    cursor.execute("""
        SELECT id FROM event_students
        WHERE event_id=%s AND student_id=%s
    """,(event_id,student_id))

    allowed = cursor.fetchone()

    if not allowed:
        raise HTTPException(status_code=403,detail="Not allowed to upload to this event")

    # Save file
    folder = f"uploads/events/{event_id}"
    os.makedirs(folder,exist_ok=True)

    file_location = f"{folder}/{file.filename}"
    with open(file_location,"wb") as buffer:
        shutil.copyfileobj(file.file,buffer)

    # Insert DB
    cursor.execute("""
        INSERT INTO photos(event_id,uploaded_by,file_path)
        VALUES(%s,%s,%s)
    """,(event_id,student_id,file_location))
    db.commit()

    return {"message":"Uploaded successfully, waiting for approval"}
