
from backend.database import Base
from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, Text, Date, Boolean
from sqlalchemy.orm import relationship

# ---------------- PHOTO MATCHES ----------------
class PhotoMatch(Base):
	__tablename__ = "photo_matches"

	id = Column(Integer, primary_key=True, index=True)
	photo_id = Column(Integer, ForeignKey("photos.id"))
	student_id = Column(Integer, ForeignKey("users.id"))
	confidence = Column(String(32))  # Store as string for now, or use Float if preferred

# ---------------- FACE EMBEDDING ----------------
class FaceEmbedding(Base):
    __tablename__ = "face_embeddings"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True)
    embedding = Column(Text)  # Store as JSON string
import datetime

# ---------------- USER ----------------
class User(Base):
	__tablename__ = "users"

	id = Column(Integer, primary_key=True, index=True)
	name = Column(String(100))
	email = Column(String(100), unique=True, index=True)
	password = Column(String(255))
	role_id = Column(Integer)
	is_approved = Column(Integer)
	profile_completed = Column(Integer)

	photos = relationship("Photo", back_populates="user")


# ---------------- STUDENT PROFILE ----------------
class StudentProfile(Base):
	__tablename__ = "student_profiles"

	id = Column(Integer, primary_key=True)
	user_id = Column(Integer, ForeignKey("users.id"), unique=True)
	usn = Column(String(50), unique=True, index=True)


# ---------------- STAFF PROFILE ----------------
class StaffProfile(Base):
	__tablename__ = "staff_profiles"

	id = Column(Integer, primary_key=True)
	user_id = Column(Integer, ForeignKey("users.id"), unique=True)


# ---------------- DEPARTMENT ----------------
class Department(Base):
	__tablename__ = "departments"

	id = Column(Integer, primary_key=True, index=True)
	name = Column(String(100), unique=True, nullable=False)


# ---------------- CLASSES ----------------
class Classes(Base):
	__tablename__ = "classes"

	id = Column(Integer, primary_key=True, index=True)
	department_id = Column(Integer, ForeignKey("departments.id"))
	year = Column(String(10))
	semester = Column(String(10))
	section = Column(String(10))


# ---------------- EVENT ----------------
class Event(Base):
	__tablename__ = "events"

	id = Column(Integer, primary_key=True, index=True)
	title = Column(String(255), nullable=False)
	description = Column(Text)
	created_by = Column(Integer, ForeignKey("users.id"))
	date = Column(Date, nullable=False)
	upload_deadline = Column(DateTime, nullable=True)
	cover_image = Column(String(255))
	published = Column(Boolean, default=False)


# ---------------- PHOTO ----------------
class Photo(Base):
	__tablename__ = "photos"

	id = Column(Integer, primary_key=True, index=True)
	event_id = Column(Integer, ForeignKey("events.id"))
	uploaded_by = Column(Integer, ForeignKey("users.id"))
	file_path = Column(String(255))
	status = Column(String(50), default="pending")
	uploaded_at = Column(DateTime, default=datetime.datetime.utcnow)

	user = relationship("User", back_populates="photos")
