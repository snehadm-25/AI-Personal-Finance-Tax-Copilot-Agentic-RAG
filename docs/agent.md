# Agent Tools & Orchestration Architecture

## Intent Classifier (`intent_detector.py`)

Analyzes prompt keywords and semantics to determine primary intent and dispatch required tools:

- `TAX_CALC`: Dispatches `calculate_tax_estimate`
- `EXPENSE_ANALYSIS`: Dispatches `calculate_expenses` and `analyze_expense_categories`
- `INCOME_ANALYSIS`: Dispatches `calculate_income`
- `SAVINGS_ANALYSIS`: Dispatches `calculate_savings`
- `BUDGET_ANALYSIS`: Dispatches `calculate_budget_percentage`
- `TAX_RAG`: Dispatches `retrieve_tax_information`
- `DOCUMENT_RAG`: Dispatches `retrieve_financial_document`

## Deterministic Tools Registry

1. `calculate_income`: Sums income records and groups by category.
2. `calculate_expenses`: Sums expense records and groups by category.
3. `calculate_savings`: Computes net savings and savings rate percentage ($(\text{Income} - \text{Expenses}) / \text{Income} \times 100$).
4. `calculate_budget_percentage`: Computes budget utilization % and over-budget delta.
5. `calculate_tax_estimate`: Computes progressive tax liability using versioned US tax brackets and standard deductions.
6. `analyze_expense_categories`: Identifies top expense drivers and percentage breakdown.
7. `analyze_monthly_spending`: Computes 6-month historical spending averages and trends.
8. `retrieve_financial_document`: Executes hybrid RAG over user PDFs.
9. `retrieve_tax_information`: Executes RAG over versioned tax knowledge base.
