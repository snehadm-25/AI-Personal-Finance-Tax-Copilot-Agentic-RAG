from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, ConfigDict, Field


class CitationSchema(BaseModel):
    document_id: Optional[str] = None
    filename: str
    page_number: Optional[int] = None
    section: Optional[str] = None
    source_type: str  # document, tax_knowledge, financial_record
    excerpt: str
    tax_year: Optional[str] = None


class ToolUsedSchema(BaseModel):
    tool_name: str
    arguments: Dict[str, Any]
    result: Any


class ChatRequest(BaseModel):
    conversation_id: Optional[str] = None
    message: str = Field(..., min_length=1)
    tax_year_filter: Optional[str] = None


class MessageResponse(BaseModel):
    id: str
    conversation_id: str
    role: str
    content: str
    citations: List[CitationSchema] = []
    tools_used: List[ToolUsedSchema] = []
    confidence_score: str = "High"  # High, Medium, Low, Refusal
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ChatResponse(BaseModel):
    conversation_id: str
    message: MessageResponse


class ConversationResponse(BaseModel):
    id: str
    user_id: str
    title: str
    created_at: datetime
    updated_at: datetime
    message_count: int = 0
    messages: List[MessageResponse] = []

    model_config = ConfigDict(from_attributes=True)
