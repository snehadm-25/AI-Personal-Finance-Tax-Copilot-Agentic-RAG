# Deployment & Operations Guide

## Local Quick Start (Docker Compose)

Run the full stack (PostgreSQL, Qdrant Vector Store, FastAPI Backend, React Frontend):

```bash
docker-compose up --build
```

Access services:
- **Frontend Dashboard**: `http://localhost:5173`
- **FastAPI OpenAPI Docs**: `http://localhost:8000/docs`
- **Qdrant Dashboard**: `http://localhost:6333/dashboard`

## Standalone Local Execution (Without Docker)

1. **Backend**:
   ```bash
   cd backend
   pip install -r requirements.txt
   uvicorn app.main:app --reload --port 8000
   ```

2. **Frontend**:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
