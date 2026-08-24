# Document Summary Assistant

A full-stack, production-quality AI application designed to extract text from PDF documents and scanned images, analyze the content, and generate accurate, structured summaries and key bullet points.

---

## Features

- **Multi-Format Upload**: Drag-and-drop or file picker support for PDFs (`.pdf`) and image files (`.png`, `.jpg`, `.jpeg`).
- **PDF Text Parsing**: Fast page-by-page text extraction powered by PyMuPDF (`fitz`), preserving structural line breaks and whitespace.
- **Scanned PDF & Image OCR**: Automatic fallback to Optical Character Recognition (RapidOCR) for images and scanned PDF documents containing minimal or no extractable text.
- **Customizable AI Summary Lengths**:
  - **Short**: 100–150 words (quick overview)
  - **Medium**: 200–300 words (balanced summary)
  - **Long**: 350–500 words (detailed analysis)
- **Key Points Extraction**: Automatically identifies and formats main takeaways into bullet points.
- **Long Document Handling**: Intelligent text chunking to split and summarize large documents exceeding model token limits (>3,000 words).
- **Metadata Card**: Displays file name, file size, page count, word count, and OCR status badges.
- **Collapsible Raw Text Viewer**: Inspect extracted raw document text directly in the UI.
- **Copy & Download**: One-click copying to clipboard and export to `.txt` files.
- **Recent Summaries History**: Client-side document history stored in `localStorage`.
- **Validation & Error Prevention**: Strict file extension, MIME type, empty file, and 10 MB size limit checks with user-friendly error banners.

---

## Technology Stack

### Frontend
- **React 18**: UI component tree.
- **Vite 5**: Fast development server and build tool.
- **Tailwind CSS 3**: Modern responsive styling and UI design.
- **Lucide React**: Clean UI icons.
- **Axios**: HTTP client for API communication.

### Backend
- **Python 3.12 / FastAPI**: Fast RESTful Web API framework.
- **PyMuPDF (`fitz`)**: High-performance PDF parser.
- **RapidOCR (`rapidocr-onnxruntime`)**: Standalone cross-platform OCR engine.
- **Pillow (`PIL`)**: Image processing and conversion.
- **Pytest**: Backend unit and integration test suite.
- **Google Generative AI & OpenAI SDKs**: Provider-agnostic AI summarization.

---

## Architecture & Data Flow

```
document-summary-assistant/
├── frontend/                  # React + Vite UI
│   ├── src/
│   │   ├── components/        # UploadArea, FileInfo, SummaryOptions, SummaryResult, KeyPoints, ExtractedText, History, LoadingState
│   │   ├── services/          # api.js client
│   │   ├── App.jsx            # Main dashboard controller
│   │   └── main.jsx           # Entry point
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
├── backend/                   # FastAPI Backend
│   ├── app/
│   │   ├── main.py            # FastAPI entry & CORS setup
│   │   ├── routes/            # REST API endpoints
│   │   ├── services/          # pdf_service, ocr_service, summary_service
│   │   └── utils/             # file validation logic
│   ├── tests/                 # Pytest suite
│   ├── requirements.txt       # Python dependencies
│   └── .env.example           # Environment template
└── README.md
```

### How It Works
1. **Upload & Validation**: User drops or selects a document. The frontend and backend validate format (PDF, PNG, JPG, JPEG) and size (≤ 10 MB).
2. **Text Extraction**:
   - PDFs are processed page-by-page with PyMuPDF.
   - If a PDF is a scanned document (little/no text layer detected), the backend automatically renders page images and triggers OCR.
   - Images are processed directly through RapidOCR.
3. **Text Processing & Chunking**: If the extracted text exceeds single-request limits (>3,000 words), it is split into chunks, summarized individually, and combined.
4. **AI Summary Generation**: The backend calls the active AI model (Gemini or OpenAI) with length constraints (Short/Medium/Long) and receives structured JSON output.
5. **Display & History**: The frontend renders the formatted summary, key points, raw text viewer, copy/download options, and saves a snippet in `localStorage` history.

