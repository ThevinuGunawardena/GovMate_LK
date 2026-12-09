"""Google Gemini API client with strictly grounded fallback when API key is unset."""

import json
import logging
from typing import Any, Dict, List, Optional, Tuple

from app.config import Settings
from app.knowledge.loader import KnowledgeChunk, get_service_by_id
from app.schemas import LanguageCode

logger = logging.getLogger(__name__)

DISCLAIMERS: Dict[LanguageCode, str] = {
    "en": "AI-generated explanation grounded in curated public sources. This is informational guidance only and is not an official government decision or legal advice.",
    "si": "මෙය සත්‍යාපිත රජයේ මූලාශ්‍ර මත පදනම් වූ AI පැහැදිලි කිරීමකි. මෙය තොරතුරු මඟ පෙන්වීමක් පමණක් වන අතර නිල රජයේ තීරණයක් හෝ නීතිමය උපදෙසක් නොවේ.",
    "ta": "சரிபார்க்கப்பட்ட அரசு ஆதாரங்களின் அடிப்படையில் AI உருவாக்கிய விளக்கம். இது தகவல் வழிகாட்டல் மட்டுமே; அதிகாரப்பூர்வ அரசு முடிவு அல்லது சட்ட ஆலோசனை அல்ல.",
}

INSUFFICIENT_MESSAGES: Dict[LanguageCode, str] = {
    "en": (
        "I do not have verified official Sri Lankan government source evidence in my knowledge base "
        "to answer that reliably. Please consult the relevant ministry/department portal directly "
        "(such as gov.lk) or upload an official government form/PDF in the Smart Document Reader so I can explain it."
    ),
    "si": (
        "ඔබේ ප්‍රශ්නයට විශ්වාසදායක ලෙස පිළිතුරු දීමට තරම් සත්‍යාපිත රජයේ මූලාශ්‍ර තොරතුරු මගේ දැනුම් පද්ධතියේ දැනට නොමැත. "
        "කරුණාකර අදාළ රජයේ වෙබ් අඩවිය (උදා: gov.lk) පරීක්ෂා කරන්න හෝ Smart Document Reader වෙත නිල ලේඛනයක් උඩුගත කරන්න."
    ),
    "ta": (
        "உங்கள் கேள்விக்கு நம்பகமான முறையில் பதிலளிக்கத் தேவையான சரிபார்க்கப்பட்ட அரசு ஆதாரங்கள் தற்போது எனது தரவுத்தளத்தில் இல்லை. "
        "தயவுசெய்து தொடர்புடைய அரசு இணையதளத்தை (எ.கா. gov.lk) பார்க்கவும் அல்லது Smart Document Reader-இல் அதிகாரப்பூர்வ படிவத்தை பதிவேற்றவும்."
    ),
}

LANGUAGE_NAMES: Dict[LanguageCode, str] = {
    "en": "English",
    "si": "Sinhala (සිංහල)",
    "ta": "Tamil (தமிழ்)",
}


def _candidate_models(settings: Settings) -> List[str]:
    """Return ordered unique Gemini model candidates (primary, then fallback)."""
    models: List[str] = []
    for candidate in (settings.gemini_model, settings.gemini_fallback_model):
        cleaned = (candidate or "").strip()
        if cleaned and cleaned not in models:
            models.append(cleaned)
    return models


def _generate_with_fallback(settings: Settings, contents: Any) -> Optional[str]:
    """Call Google Gemini API across candidate models until one returns text."""
    if not settings.gemini_configured:
        return None
    from google import genai  # type: ignore

    client = genai.Client(api_key=settings.gemini_api_key)
    for model_name in _candidate_models(settings):
        try:
            response = client.models.generate_content(
                model=model_name,
                contents=contents,
            )
            text = getattr(response, "text", None)
            if text and text.strip():
                return text.strip()
        except Exception as exc:  # pragma: no cover - network/API quota fallback
            logger.warning("Gemini model '%s' failed; trying next fallback: %s", model_name, exc)
    return None


def _call_gemini_text(settings: Settings, prompt: str) -> Optional[str]:
    """Call Google Gemini API via google-genai SDK. Returns None on missing key or error."""
    return _generate_with_fallback(settings, prompt)


def _call_gemini_multimodal(
    settings: Settings,
    prompt: str,
    file_bytes: bytes,
    mime_type: str,
) -> Optional[str]:
    """Call Gemini multimodal API with uploaded PDF or image bytes."""
    if not settings.gemini_configured:
        return None
    from google.genai import types  # type: ignore

    part = types.Part.from_bytes(data=file_bytes, mime_type=mime_type)
    return _generate_with_fallback(settings, [part, prompt])


