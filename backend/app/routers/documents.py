"""Smart Document Reader endpoints (PDF & image analysis with immediate temp cleanup)."""

from pathlib import Path
from typing import Dict, List

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile

from app.config import Settings, get_settings
from app.schemas import DocumentAnalysisResponse, LanguageCode
from app.services.document_reader import ALLOWED_EXTENSIONS, analyze_document_bytes

router = APIRouter(prefix="/api/documents", tags=["Smart Document Reader"])

SAMPLE_DOCS: Dict[str, Dict[str, str]] = {
    "nic-drp": {
        "id": "nic-drp",
        "filename": "sample_nic_form_drp.pdf",
        "title": "DRP National Identity Card Application Guide (Form D.R.P/1 Summary)",
        "authority": "Department for Registration of Persons (DRP)",
    },
    "passport-k35a": {
        "id": "passport-k35a",
        "filename": "sample_passport_k35a.pdf",
        "title": "Sri Lanka Passport Application Instructions (Form K-35A Summary)",
        "authority": "Department of Immigration & Emigration",
    },
    "driving-dmt": {
        "id": "driving-dmt",
        "filename": "sample_driving_licence_dmt.pdf",
        "title": "DMT New Driving Licence & NTMI Medical Guide",
        "authority": "Department of Motor Traffic (DMT)",
    },
}


@router.get("/samples")
def list_sample_documents() -> List[Dict[str, str]]:
    return list(SAMPLE_DOCS.values())


@router.post("/analyze", response_model=DocumentAnalysisResponse)
async def analyze_uploaded_document(
    file: UploadFile = File(...),
    language: LanguageCode = Form("en"),
    settings: Settings = Depends(get_settings),
) -> DocumentAnalysisResponse:
    filename = file.filename or "document.pdf"
    ext = Path(filename).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type '{ext}'. Allowed types: {', '.join(sorted(ALLOWED_EXTENSIONS))}.",
        )

    content = await file.read()
    if not content:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")
    if len(content) > settings.max_upload_bytes:
        raise HTTPException(
            status_code=413,
            detail=f"File exceeds maximum size of {settings.max_upload_bytes // (1024 * 1024)} MB.",
        )

    mime_type = file.content_type or ("application/pdf" if ext == ".pdf" else "image/png")
    return analyze_document_bytes(
        settings=settings,
        filename=filename,
        content=content,
        mime_type=mime_type,
        language=language,
    )


@router.post("/analyze-sample/{sample_id}", response_model=DocumentAnalysisResponse)
def analyze_sample_document(
    sample_id: str,
    language: LanguageCode = "en",
    settings: Settings = Depends(get_settings),
) -> DocumentAnalysisResponse:
    sample = SAMPLE_DOCS.get(sample_id)
    if not sample:
        raise HTTPException(status_code=404, detail=f"Sample document '{sample_id}' not found.")

    sample_path = settings.base_dir / "sample_docs" / sample["filename"]
    if not sample_path.exists():
        raise HTTPException(status_code=404, detail="Sample PDF file is missing on server.")

    content = sample_path.read_bytes()
    return analyze_document_bytes(
        settings=settings,
        filename=sample["filename"],
        content=content,
        mime_type="application/pdf",
        language=language,
    )
