import os
import shutil
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.logging import logger
from app.database.connection import get_db
from app.api.deps import get_current_user
from app.models.user import User
from app.models.document import Document, DocumentChunk
from app.schemas.document import DocumentResponse
from app.services.document_service import document_service
from app.rag.vector_store import vector_store

router = APIRouter(prefix="/documents", tags=["Document Management"])


@router.post("/upload", response_model=DocumentResponse, status_code=status.HTTP_201_CREATED)
async def upload_document(
    file: UploadFile = File(...),
    document_type: str = Form("tax_document"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only PDF files are supported."
        )

    # Save uploaded file
    user_upload_dir = os.path.join(settings.UPLOAD_DIR, current_user.id)
    os.makedirs(user_upload_dir, exist_ok=True)
    file_path = os.path.join(user_upload_dir, file.filename)

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    file_size = os.path.getsize(file_path)
    if file_size > settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024:
        os.remove(file_path)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File exceeds maximum allowed size of {settings.MAX_UPLOAD_SIZE_MB}MB."
        )

    # Create Document record
    doc = Document(
        user_id=current_user.id,
        filename=file.filename,
        file_path=file_path,
        file_size=file_size,
        mime_type="application/pdf",
        document_type=document_type,
        status="PROCESSING"
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)

    try:
        # Extract text & chunk
        chunks_data = document_service.extract_text_and_chunks(
            file_path=file_path,
            document_id=doc.id,
            filename=file.filename,
            document_type=document_type
        )

        if not chunks_data:
            doc.status = "FAILED"
            doc.error_message = "No readable text could be extracted from PDF."
            db.commit()
            raise HTTPException(status_code=400, detail=doc.error_message)

        # Index chunks in VectorStore
        vector_ids = vector_store.add_document_chunks(
            user_id=current_user.id,
            document_id=doc.id,
            chunks=chunks_data
        )

        # Save Chunks in SQL DB
        for idx, c in enumerate(chunks_data):
            chunk_rec = DocumentChunk(
                document_id=doc.id,
                chunk_index=c["chunk_index"],
                content=c["content"],
                metadata_json=c["metadata"],
                vector_id=vector_ids[idx] if idx < len(vector_ids) else None
            )
            db.add(chunk_rec)

        doc.status = "INDEXED"
        db.commit()
        db.refresh(doc)

        logger.info(f"Successfully processed and indexed document {doc.id} ({len(chunks_data)} chunks)")

    except Exception as e:
        logger.error(f"Error processing document upload: {e}")
        doc.status = "FAILED"
        doc.error_message = str(e)
        db.commit()
        raise HTTPException(status_code=500, detail=f"Document indexing failed: {str(e)}")

    chunk_count = db.query(DocumentChunk).filter(DocumentChunk.document_id == doc.id).count()

    return {
        "id": doc.id,
        "user_id": doc.user_id,
        "filename": doc.filename,
        "file_path": doc.file_path,
        "file_size": doc.file_size,
        "mime_type": doc.mime_type,
        "status": doc.status,
        "error_message": doc.error_message,
        "document_type": doc.document_type,
        "chunk_count": chunk_count,
        "uploaded_at": doc.uploaded_at
    }


@router.get("", response_model=List[DocumentResponse])
def list_documents(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    docs = db.query(Document).filter(Document.user_id == current_user.id).order_by(Document.uploaded_at.desc()).all()
    results = []
    for d in docs:
        chunk_count = db.query(DocumentChunk).filter(DocumentChunk.document_id == d.id).count()
        results.append({
            "id": d.id,
            "user_id": d.user_id,
            "filename": d.filename,
            "file_path": d.file_path,
            "file_size": d.file_size,
            "mime_type": d.mime_type,
            "status": d.status,
            "error_message": d.error_message,
            "document_type": d.document_type,
            "chunk_count": chunk_count,
            "uploaded_at": d.uploaded_at
        })
    return results


@router.delete("/{document_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_document(
    document_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    doc = db.query(Document).filter(Document.id == document_id, Document.user_id == current_user.id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    # Remove file from storage
    if os.path.exists(doc.file_path):
        try:
            os.remove(doc.file_path)
        except Exception as e:
            logger.error(f"Failed to delete file from disk: {e}")

    # Remove chunks from vector store
    vector_store.delete_document_chunks(doc.id)

    # Delete from DB
    db.delete(doc)
    db.commit()
    return None
