import logging
from datetime import date
from uuid import UUID
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.db.models.interview import Interview
from app.db.models.usage_log import UsageLog
from app.db.models.concept import Concept
from app.db.models.concept_link import ConceptLink
from app.schemas.interview import InterviewCreate, InterviewOut, InterviewDetailOut
from app.middleware.auth import get_current_user
from app.pipeline.graph import run_pipeline
from app.services.file_parser import parse_uploaded_file

logger = logging.getLogger("debrief.api.interviews")
router = APIRouter(prefix="/interviews", tags=["interviews"])

@router.post("/upload")
def upload_file(
    file: UploadFile = File(...),
    current_user = Depends(get_current_user)
):
    """
    Parse uploaded file (PDF, DOCX, TXT, MD, JSON) and extract raw text and interview metadata.
    """
    filename = file.filename or "transcript.txt"
    file_bytes = file.file.read()

    try:
        result = parse_uploaded_file(filename, file_bytes)
        # Normalize naming for frontend compatibility
        return {
            "text": result["text"],
            "raw_transcript": result["text"],
            "filename": result.get("filename", filename),
            "metadata": result.get("metadata", {})
        }
    except ValueError as e:
        logger.error(f"Error parsing uploaded file: {e}")
        raise HTTPException(
            status_code=400,
            detail=str(e)
        )
    except Exception as e:
        logger.error(f"Error parsing uploaded file: {e}", exc_info=True)
        raise HTTPException(
            status_code=500,
            detail="Failed to parse file. Please verify that the uploaded file is supported."
        )

@router.post("", response_model=InterviewOut, status_code=status.HTTP_201_CREATED)
def create_interview(
    payload: InterviewCreate,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Upload and analyze a customer interview transcript.
    Processes the transcript through the LangGraph AI pipeline.
    Enforces the Free tier limit of 3 uploads per day.
    """
    user_id = current_user.id
    today = date.today()
    
    # 1. Enforce Daily Upload Quota for Free Tier users
    if current_user.plan == "free":
        usage = db.query(UsageLog).filter(UsageLog.user_id == user_id, UsageLog.day == today).first()
        if usage and usage.count >= 3:
            logger.warning(f"Free user {user_id} hit daily upload quota limit (3 uploads).")
            raise HTTPException(
                status_code=status.HTTP_402_PAYMENT_REQUIRED,
                detail="You have reached your daily upload limit of 3 transcripts on the Free tier. Please upgrade to Synthesizer Pro to unlock unlimited daily uploads."
            )
            
    # 2. Initialize the Interview record as "processing"
    interview = Interview(
        user_id=user_id,
        title=payload.title,
        raw_transcript=payload.raw_transcript,
        interviewee=payload.interviewee,
        company=payload.company,
        date=payload.date,
        duration=payload.duration,
        interview_type=payload.interview_type,
        interviewer_name=payload.interviewer_name,
        status="processing"
    )
    db.add(interview)
    db.commit()
    db.refresh(interview)
    
    logger.info(f"Initialized interview '{interview.title}' (ID: {interview.id}) for user {user_id}")
    
    # 3. Execute LangGraph AI Synthesis Pipeline
    try:
        run_pipeline(
            raw_transcript=interview.raw_transcript,
            user_id=user_id,
            interview_id=interview.id
        )
        
        # Mark as completed
        interview.status = "completed"
        db.add(interview)
        
        # 4. Increment daily usage count
        usage = db.query(UsageLog).filter(UsageLog.user_id == user_id, UsageLog.day == today).first()
        if not usage:
            usage = UsageLog(user_id=user_id, day=today, count=1)
            db.add(usage)
        else:
            usage.count += 1
            db.add(usage)
            
        db.commit()
        db.refresh(interview)
        logger.info(f"Successfully processed interview ID: {interview.id}")
        
    except ValueError as e:
        db.rollback()
        interview.status = "error"
        db.add(interview)
        db.commit()
        logger.error(f"Validation/Pipeline error processing interview: {e}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        db.rollback()
        interview.status = "error"
        db.add(interview)
        db.commit()
        logger.error(f"Error processing interview pipeline: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Pipeline error: {str(e)}"
        )
        
    return interview

@router.get("", response_model=List[InterviewOut])
def get_interviews(
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Retrieve all interviews uploaded by the current authenticated user.
    """
    interviews = db.query(Interview).filter(Interview.user_id == current_user.id).order_by(Interview.created_at.desc()).all()
    return interviews

@router.get("/{id}", response_model=InterviewDetailOut)
def get_interview_by_id(
    id: UUID,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Retrieve a specific interview and its compiled concepts/supporting quotes.
    """
    interview = db.query(Interview).filter(Interview.id == id, Interview.user_id == current_user.id).first()
    if not interview:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Interview transcript not found."
        )
        
    # Query linked concepts and quotes
    links = db.query(ConceptLink).filter(ConceptLink.interview_id == id).all()
    
    linked_concepts = []
    quotes = []
    
    for link in links:
        concept = db.query(Concept).filter(Concept.id == link.concept_id).first()
        if concept:
            linked_concepts.append({
                "id": str(concept.id),
                "title": concept.title,
                "type": concept.type
            })
            quotes.append({
                "quote_excerpt": link.quote_excerpt,
                "concept_id": concept.id,
                "concept_title": concept.title
            })
            
    # Compile response fields
    detail = InterviewDetailOut.model_validate(interview)
    detail.linked_concepts = linked_concepts
    detail.quotes = quotes
    
    return detail
