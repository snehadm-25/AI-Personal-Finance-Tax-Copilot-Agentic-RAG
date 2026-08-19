# Testing & Quality Assurance Documentation

## Backend Pytest Suite

The project includes an automated Pytest test suite covering:
- Authentication & JWT token security (`tests/test_auth.py`)
- Deterministic calculation tools (`tests/test_agent_tools.py`)
- RAG Intent classification & evaluation metrics (`tests/test_rag_eval.py`)

### Execution Command

```bash
$env:PYTHONPATH="backend"
python -m pytest tests/ -v
```

## RAG Evaluation Framework

The RAG evaluation suite (`tests/test_rag_eval.py`) measures:
1. **Intent Precision**: Correct tool routing across benchmark query sets.
2. **Context Groundedness**: Verification of retrieved context score relevance.
3. **Refusal Accuracy**: Ensures guardrails trigger refusal when candidate evidence score is below threshold.
