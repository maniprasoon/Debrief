import logging
from sentence_transformers import SentenceTransformer
from typing import List

logger = logging.getLogger("debrief.embedding")

class EmbeddingService:
    _model = None

    @classmethod
    def get_model(cls) -> SentenceTransformer:
        """Lazy load the sentence transformer model to save memory during startup."""
        if cls._model is None:
            logger.info("Loading sentence-transformers/all-MiniLM-L6-v2...")
            cls._model = SentenceTransformer('all-MiniLM-L6-v2')
            logger.info("Sentence-transformers model loaded successfully.")
        return cls._model

    @classmethod
    def get_embedding(cls, text: str) -> List[float]:
        """
        Generates a 384-dimensional vector for the given text using all-MiniLM-L6-v2.
        """
        try:
            model = cls.get_model()
            embeddings = model.encode([text])
            vector = embeddings[0].tolist()
            return vector
        except Exception as e:
            logger.error(f"Error generating embedding: {e}")
            # Fallback to an empty vector or raise the exception in production
            raise e

embedding_service = EmbeddingService()
