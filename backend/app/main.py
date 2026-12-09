"""Main FastAPI application entry point for GovMate LK."""

from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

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


# Serve built React frontend in single-container production deployments (e.g. Cloud Run / Render)
FRONTEND_DIST = Path(__file__).resolve().parents[2] / "frontend" / "dist"
if (FRONTEND_DIST / "index.html").is_file():
    if (FRONTEND_DIST / "assets").is_dir():
        app.mount("/assets", StaticFiles(directory=str(FRONTEND_DIST / "assets")), name="assets")
    if (FRONTEND_DIST / "images").is_dir():
        app.mount("/images", StaticFiles(directory=str(FRONTEND_DIST / "images")), name="images")

    @app.get("/{full_path:path}", include_in_schema=False)
    def serve_spa(full_path: str):
        if full_path == "api" or full_path.startswith("api/"):
            raise HTTPException(status_code=404, detail="Not found")
        dist_root = FRONTEND_DIST.resolve()
        candidate = (dist_root / full_path).resolve()
        if full_path and candidate.is_file() and candidate.is_relative_to(dist_root):
            return FileResponse(str(candidate))
        return FileResponse(str(dist_root / "index.html"))
