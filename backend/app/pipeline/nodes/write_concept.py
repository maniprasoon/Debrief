import logging
from typing import Dict, Any
from app.db.session import SessionLocal
from app.db.models.user import User
from app.db.models.interview import Interview
from app.db.models.concept import Concept
from app.db.models.concept_link import ConceptLink
from app.services.groq import groq_service
from app.pipeline.prompts import CONCEPT_SYNTHESIS_PROMPT
from fastapi import HTTPException, status

logger = logging.getLogger("debrief.pipeline.write_concept")

class QuotaExceededException(HTTPException):
    def __init__(self, detail: str):
        super().__init__(status_code=status.HTTP_402_PAYMENT_REQUIRED, detail=detail)

def write_concept_node(state: Dict[str, Any]) -> Dict[str, Any]:
    """
    Node 4: Write Concept and ConceptLink.
    Creates new Concepts using Groq synthesis or links to existing ones.
    Enforces the Free tier maximum limit of 5 concepts.
    """
    matched_concepts = state.get("matched_concepts", [])
    user_id = state.get("user_id")
    interview_id = state.get("interview_id")
    
    logger.info("Running Write Concept Node...")
    
    if not interview_id:
        logger.error("No interview_id provided in pipeline state.")
        return {}
        
    db = SessionLocal()
    try:
        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            logger.error("User not found.")
            return {}
            
        # Update interview summary and sentiment
        interview = db.query(Interview).filter(Interview.id == interview_id).first()
        if interview:
            interview.summary = state.get("summary", "")
            interview.sentiment = state.get("sentiment", "neutral")
            db.add(interview)
            
        for idx, match in enumerate(matched_concepts):
            action = match.get("action")
            pp = match.get("pain_point", {})
            emb = match.get("embedding")
            
            quote_text = pp.get("quote", "Supporting mention.")
            speaker = pp.get("speaker_hint", "Interviewee")
            pp_text = pp.get("text", "")
            
            if action == "reuse":
                concept_id = match.get("concept_id")
                logger.info(f"Linking existing concept ID {concept_id} to interview {interview_id}")
                
                # Create ConceptLink
                link = ConceptLink(
                    concept_id=concept_id,
                    interview_id=interview_id,
                    quote_excerpt=f"\"{quote_text}\" — {speaker}"
                )
                db.add(link)
                
            elif action == "create":
                # Quota check for Free users
                if user.plan == "free":
                    concept_count = db.query(Concept).filter(Concept.user_id == user_id).count()
                    if concept_count >= 5:
                        logger.warning(f"Free user {user_id} has reached the limit of 5 concepts. Rejecting new concept creation.")
                        raise QuotaExceededException(
                            "You have exceeded the maximum of 5 concepts allowed on the Free tier. Please upgrade to Synthesizer Pro to unlock unlimited concepts."
                        )
                
                logger.info(f"Synthesizing new concept for: '{pp_text[:30]}...'")
                
                # Synthesize concept details via LLM
                user_prompt = f"Pain Point: {pp_text}\\nQuote: {quote_text}\\nSpeaker: {speaker}"
                try:
                    synthesis_data = groq_service.call_llm_json(
                        system_prompt=CONCEPT_SYNTHESIS_PROMPT,
                        user_prompt=user_prompt
                    )
                except Exception as e:
                    logger.error(f"Groq synthesis failed: {e}. Creating baseline concept.")
                    synthesis_data = {
                        "title": pp_text[:60] or "New Customer Insight",
                        "type": "pain_point",
                        "frontmatter": {"urgency": "medium", "primary_actor": speaker},
                        "body_markdown": f"# {pp_text}\\n\\n## Verbatim Supporting Quote\\n> \\\"{quote_text}\\\" — {speaker}"
                    }
                
                # Create new Concept
                new_concept = Concept(
                    user_id=user_id,
                    title=synthesis_data.get("title", "Insight"),
                    type=synthesis_data.get("type", "pain_point"),
                    frontmatter=synthesis_data.get("frontmatter", {}),
                    body_markdown=synthesis_data.get("body_markdown", ""),
                    embedding=emb
                )
                db.add(new_concept)
                db.flush()  # Populates new_concept.id
                
                logger.info(f"Created new Concept: '{new_concept.title}' (ID: {new_concept.id})")
                
                # Create ConceptLink
                link = ConceptLink(
                    concept_id=new_concept.id,
                    interview_id=interview_id,
                    quote_excerpt=f"\"{quote_text}\" — {speaker}"
                )
                db.add(link)
                
        db.commit()
        logger.info("Pipeline database changes successfully committed.")
        return {
            "summary": state.get("summary", ""),
            "sentiment": state.get("sentiment", "neutral"),
            "matched_concepts": matched_concepts,
        }
    except Exception as e:
        db.rollback()
        logger.error(f"Error in write_concept_node: {e}")
        raise e
    finally:
        db.close()
