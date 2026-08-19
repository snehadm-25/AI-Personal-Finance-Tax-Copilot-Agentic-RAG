import numpy as np
import hashlib
import logging
from typing import List
from app.core.config import settings

logger = logging.getLogger("copilot.embeddings")

try:
    import google.generativeai as genai
    GEMINI_AVAILABLE = True
except ImportError:
    GEMINI_AVAILABLE = False


class EmbeddingService:
    def __init__(self):
        self.embedding_dim = 384
        self.model_name = settings.EMBEDDING_MODEL
        self._gemini_active = False

        if GEMINI_AVAILABLE and settings.GEMINI_API_KEY and settings.GEMINI_API_KEY != "your-gemini-api-key-here":
            try:
                genai.configure(api_key=settings.GEMINI_API_KEY)
                self._gemini_active = True
                logger.info(f"EmbeddingService using Gemini model: {self.model_name}")
            except Exception as e:
                logger.error(f"Failed to initialize Gemini Embeddings: {e}")

    def embed_text(self, text: str) -> List[float]:
        if self._gemini_active:
            try:
                result = genai.embed_content(
                    model=self.model_name,
                    content=text,
                    task_type="retrieval_document"
                )
                return result["embedding"]
            except Exception as e:
                logger.error(f"Error calling Gemini Embedding API: {e}")
                return self._fallback_embed(text)
        return self._fallback_embed(text)

    def embed_query(self, text: str) -> List[float]:
        if self._gemini_active:
            try:
                result = genai.embed_content(
                    model=self.model_name,
                    content=text,
                    task_type="retrieval_query"
                )
                return result["embedding"]
            except Exception as e:
                logger.error(f"Error calling Gemini Query Embedding API: {e}")
                return self._fallback_embed(text)
        return self._fallback_embed(text)

    def _fallback_embed(self, text: str) -> List[float]:
        """
        Deterministic pseudo-embedding for offline/test environments.
        Maps text words into a 384-dimensional unit vector.
        """
        vec = np.zeros(self.embedding_dim, dtype=np.float32)
        words = text.lower().split()
        if not words:
            return vec.tolist()

        for word in words:
            h = int(hashlib.md5(word.encode("utf-8")).hexdigest(), 16)
            idx = h % self.embedding_dim
            sign = 1.0 if (h % 2) == 0 else -1.0
            vec[idx] += sign

        norm = np.linalg.norm(vec)
        if norm > 0:
            vec = vec / norm
        return vec.tolist()


embedding_service = EmbeddingService()
