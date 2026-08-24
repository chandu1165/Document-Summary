import io
import fitz
import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.utils.validation import MAX_FILE_SIZE_BYTES

client = TestClient(app)


def test_health_check():
    """Verify health check endpoint returns 200 status."""
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_unsupported_file_type():
    """Verify that uploading unsupported file types returns 400 Bad Request."""
    file_content = b"Some random text content"
    files = {"file": ("test.txt", io.BytesIO(file_content), "text/plain")}
    response = client.post("/api/documents/extract", files=files)
    assert response.status_code == 400
    assert "Unsupported file type" in response.json()["detail"]


def test_empty_file_upload():
    """Verify that uploading an empty file returns 400 Bad Request."""
    files = {"file": ("empty.pdf", io.BytesIO(b""), "application/pdf")}
    response = client.post("/api/documents/extract", files=files)
    assert response.status_code == 400
    assert "empty" in response.json()["detail"].lower()


def test_oversized_file_upload():
    """Verify that uploading a file larger than 10MB returns 400 Bad Request."""
    # Create fake oversized bytes
    oversized_bytes = b"0" * (MAX_FILE_SIZE_BYTES + 1024)
    files = {"file": ("large.pdf", io.BytesIO(oversized_bytes), "application/pdf")}
    response = client.post("/api/documents/extract", files=files)
    assert response.status_code == 400
    assert "too large" in response.json()["detail"].lower()


def test_pdf_text_extraction():
    """Verify valid PDF text extraction page count and text output."""
    doc = fitz.open()
    page = doc.new_page()
    page.insert_text((50, 50), "Document Summary Assistant Integration Test Sample Text.")
    pdf_bytes = doc.tobytes()
    doc.close()

    files = {"file": ("sample.pdf", io.BytesIO(pdf_bytes), "application/pdf")}
    response = client.post("/api/documents/extract", files=files)
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert data["file_name"] == "sample.pdf"
    assert data["page_count"] == 1
    assert "Integration Test Sample Text" in data["text"]


def test_summarize_empty_text_validation():
    """Verify summarization endpoint rejects empty text payload."""
    payload = {"text": "", "summary_length": "short"}
    response = client.post("/api/documents/summarize", json=payload)
    assert response.status_code == 400
    assert "empty" in response.json()["detail"].lower()
