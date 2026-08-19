from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, ConfigDict, Field


class TaxSearchRequest(BaseModel):
    query: str
    tax_year: Optional[str] = "2024"
    category: Optional[str] = None


class TaxKnowledgeResponse(BaseModel):
    id: str
    title: str
    content: str
    tax_year: str
    category: str
    source: str
    version: str
    metadata_json: Optional[dict] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class TaxEstimateRequest(BaseModel):
    annual_income: float = Field(..., gt=0)
    filing_status: str = Field("single", description="single, married_joint, married_separate, head_of_household")
    deductions: float = Field(0.0, ge=0)
    tax_year: str = Field("2024")


class BracketBreakdown(BaseModel):
    rate: float
    taxable_in_bracket: float
    tax_amount: float


class TaxEstimateResponse(BaseModel):
    tax_year: str
    filing_status: str
    gross_income: float
    standard_deduction: float
    itemized_deductions: float
    effective_deduction: float
    taxable_income: float
    estimated_tax: float
    effective_tax_rate: float
    marginal_tax_rate: float
    bracket_breakdown: List[BracketBreakdown]
    disclaimer: str = "This estimate is for educational and informational purposes only and does not constitute professional tax advice."
