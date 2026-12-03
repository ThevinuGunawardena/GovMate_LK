"""Document Checklist Generator grounded in curated official sources."""

from typing import List

from app.knowledge.loader import get_service_by_id
from app.schemas import (
    ChecklistGenerateRequest,
    ChecklistGenerateResponse,
    ChecklistItem,
    SourceCitation,
)
from app.services.gemini_client import DISCLAIMERS


def generate_checklist(req: ChecklistGenerateRequest) -> ChecklistGenerateResponse:
    items: List[ChecklistItem] = []
    warnings: List[str] = []
    citations: List[SourceCitation] = []
    title = "Document Preparation Checklist"

    if req.service_id:
        svc = get_service_by_id(req.service_id)
        if svc:
            title = svc["title"].get(req.language) or svc["title"]["en"]
            items.extend(ChecklistItem(**d) for d in svc.get("required_documents", []))
            warnings.extend(svc.get("uncertainty_notes", []))
            citations.append(
                SourceCitation(
                    service_id=svc["id"],
                    title=title,
                    authority=svc["authority"],
                    url=svc["official_url"],
                    last_verified=svc["last_verified"],
                    snippet=svc["summary"].get(req.language) or svc["summary"]["en"],
                )
            )
        else:
            warnings.append(f"Service '{req.service_id}' was not found in the verified catalog.")

    for idx, extra in enumerate(req.extracted_requirements, start=1):
        clean = extra.strip()
        if clean and not any(clean.lower() in existing.item.lower() for existing in items):
            items.append(
                ChecklistItem(
                    id=f"custom-{idx}",
                    item=clean,
                    required=True,
                    condition="From uploaded document / user context",
                    source_title="Uploaded Government Document",
                    source_url=citations[0].url if citations else "",
                    last_verified=citations[0].last_verified if citations else "Unverified",
                )
            )

    if req.applicant_situation:
        warnings.append(
            f"Applicant note considered: '{req.applicant_situation}'. Confirm conditional items with the issuing office before visiting."
        )

    if not items:
        warnings.append(
            "No official checklist items could be identified. Select a verified service or upload an official government form."
        )

    return ChecklistGenerateResponse(
        title=title,
        language=req.language,
        items=items,
        uncertainty_warnings=list(dict.fromkeys(warnings)),
        citations=citations,
        disclaimer=DISCLAIMERS[req.language],
    )
