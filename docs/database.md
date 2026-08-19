# Database Schema & Entity Relationships

## Entities & Table Specs

- `users`: User accounts, hashed passwords, timestamps.
- `financial_accounts`: Bank accounts, balances, currency.
- `incomes`: Income amounts, categories, dates, descriptions.
- `expenses`: Expense amounts, categories, dates, descriptions.
- `budgets`: Category budget monthly limits, month periods.
- `documents`: Uploaded PDF metadata, file paths, upload status.
- `document_chunks`: Extracted page chunks, chunk indexes, metadata JSON.
- `conversations`: Copilot chat threads.
- `messages`: Chat messages, role (user/assistant), JSON citations, JSON tools executed, confidence score.
- `tax_knowledge`: Tax rules, tax years, categories, sources, vector IDs.
- `audit_logs`: Audit action logs, IP addresses, timestamps.

## Migration & Execution
Database migrations are managed via Alembic (`alembic/`). Automatic table creation and demo seeding occurs on startup if database tables are empty.
