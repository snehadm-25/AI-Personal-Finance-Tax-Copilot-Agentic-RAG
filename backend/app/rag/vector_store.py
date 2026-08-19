import os
import uuid
import logging
from typing import List, Dict, Any, Optional
import chromadb
from app.core.config import settings
from app.services.embedding_service import embedding_service

logger = logging.getLogger("copilot.vectorstore")


class VectorStore:
    def __init__(self):
        self.persist_dir = settings.CHROMA_PERSIST_DIR
        self.client = None
        self.doc_collection = None
        self.tax_collection = None
        self._init_client()

    def _init_client(self):
        try:
            os.makedirs(self.persist_dir, exist_ok=True)
            self.client = chromadb.PersistentClient(path=self.persist_dir)
        except Exception as e:
            logger.warning(f"Persistent ChromaDB init failed ({e}), falling back to EphemeralClient.")
            try:
                self.client = chromadb.EphemeralClient()
            except Exception as ex:
                logger.error(f"Ephemeral ChromaDB init failed: {ex}")
                return

        try:
            self.doc_collection = self.client.get_or_create_collection(
                name="document_chunks",
                metadata={"hnsw:space": "cosine"}
            )
            self.tax_collection = self.client.get_or_create_collection(
                name="tax_knowledge",
                metadata={"hnsw:space": "cosine"}
            )
            logger.info("ChromaDB VectorStore initialized successfully.")
        except Exception as e:
            logger.error(f"ChromaDB collection creation failed: {e}")

    def add_document_chunks(
        self,
        user_id: str,
        document_id: str,
        chunks: List[Dict[str, Any]]
    ) -> List[str]:
        ids = []
        documents = []
        embeddings = []
        metadatas = []

        if not self.doc_collection:
            logger.warning("VectorStore doc_collection not initialized, skipping document indexing.")
            return []

        for chunk in chunks:
            vector_id = f"doc_{document_id}_{chunk['chunk_index']}"
            content = chunk["content"]
            meta = chunk["metadata"]
            meta["user_id"] = user_id  # Multi-tenant isolation

            embedding = embedding_service.embed_text(content)

            ids.append(vector_id)
            documents.append(content)
            embeddings.append(embedding)
            metadatas.append(meta)

        if ids:
            self.doc_collection.add(
                ids=ids,
                documents=documents,
                embeddings=embeddings,
                metadatas=metadatas
            )
            logger.info(f"Indexed {len(ids)} document chunks into VectorStore for user {user_id}")

        return ids

    def add_tax_knowledge(
        self,
        tax_id: str,
        title: str,
        content: str,
        tax_year: str,
        category: str,
        source: str
    ) -> str:
        vector_id = f"tax_{tax_id}"
        embedding = embedding_service.embed_text(f"{title}\n{content}")

        meta = {
            "tax_id": tax_id,
            "title": title,
            "tax_year": tax_year,
            "category": category,
            "source": source,
            "source_type": "tax_knowledge"
        }

        self.tax_collection.upsert(
            ids=[vector_id],
            documents=[content],
            embeddings=[embedding],
            metadatas=[meta]
        )
        return vector_id

    def search_documents(
        self,
        user_id: str,
        query: str,
        top_k: int = 5,
        document_id: Optional[str] = None
    ) -> List[Dict[str, Any]]:
        if not self.doc_collection or self.doc_collection.count() == 0:
            return []

        query_embedding = embedding_service.embed_query(query)
        where_clause = {"user_id": user_id}
        if document_id:
            where_clause["document_id"] = document_id

        results = self.doc_collection.query(
            query_embeddings=[query_embedding],
            n_results=min(top_k, max(1, self.doc_collection.count())),
            where=where_clause if self.doc_collection.count() > 0 else None
        )

        formatted_results = []
        if results and results.get("documents") and results["documents"][0]:
            for i in range(len(results["documents"][0])):
                doc_text = results["documents"][0][i]
                meta = results["metadatas"][0][i]
                distance = results["distances"][0][i] if results.get("distances") else 0.0
                similarity_score = round(max(0.0, 1.0 - distance), 4)

                formatted_results.append({
                    "content": doc_text,
                    "metadata": meta,
                    "similarity_score": similarity_score,
                    "source_type": "document"
                })

        return formatted_results

    def search_tax_knowledge(
        self,
        query: str,
        tax_year: Optional[str] = None,
        top_k: int = 5
    ) -> List[Dict[str, Any]]:
        if not self.tax_collection or self.tax_collection.count() == 0:
            return []

        query_embedding = embedding_service.embed_query(query)
        where_clause = {}
        if tax_year:
            where_clause["tax_year"] = str(tax_year)

        results = self.tax_collection.query(
            query_embeddings=[query_embedding],
            n_results=min(top_k, self.tax_collection.count()),
            where=where_clause if where_clause else None
        )

        formatted_results = []
        if results and results.get("documents") and results["documents"][0]:
            for i in range(len(results["documents"][0])):
                doc_text = results["documents"][0][i]
                meta = results["metadatas"][0][i]
                distance = results["distances"][0][i] if results.get("distances") else 0.0
                similarity_score = round(max(0.0, 1.0 - distance), 4)

                formatted_results.append({
                    "content": doc_text,
                    "metadata": meta,
                    "similarity_score": similarity_score,
                    "source_type": "tax_knowledge"
                })

        return formatted_results

    def delete_document_chunks(self, document_id: str):
        try:
            self.doc_collection.delete(where={"document_id": document_id})
            logger.info(f"Deleted chunks for document_id: {document_id}")
        except Exception as e:
            logger.error(f"Error deleting document chunks: {e}")


vector_store = VectorStore()
