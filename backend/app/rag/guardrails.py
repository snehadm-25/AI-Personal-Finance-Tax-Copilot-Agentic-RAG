import re
from typing import List, Dict, Any, Tuple


class Guardrails:
    REFUSAL_MESSAGE = "I couldn't find sufficient evidence in the available knowledge base to answer this accurately."
    TAX_REFUSAL_SUFFIX = "Please verify current information using official tax authorities or a qualified professional."

    @staticmethod
    def validate_evidence(
        query: str,
        retrieved_contexts: List[Dict[str, Any]],
        target_tax_year: str = "2026"
    ) -> Tuple[bool, str, float]:
        """
        Validates whether retrieved context contains sufficient evidence for the query.
        Returns: (is_sufficient, confidence_rating, max_score)
        """
        if not retrieved_contexts:
            return False, "INSUFFICIENT", 0.0

        # Extract explicit year from query if mentioned
        explicit_years = re.findall(r'\b(202[0-9]|203[0-9]|204[0-9])\b', query)
        explicit_query_year = explicit_years[0] if explicit_years else target_tax_year

        max_score = 0.0
        tax_year_matched = False

        for ctx in retrieved_contexts:
            rel_score = ctx.get("relevance_percentage", 0) / 100.0
            hybrid_score = ctx.get("hybrid_score", ctx.get("similarity_score", 0.0))
            score = max(rel_score, hybrid_score)

            meta = ctx.get("metadata", {})
            doc_year = str(meta.get("tax_year", ""))

            if doc_year == explicit_query_year:
                tax_year_matched = True
                score += 0.15  # Bonus for exact year match

            if score > max_score:
                max_score = score

        # If an explicit year (e.g. 2030) was requested, but no retrieved context matches that year
        if explicit_years and not tax_year_matched:
            return False, "INSUFFICIENT", max_score

        if max_score < 0.40:
            return False, "INSUFFICIENT", max_score

        if max_score >= 0.60 and tax_year_matched:
            confidence = "HIGH"
        elif max_score >= 0.45:
            confidence = "MEDIUM"
        else:
            confidence = "LOW"

        return True, confidence, max_score


guardrails = Guardrails()
