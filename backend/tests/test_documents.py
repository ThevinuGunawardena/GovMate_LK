"""Tests for Smart Document Reader upload processing and automatic temp file deletion."""

from pathlib import Path
from fastapi.testclient import TestClient

from app.config import get_settings
from app.main import app

client = TestClient(app)


def test_analyze_sample_pdf_and_cleanup():
    res = client.post("/api/documents/analyze-sample/nic-drp?language=en")
    assert res.status_code == 200
    data = res.json()
    assert data["temp_file_deleted"] is True
    assert data["detected_service_id"] == "nic-application"
    assert len(data["stated_requirements"]) >= 2
    assert len(data["checklist"]) >= 3

    tmp_dir: Path = get_settings().base_dir / "tmp_uploads"
    if tmp_dir.exists():
        assert list(tmp_dir.iterdir()) == []


def test_upload_pdf_and_reject_unsupported_extension():
    sample_path = get_settings().base_dir / "sample_docs" / "sample_passport_k35a.pdf"
    with sample_path.open("rb") as f:
        res = client.post(
            "/api/documents/analyze",
            files={"file": ("sample_passport_k35a.pdf", f, "application/pdf")},
            data={"language": "si"},
        )
    assert res.status_code == 200
    body = res.json()
    assert body["temp_file_deleted"] is True
    assert body["detected_service_id"] == "sri-lanka-passport"

    bad = client.post(
        "/api/documents/analyze",
        files={"file": ("malware.exe", b"not-allowed", "application/octet-stream")},
        data={"language": "en"},
    )
    assert bad.status_code == 400
