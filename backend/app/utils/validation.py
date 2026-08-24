import os
import re
from typing import Tuple
from fastapi import UploadFile, HTTPException, status

ALLOWED_EXTENSIONS = {".pdf", ".png", ".jpg", ".jpeg"}
ALLOWED_MIME_TYPES = {
    "application/pdf",
    "image/png",
    "image/jpeg",
    "image/pjpeg",
    "application/x-pdf",
}

MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024  # 10 MB


def sanitize_filename(filename: str) -> str:
    """Sanitize the uploaded file name to prevent directory traversal or invalid characters."""
    if not filename:
        return "unnamed_document"
    # Extract basename
    clean_name = os.path.basename(filename)
    # Strip dangerous characters
    clean_name = re.sub(r'[^\w\s\.-]', '_', clean_name)
    return clean_name or "document"


def validate_document_file(file: UploadFile, file_bytes: bytes) -> Tuple[str, str, int]:
    """
    Validate uploaded file extension, MIME type, size, and non-emptiness.
    Returns (sanitized_filename, file_extension, file_size).
    Raises HTTPException with clear error messages if validation fails.
    """
    filename = sanitize_filename(file.filename)
    _, ext = os.path.splitext(filename.lower())

    # 1. Extension check
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported file type. Please upload a PDF, PNG, JPG, or JPEG file."
        )

    # 2. Content / Size check
    file_size = len(file_bytes)
    if file_size == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is empty. Please select a valid document."
        )

    if file_size > MAX_FILE_SIZE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File is too large. Please upload a file smaller than 10 MB."
        )

    # 3. Content type / MIME check (for safety)
    content_type = (file.content_type or "").lower()
    if content_type and content_type not in ALLOWED_MIME_TYPES and content_type != "application/octet-stream":
        # Check if ext matches allowed extensions despite browser MIME ambiguity
        if ext not in ALLOWED_EXTENSIONS:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Unsupported file type. Please upload a PDF, PNG, JPG, or JPEG file."
            )

    return filename, ext, file_size
