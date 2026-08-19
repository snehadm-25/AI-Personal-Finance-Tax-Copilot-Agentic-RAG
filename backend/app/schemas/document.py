from datetime import datetime
from typing import Optional, List, Any
from pydantic import BaseModel, ConfigDict


class DocumentChunkResponse(BaseModel):
    id: str
    chunk_index: int
    content: str
    metadata_json: Optional[dict] = None

    model_config = ConfigDict(from_attributes=True)


class DocumentResponse(BaseModel):
    id: str
    user_id: str
    filename: str
    file_path: str
    file_size: int
    mime_type: str
    status: str  # UPLOADING, PROCESSING, INDEXED, FAILED
    error_message: Optional[str] = None
    document_type: str
    chunk_count: int = 0
    uploaded_at: datetime

    model_config = ConfigDict(from_attributes=True)