---

## Installation & Setup

### Prerequisites
- **Node.js** (v18 or higher)
- **Python** (v3.10 or higher)

### 1. Backend Setup

Navigate to the `backend` directory:
```bash
cd backend
```

Create a virtual environment (optional but recommended):
```bash
python -m venv venv
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate
```

Install dependencies:
```bash
pip install -r requirements.txt
```

Configure Environment Variables:
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Edit `.env` and add your API key (e.g. `GEMINI_API_KEY=your_key_here` or `OPENAI_API_KEY=your_key_here`).

Start the backend server:
```bash
python -m uvicorn app.main:app --reload --port 8000
```
Backend will run at: `http://localhost:8000` (API Docs at `http://localhost:8000/docs`).

### 2. Frontend Setup

In a new terminal, navigate to the `frontend` directory:
```bash
cd frontend
```

Install dependencies:
```bash
npm install
```

Start the frontend development server:
```bash
npm run dev
```
Frontend will run at: `http://localhost:5173`.

---

## Environment Variables

### Backend (`backend/.env`)
| Variable | Description | Default |
|---|---|---|
| `GEMINI_API_KEY` | Google Gemini API Key | Required (or OpenAI) |
| `OPENAI_API_KEY` | OpenAI API Key (Alternative) | Optional |
| `PREFERRED_AI_PROVIDER` | `auto`, `gemini`, or `openai` | `auto` |
| `MAX_FILE_SIZE_MB` | Maximum allowed upload size | `10` |
| `CORS_ORIGINS` | Allowed origins for CORS | `http://localhost:5173` |

### Frontend (`frontend/.env`)
| Variable | Description | Default |
|---|---|---|
| `VITE_API_URL` | URL of the backend API | `http://localhost:8000` |

---

## API Endpoints

### 1. Health Check
`GET /api/health`  
Returns backend status.  
**Response:**
```json
{ "status": "ok" }
```

### 2. Document Text Extraction
`POST /api/documents/extract`  
Accepts `multipart/form-data` file upload.  
**Response:**
```json
{
  "success": true,
  "file_name": "sample.pdf",
  "file_type": "application/pdf",
  "file_size": 145020,
  "page_count": 2,
  "text": "Extracted content...",
  "extracted_length": 1250,
  "word_count": 210,
  "ocr_applied": false
}
```

### 3. Generate AI Summary
`POST /api/documents/summarize`  
Accepts JSON payload.  
**Request:**
```json
{
  "text": "Extracted document text...",
  "summary_length": "medium"
}
```
**Response:**
```json
{
  "success": true,
  "summary": "Generated summary...",
  "key_points": [
    "Key takeaway point 1",
    "Key takeaway point 2"
  ]
}
```

---

## Running Automated Tests

Run backend tests using Pytest:
```bash
cd backend
python -m pytest
```

---

## Deployment

### Frontend (Vercel / Netlify)
1. Deploy the `frontend/` directory to Vercel or Netlify.
2. Set the environment variable:
   `VITE_API_URL=https://your-backend-service.onrender.com`

### Backend (Render / Railway / Fly.io)
1. Deploy the `backend/` directory as a Web Service.
2. Build Command: `pip install -r requirements.txt`
3. Start Command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
4. Set Environment Variables:
   - `GEMINI_API_KEY` or `OPENAI_API_KEY`
   - `CORS_ORIGINS=https://your-frontend-domain.vercel.app`

---

## Limitations

- **OCR Accuracy**: Depends on image clarity, resolution, and handwriting styles.
- **Large Document Processing**: Documents over 10,000 words require chunking, which increases API call latency.
- **AI Dependencies**: Summarization accuracy relies on the underlying LLM provider response.

---

## Future Improvements

- Multi-language OCR support.
- User accounts and cloud document storage.
- Export summaries directly to formatted PDF and DOCX documents.
- Support for additional document types (`.docx`, `.txt`, `.pptx`).
