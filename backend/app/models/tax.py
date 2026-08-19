import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, DateTime, Text, JSON
from app.database.connection import Base


class TaxKnowledge(Base):
    __tablename__ = "tax_knowledge"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    title = Column(String, nullable=False, index=True)
    content = Column(Text, nullable=False)
    tax_year = Column(String, nullable=False, index=True, default="2024")
    category = Column(String, nullable=False, index=True)  # Deductions, Tax Brackets, Capital Gains, Credits, Exemption, Rules
    source = Column(String, nullable=False)  # IRS Publication, State Tax Code, Official Guide
    version = Column(String, nullable=False, default="1.0")
    metadata_json = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
