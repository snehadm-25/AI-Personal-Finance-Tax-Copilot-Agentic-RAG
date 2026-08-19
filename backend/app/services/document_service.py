import os
import re
from datetime import datetime, timezone
from typing import List, Dict, Any
from pypdf import PdfReader
from app.core.logging import logger


class DocumentService:
    @staticmethod
    def extract_text_and_chunks(
        file_path: str,
        document_id: str,
        filename: str,
        document_type: str = "tax_document",
        chunk_size: int = 500,
        chunk_overlap: int = 100
    ) -> List[Dict[str, Any]]:
        """
        Extracts text from PDF page by page and chunks text retaining page metadata.
        """
        if not os.path.exists(file_path):
            raise FileNotFoundError(f"File not found: {file_path}")

        reader = PdfReader(file_path)
        chunks = []
        global_chunk_idx = 0
        upload_date = datetime.now(timezone.utc).strftime("%Y-%m-%d")

        for page_num, page in enumerate(reader.pages, start=1):
            text = page.extract_text() or ""
            text = re.sub(r'\s+', ' ', text).strip()

            if not text:
                continue

            # Section detection heuristic
            sections = re.findall(r'(?:SECTION|PART|CHAPTER|ARTICLE|\d+\.\d+)\s+[A-Z0-9\s]+', text, re.IGNORECASE)
            current_section = sections[0].strip() if sections else f"Page {page_num}"

            # Create overlapping chunks
            start = 0
            while start < len(text):
                end = start + chunk_size
                chunk_text = text[start:end]

                if chunk_text.strip():
                    chunk_metadata = {
                        "document_id": document_id,
                        "filename": filename,
                        "page_number": page_num,
                        "section": current_section,
                        "upload_date": upload_date,
                        "document_type": document_type,
                        "source": filename,
                        "chunk_index": global_chunk_idx
                    }
                    chunks.append({
                        "chunk_index": global_chunk_idx,
                        "content": chunk_text,
                        "metadata": chunk_metadata
                    })
                    global_chunk_idx += 1

                start += (chunk_size - chunk_overlap)

        logger.info(f"Extracted {len(chunks)} chunks from {filename} ({len(reader.pages)} pages)")
        return chunks


document_service = DocumentService()
