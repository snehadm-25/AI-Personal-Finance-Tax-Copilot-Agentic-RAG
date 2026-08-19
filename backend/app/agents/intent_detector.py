import re
from typing import List, Dict, Any


class IntentDetector:
    """
    Analyzes user prompt to determine primary intent and dispatch appropriate retrieval/tools workflow.
    Intents: FINANCIAL_PROFILE, TRANSACTION_ANALYSIS, BUDGET_ANALYSIS, TAX_INFORMATION, DOCUMENT_QA, CALCULATION, GENERAL_FINANCE, UNSUPPORTED
    """

    @staticmethod
    def detect_intent(prompt: str) -> Dict[str, Any]:
        p = prompt.lower()

        intents = []
        tools_needed = []

        # Financial Profile intent (e.g. "What is Alex Morgan's annual gross income?")
        if any(w in p for w in ["alex morgan", "annual gross income", "monthly gross income", "user profile", "user's annual", "gross income"]):
            intents.append("FINANCIAL_PROFILE")
            tools_needed.append("retrieve_financial_document")

        # Tax calculation intent
        if any(w in p for w in ["tax estimate", "calculate tax", "how much tax", "tax bracket", "tax owed", "tax liability"]):
            intents.append("TAX_CALC")
            tools_needed.append("calculate_tax_estimate")

        # Tax Information intent
        if any(w in p for w in ["deduction", "deductions", "standard deduction", "tax deduction", "irs", "tax rule", "tax code", "401k", "ira", "capital gains", "w2", "w-2", "1099"]):
            intents.append("TAX_INFORMATION")
            tools_needed.append("retrieve_tax_information")

        # Budget analysis / queries
        if any(w in p for w in ["housing budget", "food budget", "transportation budget", "budget limit", "budget utilization", "percentage of my income", "budget"]):
            intents.append("BUDGET_ANALYSIS")
            tools_needed.append("calculate_budget_percentage")
            tools_needed.append("retrieve_financial_document")

        # Transaction Analysis intent
        if any(w in p for w in ["how much spent", "spent on groceries", "grocery expense", "total expense", "total spending", "calculate expense", "my expenses", "spending pattern"]):
            intents.append("TRANSACTION_ANALYSIS")
            tools_needed.append("calculate_expenses")
            tools_needed.append("analyze_expense_categories")
            tools_needed.append("retrieve_financial_document")

        # Document QA
        if any(w in p for w in ["document", "pdf", "uploaded file", "summary of document", "what does this document say", "receipt", "guide"]):
            intents.append("DOCUMENT_QA")
            tools_needed.append("retrieve_financial_document")

        # General unsupported future year check
        if re.search(r'\b(203[0-9]|204[0-9])\b', p):
            intents.append("UNSUPPORTED")

        if not intents:
            intents.append("GENERAL_FINANCE")

        return {
            "primary_intent": intents[0],
            "all_intents": intents,
            "tools_needed": list(set(tools_needed))
        }


intent_detector = IntentDetector()
