"""Persistence helper supporting Firebase Firestore with a clean local fallback."""

import json
import logging
import os
import tempfile
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, Tuple

from app.config import Settings

logger = logging.getLogger(__name__)


def save_checklist_progress(
    settings: Settings,
    payload: Dict[str, Any],
) -> Tuple[str, str, str]:
    """Persist checklist progress to Firestore if configured, else local JSON fallback."""
    saved_id = uuid.uuid4().hex[:12]
    saved_at = datetime.now(timezone.utc).isoformat()
    record = {"id": saved_id, "saved_at": saved_at, **payload}

    if settings.firebase_credentials_path and Path(settings.firebase_credentials_path).exists():
        try:  # pragma: no cover - requires live Firebase project credentials
            import firebase_admin
            from firebase_admin import credentials, firestore

            if not firebase_admin._apps:
                cred = credentials.Certificate(settings.firebase_credentials_path)
                firebase_admin.initialize_app(cred)
            db = firestore.client()
            db.collection("govmate_checklists").document(saved_id).set(record)
            return saved_id, "firestore", saved_at
        except Exception as exc:
            logger.warning("Firestore write failed; using local fallback: %s", exc)

    store_dir = (
        Path(tempfile.gettempdir()) / "govmate_local_data"
        if os.environ.get("VERCEL")
        else settings.base_dir / "local_data"
    )
    store_dir.mkdir(parents=True, exist_ok=True)
    store_file = store_dir / "saved_checklists.json"
    existing: list = []
    if store_file.exists():
        try:
            existing = json.loads(store_file.read_text(encoding="utf-8"))
        except json.JSONDecodeError:
            existing = []
    existing.append(record)
    store_file.write_text(json.dumps(existing, indent=2, ensure_ascii=False), encoding="utf-8")
    return saved_id, "local_fallback", saved_at
