from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

# change password if needed
DATABASE_URL = "mysql+pymysql://root:@localhost:3307/click_aloysius"

engine = create_engine(DATABASE_URL, pool_pre_ping=True)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

Base = declarative_base()

# 🔥 THIS is what FastAPI needs
def get_db():

    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Ensure all tables are created
from .db_base import Base
Base.metadata.create_all(bind=engine)
