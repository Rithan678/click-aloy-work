from database import get_connection
from utils import hash_password

try:
    db = get_connection()
    cursor = db.cursor()
    
    name = "Staff Member"
    email = "staff@clickaloy.com"
    password = hash_password("staff123")
    role_id = 2 # Staff
    is_approved = 1
    
    cursor.execute(
        "INSERT INTO users (name, email, password, role_id, is_approved) VALUES (%s, %s, %s, %s, %s)",
        (name, email, password, role_id, is_approved)
    )
    db.commit()
    print("Staff user created successfully")
    
    cursor.close()
    db.close()
except Exception as e:
    print("Error creating staff user:", e)
