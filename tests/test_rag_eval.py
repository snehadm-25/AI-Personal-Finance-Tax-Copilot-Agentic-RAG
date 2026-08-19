import pytest
from sqlalchemy.orm import Session
from app.database.connection import SessionLocal
from app.models.user import User
from app.agents.copilot_agent import copilot_agent
from app.rag.guardrails import guardrails
from app.agents.intent_detector import intent_detector


@pytest.fixture
def db_session():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@pytest.fixture
def demo_user(db_session: Session):
    user = db_session.query(User).filter(User.email == "demo@example.com").first()
    assert user is not None, "Demo user must exist for testing. Run seed_demo.py first."
    return user


def test_intent_detection():
    query_tax = "Calculate my tax estimate for 2026 with income $95,000"
    intent_tax = intent_detector.detect_intent(query_tax)
    assert intent_tax["primary_intent"] in ["TAX_CALC", "TAX_INFORMATION"]

    query_profile = "What is Alex Morgan's annual gross income?"
    intent_prof = intent_detector.detect_intent(query_profile)
    assert intent_prof["primary_intent"] == "FINANCIAL_PROFILE"


def test_guardrails_refusal():
    is_sufficient, rating, score = guardrails.validate_evidence("Random question", [])
    assert is_sufficient is False
    assert rating == "INSUFFICIENT"
    assert score == 0.0


# TEST 1: What is Alex Morgan's annual gross income?
def test_query_annual_gross_income(db_session: Session, demo_user: User):
    res = copilot_agent.process_query(
        db=db_session,
        user_id=demo_user.id,
        query="What is Alex Morgan's annual gross income?",
        tax_year_filter="2026"
    )
    ans = res["answer"]
    assert "$84,000" in ans
    assert res["confidence_score"] == "HIGH"
    assert len(res["citations"]) == 1
    assert res["citations"][0]["page_number"] == 1


# TEST 2: What is the monthly housing budget?
def test_query_housing_budget(db_session: Session, demo_user: User):
    res = copilot_agent.process_query(
        db=db_session,
        user_id=demo_user.id,
        query="What is the monthly housing budget?",
        tax_year_filter="2026"
    )
    ans = res["answer"]
    assert "$2,000" in ans
    assert res["confidence_score"] == "HIGH"
    assert len(res["citations"]) >= 1


# TEST 3: How much was spent on groceries?
def test_query_groceries_spent(db_session: Session, demo_user: User):
    res = copilot_agent.process_query(
        db=db_session,
        user_id=demo_user.id,
        query="How much was spent on groceries?",
        tax_year_filter="2026"
    )
    ans = res["answer"]
    assert "$420" in ans or "420" in ans
    assert res["confidence_score"] == "HIGH"


# TEST 4: What is the demo standard deduction for 2026? (Only 1 Page 2 Citation)
def test_query_demo_standard_deduction_2026(db_session: Session, demo_user: User):
    res = copilot_agent.process_query(
        db=db_session,
        user_id=demo_user.id,
        query="What is the demo standard deduction for 2026?",
        tax_year_filter="2026"
    )
    ans = res["answer"]
    assert "$15,000" in ans
    assert "synthetic" in ans.lower() or "demo" in ans.lower()
    assert res["confidence_score"] == "HIGH"
    # Verify ONLY 1 relevant source is returned (Page 2)
    assert len(res["citations"]) == 1
    assert res["citations"][0]["page_number"] == 2
    assert "Page 1" not in str(res["citations"])


# TEST 5: What is the demo retirement contribution limit for 2026?
def test_query_demo_retirement_limit_2026(db_session: Session, demo_user: User):
    res = copilot_agent.process_query(
        db=db_session,
        user_id=demo_user.id,
        query="What is the demo retirement contribution limit for 2026?",
        tax_year_filter="2026"
    )
    ans = res["answer"]
    assert "$24,000" in ans
    assert res["confidence_score"] == "HIGH"
    assert len(res["citations"]) == 1
    assert res["citations"][0]["page_number"] == 2


# TEST 6: What is the demo standard deduction for 2030? (Insufficient Evidence Refusal)
def test_query_demo_standard_deduction_2030(db_session: Session, demo_user: User):
    res = copilot_agent.process_query(
        db=db_session,
        user_id=demo_user.id,
        query="What is the demo standard deduction for 2030?",
        tax_year_filter="2026"
    )
    ans = res["answer"]
    assert res["confidence_score"] == "INSUFFICIENT"
    assert "INSUFFICIENT" in ans
    assert len(res["citations"]) == 0


# TEST 7: What is the standard deduction for 2024?
def test_query_standard_deduction_2024(db_session: Session, demo_user: User):
    res = copilot_agent.process_query(
        db=db_session,
        user_id=demo_user.id,
        query="What is the standard deduction for 2024?",
        tax_year_filter="2026"
    )
    ans = res["answer"]
    assert "$14,600" in ans
    assert res["confidence_score"] == "HIGH"
    assert len(res["citations"]) == 1
    assert "2024" in res["citations"][0]["filename"] or "2024" in str(res["citations"][0].get("tax_year"))
