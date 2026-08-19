# API Reference Documentation

All API endpoints are prefixed with `/api`. Protected routes require a Bearer token in the `Authorization` header (`Authorization: Bearer <token>`).

## Authentication APIs

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/api/auth/register` | `POST` | Register a new user |
| `/api/auth/login` | `POST` | Authenticate user and receive JWT token |
| `/api/auth/me` | `GET` | Retrieve current authenticated user profile |

## Dashboard & Financial APIs

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/api/dashboard` | `GET` | Fetch consolidated financial metrics, category breakdown, monthly trends, and AI insights |
| `/api/income` | `GET`, `POST` | List or create income transactions |
| `/api/income/{id}` | `PUT`, `DELETE` | Update or delete an income entry |
| `/api/expenses` | `GET`, `POST` | List or create expense transactions |
| `/api/expenses/{id}` | `PUT`, `DELETE` | Update or delete an expense entry |
| `/api/budgets` | `GET`, `POST` | List category budgets or set monthly budget limits |
| `/api/budgets/{id}` | `DELETE` | Delete a budget limit |

## Document RAG & Vector Store APIs

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/api/documents/upload` | `POST` | Upload PDF document, extract text, chunk, and index into VectorStore |
| `/api/documents` | `GET` | List user documents with indexing status |
| `/api/documents/{id}` | `DELETE` | Delete document from storage, database, and vector index |

## AI Copilot & Chat APIs

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/api/copilot/chat` | `POST` | Send prompt to Agentic RAG engine; returns answer, citations, executed tools, and confidence |
| `/api/copilot/conversations` | `GET` | List user conversations |
| `/api/copilot/conversations/{id}` | `GET`, `DELETE` | Fetch conversation message history or delete conversation |

## Tax & Health APIs

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/api/tax/estimate` | `POST` | Calculate estimated federal income tax liability based on brackets and filing status |
| `/api/tax/search` | `POST` | Search tax knowledge base by query and tax year |
| `/api/tax/rules` | `GET` | Overview of tax brackets and standard deductions by year |
| `/api/health` | `GET` | System health check (database, LLM status) |
