from database import get_connection

try:
    db = get_connection()
    cursor = db.cursor(dictionary=True)
    cursor.execute("SELECT * FROM users")
    users = cursor.fetchall()
    print("Users found:", users)
    cursor.close()
    db.close()
except Exception as e:
    print("Error connecting to database:", e)
