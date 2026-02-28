from backend.database import Base
from sqlalchemy.orm import Session
from backend.models.models import FaceEmbedding, PhotoMatch
from backend.database import SessionLocal

def match_faces_to_students(photo_id: int, image_path: str):
    db: Session = SessionLocal()

    # get faces from uploaded image
    photo_embeddings = get_all_embeddings(image_path)
    if not photo_embeddings:
        db.close()
        return

    # get all registered student embeddings
    students = db.query(FaceEmbedding).all()

    for face_emb in photo_embeddings:
        best_match = None
        best_score = 0
        for student in students:
            # student.embedding is stored as JSON string
            import json
            student_emb = json.loads(student.embedding)
            same, score = is_same_person(face_emb, student_emb)
            print("Comparing with student", student.user_id, "score:", score)
            if same and score > best_score:
                best_score = score
                best_match = student
        if best_match and best_score > 0.45:
            match = PhotoMatch(
                photo_id=photo_id,
                student_id=best_match.user_id,
                confidence=best_score
            )
            db.add(match)

    db.commit()
    db.close()
from numpy.linalg import norm

def cosine_similarity(a, b):
    a = np.array(a)
    b = np.array(b)
    return np.dot(a, b) / (norm(a) * norm(b))

def is_same_person(embedding1, embedding2, threshold=0.45):
    score = cosine_similarity(embedding1, embedding2)
    return score > threshold, float(score)

import insightface
import cv2
import numpy as np

# Load model once (VERY IMPORTANT — global)
app = insightface.app.FaceAnalysis(name="buffalo_l")
app.prepare(ctx_id=0)  # CPU

def get_face_embedding(image_path: str):
    """Return single face embedding (used during signup/login)"""
    embeddings = get_all_embeddings(image_path)
    if not embeddings:
        return None
    return embeddings[0]

def get_all_embeddings(image_path: str):
    img = cv2.imread(image_path)
    if img is None:
        print("IMAGE FAILED TO LOAD:", image_path)
        return []

    faces = app.get(img)
    print("FACES FOUND:", len(faces), "in", image_path)

    embeddings = []
    for face in faces:
        embeddings.append(face.embedding.tolist())
    return embeddings
