from fastapi import APIRouter
import os

router = APIRouter(prefix="/uploads/events", tags=["Uploads"])

@router.get("/list")
def list_event_images():
    folder = os.path.join(os.getcwd(), "uploads", "events")
    files = []
    for fname in os.listdir(folder):
        fpath = os.path.join(folder, fname)
        if os.path.isfile(fpath):
            files.append(fname)
    return {"images": files}
