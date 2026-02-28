
from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from sqlalchemy import text
from jose import jwt, JWTError

from .database import get_db
from .models.models import User
from .utils import verify_password, create_access_token

router = APIRouter()

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login")

@router.post("/login")
def login(username: str, password: str, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == username).first()

    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")

    if not verify_password(password, user.password):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    token = create_access_token({"sub": str(user.id)})



oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login")

SECRET_KEY = "YOUR_SECRET_KEY_CHANGE_THIS"
ALGORITHM = "HS256"

def get_current_user(token: str = Depends(oauth2_scheme)):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: int = payload.get("id")
        if user_id is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid token",
            )
        return user_id
    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token expired or invalid",
        )

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import text
from .database import get_db
from .utils import verify_password, hash_password
from .schemas import StudentRegister
from pydantic import BaseModel

router = APIRouter()

class LoginRequest(BaseModel):
    email: str
    password: str



class StaffRegisterRequest(BaseModel):
    name: str
    email: str
    password: str
    secret_code: str

@router.post("/login")
def login(req: LoginRequest, db: Session = Depends(get_db)):
    user = db.execute(
        text("SELECT * FROM users WHERE email=:email"),
        {"email": req.email}
    ).mappings().fetchone()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if not verify_password(req.password, user["password"]):
        raise HTTPException(status_code=401, detail="Wrong password")
    if not user["is_approved"]:
        raise HTTPException(status_code=403, detail="Account not approved")
    return {
        "message": "Login successful",
        "role": user["role_id"],
        "user_id": user["id"],
        "profile_completed": bool(user["profile_completed"]),
        "name": user["name"]
    }

from fastapi import Form, File, UploadFile
import os, uuid, json
from .models.models import StudentProfile, FaceEmbedding
from backend.ai.face_engine import get_face_embedding

@router.post("/register")
async def register_student(
    name: str = Form(...),
    email: str = Form(...),
    password: str = Form(...),
    usn: str = Form(...),
    selfie: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    # Check if email already exists
    existing = db.query(User).filter(User.email == email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    hashed = hash_password(password)
    # 1️⃣ Create USER
    new_user = User(
        name=name,
        email=email,
        password=hashed,
        role_id=3,  # Student
        is_approved=True,
        profile_completed=False
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    # 2️⃣ Create STUDENT PROFILE
    student = StudentProfile(
        user_id=new_user.id,
        usn=usn
    )
    db.add(student)
    db.commit()
    db.refresh(student)

    # 3️⃣ Save SELFIE FILE
    os.makedirs("uploads/selfies", exist_ok=True)
    filename = f"{uuid.uuid4().hex}_{selfie.filename}"
    filepath = f"uploads/selfies/{filename}"
    with open(filepath, "wb") as buffer:
        buffer.write(await selfie.read())

    # 4️⃣ Generate FACE EMBEDDING
    embedding = get_face_embedding(filepath)
    if embedding is None:
        os.remove(filepath)
        raise HTTPException(status_code=400, detail="No face detected")

    # 5️⃣ Store FACE EMBEDDING
    face = FaceEmbedding(
        user_id=new_user.id,
        embedding=json.dumps(embedding)
    )
    db.add(face)
    db.commit()

    return {"message": "Student registered successfully"}

@router.post("/register/staff")
def register_staff(req: StaffRegisterRequest, db: Session = Depends(get_db)):
    if req.secret_code != "ALOY2026":
        raise HTTPException(status_code=403, detail="Invalid secret code")
    # Check if email already exists
    existing = db.execute(
        text("SELECT id FROM users WHERE email=:email"),
        {"email": req.email}
    ).fetchone()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    hashed = hash_password(req.password)
    db.execute(
        text("INSERT INTO users (name, email, password, role_id, is_approved, profile_completed) VALUES (:name, :email, :password, :role_id, :approved, :completed)"),
        {"name": req.name, "email": req.email, "password": hashed, "role_id": 2, "approved": True, "completed": True}
    )
    db.commit()
    return {"message": "Staff registered successfully"}
