import logging
from uuid import UUID
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.db.session import get_db
from app.db.models.concept import Concept
from app.db.models.concept_link import ConceptLink
from app.db.models.interview import Interview
from app.schemas.concept import ConceptOut, ConceptDetailOut, LinkedInterview
from app.middleware.auth import get_current_user

logger = logging.getLogger("debrief.api.concepts")
router = APIRouter(prefix="/concepts", tags=["concepts"])

@router.get("", response_model=List[ConceptOut])
def get_concepts(
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Retrieve all concepts synthesized for the current authenticated user.
    Sorted by linked mention count descending.
    """
    # Query concepts along with count of connected interview transcript links
    concepts_with_counts = (
        db.query(
            Concept,
            func.count(ConceptLink.id).label("linked_count")
        )
        .outerjoin(ConceptLink, Concept.id == ConceptLink.concept_id)
        .filter(Concept.user_id == current_user.id)
        .group_by(Concept.id)
        .order_by(func.count(ConceptLink.id).desc())
        .all()
    )
    
    results = []
    for concept, linked_count in concepts_with_counts:
        results.append(ConceptOut(
            id=concept.id,
            title=concept.title,
            type=concept.type,
            linked_count=linked_count
        ))
        
    return results

@router.get("/{id}", response_model=ConceptDetailOut)
def get_concept_by_id(
    id: UUID,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Retrieve detail view for a specific concept node, including supporting quotes 
    and connected customer transcripts.
    """
    concept = db.query(Concept).filter(Concept.id == id, Concept.user_id == current_user.id).first()
    if not concept:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Concept node not found."
        )
        
    # Get all linked customer interview transcript references
    links = db.query(ConceptLink).filter(ConceptLink.concept_id == id).all()
    
    linked_interviews = []
    supporting_quotes = []
    seen_interviews = set()
    
    for link in links:
        supporting_quotes.append(link.quote_excerpt)
        
        # Avoid duplicate interview references in list
        if link.interview_id not in seen_interviews:
            interview = db.query(Interview).filter(Interview.id == link.interview_id).first()
            if interview:
                linked_interviews.append(LinkedInterview(
                    id=interview.id,
                    title=interview.title,
                    created_at=interview.created_at
                ))
                seen_interviews.add(link.interview_id)
                
    detail = ConceptDetailOut(
        id=concept.id,
        title=concept.title,
        type=concept.type,
        frontmatter=concept.frontmatter,
        body_markdown=concept.body_markdown,
        mention_count=len(supporting_quotes),
        linked_interviews=linked_interviews,
        supporting_quotes=supporting_quotes
    )
    
    return detail
