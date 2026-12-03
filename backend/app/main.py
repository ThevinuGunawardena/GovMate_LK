"""Main FastAPI application entry point for GovMate LK."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.knowledge.loader import load_services
from app.routers import assistant, checklist, documents, services

settings = get_settings()

app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description=(
        "GovMate LK – Multilingual AI Government Assistant for Sri Lankan Citizens. "
        "Combines Google Gemini API, curated official sources (RAG), Smart Document Reader, "
        "Service Directory, Application Guide, and Document Checklist Generator."
    ),
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(assistant.router)
app.include_router(documents.router)
app.include_router(services.router)
app.include_router(checklist.router)


@app.get("/api/health")
def health_check() -> dict:
    return {
        "status": "ok",
        "app": settings.app_name,
        "version": settings.app_version,
        "gemini_configured": settings.gemini_configured,
        "gemini_model": settings.gemini_model,
        "firebase_configured": bool(settings.firebase_credentials_path),
        "curated_services_count": len(load_services()),
    }
