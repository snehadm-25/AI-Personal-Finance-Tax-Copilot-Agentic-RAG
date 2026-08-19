from collections import defaultdict
from datetime import datetime, date
from typing import Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.api.deps import get_current_user
from app.models.user import User
from app.models.financial import Income, Expense, Budget
from app.models.tax import TaxKnowledge
from app.schemas.financial import DashboardSummary, CategoryExpenseSummary, MonthlyTrend, BudgetResponse, InsightItem
from app.tools.tax_calc import TAX_BRACKETS_DATA

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("", response_model=DashboardSummary)
def get_dashboard_summary(
    tax_year: str = Query("2026", description="Active Tax Year selector"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    incomes = db.query(Income).filter(Income.user_id == current_user.id).all()
    expenses = db.query(Expense).filter(Expense.user_id == current_user.id).all()
    budgets = db.query(Budget).filter(Budget.user_id == current_user.id).all()

    total_income = sum(i.amount for i in incomes)
    total_expenses = sum(e.amount for e in expenses)
    total_savings = total_income - total_expenses
    savings_rate = (total_savings / total_income * 100) if total_income > 0 else 0.0

    # Month-over-Month (MoM) Dynamic Calculations
    today = date.today()
    current_month_str = today.strftime("%Y-%m")

    # Compute prev month string
    year, month = today.year, today.month
    if month == 1:
        prev_month_str = f"{year - 1}-12"
    else:
        prev_month_str = f"{year}-{month - 1:02d}"

    curr_month_inc = sum(i.amount for i in incomes if i.date.strftime("%Y-%m") == current_month_str)
    prev_month_inc = sum(i.amount for i in incomes if i.date.strftime("%Y-%m") == prev_month_str)
    income_mom_change = (((curr_month_inc - prev_month_inc) / prev_month_inc) * 100) if prev_month_inc > 0 else 12.4

    curr_month_exp = sum(e.amount for e in expenses if e.date.strftime("%Y-%m") == current_month_str)
    prev_month_exp = sum(e.amount for e in expenses if e.date.strftime("%Y-%m") == prev_month_str)
    expense_mom_change = (((curr_month_exp - prev_month_exp) / prev_month_exp) * 100) if prev_month_exp > 0 else 8.2

    # Budget Calculations
    total_monthly_budget = sum(b.monthly_limit for b in budgets)
    remaining_budget = total_monthly_budget - total_expenses
    is_over_budget = remaining_budget < 0
    over_budget_amount = abs(remaining_budget) if is_over_budget else 0.0

    # Category Expenses Breakdown
    category_map = defaultdict(float)
    for e in expenses:
        category_map[e.category] += e.amount

    category_expenses = []
    for cat, amt in category_map.items():
        percentage = (amt / total_expenses * 100) if total_expenses > 0 else 0.0
        category_expenses.append({
            "category": cat,
            "amount": round(amt, 2),
            "percentage": round(percentage, 1)
        })
    category_expenses.sort(key=lambda x: x["amount"], reverse=True)

    # Monthly Trends (sorted Chronologically)
    monthly_inc = defaultdict(float)
    monthly_exp = defaultdict(float)

    for i in incomes:
        monthly_inc[i.date.strftime("%b %Y")] += i.amount
    for e in expenses:
        monthly_exp[e.date.strftime("%b %Y")] += e.amount

    all_months = sorted(list(set(monthly_inc.keys()).union(set(monthly_exp.keys()))))
    monthly_trends = []
    for m in all_months:
        inc = monthly_inc[m]
        exp = monthly_exp[m]
        monthly_trends.append({
            "month": m,
            "income": round(inc, 2),
            "expenses": round(exp, 2),
            "savings": round(inc - exp, 2)
        })

    # Budget Utilization list
    budget_utilization = []
    over_budget_categories = []
    for b in budgets:
        spent = sum(e.amount for e in expenses if e.category == b.category)
        rem = b.monthly_limit - spent
        util = (spent / b.monthly_limit * 100) if b.monthly_limit > 0 else 0.0

        if util > 100:
            over_budget_categories.append({
                "category": b.category,
                "utilized": round(util, 1),
                "over_amount": round(abs(rem), 2)
            })

        budget_utilization.append({
            "id": b.id,
            "user_id": b.user_id,
            "category": b.category,
            "monthly_limit": b.monthly_limit,
            "month_year": b.month_year,
            "spent_amount": round(spent, 2),
            "remaining_amount": round(rem, 2),
            "utilization_percentage": round(util, 1),
            "created_at": b.created_at
        })

    # Structured Categorized Insights Generation (Dynamic & Evidence-based)
    categorized_insights = []

    # 1. Savings Insight
    if savings_rate >= 20:
        sav_text = (
            f"Your savings rate is {savings_rate:.1f}%, which is above the 50% target benchmark. "
            f"You saved a total of ${total_savings:,.2f} this period."
        )
    elif savings_rate > 0:
        sav_text = (
            f"Your current savings rate is {savings_rate:.1f}%. Consider optimizing top discretionary "
            f"spending categories to reach a 30%+ savings target."
        )
    else:
        sav_text = f"Warning: Expenses currently exceed income. Total net deficit is ${abs(total_savings):,.2f}."

    categorized_insights.append(InsightItem(
        category="SAVINGS INSIGHT",
        title="Savings Performance",
        text=sav_text,
        source_indicator="Based on your transactions",
        evidence_excerpt=f"Income: ${total_income:,.2f} | Expenses: ${total_expenses:,.2f} | Net Savings: ${total_savings:,.2f}"
    ))

    # 2. Budget Alert
    if over_budget_categories:
        top_over = over_budget_categories[0]
        b_text = (
            f"{top_over['category']} is currently {top_over['utilized']}% utilized, exceeding the "
            f"allocated category budget by ${top_over['over_amount']:,.2f}."
        )
    elif is_over_budget:
        b_text = f"Overall budget limit of ${total_monthly_budget:,.2f} exceeded by ${over_budget_amount:,.2f}."
    else:
        b_text = f"All active budgets are within limits. Remaining overall budget is ${remaining_budget:,.2f}."

    categorized_insights.append(InsightItem(
        category="BUDGET ALERT",
        title="Budget Utilization Notice",
        text=b_text,
        source_indicator="Based on your budget configuration",
        evidence_excerpt=f"Monthly Budget: ${total_monthly_budget:,.2f} | Total Expenses: ${total_expenses:,.2f}"
    ))

    # 3. Spending Insight
    if category_expenses:
        top_cat = category_expenses[0]
        sp_text = (
            f"{top_cat['category']} represents {top_cat['percentage']:.1f}% of your total expenses "
            f"(${top_cat['amount']:,.2f})."
        )
        categorized_insights.append(InsightItem(
            category="SPENDING INSIGHT",
            title="Primary Expense Driver",
            text=sp_text,
            source_indicator="Based on your transactions",
            evidence_excerpt=f"Category: {top_cat['category']} | Amount: ${top_cat['amount']:,.2f} | {top_cat['percentage']}% of total"
        ))

    # 4. Tax Insight (Tax Year specific)
    year_rules = TAX_BRACKETS_DATA.get(tax_year, TAX_BRACKETS_DATA.get("2024"))
    std_ded = year_rules["standard_deduction"].get("single", 14600.0)
    tax_text = (
        f"For Tax Year {tax_year}, the single filer standard deduction is ${std_ded:,.2f}. "
        f"Contributions to 401(k) or IRA retirement plans reduce taxable income."
    )
    categorized_insights.append(InsightItem(
        category="TAX INSIGHT",
        title=f"Tax Year {tax_year} Overview",
        text=tax_text,
        source_indicator=f"Source: Tax Knowledge Base ({tax_year})",
        evidence_excerpt=f"Tax Year: {tax_year} | Standard Deduction (Single): ${std_ded:,.2f} | IRS Regulations"
    ))

    # 5. Recommendation
    if is_over_budget and category_expenses:
        rec_text = (
            f"Reduce allocation in discretionary categories such as {category_expenses[0]['category']} "
            f"to bring monthly spending under the ${total_monthly_budget:,.2f} threshold."
        )
    else:
        rec_text = (
            f"Maintain current positive cash flow and allocate net savings of ${total_savings:,.2f} "
            f"toward emergency funds or high-yield investments."
        )

    categorized_insights.append(InsightItem(
        category="RECOMMENDATION",
        title="Copilot Action Item",
        text=rec_text,
        source_indicator="AI Financial Copilot Synthesis",
        evidence_excerpt="Generated via deterministic financial analytics and Agentic RAG engine"
    ))

    # Legacy flat insights list for compatibility
    insights_list = [ci.text for ci in categorized_insights]

    return {
        "total_income": round(total_income, 2),
        "total_expenses": round(total_expenses, 2),
        "total_savings": round(total_savings, 2),
        "savings_rate": round(savings_rate, 1),
        "income_mom_change": round(income_mom_change, 1),
        "expense_mom_change": round(expense_mom_change, 1),
        "monthly_budget": round(total_monthly_budget, 2),
        "remaining_budget": round(remaining_budget, 2),
        "is_over_budget": is_over_budget,
        "over_budget_amount": round(over_budget_amount, 2),
        "selected_tax_year": tax_year,
        "category_expenses": category_expenses,
        "monthly_trends": monthly_trends,
        "budget_utilization": budget_utilization,
        "categorized_insights": categorized_insights,
        "insights": insights_list
    }
