# RAG Architecture & Retrieval Specifications

## Pipeline Stages

1. **PDF Text Extraction & Semantic Chunking**:
   - PDF pages parsed using `pypdf`.
   - Text split into ~500 character chunks with 100 character overlap.
   - Metadata retained: `document_id`, `filename`, `page_number`, `section`, `upload_date`, `document_type`, `user_id`.

2. **Vector Embeddings**:
   - Uses Google Gemini Embedding API (`models/text-embedding-004`) for 768/384 dimensional embeddings.
   - Offline fallback uses unit-normalized term frequency feature hashing.

3. **Hybrid Search & Reciprocal Rank Fusion (RRF)**:
   - Combines Cosine Vector Similarity with Okapi BM25 Keyword Search.
   - Fusion score formula:
     $$RRF(d) = \sum_{m \in \text{methods}} \frac{1}{k + r_m(d)} \quad (k=60)$$

4. **Evidence Guardrails & Factual Refusal**:
   - Candidate chunks evaluated for groundedness.
   - If max candidate score $< \text{threshold}$, agent returns refusal response:
     *"I don't have enough reliable information in the available sources to answer this accurately."*
