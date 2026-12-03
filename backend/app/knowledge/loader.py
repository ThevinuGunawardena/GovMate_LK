"""Loader and indexer for the curated official Sri Lankan services knowledge base."""

import json
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path
from typing import Any, Dict, List, Optional


DATA_FILE = Path(__file__).resolve().parent / "services_data.json"


@dataclass(frozen=True)
class KnowledgeChunk:
    chunk_id: str
    service_id: str
    section: str
    title: str
    authority: str
    url: str
    last_verified: str
    text: str


@lru_cache
def load_services() -> List[Dict[str, Any]]:
    with DATA_FILE.open("r", encoding="utf-8") as f:
        return json.load(f)


def get_service_by_id(service_id: str) -> Optional[Dict[str, Any]]:
    for service in load_services():
        if service["id"] == service_id:
            return service
    return None


@lru_cache
def build_knowledge_chunks() -> List[KnowledgeChunk]:
    """Flatten curated official service records into retrievable evidence chunks."""
    chunks: List[KnowledgeChunk] = []
    for svc in load_services():
        sid = svc["id"]
        title_en = svc["title"]["en"]
        authority = svc["authority"]
        url = svc["official_url"]
        verified = svc["last_verified"]
        keywords = " ".join(svc.get("keywords", []))

        chunks.append(
            KnowledgeChunk(
                chunk_id=f"{sid}:overview",
                service_id=sid,
                section="Overview & Eligibility",
                title=title_en,
                authority=authority,
                url=url,
                last_verified=verified,
                text=(
                    f"Service: {title_en} ({svc['title'].get('si', '')} / {svc['title'].get('ta', '')}). "
                    f"Authority: {authority}. Summary: {svc['summary']['en']} "
                    f"Keywords: {keywords}. "
                    f"Eligibility: {' '.join(svc.get('eligibility', []))}"
                ),
            )
        )

        fees_text = "; ".join(f"{f['item']}: {f['amount']}" for f in svc.get("fees", []))
        deadlines_text = " ".join(svc.get("deadlines_and_validity", []))
        chunks.append(
            KnowledgeChunk(
                chunk_id=f"{sid}:fees_deadlines",
                service_id=sid,
                section="Fees, Timelines & Deadlines",
                title=title_en,
                authority=authority,
                url=url,
                last_verified=verified,
                text=(
                    f"Service: {title_en}. Estimated timeline: {svc['estimated_timeline']}. "
                    f"Fees: {fees_text}. Deadlines & validity: {deadlines_text}"
                ),
            )
        )

        steps_text = " ".join(
            f"Step {s['step_number']} ({s['title']}): {s['description']} Location: {s.get('where', '')}."
            for s in svc.get("steps", [])
        )
        chunks.append(
            KnowledgeChunk(
                chunk_id=f"{sid}:steps",
                service_id=sid,
                section="Step-by-Step Procedure",
                title=title_en,
                authority=authority,
                url=url,
                last_verified=verified,
                text=f"Service: {title_en}. Procedure: {steps_text}",
            )
        )

        docs_text = " ".join(
            f"{d['item']} ({'Required' if d.get('required', True) else 'Conditional'}: {d.get('condition', '')})."
            for d in svc.get("required_documents", [])
        )
        uncertainty_text = " ".join(svc.get("uncertainty_notes", []))
        chunks.append(
            KnowledgeChunk(
                chunk_id=f"{sid}:documents",
                service_id=sid,
                section="Required Documents & Important Notes",
                title=title_en,
                authority=authority,
                url=url,
                last_verified=verified,
                text=f"Service: {title_en}. Required Documents: {docs_text} Notes: {uncertainty_text}",
            )
        )

    return chunks
