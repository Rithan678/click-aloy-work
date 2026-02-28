from database import get_connection
from utils import hash_password

try:
    db = get_connection()
    cursor = db.cursor()
    
    name = "Test Student"
    email = "student@clickaloy.com"
    password = hash_password("student123")
    role_id = 3 # Student
    is_approved = 1
    
    cursor.execute(
        "INSERT INTO users (name, email, password, role_id, is_approved) VALUES (%s, %s, %s, %s, %s)",
        (name, email, password, role_id, is_approved)
    )
    db.commit()
    print("Student user created successfully")
    
    cursor.close()
    db.close()
except Exception as e:
    print("Error creating student user:", e)
