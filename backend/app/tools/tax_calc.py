from typing import Dict, Any, List

# Tax rules configuration indexed by tax year
TAX_BRACKETS_DATA = {
    "2024": {
        "standard_deduction": {
            "single": 14600.0,
            "married_joint": 29200.0,
            "married_separate": 14600.0,
            "head_of_household": 21900.0
        },
        "brackets": {
            "single": [
                (11600, 0.10),
                (47150, 0.12),
                (100525, 0.22),
                (191950, 0.24),
                (243725, 0.32),
                (609350, 0.35),
                (float('inf'), 0.37)
            ],
            "married_joint": [
                (23200, 0.10),
                (94300, 0.12),
                (201050, 0.22),
                (383900, 0.24),
                (487450, 0.32),
                (731200, 0.35),
                (float('inf'), 0.37)
            ]
        }
    },
    "2025": {
        "standard_deduction": {
            "single": 15000.0,
            "married_joint": 30000.0,
            "married_separate": 15000.0,
            "head_of_household": 22500.0
        },
        "brackets": {
            "single": [
                (11925, 0.10),
                (48475, 0.12),
                (103350, 0.22),
                (197300, 0.24),
                (250525, 0.32),
                (626350, 0.35),
                (float('inf'), 0.37)
            ],
            "married_joint": [
                (23850, 0.10),
                (96950, 0.12),
                (206700, 0.22),
                (394600, 0.24),
                (501050, 0.32),
                (752700, 0.35),
                (float('inf'), 0.37)
            ]
        }
    }
}


class TaxCalculator:
    @staticmethod
    def calculate_tax_estimate(
        annual_income: float,
        filing_status: str = "single",
        itemized_deductions: float = 0.0,
        tax_year: str = "2024"
    ) -> Dict[str, Any]:
        year_data = TAX_BRACKETS_DATA.get(tax_year, TAX_BRACKETS_DATA["2024"])
        filing_status = filing_status.lower()

        std_deduction = year_data["standard_deduction"].get(filing_status, year_data["standard_deduction"]["single"])
        effective_deduction = max(std_deduction, itemized_deductions)
        taxable_income = max(0.0, annual_income - effective_deduction)

        brackets = year_data["brackets"].get(filing_status, year_data["brackets"]["single"])

        total_tax = 0.0
        prev_limit = 0.0
        bracket_breakdown = []
        marginal_rate = 0.0

        for limit, rate in brackets:
            if taxable_income > prev_limit:
                taxable_in_bracket = min(taxable_income - prev_limit, limit - prev_limit)
                tax_in_bracket = taxable_in_bracket * rate
                total_tax += tax_in_bracket
                marginal_rate = rate

                bracket_breakdown.append({
                    "rate": round(rate * 100, 1),
                    "taxable_in_bracket": round(taxable_in_bracket, 2),
                    "tax_amount": round(tax_in_bracket, 2)
                })

                if taxable_income <= limit:
                    break
                prev_limit = limit
            else:
                break

        effective_rate = (total_tax / annual_income * 100) if annual_income > 0 else 0.0

        return {
            "tax_year": tax_year,
            "filing_status": filing_status,
            "gross_income": round(annual_income, 2),
            "standard_deduction": round(std_deduction, 2),
            "itemized_deductions": round(itemized_deductions, 2),
            "effective_deduction": round(effective_deduction, 2),
            "taxable_income": round(taxable_income, 2),
            "estimated_tax": round(total_tax, 2),
            "effective_tax_rate": round(effective_rate, 2),
            "marginal_tax_rate": round(marginal_rate * 100, 1),
            "bracket_breakdown": bracket_breakdown,
            "disclaimer": "DISCLAIMER: This calculation is an educational tax estimate for illustrative purposes only. It is not professional tax advice."
        }


tax_calculator = TaxCalculator()