def generate_grounded_answer(
    settings: Settings,
    question: str,
    language: LanguageCode,
    chunks: List[Tuple[KnowledgeChunk, float]],
    document_context: Optional[str] = None,
) -> Tuple[str, str]:
    """Generate a strictly evidence-grounded answer in English, Sinhala, or Tamil.

    Returns:
        Tuple of (answer_text, ai_mode) where ai_mode is 'gemini' or 'grounded_fallback'.
    """
    evidence_blocks = []
    for idx, (chunk, _) in enumerate(chunks, start=1):
        evidence_blocks.append(
            f"[Source {idx}] {chunk.title} — {chunk.section}\n"
            f"Authority: {chunk.authority}\n"
            f"URL: {chunk.url} (Last verified: {chunk.last_verified})\n"
            f"Content: {chunk.text}"
        )
    if document_context:
        evidence_blocks.append(f"[Uploaded Document Excerpt]\n{document_context[:3500]}")

    evidence_text = "\n\n".join(evidence_blocks)
    target_lang = LANGUAGE_NAMES[language]

    prompt = (
        "You are GovMate LK, an AI assistant helping Sri Lankan citizens understand official government services.\n"
        "STRICT GROUNDING RULES:\n"
        "1. Answer ONLY using the supplied evidence below. Never invent fees, deadlines, eligibility rules, or office locations.\n"
        "2. If the supplied evidence does not cover part of the question, state clearly what is missing rather than guessing.\n"
        "3. Do NOT guarantee approval, legal eligibility, or government outcomes.\n"
        f"4. Respond in plain, citizen-friendly {target_lang}.\n"
        "5. Include concise numbered/bulleted guidance and mention the official source authority/URL.\n\n"
        f"USER QUESTION:\n{question}\n\n"
        f"SUPPLIED EVIDENCE:\n{evidence_text}"
    )

    gemini_text = _call_gemini_text(settings, prompt)
    if gemini_text:
        return gemini_text, "gemini"

    # Deterministic grounded fallback (when GEMINI_API_KEY is unset or unavailable)
    primary_chunk = chunks[0][0]
    svc = get_service_by_id(primary_chunk.service_id)
    if svc:
        title = svc["title"].get(language) or svc["title"]["en"]
        summary = svc["summary"].get(language) or svc["summary"]["en"]
        steps_lines = "\n".join(
            f"{s['step_number']}. **{s['title']}** — {s['description']}"
            for s in svc.get("steps", [])
        )
        fees_lines = "\n".join(
            f"- {f['item']}: {f['amount']}" for f in svc.get("fees", [])
        )
        docs_lines = "\n".join(
            f"- {d['item']} ({'Required' if d.get('required', True) else 'Conditional'})"
            for d in svc.get("required_documents", [])
        )
        if language == "si":
            header = f"**{title}** ({svc['authority']})\n{summary}\n\n*සටහන: සජීවී Gemini API යතුර සකසා නොමැති බැවින් සත්‍යාපිත මූලාශ්‍ර සාරාංශය පෙන්වයි.*"
            body = (
                f"{header}\n\n"
                f"**පියවරෙන් පියවර මඟ පෙන්වීම:**\n{steps_lines}\n\n"
                f"**ගාස්තු:**\n{fees_lines}\n\n"
                f"**අවශ්‍ය ලියකියවිලි:**\n{docs_lines}\n\n"
                f"**නිල මූලාශ්‍රය:** {svc['official_url']} (සත්‍යාපිත දිනය: {svc['last_verified']})"
            )
        elif language == "ta":
            header = f"**{title}** ({svc['authority']})\n{summary}\n\n*குறிப்பு: நேரடி Gemini API விசை அமைக்கப்படாததால் சரிபார்க்கப்பட்ட ஆதாரச் சுருக்கம் காட்டப்படுகிறது.*"
            body = (
                f"{header}\n\n"
                f"**படிப்படியான வழிகாட்டல்:**\n{steps_lines}\n\n"
                f"**கட்டணங்கள்:**\n{fees_lines}\n\n"
                f"**தேவையான ஆவணங்கள்:**\n{docs_lines}\n\n"
                f"**அதிகாரப்பூர்வ ஆதாரம்:** {svc['official_url']} (சரிபார்க்கப்பட்டது: {svc['last_verified']})"
            )
        else:
            body = (
                f"**{title}** ({svc['authority']})\n{summary}\n\n"
                f"**Step-by-Step Guidance:**\n{steps_lines}\n\n"
                f"**Official Fees:**\n{fees_lines}\n\n"
                f"**Required Documents:**\n{docs_lines}\n\n"
                f"**Official Source:** {svc['official_url']} (Last verified: {svc['last_verified']})"
            )
        return body, "grounded_fallback"

    # Generic fallback from uploaded document context alone
    snippets = "\n\n".join(f"- **{c.section}**: {c.text}" for c, _ in chunks)
    return f"Grounded evidence summary:\n\n{snippets}", "grounded_fallback"


def try_gemini_document_extraction(
    settings: Settings,
    file_bytes: bytes,
    mime_type: str,
    extracted_text: str,
    language: LanguageCode,
) -> Optional[Dict[str, Any]]:
    """Ask Gemini to extract structured purpose, sections, requirements, and fees as JSON."""
    if not settings.gemini_configured:
        return None

    target_lang = LANGUAGE_NAMES[language]
    prompt = (
        "Analyze the attached Sri Lankan government form or document.\n"
        "Return ONLY valid JSON (no markdown fences) matching this schema:\n"
        "{\n"
        '  "document_purpose": "short plain-language summary of what this form/document is for",\n'
        '  "sections": [{"heading": "section name", "summary": "plain-language explanation"}],\n'
        '  "stated_requirements": ["each stated document or eligibility requirement"],\n'
        '  "fees_and_deadlines": ["any fee, timeline, or deadline explicitly stated in the document"],\n'
        '  "uncertainty_warnings": ["note any unclear, missing, or potentially outdated details"]\n'
        "}\n"
        f"Write all explanations in {target_lang}. "
        "Only extract facts directly visible in the document; do not invent fees or policies.\n"
    )
    if extracted_text.strip():
        prompt += f"\nExtracted text reference:\n{extracted_text[:6000]}"

    raw = _call_gemini_multimodal(settings, prompt, file_bytes, mime_type)
    if not raw:
        return None

    cleaned = raw.strip()
    if cleaned.startswith("```"):
        cleaned = cleaned.strip("`")
        if cleaned.startswith("json"):
            cleaned = cleaned[4:].strip()
    try:
        parsed = json.loads(cleaned)
        if isinstance(parsed, dict) and "document_purpose" in parsed:
            return parsed
    except json.JSONDecodeError:
        logger.warning("Gemini returned non-JSON document analysis; falling back to local parser.")
    return None
