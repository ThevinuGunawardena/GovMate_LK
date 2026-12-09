"""Smart Document Reader service with automatic temporary file deletion."""

import logging
import os
import re
import tempfile
import uuid
from pathlib import Path
from typing import Dict, List, Optional, Tuple

from pypdf import PdfReader

from app.config import Settings
from app.knowledge.loader import get_service_by_id
from app.schemas import (
    ApplicationStep,
    ChecklistItem,
    DocumentAnalysisResponse,
    DocumentSection,
    LanguageCode,
    SourceCitation,
)
from app.services.gemini_client import DISCLAIMERS, try_gemini_document_extraction
from app.services.rag import retrieve_relevant_chunks

logger = logging.getLogger(__name__)

ALLOWED_EXTENSIONS = {".pdf", ".png", ".jpg", ".jpeg", ".webp"}

PRIVACY_NOTICES: Dict[LanguageCode, str] = {
    "en": "Privacy safeguard: Temporary uploaded file was processed in-memory/transiently and deleted immediately after analysis. Avoid uploading sensitive personal numbers (NIC/Passport numbers) when asking general questions.",
    "si": "පෞද්ගලිකත්ව ආරක්ෂාව: උඩුගත කළ තාවකාලික ගොනුව විශ්ලේෂණයෙන් පසු වහාම මකා දමන ලදී. අනවශ්‍ය පුද්ගලික අංක (NIC/ගමන් බලපත්‍ර අංක) උඩුගත කිරීමෙන් වළකින්න.",
    "ta": "தனியுரிமை பாதுகாப்பு: பதிவேற்றப்பட்ட தற்காலிக கோப்பு பகுப்பாய்விற்குப் பிறகு உடனடியாக நீக்கப்பட்டது. தேவையற்ற தனிப்பட்ட எண்களை (NIC/கடவுச்சீட்டு எண்கள்) பதிவேற்றுவதைத் தவிர்க்கவும்.",
}


def extract_text_from_pdf_file(pdf_path: Path) -> str:
    reader = PdfReader(str(pdf_path))
    pages_text: List[str] = []
    for idx, page in enumerate(reader.pages, start=1):
        txt = (page.extract_text() or "").strip()
        if txt:
            pages_text.append(f"--- Page {idx} ---\n{txt}")
    return "\n\n".join(pages_text)


def _heuristic_parse_text(text: str) -> Tuple[str, List[DocumentSection], List[str], List[str]]:
    """Parse structured sections, requirements, and fees/deadlines from extracted PDF text."""
    lines = [line.strip() for line in text.splitlines() if line.strip() and not line.startswith("--- Page")]
    if not lines:
        return (
            "No machine-readable text could be extracted from this file (it may be a scanned image).",
            [],
            [],
            [],
        )

    purpose = " ".join(lines[:3])[:400]
    sections: List[DocumentSection] = []
    requirements: List[str] = []
    fees_deadlines: List[str] = []

    current_heading = "Document Summary"
    current_buf: List[str] = []

    heading_pattern = re.compile(r"^(\d+[\.\)]\s+[A-Z].+|[A-Z][A-Z0-9\s\-/&]{4,})$")
    req_keywords = ("required", "must", "birth certificate", "nic", "photo", "form", "copy", "original", "affidavit", "medical")
    fee_keywords = ("lkr", "rs.", "fee", "free", "days", "months", "years", "deadline", "valid", "within", "penalty")

    for line in lines:
        if heading_pattern.match(line) and len(line) < 90:
            if current_buf:
                sections.append(DocumentSection(heading=current_heading, summary=" ".join(current_buf)[:450]))
                current_buf = []
            current_heading = line
        else:
            current_buf.append(line)

        lower = line.lower()
        clean_line = line.lstrip("•-*0123456789. ")
        if any(k in lower for k in req_keywords) and len(clean_line) > 12:
            if clean_line not in requirements:
                requirements.append(clean_line)
        if any(k in lower for k in fee_keywords) and len(clean_line) > 10:
            if clean_line not in fees_deadlines:
                fees_deadlines.append(clean_line)

    if current_buf:
        sections.append(DocumentSection(heading=current_heading, summary=" ".join(current_buf)[:450]))

    return purpose, sections[:6], requirements[:10], fees_deadlines[:8]


