from fastapi import APIRouter, UploadFile, File, HTTPException, status
from pydantic import BaseModel, Field
from typing import Optional, List

from app.utils.validation import validate_document_file
from app.services.pdf_service import extract_text_from_pdf, render_pdf_pages_as_images
from app.services.ocr_service import extract_text_from_image_bytes, extract_text_from_multiple_images
from app.services.summary_service import generate_summary

router = APIRouter(prefix="/api")


class SummarizeRequest(BaseModel):
    text: str = Field(..., description="Extracted document text to summarize")
    summary_length: str = Field("medium", description="Summary length: short, medium, or long")


class SummarizeResponse(BaseModel):
    success: bool
    summary: str
    key_points: List[str]
    error: Optional[str] = None


@router.get("/health")
def health_check():
    """Health check endpoint."""
    return {"status": "ok"}


@router.post("/documents/extract")
async def extract_document_text(file: UploadFile = File(...)):
    """
    Endpoint to upload a PDF or image file and extract text and metadata.
    Supports PDF text parsing with OCR fallback for scanned PDFs, and RapidOCR for images.
    """
    try:
        content = await file.read()
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Failed to read uploaded file: {str(e)}"
        )

    # Validate file format, size, and content
    filename, ext, file_size = validate_document_file(file, content)

    ocr_applied = False
    page_count = 1

    if ext == ".pdf":
        try:
            pdf_res = extract_text_from_pdf(content)
            page_count = pdf_res["page_count"]
            text = pdf_res["text"]

            # If PDF contains almost no text, trigger OCR fallback on PDF pages
            if pdf_res["requires_ocr"]:
                page_images = render_pdf_pages_as_images(content)
                if page_images:
                    ocr_text = extract_text_from_multiple_images(page_images)
                    if ocr_text:
                        text = ocr_text
                        ocr_applied = True
        except ValueError as ve:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=str(ve)
            )
        except Exception as e:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Failed to extract text from PDF: {str(e)}"
            )

    else:
        # Image OCR (PNG, JPG, JPEG)
        ocr_applied = True
        try:
            img_res = extract_text_from_image_bytes(content)
            text = img_res["text"]
        except ValueError as ve:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=str(ve)
            )
        except Exception as e:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Failed to extract text from image: {str(e)}"
            )

    words = text.split() if text else []

    return {
        "success": True,
        "file_name": filename,
        "file_type": file.content_type or f"file/{ext.lstrip('.')}",
        "file_size": file_size,
        "page_count": page_count,
        "text": text,
        "extracted_length": len(text),
        "word_count": len(words),
        "ocr_applied": ocr_applied
    }


@router.post("/documents/summarize", response_model=SummarizeResponse)
async def summarize_document_endpoint(payload: SummarizeRequest):
    """
    Endpoint to receive extracted document text and summary length,
    and return an AI generated summary and key points.
    """
    if not payload.text or not payload.text.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Document text is empty. Cannot generate summary."
        )

    res = generate_summary(payload.text, payload.summary_length)

    if not res.get("success"):
        error_msg = res.get("error", "Summary generation failed. Please try again.")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=error_msg
        )

    return SummarizeResponse(
        success=True,
        summary=res.get("summary", ""),
        key_points=res.get("key_points", []),
    )
