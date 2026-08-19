from typing import List, Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.models.tax import TaxKnowledge
from app.schemas.tax import (
    TaxSearchRequest, TaxKnowledgeResponse,
    TaxEstimateRequest, TaxEstimateResponse
)
from app.tools.tax_calc import tax_calculator, TAX_BRACKETS_DATA
from app.rag.hybrid_retriever import hybrid_retriever

router = APIRouter(prefix="/tax", tags=["Tax Module"])


@router.post("/search", response_model=List[TaxKnowledgeResponse])
def search_tax_knowledge(
    request: TaxSearchRequest,
    db: Session = Depends(get_db)
):
    query = db.query(TaxKnowledge)
    if request.tax_year:
        query = query.filter(TaxKnowledge.tax_year == request.tax_year)
    if request.category:
        query = query.filter(TaxKnowledge.category == request.category)

    if request.query:
        # Search via SQL or Hybrid Vector Search
        results = hybrid_retriever.retrieve_tax_info(
            query=request.query,
            tax_year=request.tax_year,
            top_k=5
        )
        if results:
            # Map retrieved vector results to database or response format
            ret_ids = [r["metadata"].get("tax_id") for r in results if r["metadata"].get("tax_id")]
            if ret_ids:
                return db.query(TaxKnowledge).filter(TaxKnowledge.id.in_(ret_ids)).all()

    return query.limit(10).all()


@router.post("/estimate", response_model=TaxEstimateResponse)
def calculate_tax_estimate(request: TaxEstimateRequest):
    res = tax_calculator.calculate_tax_estimate(
        annual_income=request.annual_income,
        filing_status=request.filing_status,
        itemized_deductions=request.deductions,
        tax_year=request.tax_year
    )
    return res


@router.get("/rules")
def get_tax_rules_overview(tax_year: str = Query("2024")):
    year_data = TAX_BRACKETS_DATA.get(tax_year, TAX_BRACKETS_DATA["2024"])
    return {
        "tax_year": tax_year,
        "standard_deductions": year_data["standard_deduction"],
        "tax_brackets": year_data["brackets"],
        "disclaimer": "Educational tax rules overview. Does not constitute tax or legal advice."
    }
