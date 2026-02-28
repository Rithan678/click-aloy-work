
from fastapi import FastAPI, Request
from .database import Base, engine
from .models import models

app = FastAPI()

# Create all tables
Base.metadata.create_all(bind=engine)
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from backend.auth import router as auth_router
from .departments import router as dept_router
from .classes import router as class_router
from .staff import router as staff_router
from .students import router as student_router
from .profile import router as profile_router
from .events import router as events_router
from .photos import router as photos_router


app = FastAPI()

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve uploaded files
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
UPLOAD_DIR = os.path.join(BASE_DIR, "uploads")
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

# Routers
app.include_router(auth_router, prefix="/auth", tags=["Auth"])
app.include_router(dept_router)
app.include_router(class_router)
app.include_router(staff_router)
app.include_router(student_router)
app.include_router(profile_router)
app.include_router(events_router)
app.include_router(photos_router)

from .list_event_images import router as list_event_images_router
app.include_router(list_event_images_router)

# Validation error printer
@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    print("\n========== REAL 422 ERROR ==========")
    print(exc.errors())
    print("====================================\n")
    return JSONResponse(status_code=422, content={"detail": exc.errors()})


 
from fastapi.responses import JSONResponse

from .auth import router as auth_router
from .departments import router as dept_router
from .classes import router as class_router
from .staff import router as staff_router
from .students import router as student_router
from .profile import router as profile_router
from .events import router as events_router
from .photos import router as photos_router

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

app.include_router(auth_router)
app.include_router(dept_router)
app.include_router(class_router)
app.include_router(staff_router)
app.include_router(student_router)
app.include_router(profile_router)
app.include_router(events_router)
app.include_router(photos_router)

@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    print("\n========== VALIDATION ERROR ==========")
    print(exc.errors())
    print("=====================================\n")
    return JSONResponse(status_code=422, content={"detail": exc.errors()})
