import os
import logging
from datetime import date, datetime, timezone
from sqlalchemy.orm import Session
from app.database.connection import SessionLocal, Base, engine
from app.core.security import get_password_hash
from app.models.user import User
from app.models.financial import FinancialAccount, Income, Expense, Budget
from app.models.document import Document, DocumentChunk
from app.models.tax import TaxKnowledge
from app.services.document_service import document_service
from app.rag.vector_store import vector_store

logger = logging.getLogger("copilot.seed")


def seed_demo_data():
    Base.metadata.create_all(bind=engine)
    db: Session = SessionLocal()

    try:
        # 1. Ensure Demo PDFs exist
        from app.database.create_sample_pdfs import create_sample_pdf
        pdf_dir = "data/sample_documents"
        os.makedirs(pdf_dir, exist_ok=True)
        demo_pdf_path = os.path.join(pdf_dir, "AI_Finance_Tax_Copilot_Demo_Knowledge_Guide_2026.pdf")
        
        # Always regenerate demo PDF to ensure latest exact facts
        from app.database import create_sample_pdfs
        create_sample_pdfs.main() if hasattr(create_sample_pdfs, 'main') else None

        # 2. Create Demo User
        demo_user = db.query(User).filter(User.email == "demo@example.com").first()
        if not demo_user:
            demo_user = User(
                email="demo@example.com",
                hashed_password=get_password_hash("Password123!"),
                full_name="Alex Morgan (Demo Account)"
            )
            db.add(demo_user)
            db.commit()
            db.refresh(demo_user)
            logger.info(f"Created demo user: {demo_user.email}")

        user_id = demo_user.id

        # 3. Financial Accounts
        if not db.query(FinancialAccount).filter(FinancialAccount.user_id == user_id).first():
            account = FinancialAccount(
                user_id=user_id,
                name="Primary High-Yield Checking",
                account_type="Checking",
                currency="USD",
                balance=18450.00
            )
            db.add(account)

        # 4. Income Entries (Matching Demo Profile $7,000 monthly / $84,000 annual)
        if db.query(Income).filter(Income.user_id == user_id).count() == 0:
            incomes = [
                Income(user_id=user_id, amount=7000.00, category="Salary", date=date(2026, 8, 1), description="TechCorp Systems Monthly Salary"),
                Income(user_id=user_id, amount=7000.00, category="Salary", date=date(2026, 7, 1), description="July Salary")
            ]
            db.add_all(incomes)

        # 5. Expense Entries (Matching Demo Profile Housing $2,000, Groceries $420, Transportation $450)
        if db.query(Expense).filter(Expense.user_id == user_id).count() == 0:
            expenses = [
                Expense(user_id=user_id, amount=2000.00, category="Housing", date=date(2026, 8, 2), description="Monthly Apartment Rent"),
                Expense(user_id=user_id, amount=420.00, category="Food/Groceries", date=date(2026, 8, 5), description="Monthly Groceries"),
                Expense(user_id=user_id, amount=450.00, category="Transportation", date=date(2026, 8, 8), description="Transit & Vehicle Expense"),
                Expense(user_id=user_id, amount=300.00, category="Utilities", date=date(2026, 8, 10), description="Power & Water"),
                Expense(user_id=user_id, amount=400.00, category="Entertainment", date=date(2026, 8, 12), description="Dining & Recreations")
            ]
            db.add_all(expenses)

        # 6. Budgets
        if db.query(Budget).filter(Budget.user_id == user_id).count() == 0:
            budgets = [
                Budget(user_id=user_id, category="Housing", monthly_limit=2000.00, month_year="2026-08"),
                Budget(user_id=user_id, category="Food/Groceries", monthly_limit=600.00, month_year="2026-08"),
                Budget(user_id=user_id, category="Transportation", monthly_limit=450.00, month_year="2026-08")
            ]
            db.add_all(budgets)

        # 7. Document Indexing: AI_Finance_Tax_Copilot_Demo_Knowledge_Guide_2026.pdf
        doc_filename = "AI_Finance_Tax_Copilot_Demo_Knowledge_Guide_2026.pdf"
        existing_doc = db.query(Document).filter(
            Document.user_id == user_id,
            Document.filename == doc_filename
        ).first()

        if existing_doc:
            # Delete old chunks & re-index to ensure fresh content
            vector_store.delete_document_chunks(existing_doc.id)
            db.query(DocumentChunk).filter(DocumentChunk.document_id == existing_doc.id).delete()
            db.delete(existing_doc)
            db.commit()

        if os.path.exists(demo_pdf_path):
            doc = Document(
                user_id=user_id,
                filename=doc_filename,
                file_path=demo_pdf_path,
                file_size=os.path.getsize(demo_pdf_path),
                mime_type="application/pdf",
                document_type="synthetic_tax_finance_guide",
                status="INDEXED"
            )
            db.add(doc)
            db.commit()
            db.refresh(doc)

            chunks_data = document_service.extract_text_and_chunks(
                file_path=demo_pdf_path,
                document_id=doc.id,
                filename=doc_filename,
                document_type="synthetic_tax_finance_guide"
            )

            # Ensure tax_year=2026 metadata is attached to all chunks of this demo PDF
            for c in chunks_data:
                c["metadata"]["tax_year"] = "2026"
                c["metadata"]["source"] = "user_uploaded_demo_document"

            vector_ids = vector_store.add_document_chunks(
                user_id=user_id,
                document_id=doc.id,
                chunks=chunks_data
            )

            for idx, c in enumerate(chunks_data):
                chunk_rec = DocumentChunk(
                    document_id=doc.id,
                    chunk_index=c["chunk_index"],
                    content=c["content"],
                    metadata_json=c["metadata"],
                    vector_id=vector_ids[idx] if idx < len(vector_ids) else None
                )
                db.add(chunk_rec)
            db.commit()
            logger.info(f"Indexed demo document {doc_filename} with {len(chunks_data)} chunks")

        # 8. Tax Knowledge Base Seeding & Vector Indexing (Strict tax_year metadata)
        db.query(TaxKnowledge).delete()
        db.commit()

        tax_items = [
            TaxKnowledge(
                title="2026 Synthetic Demo Standard Deduction",
                content="For this fictional demonstration dataset, the demo standard deduction is $15,000 for Tax Year 2026. This is synthetic demo data and is not an official IRS tax figure.",
                tax_year="2026",
                category="Deductions",
                source="AI_Finance_Tax_Copilot_Demo_Knowledge_Guide_2026.pdf",
                version="1.0"
            ),
            TaxKnowledge(
                title="2026 Synthetic Demo Retirement Contribution Limit",
                content="For this fictional demonstration dataset, the demo retirement contribution limit is $24,000 for Tax Year 2026. This is synthetic demo data and is not an official IRS tax figure.",
                tax_year="2026",
                category="Rules",
                source="AI_Finance_Tax_Copilot_Demo_Knowledge_Guide_2026.pdf",
                version="1.0"
            ),
            TaxKnowledge(
                title="2024 Standard Deductions and Filing Status",
                content="For Tax Year 2024, official IRS standard deduction amounts are: Single filers: $14,600; Married filing jointly: $29,200; Head of household: $21,900.",
                tax_year="2024",
                category="Deductions",
                source="IRS Publication 501 (2024)",
                version="1.0"
            ),
            TaxKnowledge(
                title="2025 Standard Deductions Overview",
                content="For Tax Year 2025, inflation-adjusted standard deduction amounts are: Single filers: $15,000; Married filing jointly: $30,000; Head of Household: $22,500.",
                tax_year="2025",
                category="Deductions",
                source="IRS Revenue Procedure 2024-40",
                version="1.0"
            ),
            TaxKnowledge(
                title="2024 Capital Gains Tax Brackets",
                content="Long-term capital gains tax rates for 2024: 0% up to $47,025 taxable income for single filers; 15% from $47,026 to $518,900; 20% over $518,900.",
                tax_year="2024",
                category="Capital Gains",
                source="IRS Topic No. 409 Capital Gains and Losses",
                version="1.0"
            ),
            TaxKnowledge(
                title="401(k) and IRA Contribution Limits 2024",
                content="The 401(k) employee contribution limit for 2024 is $23,000. The IRA contribution limit for 2024 is $7,000.",
                tax_year="2024",
                category="Rules",
                source="IRS Notice 2023-75",
                version="1.0"
            )
        ]
        db.add_all(tax_items)
        db.commit()

        all_tax = db.query(TaxKnowledge).all()
        for t in all_tax:
            vector_store.add_tax_knowledge(
                tax_id=t.id,
                title=t.title,
                content=t.content,
                tax_year=t.tax_year,
                category=t.category,
                source=t.source
            )
        logger.info(f"Indexed {len(all_tax)} tax knowledge entries into VectorStore")

        db.commit()
        logger.info("Demo database seeding complete!")

    except Exception as e:
        logger.error(f"Error seeding demo data: {e}", exc_info=True)
        db.rollback()
    finally:
        db.close()


if __name__ == "__main__":
    seed_demo_data()
