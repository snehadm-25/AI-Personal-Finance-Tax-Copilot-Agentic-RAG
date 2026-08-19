# System Architecture: AI Personal Finance & Tax Copilot — Agentic RAG

## Overview

The **AI Personal Finance & Tax Copilot** is built on an enterprise **Agentic RAG (Retrieval-Augmented Generation)** architecture designed to prevent financial hallucinations, enforce grounded citations, execute deterministic financial math, and manage versioned tax rules.

```mermaid
flowchart TD
    User([User / Client Browser]) <--> ReactUI[React + TypeScript + Tailwind UI]
    ReactUI <--> API[FastAPI REST API Server]
    
    subgraph Security & Auth
        API --> JWT[JWT Token Verification & Password Hashing]
    end

    subgraph Agentic Orchestration Engine
        API --> IntentDetector[Intent Detector & Router]
        IntentDetector --> CopilotAgent[Copilot Agent Orchestrator]
        
        CopilotAgent --> Tools[Deterministic Python Math Tools]
        Tools --> IncomeCalc[Income & Expense Calculators]
        Tools --> TaxCalc[Versioned Tax Brackets Calculator]
        
        CopilotAgent --> HybridRAG[Hybrid RAG Engine]
    end

    subgraph Hybrid Retrieval Pipeline
        HybridRAG --> VectorSearch[ChromaDB / Qdrant Vector Search]
        HybridRAG --> BM25Search[BM25 Keyword Search]
        VectorSearch --> RRF[Reciprocal Rank Fusion RRF]
        BM25Search --> RRF
        RRF --> Guardrails[Factual Evidence Guardrails]
    end

    subgraph LLM & Synthesis
        Guardrails --> LLMService[LLM Service - Google Gemini API]
        LLMService --> Response[Evidence-Backed Citation Response]
    end

    subgraph Database Layer
        API <--> SQLDB[(PostgreSQL / SQLite Database)]
        VectorSearch <--> VectorDB[(Vector Store Persistence)]
    end
```

## Key Architectural Principles

1. **Deterministic Financial Math**: The LLM is never permitted to perform arithmetic calculations directly. Calculations are delegated to validated Python tools (`financial_calc.py` & `tax_calc.py`).
2. **Hybrid Retrieval**: Combines semantic vector similarity search with BM25 keyword matching fused via Reciprocal Rank Fusion (RRF) with $k = 60$.
3. **Factual Refusal Guardrail**: If context relevance score falls below minimum threshold for document factual queries, the system returns a clear refusal response ("I don't have enough reliable information...").
4. **Versioned Tax Rules**: Tax knowledge entries maintain metadata tags for `tax_year` (e.g. 2024, 2025) and sources to prevent presenting outdated rules as current.
5. **Multi-Tenant Data Isolation**: Database queries and vector search queries strictly filter by `user_id`.
