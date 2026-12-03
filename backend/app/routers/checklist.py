"""Document Checklist Generator endpoints."""

from fastapi import APIRouter, Depends

from app.config import Settings, get_settings
from app.schemas import (
    ChecklistGenerateRequest,
    ChecklistGenerateResponse,
    SaveChecklistRequest,
    SaveChecklistResponse,
)
from app.services.checklist import generate_checklist
from app.services.firebase_store import save_checklist_progress

router = APIRouter(prefix="/api/checklist", tags=["Document Checklist"])


@router.post("/generate", response_model=ChecklistGenerateResponse)
def create_checklist(req: ChecklistGenerateRequest) -> ChecklistGenerateResponse:
    return generate_checklist(req)


@router.post("/save", response_model=SaveChecklistResponse)
def save_checklist(
    req: SaveChecklistRequest,
    settings: Settings = Depends(get_settings),
) -> SaveChecklistResponse:
    saved_id, backend, saved_at = save_checklist_progress(settings, req.model_dump())
    return SaveChecklistResponse(
        saved_id=saved_id,
        storage_backend=backend,  # type: ignore[arg-type]
        saved_at=saved_at,
    )
