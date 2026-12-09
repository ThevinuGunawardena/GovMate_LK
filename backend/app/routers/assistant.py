"""GovMate AI Assistant endpoints (grounded multilingual RAG)."""

from typing import List
from fastapi import APIRouter, Depends

from app.config import Settings, get_settings
from app.knowledge.loader import KnowledgeChunk, get_service_by_id
from app.schemas import AssistantAskRequest, AssistantAskResponse, SourceCitation
from app.services.gemini_client import (
    DISCLAIMERS,
    INSUFFICIENT_MESSAGES,
    generate_grounded_answer,
)
from app.services.rag import retrieve_relevant_chunks, tokenize

router = APIRouter(prefix="/api/assistant", tags=["Assistant"])


@router.post("/ask", response_model=AssistantAskResponse)
def ask_assistant(
    req: AssistantAskRequest,
    settings: Settings = Depends(get_settings),
) -> AssistantAskResponse:
    retrieval = retrieve_relevant_chunks(
        query=req.question,
        service_id=req.service_id,
        top_k=4,
    )

    doc_matches = bool(
        req.document_context
        and (set(tokenize(req.question)) & set(tokenize(req.document_context)))
    )
    if retrieval.insufficient_evidence and not doc_matches:
        return AssistantAskResponse(
            answer=INSUFFICIENT_MESSAGES[req.language],
            language=req.language,
            grounded=False,
            insufficient_evidence=True,
            ai_mode="gemini" if settings.gemini_configured else "grounded_fallback",
            disclaimer=DISCLAIMERS[req.language],
            uncertainty_warning=(
                "No verified official source in the curated knowledge base matched this query. "
                "GovMate LK refuses to guess fees, deadlines, or legal eligibility."
            ),
            citations=[],
            suggested_service_id=None,
        )

    chunks = retrieval.chunks
    if not chunks and req.document_context:
        chunks = [
            (
                KnowledgeChunk(
                    chunk_id="uploaded:context",
                    service_id="uploaded-document",
                    section="Uploaded Document Context",
                    title="User-Uploaded Government Document",
                    authority="Uploaded Document",
                    url="",
                    last_verified="User session",
                    text=req.document_context[:3500],
                ),
                1.0,
            )
        ]

    answer, ai_mode = generate_grounded_answer(
        settings=settings,
        question=req.question,
        language=req.language,
        chunks=chunks,
        document_context=req.document_context,
    )

    seen_services = set()
    citations: List[SourceCitation] = []
    uncertainty_warning = None
    for chunk, _ in chunks:
        if chunk.service_id == "uploaded-document" or chunk.service_id in seen_services:
            continue
        seen_services.add(chunk.service_id)
        svc = get_service_by_id(chunk.service_id)
        citations.append(
            SourceCitation(
                service_id=chunk.service_id,
                title=svc["title"].get(req.language, chunk.title) if svc else chunk.title,
                authority=chunk.authority,
                url=chunk.url,
                last_verified=chunk.last_verified,
                snippet=svc["summary"].get(req.language, "") if svc else "",
            )
        )
        if svc and svc.get("uncertainty_notes") and not uncertainty_warning:
            uncertainty_warning = svc["uncertainty_notes"][0]

    return AssistantAskResponse(
        answer=answer,
        language=req.language,
        grounded=True,
        insufficient_evidence=False,
        ai_mode=ai_mode,  # type: ignore[arg-type]
        disclaimer=DISCLAIMERS[req.language],
        uncertainty_warning=uncertainty_warning,
        citations=citations,
        suggested_service_id=retrieval.best_service_id,
    )
