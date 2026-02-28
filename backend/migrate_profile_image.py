from database import get_connection

try:
    db = get_connection()
    cursor = db.cursor()
    
    # Check if column already exists
    cursor.execute("SHOW COLUMNS FROM users LIKE 'profile_image'")
    result = cursor.fetchone()
    
    if not result:
        print("Adding profile_image column to users table...")
        cursor.execute("ALTER TABLE users ADD COLUMN profile_image VARCHAR(255) NULL")
        db.commit()
        print("Migration successful")
    else:
        print("profile_image column already exists")
    
    cursor.close()
    db.close()
except Exception as e:
    print("Error during migration:", e)
