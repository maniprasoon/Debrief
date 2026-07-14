import logging
from typing import List
from app.config import settings
from app.services.groq import groq_service

logger = logging.getLogger("debrief.embedding")

class EmbeddingService:
    @classmethod
    def get_embedding(cls, text: str) -> List[float]:
        """
        Generates a semantic embedding vector from the Groq embeddings API.
        """
        if not settings.GROQ_API_KEY:
            logger.error("GROQ_API_KEY is not configured; cannot generate embeddings.")
            raise RuntimeError("GROQ_API_KEY is required for embedding generation.")

        try:
            client = groq_service.get_client()
            response = client.embeddings.create(
                input=text,
                model=settings.EMBEDDING_MODEL_NAME,
                encoding_format="float"
            )
            embedding = response.data[0].embedding
            if embedding is None:
                raise ValueError("Groq embeddings response did not include a vector.")
            return list(embedding)
        except Exception as e:
            logger.error(f"Error generating embedding with Groq: {e}")
            raise e

embedding_service = EmbeddingService()
