import logging
from fastapi import FastAPI, Request, status, HTTPException
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from fastapi.exceptions import RequestValidationError
from app.config import settings
from app.api.auth import router as auth_router
from app.api.interviews import router as interviews_router
from app.api.concepts import router as concepts_router
from app.api.billing import router as billing_router

# Setup Logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
    handlers=[
        logging.StreamHandler()
    ]
)
logger = logging.getLogger("debrief")

# Create database tables automatically
from app.db.session import engine, Base
from app.db.models.user import User
from app.db.models.interview import Interview
from app.db.models.concept import Concept
from app.db.models.concept_link import ConceptLink
from app.db.models.usage_log import UsageLog
from sqlalchemy import text

try:
    logger.info("Initializing database tables...")
    Base.metadata.create_all(bind=engine)
    
    # Run dynamic column migrations if running on PostgreSQL
    with engine.begin() as conn:
        conn.execute(text('ALTER TABLE users ADD COLUMN IF NOT EXISTS name VARCHAR;'))
        conn.execute(text('ALTER TABLE users ADD COLUMN IF NOT EXISTS company VARCHAR;'))
        conn.execute(text('ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR;'))
        conn.execute(text('ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar VARCHAR;'))
        conn.execute(text('ALTER TABLE users ADD COLUMN IF NOT EXISTS gender VARCHAR;'))
        conn.execute(text('ALTER TABLE users ADD COLUMN IF NOT EXISTS dob VARCHAR;'))
        conn.execute(text('ALTER TABLE users ADD COLUMN IF NOT EXISTS weekly_digest BOOLEAN DEFAULT TRUE;'))
        conn.execute(text('ALTER TABLE users ADD COLUMN IF NOT EXISTS workspace_activity BOOLEAN DEFAULT TRUE;'))
        conn.execute(text('ALTER TABLE users ADD COLUMN IF NOT EXISTS realtime_alerts BOOLEAN DEFAULT TRUE;'))
        
        conn.execute(text('ALTER TABLE interviews ADD COLUMN IF NOT EXISTS interviewee VARCHAR;'))
        conn.execute(text('ALTER TABLE interviews ADD COLUMN IF NOT EXISTS company VARCHAR;'))
        conn.execute(text('ALTER TABLE interviews ADD COLUMN IF NOT EXISTS date VARCHAR;'))
        conn.execute(text('ALTER TABLE interviews ADD COLUMN IF NOT EXISTS duration VARCHAR;'))
        conn.execute(text('ALTER TABLE interviews ADD COLUMN IF NOT EXISTS interview_type VARCHAR;'))
        conn.execute(text('ALTER TABLE interviews ADD COLUMN IF NOT EXISTS interviewer_name VARCHAR;'))
        conn.execute(text('ALTER TABLE interviews ADD COLUMN IF NOT EXISTS summary TEXT;'))
        conn.execute(text('ALTER TABLE interviews ADD COLUMN IF NOT EXISTS sentiment VARCHAR;'))
        
    logger.info("Database tables and dynamic migrations initialized successfully.")
except Exception as e:
    logger.error(f"Error initializing database: {e}")

# Initialize FastAPI App
app = FastAPI(
    title=settings.PROJECT_NAME,
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS Configuration
# Standard credentials-enabled CORS for cookies compatibility
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Health Check
@app.get("/health", tags=["system"])
@app.get("/api/health", tags=["system"])
def health_check():
    return {"status": "ok", "app": settings.PROJECT_NAME}

# Include API Routers
app.include_router(auth_router, prefix="/api")
app.include_router(interviews_router, prefix="/api")
app.include_router(concepts_router, prefix="/api")
app.include_router(billing_router, prefix="/api")

# ---------------------------------------------------------
# GLOBAL EXCEPTION HANDLERS
# ---------------------------------------------------------

@app.exception_handler(HTTPException)
def http_exception_handler(request: Request, exc: HTTPException):
    logger.error(f"HTTPException: {exc.status_code} - {exc.detail}")
    return JSONResponse(
        status_code=exc.status_code,
        content={"error": "HTTPException", "detail": exc.detail},
        headers=exc.headers
    )

@app.exception_handler(RequestValidationError)
def validation_exception_handler(request: Request, exc: RequestValidationError):
    logger.error(f"Validation Error: {exc.errors()}")
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={"error": "ValidationError", "detail": exc.errors()}
    )

@app.exception_handler(Exception)
def general_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled Exception: {exc}", exc_info=True)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"error": "InternalServerError", "detail": "An unexpected error occurred. Please contact system administrators."}
    )
