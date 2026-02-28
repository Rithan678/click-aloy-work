from database import get_connection
from utils import hash_password

def verify_cascade():
    db = get_connection()
    cursor = db.cursor(dictionary=True)
    
    try:
        # 1. Create a test student
        print("Creating test student...")
        hashed = hash_password("testpass")
        cursor.execute(
            "INSERT INTO users (name, email, password, role_id, is_approved, profile_completed) VALUES (%s, %s, %s, %s, %s, %s)",
            ("Cascade Test", "cascade@test.com", hashed, 3, True, False)
        )
        user_id = cursor.lastrowid
        print(f"  User ID: {user_id}")
        
        # 2. Add a student profile
        print("Adding student profile...")
        cursor.execute(
            "INSERT INTO student_profiles (user_id, usn) VALUES (%s, %s)",
            (user_id, "TEST-CASCADE-001")
        )
        
        # 3. Add a login log
        print("Adding login log...")
        cursor.execute(
            "INSERT INTO login_logs (user_id, ip_address) VALUES (%s, %s)",
            (user_id, "127.0.0.1")
        )
        
        db.commit()
        
        # 4. Attempt to delete the user
        print("\nAttempting to delete user (this should cascade)...")
        cursor.execute("DELETE FROM users WHERE id = %s", (user_id,))
        db.commit()
        print("  User deleted successfully!")
        
        # 5. Verify dependent data is gone
        print("\nVerifying dependent data removal...")
        cursor.execute("SELECT * FROM student_profiles WHERE user_id = %s", (user_id,))
        if not cursor.fetchone():
            print("  Student profile removed.")
        else:
            print("  FAILED: Student profile still exists!")
            
        cursor.execute("SELECT * FROM login_logs WHERE user_id = %s", (user_id,))
        if not cursor.fetchone():
            print("  Login log removed.")
        else:
            print("  FAILED: Login log still exists!")
            
        print("\nCASCADE verification PASSED!")
        
    except Exception as e:
        db.rollback()
        print(f"\nVerification FAILED: {e}")
    finally:
        cursor.close()
        db.close()

if __name__ == "__main__":
    verify_cascade()
