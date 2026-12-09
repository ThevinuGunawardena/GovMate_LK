"""API integration tests for GovMate LK FastAPI endpoints."""

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health_endpoint():
    res = client.get("/api/health")
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "ok"
    assert body["curated_services_count"] >= 6


def test_service_directory_search_and_detail():
    res = client.get("/api/services?q=passport")
    assert res.status_code == 200
    items = res.json()
    assert len(items) == 1
    assert items[0]["id"] == "sri-lanka-passport"

    detail = client.get("/api/services/sri-lanka-passport")
    assert detail.status_code == 200
    assert detail.json()["authority"] == "Department of Immigration and Emigration"
    assert len(detail.json()["steps"]) >= 4


def test_assistant_grounded_and_refusal_behavior():
    res = client.post(
        "/api/assistant/ask",
        json={"question": "What are the fees for a Sri Lanka Passport?", "language": "en"},
    )
    assert res.status_code == 200
    data = res.json()
    assert data["grounded"] is True
    assert data["insufficient_evidence"] is False
    assert len(data["citations"]) >= 1
    assert "immigration.gov.lk" in data["citations"][0]["url"]

    refusal = client.post(
        "/api/assistant/ask",
        json={"question": "How do I buy cryptocurrency in Antarctica?", "language": "en"},
    )
    assert refusal.status_code == 200
    rdata = refusal.json()
    assert rdata["grounded"] is False
    assert rdata["insufficient_evidence"] is True
    assert rdata["citations"] == []


def test_checklist_generate_and_save():
    gen = client.post(
        "/api/checklist/generate",
        json={"service_id": "nic-application", "language": "en"},
    )
    assert gen.status_code == 200
    gdata = gen.json()
    assert len(gdata["items"]) >= 4
    assert gdata["citations"][0]["url"] == "https://drp.gov.lk"

    save = client.post(
        "/api/checklist/save",
        json={
            "service_id": "nic-application",
            "title": gdata["title"],
            "checked_item_ids": [gdata["items"][0]["id"]],
            "language": "en",
        },
    )
    assert save.status_code == 200
    assert save.json()["storage_backend"] in ("firestore", "local_fallback")


def test_expanded_sri_lankan_services_catalog():
    res = client.get("/api/services")
    assert res.status_code == 200
    ids = {svc["id"] for svc in res.json()}
    for expected in (
        "tin-registration",
        "vehicle-revenue-licence",
        "grama-niladhari-certificate",
        "exam-certificate-verification",
    ):
        assert expected in ids

    tin_detail = client.get("/api/services/tin-registration")
    assert tin_detail.status_code == 200
    assert "Inland Revenue Department" in tin_detail.json()["authority"]

    erl_search = client.get("/api/services?q=eRL")
    assert erl_search.status_code == 200
    assert any(s["id"] == "vehicle-revenue-licence" for s in erl_search.json())
