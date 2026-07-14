import logging
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker, declarative_base
from sqlalchemy.ext.declarative import declared_attr
from sqlalchemy.engine.url import make_url
from typing import Generator
from app.config import settings

logger = logging.getLogger("debrief.db")

def ensure_database_exists(db_url: str):
    url = make_url(db_url)
    db_name = url.database
    if not db_name:
        return
        
    postgres_url = url.set(database="postgres")
    temp_engine = create_engine(postgres_url, isolation_level="AUTOCOMMIT")
    
    try:
        with temp_engine.connect() as conn:
            result = conn.execute(text("SELECT 1 FROM pg_database WHERE datname = :dbname"), {"dbname": db_name}).fetchone()
            if not result:
                logger.info(f"Database '{db_name}' does not exist. Creating database...")
                conn.execute(text(f'CREATE DATABASE "{db_name}"'))
                logger.info(f"Database '{db_name}' created successfully.")
    except Exception as e:
        logger.error(f"Error checking/creating database '{db_name}': {e}")
    finally:
        temp_engine.dispose()

# Run database exist check
ensure_database_exists(settings.DATABASE_URL)

# Create engine
engine = create_engine(
    settings.DATABASE_URL,
    pool_pre_ping=True,
    pool_size=10,
    max_overflow=20
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

class CustomBase:
    @declared_attr
    def __tablename__(cls) -> str:
        return cls.__name__.lower() + "s"

Base = declarative_base(cls=CustomBase)

def get_db() -> Generator:
    """
    Database session dependency to be used in FastAPI endpoints.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
