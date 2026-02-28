from database import get_connection

def fix_foreign_keys():
    db = get_connection()
    cursor = db.cursor(dictionary=True)
    
    # List of tables and their columns referencing users(id)
    # Map: table_name -> [column_names]
    references = {
        "login_logs": ["user_id"],
        "class_guides": ["staff_id"],
        "student_profiles": ["user_id"],
        "events": ["created_by"],
        "photos": ["uploaded_by", "reviewed_by"],
        "face_embeddings": ["user_id"],
        "matched_faces": ["user_id"],
        "notifications": ["user_id"]
    }
    
    try:
        # Disable foreign key checks for the session
        cursor.execute("SET FOREIGN_KEY_CHECKS = 0")
        
        for table, columns in references.items():
            print(f"Processing table: {table}")
            
            # Get existing constraints for the table
            query = f"""
                SELECT CONSTRAINT_NAME 
                FROM information_schema.KEY_COLUMN_USAGE 
                WHERE TABLE_SCHEMA = 'click_aloysius' 
                AND TABLE_NAME = '{table}' 
                AND REFERENCED_TABLE_NAME = 'users'
            """
            cursor.execute(query)
            constraints = cursor.fetchall()
            
            # Drop old constraints
            for constraint in constraints:
                name = constraint['CONSTRAINT_NAME']
                print(f"  Dropping constraint: {name}")
                cursor.execute(f"ALTER TABLE {table} DROP FOREIGN KEY {name}")
            
            # Add new constraints with ON DELETE CASCADE
            for column in columns:
                new_name = f"fk_{table}_{column}_cascade"
                print(f"  Adding constraint: {new_name} on {column}")
                cursor.execute(f"""
                    ALTER TABLE {table} 
                    ADD CONSTRAINT {new_name} 
                    FOREIGN KEY ({column}) 
                    REFERENCES users(id) 
                    ON DELETE CASCADE
                """)
        
        # Re-enable foreign key checks
        cursor.execute("SET FOREIGN_KEY_CHECKS = 1")
        db.commit()
        print("\nMigration completed successfully!")
        
    except Exception as e:
        db.rollback()
        print(f"\nError during migration: {e}")
    finally:
        cursor.close()
        db.close()

if __name__ == "__main__":
    fix_foreign_keys()
