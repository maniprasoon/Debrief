import logging
from typing import Dict, Any, List
from app.services.embedding import embedding_service

logger = logging.getLogger("debrief.pipeline.embed")

def embed_node(state: Dict[str, Any]) -> Dict[str, Any]:
    """
    Node 2: Generate 384-dimensional semantic embeddings for every extracted pain point.
    """
    pain_points = state.get("pain_points", [])
    logger.info(f"Running Embed Node for {len(pain_points)} pain points...")
    
    embeddings: List[List[float]] = []
    
    for idx, pp in enumerate(pain_points):
        text_to_embed = pp.get("text", "")
        if text_to_embed:
            try:
                vector = embedding_service.get_embedding(text_to_embed)
                embeddings.append(vector)
                logger.debug(f"Generated embedding for pain point {idx+1}/{len(pain_points)}: '{text_to_embed[:30]}...'")
            except Exception as e:
                logger.error(f"Failed to generate embedding for index {idx}: {e}")
                embeddings.append([])
        else:
            embeddings.append([])
            
    return {
        "embeddings": embeddings
    }
