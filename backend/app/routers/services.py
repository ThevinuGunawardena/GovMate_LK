"""Curated Sri Lankan Public Service Directory & Application Guide endpoints."""

from typing import List, Optional
from fastapi import APIRouter, HTTPException, Query

from app.knowledge.loader import get_service_by_id, load_services
from app.schemas import ApplicationStep, ServiceDetail, ServiceSummary

router = APIRouter(prefix="/api/services", tags=["Service Directory"])


@router.get("", response_model=List[ServiceSummary])
def list_services(
    q: Optional[str] = Query(default=None, description="Search keyword"),
    category: Optional[str] = Query(default=None, description="Filter by category"),
) -> List[ServiceSummary]:
    services = load_services()
    results: List[ServiceSummary] = []

    q_lower = q.strip().lower() if q else ""
    cat_lower = category.strip().lower() if category else ""

    for svc in services:
        if cat_lower and cat_lower != "all" and svc["category"].lower() != cat_lower:
            continue
        if q_lower:
            haystack = " ".join(
                [
                    svc["title"]["en"],
                    svc["title"].get("si", ""),
                    svc["title"].get("ta", ""),
                    svc["summary"]["en"],
                    svc["authority"],
                    svc["category"],
                    " ".join(svc.get("keywords", [])),
                ]
            ).lower()
            if q_lower not in haystack:
                continue

        results.append(
            ServiceSummary(
                id=svc["id"],
                category=svc["category"],
                title=svc["title"],
                summary=svc["summary"],
                authority=svc["authority"],
                official_url=svc["official_url"],
                last_verified=svc["last_verified"],
                estimated_timeline=svc["estimated_timeline"],
                fee_summary=svc["fee_summary"],
            )
        )
    return results


@router.get("/{service_id}", response_model=ServiceDetail)
def get_service_detail(service_id: str) -> ServiceDetail:
    svc = get_service_by_id(service_id)
    if not svc:
        raise HTTPException(status_code=404, detail=f"Service '{service_id}' not found.")
    return ServiceDetail(**svc)


@router.get("/{service_id}/guide", response_model=List[ApplicationStep])
def get_service_guide(service_id: str) -> List[ApplicationStep]:
    svc = get_service_by_id(service_id)
    if not svc:
        raise HTTPException(status_code=404, detail=f"Service '{service_id}' not found.")
    return [ApplicationStep(**s) for s in svc.get("steps", [])]
