# AI Personal Finance & Tax Copilot — Agentic RAG

[![Backend Tests](https://github.com/user/ai-finance-tax-copilot/actions/workflows/backend-tests.yml/badge.svg)](https://github.com/user/ai-finance-tax-copilot/actions/workflows/backend-tests.yml)
[![Frontend Build](https://github.com/user/ai-finance-tax-copilot/actions/workflows/frontend-build.yml/badge.svg)](https://github.com/user/ai-finance-tax-copilot/actions/workflows/frontend-build.yml)
[![Docker Build](https://github.com/user/ai-finance-tax-copilot/actions/workflows/docker-build.yml/badge.svg)](https://github.com/user/ai-finance-tax-copilot/actions/workflows/docker-build.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

An enterprise-grade, portfolio-ready Generative AI personal finance and tax assistant powered by **Agentic RAG (Retrieval-Augmented Generation)**, **Hybrid Vector Search (ChromaDB & Qdrant)**, **Deterministic Financial Tools**, **Versioned Tax Rules**, and a modern **React SaaS Dashboard**.

---

## 1. Project Overview

The **AI Personal Finance & Tax Copilot** helps users track income, expenses, and category budgets, upload tax documents (PDFs), retrieve grounded answers from tax laws and personal financial records, and perform accurate tax liability calculations using versioned IRS rules.

### Key Objectives & Portfolio Features

- **Zero Arithmetic Hallucination**: All financial calculations (income, expenses, savings rate, budget utilization, tax estimates) are calculated deterministically via Python tools.
- **Hybrid Retrieval Engine**: Combines semantic vector similarity search with BM25 keyword matching fused using Reciprocal Rank Fusion (RRF) and metadata score boosting.
- **Grounded Evidence Citations**: Answers display exact source references (Filename, Page Number, Section, Tax Year) with evidence excerpts.
- **Factual Refusal Guardrails**: If candidate evidence score is below threshold or out of scope (e.g. Tax Year 2030 query), the copilot explicitly refuses to generate ungrounded answers (`INSUFFICIENT` confidence rating).
- **Versioned Tax Rules & Tax Year Filtering**: Tax rules (Tax Years 2024, 2025, and 2026 synthetic) are tagged with tax year metadata to prevent presenting outdated rules as current.
- **Explicit Tax Jurisdiction**: Configured for **United States (US IRS Tax Code)** knowledge base with configurable currency formatting (`$ USD` default, `₹ INR` configurable).

---

## 2. Architecture & Workflow

```mermaid
flowchart TD
    User([User Prompt]) --> Router[Intent Detector & Router]
    
    Router -->|Financial Query| Tools[Deterministic Python Tools]
    Tools --> Math[Income / Expense / Tax Bracket Engine]
    
    Router -->|Factual / Document Query| RAG[Hybrid Search Engine]
    RAG --> VectorDB[(ChromaDB / Qdrant Vector Store)]
    RAG --> BM25[BM25 Keyword Search]
    
    VectorDB --> RRF[Reciprocal Rank Fusion RRF]
    BM25 --> RRF
    
    RRF --> Guardrail{Evidence Validation}
    Guardrail -->|Insufficient Score| Refusal["Factual Refusal Guardrail"]
    Guardrail -->|Sufficient Score| LLM[Google Gemini API]
    
    Math --> LLM
    LLM --> CitationUI[Response + Grounded Citations + Tool Traces]
```

---

## 3. Technology Stack

- **Backend**: Python 3.11+, FastAPI, SQLAlchemy ORM, Alembic, Pydantic v2, PyPDF, Passlib/bcrypt, PyJWT.
- **AI & RAG Engine**: Google Gemini API (`gemini-1.5-flash`, `text-embedding-004`), ChromaDB, Qdrant Client, Rank-BM25, RRF Fusion.
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Lucide Icons, Recharts, Axios.
- **Database**: PostgreSQL (Production / Docker Compose), SQLite (Local Fallback).
- **DevOps & Testing**: Docker, Docker Compose, Pytest, GitHub Actions CI/CD workflows, Postman.

---

## 4. Key Features & Dashboard Modules

### 📊 Modern Finance Dashboard
- Total Income, Total Expenses, Net Savings, Savings Rate %, Monthly Budget, Remaining Budget.
- Interactive Recharts: Monthly Trend Bar Chart, Expense Distribution Pie Chart, Budget Utilization Bars.
- Dynamic AI Copilot Financial Insights with "View Evidence" modal references.

### 💳 Transactions & Budget Management
- Tabbed Income & Expense transaction tracking with Search bar, Category filter, and formatted dates (`18 Aug 2026`).
- Category budget monthly limits with standardized utilization badges (`80% utilized`, `Over budget by $200`, `$880 remaining`).

### 📄 Document RAG Management
- Drag-and-drop PDF document uploader.
- Page-by-page text extraction, semantic chunking (~500 chars, 100 overlap), and metadata tagging (Tax Year, Jurisdiction).
- Real-time vector store status pills (`INDEXED`, `PROCESSING`, `FAILED`).

### 🤖 Agentic RAG Copilot Chat Interface
- Portfolio quick prompt pills for instant testing.
- Executed Agent Tools trace accordion (`ToolExecutionBadge`).
- Grounded evidence citation cards (`CitationCard`) with document filename, page, section, and excerpt.
- Authoritative confidence rating badges (`HIGH`, `MEDIUM`, `LOW`, `INSUFFICIENT`).

### 🧮 Tax Intelligence Center
- Interactive Federal Income Tax Liability Estimator (Gross Income, Filing Status, Itemized Deductions, Tax Year).
- Single-year Tax Year selector (`2026`, `2025`, `2024`).
- Tax bracket breakdown table showing marginal rate %, taxable amount per bracket, and tax owed.

---

## 5. Quick Start & Setup Instructions

### Prerequisites
- Python 3.11+
- Node.js 20+
- (Optional) Docker & Docker Compose

### Environment Variables Setup

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Set your Google Gemini API Key in `.env`:
```ini
GEMINI_API_KEY="your-gemini-api-key-here"
```
*(Note: If no API key is set, the application operates seamlessly in offline fallback mode).*

---

### Option A: Local Execution (Without Docker)

#### 1. Backend Setup
```bash
cd backend
$env:PYTHONPATH="."
python -m pip install -r requirements.txt
python app/database/seed_demo.py
python -m uvicorn app.main:app --reload --port 8000
```

#### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser. Demo account credentials:
- **Email**: `demo@example.com`
- **Password**: `Password123!`

---

### Option B: Docker Compose Execution

```bash
docker-compose up --build
```

Services:
- **Frontend Dashboard**: `http://localhost:5173`
- **FastAPI OpenAPI Swagger**: `http://localhost:8000/docs`
- **Qdrant Vector DB Dashboard**: `http://localhost:6333/dashboard`

---

## 6. Testing & Portfolio Evaluation

Run the automated backend Pytest suite:

```bash
$env:PYTHONPATH="backend"
python -m pytest tests/ -v
```

### Key Portfolio Evaluation Questions Tested

1. **"What is Alex Morgan's annual gross income?"**
   * **Result**: `$84,000` | Confidence: `HIGH` | Citation: Page 1 (`AI_Finance_Tax_Copilot_Demo_Knowledge_Guide_2026.pdf`)
2. **"What is the demo standard deduction for 2026?"**
   * **Result**: `$15,000` | Confidence: `HIGH` | Citation: Page 2 (Synthetic Notice)
3. **"What is the demo standard deduction for 2030?"**
   * **Result**: `INSUFFICIENT` Confidence | Factual Refusal Guardrail triggered

---

## 7. Postman Collection

Import the following files into Postman from the `postman/` directory:
- `postman/AI_Copilot.postman_collection.json`
- `postman/AI_Copilot.postman_environment.json`

Requests included:
- **Auth**: Register User, Login User, Get Profile.
- **Financials**: Dashboard Summary, Incomes, Expenses, Category Budgets.
- **AI Copilot**: Send Chat Query, List Conversations.
- **Tax**: Calculate Tax Estimate, Health Check.

---

## 8. CI/CD GitHub Actions Workflows

Three GitHub Actions workflows are included in `.github/workflows/`:
1. `backend-tests.yml`: Runs Pytest test suite on `push` and `pull_request`.
2. `frontend-build.yml`: Runs TypeScript typecheck and Vite build.
3. `docker-build.yml`: Validates Docker container builds for backend and frontend.

---

## 9. Disclaimers & Regulatory Notice

This application is strictly designed as an **educational and informational personal finance and tax copilot**. It does **NOT** constitute professional tax preparation, legal, or financial advice.

---

## 10. License

This project is open-source under the [MIT License](LICENSE).
