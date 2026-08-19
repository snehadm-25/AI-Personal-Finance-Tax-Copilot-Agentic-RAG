from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.api.deps import get_current_user
from app.models.user import User
from app.models.financial import Budget, Expense
from app.schemas.financial import BudgetCreate, BudgetUpdate, BudgetResponse

router = APIRouter(prefix="/budgets", tags=["Budgets"])


@router.get("", response_model=List[BudgetResponse])
def get_budgets(
    month_year: Optional[str] = Query(None, description="YYYY-MM e.g. 2026-08"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(Budget).filter(Budget.user_id == current_user.id)
    if month_year:
        query = query.filter(Budget.month_year == month_year)

    budgets = query.all()
    results = []

    for b in budgets:
        # Calculate spent amount in this category & month
        expenses = db.query(Expense).filter(
            Expense.user_id == current_user.id,
            Expense.category == b.category
        ).all()

        spent = 0.0
        for e in expenses:
            if e.date.strftime("%Y-%m") == b.month_year:
                spent += e.amount

        remaining = b.monthly_limit - spent
        utilization = (spent / b.monthly_limit * 100) if b.monthly_limit > 0 else 0.0

        results.append({
            "id": b.id,
            "user_id": b.user_id,
            "category": b.category,
            "monthly_limit": b.monthly_limit,
            "month_year": b.month_year,
            "spent_amount": round(spent, 2),
            "remaining_amount": round(remaining, 2),
            "utilization_percentage": round(utilization, 2),
            "created_at": b.created_at
        })

    return results


@router.post("", response_model=BudgetResponse, status_code=status.HTTP_201_CREATED)
def create_budget(
    budget_in: BudgetCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    existing = db.query(Budget).filter(
        Budget.user_id == current_user.id,
        Budget.category == budget_in.category,
        Budget.month_year == budget_in.month_year
    ).first()

    if existing:
        existing.monthly_limit = budget_in.monthly_limit
        db.commit()
        db.refresh(existing)
        b = existing
    else:
        b = Budget(
            user_id=current_user.id,
            category=budget_in.category,
            monthly_limit=budget_in.monthly_limit,
            month_year=budget_in.month_year
        )
        db.add(b)
        db.commit()
        db.refresh(b)

    return {
        "id": b.id,
        "user_id": b.user_id,
        "category": b.category,
        "monthly_limit": b.monthly_limit,
        "month_year": b.month_year,
        "spent_amount": 0.0,
        "remaining_amount": b.monthly_limit,
        "utilization_percentage": 0.0,
        "created_at": b.created_at
    }


@router.delete("/{budget_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_budget(
    budget_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    b = db.query(Budget).filter(Budget.id == budget_id, Budget.user_id == current_user.id).first()
    if not b:
        raise HTTPException(status_code=404, detail="Budget not found")
    db.delete(b)
    db.commit()
    return None
