from database import get_connection

try:
    db = get_connection()
    cursor = db.cursor()
    
    # Check if column already exists
    cursor.execute("SHOW COLUMNS FROM users LIKE 'profile_completed'")
    result = cursor.fetchone()
    
    if not result:
        print("Adding profile_completed column to users table...")
        cursor.execute("ALTER TABLE users ADD COLUMN profile_completed BOOLEAN DEFAULT FALSE")
        
        # Set existing Admin and Staff to TRUE
        print("Setting profile_completed = TRUE for Admin and Staff...")
        cursor.execute("UPDATE users SET profile_completed = TRUE WHERE role_id IN (1, 2)")
        
        db.commit()
        print("Migration successful")
    else:
        print("profile_completed column already exists")
    
    cursor.close()
    db.close()
except Exception as e:
    print("Error during migration:", e)
