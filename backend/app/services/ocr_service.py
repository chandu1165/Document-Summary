import io
import re
from typing import Dict, Any, List
from PIL import Image

_ocr_engine = None

def get_ocr_engine():
    """Lazy load RapidOCR engine to avoid slow startup when not performing OCR."""
    global _ocr_engine
    if _ocr_engine is None:
        try:
            from rapidocr_onnxruntime import RapidOCR
            _ocr_engine = RapidOCR()
        except Exception as e:
            print(f"Warning: RapidOCR initialization error: {e}")
            _ocr_engine = None
    return _ocr_engine


def clean_ocr_text(text: str) -> str:
    """Clean extracted OCR text."""
    if not text:
        return ""
    text = text.replace("\r\n", "\n").replace("\r", "\n")
    text = re.sub(r'[ \t]+', ' ', text)
    text = re.sub(r'\n{3,}', '\n\n', text)
    return text.strip()


def extract_text_from_image_bytes(image_bytes: bytes) -> Dict[str, Any]:
    """
    Extract text from raw image bytes (PNG, JPG, JPEG).
    Returns dict with extracted text, character count, and word count.
    """
    try:
        image = Image.open(io.BytesIO(image_bytes))
        # Ensure image is in RGB mode
        if image.mode != "RGB":
            image = image.convert("RGB")
    except Exception as e:
        raise ValueError(f"Invalid image file: {str(e)}")

    return extract_text_from_pil_image(image)


def extract_text_from_pil_image(image: Image.Image) -> Dict[str, Any]:
    """Extract text from a PIL Image instance using RapidOCR."""
    ocr = get_ocr_engine()
    if ocr is None:
        return {
            "text": "OCR engine is currently unavailable.",
            "extracted_length": 0,
            "word_count": 0,
            "success": False
        }

    try:
        import numpy as np
        img_np = np.array(image)
        result, _ = ocr(img_np)
        
        if not result:
            return {
                "text": "No readable text was detected in this image.",
                "extracted_length": 0,
                "word_count": 0,
                "success": True
            }

        # RapidOCR result format: [[box, text, confidence], ...]
        extracted_lines = []
        for line in result:
            if len(line) >= 2 and line[1]:
                extracted_lines.append(str(line[1]))

        raw_text = "\n".join(extracted_lines)
        cleaned_text = clean_ocr_text(raw_text)

        if not cleaned_text:
            cleaned_text = "No readable text was detected in this image."

        words = cleaned_text.split()

        return {
            "text": cleaned_text,
            "extracted_length": len(cleaned_text),
            "word_count": len(words),
            "success": True
        }
    except Exception as e:
        print(f"OCR processing exception: {e}")
        return {
            "text": "No readable text could be extracted from this document.",
            "extracted_length": 0,
            "word_count": 0,
            "success": False
        }


def extract_text_from_multiple_images(images: List[Image.Image]) -> str:
    """Extract text from multiple PIL images (e.g. scanned PDF pages) and combine them."""
    page_texts = []
    for idx, img in enumerate(images):
        res = extract_text_from_pil_image(img)
        text = res.get("text", "").strip()
        if text and text != "No readable text was detected in this image.":
            page_texts.append(f"--- Page {idx + 1} (OCR) ---\n{text}")

    return "\n\n".join(page_texts).strip()