def analyze_document_bytes(
    settings: Settings,
    filename: str,
    content: bytes,
    mime_type: str,
    language: LanguageCode = "en",
) -> DocumentAnalysisResponse:
    """Save uploaded bytes to a transient temp file, analyze, and ALWAYS delete the temp file."""
    tmp_dir = (
        Path(tempfile.gettempdir()) / "govmate_tmp_uploads"
        if os.environ.get("VERCEL")
        else settings.base_dir / "tmp_uploads"
    )
    tmp_dir.mkdir(parents=True, exist_ok=True)
    ext = Path(filename).suffix.lower() or ".bin"
    temp_path = tmp_dir / f"{uuid.uuid4().hex}{ext}"

    extracted_text = ""
    temp_deleted = False
    try:
        temp_path.write_bytes(content)
        if ext == ".pdf":
            try:
                extracted_text = extract_text_from_pdf_file(temp_path)
            except Exception as exc:
                logger.warning("PDF text extraction error for %s: %s", filename, exc)
                extracted_text = ""
    finally:
        if temp_path.exists():
            temp_path.unlink()
        temp_deleted = not temp_path.exists()

    # Try Gemini multimodal extraction first if configured
    gemini_parsed = try_gemini_document_extraction(
        settings=settings,
        file_bytes=content,
        mime_type=mime_type,
        extracted_text=extracted_text,
        language=language,
    )

    ai_mode = "gemini" if gemini_parsed else "grounded_fallback"
    uncertainty_warnings: List[str] = []

    if gemini_parsed:
        purpose = str(gemini_parsed.get("document_purpose", "")).strip()
        sections = [
            DocumentSection(heading=s.get("heading", "Section"), summary=s.get("summary", ""))
            for s in gemini_parsed.get("sections", [])
            if isinstance(s, dict)
        ]
        stated_requirements = [str(r) for r in gemini_parsed.get("stated_requirements", [])]
        fees_and_deadlines = [str(f) for f in gemini_parsed.get("fees_and_deadlines", [])]
        uncertainty_warnings.extend(str(w) for w in gemini_parsed.get("uncertainty_warnings", []))
    else:
        purpose, sections, stated_requirements, fees_and_deadlines = _heuristic_parse_text(extracted_text)
        if ext != ".pdf":
            uncertainty_warnings.append(
                "Image OCR/vision understanding requires a configured GEMINI_API_KEY. Configure GEMINI_API_KEY in .env for full image form reading."
            )
        elif not extracted_text.strip():
            uncertainty_warnings.append(
                "This PDF appears to be scanned without embedded text. Configure GEMINI_API_KEY to enable Gemini multimodal reading."
            )

    # Match document content to curated official Sri Lankan services for grounded citations, guide & checklist
    lookup_query = f"{filename} {purpose} {' '.join(stated_requirements[:5])} {extracted_text[:1000]}"
    retrieval = retrieve_relevant_chunks(lookup_query, top_k=3, min_score=1.0)

    detected_service = get_service_by_id(retrieval.best_service_id) if retrieval.best_service_id else None
    citations: List[SourceCitation] = []
    steps: List[ApplicationStep] = []
    checklist: List[ChecklistItem] = []

    if detected_service:
        citations.append(
            SourceCitation(
                service_id=detected_service["id"],
                title=detected_service["title"].get(language) or detected_service["title"]["en"],
                authority=detected_service["authority"],
                url=detected_service["official_url"],
                last_verified=detected_service["last_verified"],
                snippet=detected_service["summary"].get(language) or detected_service["summary"]["en"],
            )
        )
        steps = [ApplicationStep(**s) for s in detected_service.get("steps", [])]
        checklist = [ChecklistItem(**d) for d in detected_service.get("required_documents", [])]
        uncertainty_warnings.extend(detected_service.get("uncertainty_notes", []))
        if not settings.gemini_configured and language in ("si", "ta"):
            purpose = (
                f"[{detected_service['title'][language]}] "
                f"{detected_service['summary'][language]}"
            )
    else:
        uncertainty_warnings.append(
            "No matching curated official service record was found for this document. "
            "Verify requirements directly with the issuing Sri Lankan government department."
        )
        # Still provide checklist items directly from extracted document requirements
        for idx, req in enumerate(stated_requirements, start=1):
            checklist.append(
                ChecklistItem(
                    id=f"doc-req-{idx}",
                    item=req,
                    required=True,
                    condition="Extracted from uploaded document",
                    source_title=f"Uploaded file: {filename}",
                    source_url="",
                    last_verified="Uploaded document",
                )
            )

    return DocumentAnalysisResponse(
        filename=filename,
        language=language,
        ai_mode=ai_mode,
        document_purpose=purpose,
        detected_service_id=detected_service["id"] if detected_service else None,
        detected_service_title=(
            detected_service["title"].get(language) or detected_service["title"]["en"]
            if detected_service
            else None
        ),
        sections=sections,
        stated_requirements=stated_requirements,
        fees_and_deadlines=fees_and_deadlines,
        step_by_step_guide=steps,
        checklist=checklist,
        citations=citations,
        uncertainty_warnings=list(dict.fromkeys(uncertainty_warnings)),
        privacy_notice=PRIVACY_NOTICES[language],
        temp_file_deleted=temp_deleted,
        disclaimer=DISCLAIMERS[language],
    )
