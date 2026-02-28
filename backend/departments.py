from fastapi import APIRouter, HTTPException
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from .database import get_db
from .models import Department

router = APIRouter(prefix="/departments", tags=["departments"])

@router.post("")
def create_department(name: str):
    def create_department(name: str, db: Session = Depends(get_db)):
        dept = Department(dept_name=name)
        db.add(dept)
        db.commit()
        db.refresh(dept)
        return {"message": "Department created", "id": dept.id}

@router.get("")
def list_departments():
    def list_departments(db: Session = Depends(get_db)):
        return db.query(Department).all()

@router.delete("/{dept_id}")
def delete_department(dept_id: int):
    def delete_department(dept_id: int, db: Session = Depends(get_db)):
        dept = db.query(Department).filter(Department.id == dept_id).first()
        if not dept:
            raise HTTPException(status_code=404, detail="Department not found")
        db.delete(dept)
        db.commit()
        return {"message": "Department deleted"}
