from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session
from app.models.financial import Income, Expense, Budget


class FinancialCalculators:
    @staticmethod
    def calculate_income(db: Session, user_id: str, start_date: Optional[str] = None, end_date: Optional[str] = None) -> Dict[str, Any]:
        query = db.query(Income).filter(Income.user_id == user_id)
        incomes = query.all()

        total = sum(i.amount for i in incomes)
        by_category = {}
        for i in incomes:
            by_category[i.category] = by_category.get(i.category, 0.0) + i.amount

        return {
            "total_income": round(total, 2),
            "count": len(incomes),
            "by_category": {k: round(v, 2) for k, v in by_category.items()}
        }

    @staticmethod
    def calculate_expenses(db: Session, user_id: str) -> Dict[str, Any]:
        query = db.query(Expense).filter(Expense.user_id == user_id)
        expenses = query.all()

        total = sum(e.amount for e in expenses)
        by_category = {}
        for e in expenses:
            by_category[e.category] = by_category.get(e.category, 0.0) + e.amount

        return {
            "total_expenses": round(total, 2),
            "count": len(expenses),
            "by_category": {k: round(v, 2) for k, v in by_category.items()}
        }

    @staticmethod
    def calculate_savings(income_amount: float, expense_amount: float) -> Dict[str, Any]:
        savings = income_amount - expense_amount
        savings_rate = (savings / income_amount * 100) if income_amount > 0 else 0.0
        return {
            "income": round(income_amount, 2),
            "expenses": round(expense_amount, 2),
            "net_savings": round(savings, 2),
            "savings_rate_percentage": round(savings_rate, 2)
        }

    @staticmethod
    def calculate_budget_percentage(spending: float, budget_limit: float) -> Dict[str, Any]:
        utilization = (spending / budget_limit * 100) if budget_limit > 0 else 0.0
        remaining = budget_limit - spending
        return {
            "spending": round(spending, 2),
            "budget_limit": round(budget_limit, 2),
            "remaining_budget": round(remaining, 2),
            "utilization_percentage": round(utilization, 2),
            "is_over_budget": spending > budget_limit
        }

    @staticmethod
    def analyze_expense_categories(db: Session, user_id: str) -> Dict[str, Any]:
        expenses = db.query(Expense).filter(Expense.user_id == user_id).all()
        total = sum(e.amount for e in expenses)
        if total == 0:
            return {"total": 0.0, "categories": []}

        category_map = {}
        for e in expenses:
            category_map[e.category] = category_map.get(e.category, 0.0) + e.amount

        categories = []
        for cat, amt in category_map.items():
            categories.append({
                "category": cat,
                "amount": round(amt, 2),
                "percentage": round((amt / total) * 100, 2)
            })

        categories.sort(key=lambda x: x["amount"], reverse=True)
        top_category = categories[0]["category"] if categories else None

        return {
            "total_expenses": round(total, 2),
            "categories": categories,
            "top_spending_category": top_category
        }

    @staticmethod
    def analyze_monthly_spending(db: Session, user_id: str) -> Dict[str, Any]:
        expenses = db.query(Expense).filter(Expense.user_id == user_id).all()
        monthly_map = {}
        for e in expenses:
            month_str = e.date.strftime("%Y-%m")
            monthly_map[month_str] = monthly_map.get(month_str, 0.0) + e.amount

        sorted_months = sorted(monthly_map.items())
        avg_spending = (sum(monthly_map.values()) / len(monthly_map)) if monthly_map else 0.0

        return {
            "monthly_breakdown": [{"month": m, "amount": round(amt, 2)} for m, amt in sorted_months],
            "average_monthly_spending": round(avg_spending, 2)
        }


financial_calculators = FinancialCalculators()
