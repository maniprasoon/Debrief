import logging
from typing import Dict, Any
from app.services.groq import groq_service
from app.pipeline.prompts import EXTRACT_SYSTEM_PROMPT

logger = logging.getLogger("debrief.pipeline.extract")

def extract_node(state: Dict[str, Any]) -> Dict[str, Any]:
    """
    Node 1: Extract discussion points, pain points, and verbatim quotes using LLM.
    """
    transcript = state.get("raw_transcript", "")
    logger.info("Running Extraction Node...")
    
    if not transcript:
        logger.warning("No transcript found in state.")
        return {
            "discussion_points": [],
            "pain_points": [],
            "quotes": []
        }
        
    try:
        user_prompt = f"Transcript:\\n\\n{transcript}"
        result = groq_service.call_llm_json(
            system_prompt=EXTRACT_SYSTEM_PROMPT,
            user_prompt=user_prompt
        )
        
        if "error" in result:
            logger.warning(f"Transcript validation failed: {result['detail']}")
            raise ValueError(result["detail"])
            
        # Ensure proper schema mapping
        discussion_points = result.get("discussion_points", [])
        pain_points = result.get("pain_points", [])
        quotes = result.get("quotes", [])
        summary = result.get("summary", "")
        sentiment = result.get("sentiment", "neutral")
        
        logger.info(f"Extracted {len(discussion_points)} topics, {len(pain_points)} pain points, {len(quotes)} quotes.")
        
        return {
            "discussion_points": discussion_points,
            "pain_points": pain_points,
            "quotes": quotes,
            "summary": summary,
            "sentiment": sentiment
        }
    except Exception as e:
        logger.error(f"Error in extract_node: {e}", exc_info=True)
        raise
