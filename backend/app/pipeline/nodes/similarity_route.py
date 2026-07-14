import logging
import math
from typing import Dict, Any, List
from app.db.session import SessionLocal
from app.db.models.concept import Concept
from app.config import settings

logger = logging.getLogger("debrief.pipeline.similarity")

def cosine_similarity(v1: List[float], v2: List[float]) -> float:
    if not v1 or not v2:
        return 0.0
    dot_product = sum(a * b for a, b in zip(v1, v2))
    norm_v1 = math.sqrt(sum(a * a for a in v1))
    norm_v2 = math.sqrt(sum(b * b for b in v2))
    if not norm_v1 or not norm_v2:
        return 0.0
    return dot_product / (norm_v1 * norm_v2)

def similarity_route_node(state: Dict[str, Any]) -> Dict[str, Any]:
    """
    Node 3: Measure similarity of pain point embeddings against existing concepts.
    Calculates cosine similarity in memory to avoid pgvector extension requirement in PostgreSQL.
    If similarity score >= threshold (0.82), we reuse that concept.
    Else, we create a new one.
    """
    embeddings = state.get("embeddings", [])
    pain_points = state.get("pain_points", [])
    user_id = state.get("user_id")
    
    logger.info("Running Similarity Route Node...")
    matched_concepts: List[Dict[str, Any]] = []
    
    db = SessionLocal()
    try:
        # Load all concepts for this user once
        existing_concepts = db.query(Concept.id, Concept.title, Concept.embedding).filter(Concept.user_id == user_id).all()
        logger.info(f"Retrieved {len(existing_concepts)} existing concepts for similarity comparison.")
        
        for idx, emb in enumerate(embeddings):
            pp = pain_points[idx]
            
            if not emb:
                logger.warning(f"No embedding found for pain point index {idx}. Routing to 'new'.")
                matched_concepts.append({"action": "create", "concept_id": None, "score": 0.0, "pain_point": pp, "embedding": emb})
                continue
                
            closest_match = None
            highest_score = -1.0
            
            for concept_id, title, db_emb in existing_concepts:
                if db_emb:
                    score = cosine_similarity(emb, db_emb)
                    if score > highest_score:
                        highest_score = score
                        closest_match = (concept_id, title, score)
            
            if closest_match:
                concept_id, title, score = closest_match
                logger.info(f"Pain point: '{pp.get('text')[:30]}...' -> Closest concept: '{title}' with similarity: {score:.4f}")
                
                if score >= settings.SIMILARITY_THRESHOLD:
                    logger.info(f"MATCH FOUND: Reusing concept '{title}' (ID: {concept_id})")
                    matched_concepts.append({
                        "action": "reuse",
                        "concept_id": concept_id,
                        "concept_title": title,
                        "score": score,
                        "pain_point": pp,
                        "embedding": emb
                    })
                else:
                    logger.info(f"NO MATCH: Similarity ({score:.4f}) below threshold. Creating new concept.")
                    matched_concepts.append({
                        "action": "create",
                        "concept_id": None,
                        "score": score,
                        "pain_point": pp,
                        "embedding": emb
                    })
            else:
                logger.info("NO MATCH: No existing concepts with embeddings in database. Creating new concept.")
                matched_concepts.append({
                    "action": "create",
                    "concept_id": None,
                    "score": 0.0,
                    "pain_point": pp,
                    "embedding": emb
                })
                
        return {
            "matched_concepts": matched_concepts
        }
    finally:
        db.close()
