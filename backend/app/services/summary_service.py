import os
import json
import re
from typing import Dict, Any, List
from dotenv import load_dotenv

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "").strip()
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "").strip()
PREFERRED_AI_PROVIDER = os.getenv("PREFERRED_AI_PROVIDER", "auto").lower()

WORD_LIMITS = {
    "short": "100 to 150 words",
    "medium": "200 to 300 words",
    "long": "350 to 500 words",
}

CHUNK_CHAR_LIMIT = 10000  # Approximately 2000-2500 words per chunk


def chunk_text(text: str, max_chars: int = CHUNK_CHAR_LIMIT) -> List[str]:
    """Split text into reasonable chunks on paragraph/line boundaries for long documents."""
    if len(text) <= max_chars:
        return [text]

    chunks = []
    paragraphs = text.split("\n\n")
    current_chunk = []
    current_length = 0

    for para in paragraphs:
        if current_length + len(para) > max_chars and current_chunk:
            chunks.append("\n\n".join(current_chunk))
            current_chunk = [para]
            current_length = len(para)
        else:
            current_chunk.append(para)
            current_length += len(para)

    if current_chunk:
        chunks.append("\n\n".join(current_chunk))

    return chunks


def build_system_prompt(length: str = "medium") -> str:
    word_guideline = WORD_LIMITS.get(length.lower(), "200 to 300 words")
    return f"""You are an expert Document Summarizer AI. Your task is to analyze the provided document text and produce a clean, faithful summary and key points.

STRICT INSTRUCTIONS:
1. Target summary length: {word_guideline}.
2. Produce a faithful summary based ONLY on facts present in the text.
3. DO NOT invent, assume, or add facts that are not present in the document.
4. Preserve important names, dates, numbers, metrics, and technical terms.
5. Focus on the main ideas and avoid unnecessary repetition.
6. Generate 4 to 7 important key points as a bulleted list of main takeaways.
7. Return your response STRICTLY as a valid JSON object with the following exact schema:
{{
  "summary": "The generated summary text...",
  "key_points": [
    "Key point 1...",
    "Key point 2...",
    "Key point 3..."
  ]
}}
Do NOT include markdown block tags around the JSON if possible, or ensure it is valid JSON."""


def parse_ai_json_response(response_text: str) -> Dict[str, Any]:
    """Parse JSON from AI response text, handling potential markdown fencing."""
    clean = response_text.strip()

    # Remove markdown code fence ```json ... ``` if present
    if clean.startswith("```"):
        lines = clean.split("\n")
        if lines[0].startswith("```"):
            lines = lines[1:]
        if lines and lines[-1].startswith("```"):
            lines = lines[:-1]
        clean = "\n".join(lines).strip()

    try:
        data = json.loads(clean)
        summary = data.get("summary", "")
        key_points = data.get("key_points", [])

        if isinstance(key_points, str):
            key_points = [kp.strip("- *").strip() for kp in key_points.split("\n") if kp.strip()]

        return {
            "summary": summary.strip(),
            "key_points": [str(kp).strip() for kp in key_points if str(kp).strip()]
        }
    except Exception:
        # Fallback regex extraction if JSON parsing fails
        summary_match = re.search(r'"summary"\s*:\s*"(.*?)"\s*,\s*"key_points"', clean, re.DOTALL)
        summary = summary_match.group(1) if summary_match else clean

        # Extract bullets
        bullet_matches = re.findall(r'[-*•]\s*(.+)', clean)
        key_points = bullet_matches if bullet_matches else ["Document summary generated successfully."]

        return {
            "summary": summary.replace("\\n", "\n").replace('\\"', '"').strip(),
            "key_points": key_points
        }


def call_gemini_api(prompt: str, text: str) -> str:
    """Call Google Gemini API using google-generativeai package."""
    import google.generativeai as genai
    genai.configure(api_key=GEMINI_API_KEY)
    
    candidate_models = ["gemini-3.6-flash", "gemini-2.5-flash", "gemini-flash-latest", "gemini-1.5-flash"]
    full_prompt = f"{prompt}\n\nDOCUMENT TEXT:\n{text}"

    last_error = None
    for model_name in candidate_models:
        try:
            model = genai.GenerativeModel(model_name)
            response = model.generate_content(full_prompt)
            if response and response.text:
                return response.text
        except Exception as e:
            print(f"Model {model_name} failed: {e}")
            last_error = e

    if last_error:
        raise last_error
    raise ValueError("Failed to generate content with available Gemini models.")



def call_openai_api(prompt: str, text: str) -> str:
    """Call OpenAI API using official python client."""
    from openai import OpenAI
    client = OpenAI(api_key=OPENAI_API_KEY)

    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[
            {"role": "system", "content": prompt},
            {"role": "user", "content": f"DOCUMENT TEXT:\n{text}"}
        ],
        temperature=0.3,
    )
    return response.choices[0].message.content


def invoke_ai_service(prompt: str, text: str) -> str:
    """Invoke the active AI service provider (Gemini or OpenAI)."""
    provider = PREFERRED_AI_PROVIDER

    if provider == "openai" and OPENAI_API_KEY:
        return call_openai_api(prompt, text)
    elif provider == "gemini" and GEMINI_API_KEY:
        return call_gemini_api(prompt, text)
    
    # Auto resolution
    if GEMINI_API_KEY:
        return call_gemini_api(prompt, text)
    elif OPENAI_API_KEY:
        return call_openai_api(prompt, text)
    else:
        raise ValueError(
            "No AI API key found. Please set GEMINI_API_KEY or OPENAI_API_KEY in your backend .env file."
        )


def generate_summary(text: str, summary_length: str = "medium") -> Dict[str, Any]:
    """
    Generate an AI summary from extracted document text.
    Handles long document chunking, prompt execution, JSON validation, and error wrapping.
    """
    cleaned_text = text.strip()
    if not cleaned_text or cleaned_text == "No readable text was detected in this image.":
        return {
            "success": False,
            "error": "No readable text available to summarize."
        }

    valid_lengths = {"short", "medium", "long"}
    if summary_length.lower() not in valid_lengths:
        summary_length = "medium"

    # Chunk long documents if necessary
    chunks = chunk_text(cleaned_text)
    
    if len(chunks) > 1:
        # Step 1: Intermediate summaries for each chunk
        intermediate_summaries = []
        for idx, chunk in enumerate(chunks):
            sub_prompt = build_system_prompt("short")
            try:
                raw_sub = invoke_ai_service(sub_prompt, chunk)
                parsed_sub = parse_ai_json_response(raw_sub)
                intermediate_summaries.append(parsed_sub.get("summary", ""))
            except Exception as e:
                print(f"Error summarizing chunk {idx + 1}: {e}")
                intermediate_summaries.append(chunk[:500])

        combined_text = "\n\n".join(intermediate_summaries)
    else:
        combined_text = cleaned_text

    # Step 2: Final summary generation
    system_prompt = build_system_prompt(summary_length)
    
    try:
        raw_response = invoke_ai_service(system_prompt, combined_text)
        result = parse_ai_json_response(raw_response)
        
        return {
            "success": True,
            "summary": result["summary"],
            "key_points": result["key_points"]
        }
    except ValueError as ve:
        # API Key missing or configuration error
        return {
            "success": False,
            "error": str(ve)
        }
    except Exception as e:
        print(f"AI summarization failed: {e}")
        return {
            "success": False,
            "error": "Summary generation failed. Please try again."
        }
