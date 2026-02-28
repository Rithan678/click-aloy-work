
from pydantic import BaseModel
from typing import Optional
from datetime import datetime

# Used when staff adds a student to an event by USN
class AddParticipant(BaseModel):
	event_id: int
	usn: str

# ---------- AUTH ----------
class StudentRegister(BaseModel):
	name: str
	email: str
	password: str
	usn: str
	semester: int


# ---------- EVENTS ----------
class EventCreate(BaseModel):
	title: str
	description: Optional[str] = None
	date: Optional[str] = None


class EventOut(BaseModel):
	id: int
	title: str
	description: Optional[str]
	created_by: int
	date: Optional[str]
	upload_deadline: Optional[str]
	cover_image: Optional[str]

	class Config:
		from_attributes = True


# ---------- PHOTOS ----------
class PhotoOut(BaseModel):
	id: int
	file_path: str
	uploaded_by: int
	status: str
	is_published: bool

	class Config:
		from_attributes = True
# EventCreate schema for event creation
from datetime import date

class EventCreate(BaseModel):
	title: str
	description: str = ""
	event_date: date
	upload_deadline: date




from pydantic import BaseModel
from typing import Optional
from datetime import datetime, date

# ---------- AUTH ----------

class StudentRegister(BaseModel):
	name: str
	email: str
	usn: str
	password: str


# ---------- EVENTS ----------

class EventCreate(BaseModel):
	title: str
	description: str
	date: date
