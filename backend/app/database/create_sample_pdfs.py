import os
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas

def create_sample_pdf(filename: str, pages_content: list):
    os.makedirs("data/sample_documents", exist_ok=True)
    file_path = os.path.join("data/sample_documents", filename)

    c = canvas.Canvas(file_path, pagesize=letter)
    width, height = letter

    for page_idx, (title, content) in enumerate(pages_content):
        if page_idx > 0:
            c.showPage()

        # Title
        c.setFont("Helvetica-Bold", 16)
        c.drawString(50, height - 50, title)

        # Content lines
        c.setFont("Helvetica", 11)
        text_object = c.beginText(50, height - 90)
        text_object.setLeading(16)

        for line in content.split("\n"):
            text_object.textLine(line)

        c.drawText(text_object)

    c.save()
    print(f"Created sample PDF: {file_path}")


def main():
    # 1. Main Demo Knowledge & Profile Guide 2026
    demo_guide_pages = [
        (
            "DEMO USER FINANCIAL PROFILE 2026",
            "Document: AI_Finance_Tax_Copilot_Demo_Knowledge_Guide_2026.pdf\n"
            "Tax Year: 2026\n"
            "Section: Demo User Financial Profile\n\n"
            "Primary User Profile:\n"
            "- Name: Alex Morgan\n"
            "- Annual Gross Income: $84,000\n"
            "- Monthly Gross Income: $7,000\n"
            "- Monthly Housing Budget: $2,000\n"
            "- Monthly Food Budget: $600\n"
            "- Monthly Groceries Expense: $420\n"
            "- Monthly Transportation Budget: $450\n"
            "- Monthly Savings Target: 20%\n"
            "- Employer: TechCorp Systems LLC"
        ),
        (
            "DEMO TAX KNOWLEDGE — SYNTHETIC 2026",
            "Document: AI_Finance_Tax_Copilot_Demo_Knowledge_Guide_2026.pdf\n"
            "Tax Year: 2026\n"
            "Section: Demo Tax Knowledge — Synthetic\n\n"
            "Notice: The following rules are synthetic demonstration data for application testing:\n"
            "Demo Rule A: For this fictional dataset, the demo standard deduction is $15,000 for Tax Year 2026.\n"
            "Demo Rule B: Synthetic Tax Year 2026 capital gains rate is 15% for single filers.\n"
            "Demo Rule C: For this fictional dataset, the demo retirement contribution limit is $24,000 for Tax Year 2026.\n"
            "Disclaimer: This is synthetic demo data and is not an official IRS tax figure."
        )
    ]
    create_sample_pdf("AI_Finance_Tax_Copilot_Demo_Knowledge_Guide_2026.pdf", demo_guide_pages)

    # 2. Form W2 2024 Sample
    w2_pages = [
        (
            "2024 FORM W-2 WAGE AND TAX STATEMENT",
            "Employer: TechCorp Solutions Inc. (EIN: 12-3456789)\n"
            "Employee: Alex Morgan (SSN: XXX-XX-6789)\n"
            "Box 1 Wages, tips, other comp: $95,000.00\n"
            "Box 2 Federal income tax withheld: $14,250.00\n"
            "Box 3 Social security wages: $95,000.00\n"
            "Box 4 Social security tax withheld: $5,890.00\n"
            "Box 5 Medicare wages and tips: $95,000.00\n"
            "Box 6 Medicare tax withheld: $1,377.50\n"
            "Box 12a Code D 401(k) contributions: $12,500.00"
        )
    ]
    create_sample_pdf("Form_W2_2024_Sample.pdf", w2_pages)

    # 3. 2024 Individual Tax Guide
    tax2024_pages = [
        (
            "2024 INDIVIDUAL TAX GUIDE",
            "Tax Year: 2024\n"
            "Section: Standard Deductions 2024\n\n"
            "2024 Standard Deductions:\n"
            "Single Filers: $14,600\n"
            "Married Filing Jointly: $29,200\n"
            "Head of Household: $21,900"
        )
    ]
    create_sample_pdf("Income_Tax_Guide_2024.pdf", tax2024_pages)


if __name__ == "__main__":
    main()
