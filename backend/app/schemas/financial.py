from datetime import datetime, date
from typing import Optional, List, Dict
from pydantic import BaseModel, ConfigDict, Field


# Income Schemas
class IncomeCreate(BaseModel):
    amount: float = Field(..., gt=0, description="Income amount must be greater than 0")
    category: str = Field(..., description="Salary, Freelance, Investment, Bonus, Other")
    date: date
    description: Optional[str] = None


class IncomeUpdate(BaseModel):
    amount: Optional[float] = Field(None, gt=0)
    category: Optional[str] = None
    date: Optional[date] = None
    description: Optional[str] = None


class IncomeResponse(BaseModel):
    id: str
    user_id: str
    amount: float
    category: str
    date: date
    description: Optional[str] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# Expense Schemas
class ExpenseCreate(BaseModel):
    amount: float = Field(..., gt=0, description="Expense amount must be greater than 0")
    category: str = Field(..., description="Housing, Utilities, Food, Transportation, Healthcare, Entertainment, Shopping, Taxes, Other")
    date: date
    description: Optional[str] = None


class ExpenseUpdate(BaseModel):
    amount: Optional[float] = Field(None, gt=0)
    category: Optional[str] = None
    date: Optional[date] = None
    description: Optional[str] = None


class ExpenseResponse(BaseModel):
    id: str
    user_id: str
    amount: float
    category: str
    date: date
    description: Optional[str] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# Budget Schemas
class BudgetCreate(BaseModel):
    category: str
    monthly_limit: float = Field(..., gt=0)
    month_year: str = Field(..., description="Format YYYY-MM e.g. 2026-08")


class BudgetUpdate(BaseModel):
    monthly_limit: Optional[float] = Field(None, gt=0)


class BudgetResponse(BaseModel):
    id: str
    user_id: str
    category: str
    monthly_limit: float
    month_year: str
    spent_amount: float = 0.0
    remaining_amount: float = 0.0
    utilization_percentage: float = 0.0
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# Dashboard Schemas
class CategoryExpenseSummary(BaseModel):
    category: str
    amount: float
    percentage: float


class MonthlyTrend(BaseModel):
    month: str
    income: float
    expenses: float
    savings: float


class InsightItem(BaseModel):
    category: str  # 'SAVINGS INSIGHT' | 'BUDGET ALERT' | 'SPENDING INSIGHT' | 'TAX INSIGHT' | 'RECOMMENDATION'
    title: str
    text: str
    source_indicator: str  # e.g., 'Based on your transactions', 'Source: Tax Knowledge Base (2026)'
    evidence_excerpt: Optional[str] = None


class DashboardSummary(BaseModel):
    total_income: float
    total_expenses: float
    total_savings: float
    savings_rate: float
    income_mom_change: float = 0.0
    expense_mom_change: float = 0.0
    monthly_budget: float
    remaining_budget: float
    is_over_budget: bool = False
    over_budget_amount: float = 0.0
    selected_tax_year: str = "2026"
    category_expenses: List[CategoryExpenseSummary]
    monthly_trends: List[MonthlyTrend]
    budget_utilization: List[BudgetResponse]
    categorized_insights: List[InsightItem]
    insights: List[str]
