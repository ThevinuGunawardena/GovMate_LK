"""Tests for the grounded RAG retrieval engine."""

from app.services.rag import retrieve_relevant_chunks


def test_rag_retrieves_nic_for_english_query():
    res = retrieve_relevant_chunks("How do I apply for a National Identity Card NIC DRP?")
    assert not res.insufficient_evidence
    assert res.best_service_id == "nic-application"
    assert len(res.chunks) >= 1


def test_rag_retrieves_passport_for_sinhala_query():
    res = retrieve_relevant_chunks("විදේශ ගමන් බලපත්‍රය ගාස්තු ලියකියවිලි")
    assert not res.insufficient_evidence
    assert res.best_service_id == "sri-lanka-passport"


def test_rag_retrieves_driving_for_tamil_query():
    res = retrieve_relevant_chunks("சாரதி அனுமதிப்பத்திரம் மருத்துவச் சான்றிதழ்")
    assert not res.insufficient_evidence
    assert res.best_service_id == "driving-licence"


def test_rag_marks_out_of_scope_query_as_insufficient_evidence():
    res = retrieve_relevant_chunks("What is the weather forecast on Mars tomorrow?")
    assert res.insufficient_evidence is True
    assert res.chunks == []
