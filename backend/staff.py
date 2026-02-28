from fastapi import APIRouter, HTTPException
from .database import get_db
from sqlalchemy.orm import Session
from fastapi import Depends
from .models import User

router = APIRouter(prefix="/staff", tags=["staff"])

@router.get("")
def list_staff(db: Session = Depends(get_db)):
    # role_id = 2 is for staff
    return db.query(User).filter(User.role_id == 2, User.is_approved == 1).all()

@router.post("/assign-guide")
def assign_guide(class_id: int, staff_id: int, db: Session = Depends(get_db)):
    from .models import Class
    # Check if guide already exists for this class
    guide = db.query(ClassGuide).filter(ClassGuide.class_id == class_id).first()
    if guide:
        guide.staff_id = staff_id
    else:
        guide = ClassGuide(class_id=class_id, staff_id=staff_id)
        db.add(guide)
    db.commit()
    return {"message": "Class guide assigned successfully"}
