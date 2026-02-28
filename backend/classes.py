from .models import Classes, Department, User
from fastapi import APIRouter, HTTPException
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from .database import get_db
from .models import Classes, Department, User
router = APIRouter(prefix="/classes", tags=["classes"])

@router.post("")
def create_class(dept_id: int, year: str, semester: str, section: str, db: Session = Depends(get_db)):
    new_class = Classes(department_id=dept_id, year=year, semester=semester, section=section)
    db.add(new_class)
    db.commit()
    db.refresh(new_class)
    return {"message": "Class created", "id": new_class.id}

@router.get("")
def list_classes(db: Session = Depends(get_db)):
    return db.query(Classes).all()

@router.delete("/{class_id}")
def delete_class(class_id: int, db: Session = Depends(get_db)):
    class_obj = db.query(Classes).filter(Classes.id == class_id).first()
    if not class_obj:
        raise HTTPException(status_code=404, detail="Class not found")
    db.delete(class_obj)
    db.commit()
    return {"message": "Class deleted"}
