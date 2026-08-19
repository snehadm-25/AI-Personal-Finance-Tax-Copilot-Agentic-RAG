import pytest
from app.tools.tax_calc import tax_calculator
from app.tools.financial_calc import financial_calculators


def test_tax_calculator_2024():
    res = tax_calculator.calculate_tax_estimate(
        annual_income=100000.0,
        filing_status="single",
        tax_year="2024"
    )
    assert res["tax_year"] == "2024"
    assert res["gross_income"] == 100000.0
    assert res["standard_deduction"] == 14600.0
    assert res["taxable_income"] == 85400.0
    assert res["estimated_tax"] > 0
    assert "DISCLAIMER" in res["disclaimer"]


def test_tax_calculator_2025():
    res = tax_calculator.calculate_tax_estimate(
        annual_income=120000.0,
        filing_status="single",
        tax_year="2025"
    )
    assert res["tax_year"] == "2025"
    assert res["standard_deduction"] == 15000.0
    assert res["taxable_income"] == 105000.0


def test_savings_calculator():
    res = financial_calculators.calculate_savings(income_amount=8000.0, expense_amount=5200.0)
    assert res["income"] == 8000.0
    assert res["expenses"] == 5200.0
    assert res["net_savings"] == 2800.0
    assert res["savings_rate_percentage"] == 35.0


def test_budget_percentage_calculator():
    res = financial_calculators.calculate_budget_percentage(spending=650.0, budget_limit=700.0)
    assert res["spending"] == 650.0
    assert res["budget_limit"] == 700.0
    assert res["remaining_budget"] == 50.0
    assert res["utilization_percentage"] == 92.86
    assert res["is_over_budget"] is False
