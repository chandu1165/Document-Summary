import re
import fitz  # PyMuPDF
from typing import Dict, Any


def clean_text(text: str) -> str:
    """Normalize whitespace and remove excessive blank lines while maintaining structure."""
    if not text:
        return ""
    # Normalize carriage returns
    text = text.replace("\r\n", "\n").replace("\r", "\n")
    # Replace 3 or more consecutive newlines with 2 newlines
    text = re.sub(r'\n{3,}', '\n\n', text)
    # Strip trailing whitespace on each line
    lines = [line.rstrip() for line in text.split('\n')]
    return '\n'.join(lines).strip()


def extract_text_from_pdf(pdf_bytes: bytes) -> Dict[str, Any]:
    """
    Extract text page by page from PDF bytes using PyMuPDF.
    Detects if the PDF is scanned / low text content.
    Returns metadata and extracted text.
    """
    try:
        doc = fitz.open(stream=pdf_bytes, filetype="pdf")
    except Exception as e:
        raise ValueError(f"Corrupted or invalid PDF file: {str(e)}")

    page_count = len(doc)
    page_texts = []
    total_raw_len = 0

    for i in range(page_count):
        page = doc[i]
        text = page.get_text("text")
        cleaned = clean_text(text)
        if cleaned:
            total_raw_len += len(cleaned)
            if page_count > 1:
                page_texts.append(f"--- Page {i + 1} ---\n{cleaned}")
            else:
                page_texts.append(cleaned)

    full_extracted_text = "\n\n".join(page_texts).strip()

    # Determine if OCR is required (e.g., text length is extremely small for the number of pages)
    # Average text per normal page is ~200-500 words (~1000 chars). If total < 30 chars per page, it's likely scanned.
    requires_ocr = False
    if page_count > 0 and (total_raw_len < 30 or (total_raw_len / page_count) < 20):
        requires_ocr = True

    words = full_extracted_text.split() if full_extracted_text else []

    return {
        "text": full_extracted_text,
        "page_count": page_count,
        "requires_ocr": requires_ocr,
        "extracted_length": len(full_extracted_text),
        "word_count": len(words),
    }


def render_pdf_pages_as_images(pdf_bytes: bytes, max_pages: int = 5):
    """
    Render PDF pages to PIL Images for OCR fallback.
    Returns list of PIL Image objects.
    """
    try:
        doc = fitz.open(stream=pdf_bytes, filetype="pdf")
        images = []
        for i in range(min(len(doc), max_pages)):
            page = doc[i]
            pix = page.get_pixmap(dpi=150)
            from PIL import Image
            import io
            img = Image.open(io.BytesIO(pix.tobytes("png")))
            images.append(img)
        return images
    except Exception:
        return []
