"""Pydantic request and response schemas for GovMate LK."""

from typing import List, Literal, Optional
from pydantic import BaseModel, Field

LanguageCode = Literal["en", "si", "ta"]


class SourceCitation(BaseModel):
    service_id: str
    title: str
    authority: str
    url: str
    last_verified: str
    snippet: str = ""


class AssistantAskRequest(BaseModel):
    question: str = Field(..., min_length=2, max_length=2000)
    language: LanguageCode = "en"
    service_id: Optional[str] = None
    document_context: Optional[str] = Field(default=None, max_length=8000)


class AssistantAskResponse(BaseModel):
    answer: str
    language: LanguageCode
    grounded: bool
    insufficient_evidence: bool
    ai_mode: Literal["gemini", "grounded_fallback"]
    disclaimer: str
    uncertainty_warning: Optional[str] = None
    citations: List[SourceCitation] = Field(default_factory=list)
    suggested_service_id: Optional[str] = None


class ChecklistItem(BaseModel):
    id: str
    item: str
    required: bool = True
    condition: Optional[str] = None
    source_title: str
    source_url: str
    last_verified: str


class ApplicationStep(BaseModel):
    step_number: int
    title: str
    description: str
    where: Optional[str] = None


class DocumentSection(BaseModel):
    heading: str
    summary: str


class DocumentAnalysisResponse(BaseModel):
    filename: str
    language: LanguageCode
    ai_mode: Literal["gemini", "grounded_fallback"]
    document_purpose: str
    detected_service_id: Optional[str] = None
    detected_service_title: Optional[str] = None
    sections: List[DocumentSection] = Field(default_factory=list)
    stated_requirements: List[str] = Field(default_factory=list)
    fees_and_deadlines: List[str] = Field(default_factory=list)
    step_by_step_guide: List[ApplicationStep] = Field(default_factory=list)
    checklist: List[ChecklistItem] = Field(default_factory=list)
    citations: List[SourceCitation] = Field(default_factory=list)
    uncertainty_warnings: List[str] = Field(default_factory=list)
    privacy_notice: str
    temp_file_deleted: bool = True
    disclaimer: str


class ServiceSummary(BaseModel):
    id: str
    category: str
    title: dict[str, str]
    summary: dict[str, str]
    authority: str
    official_url: str
    last_verified: str
    estimated_timeline: str
    fee_summary: str


class ServiceDetail(ServiceSummary):
    eligibility: List[str]
    fees: List[dict[str, str]]
    deadlines_and_validity: List[str]
    steps: List[ApplicationStep]
    required_documents: List[ChecklistItem]
    uncertainty_notes: List[str]
    source_links: List[dict[str, str]]


class ChecklistGenerateRequest(BaseModel):
    service_id: Optional[str] = None
    extracted_requirements: List[str] = Field(default_factory=list)
    applicant_situation: Optional[str] = None
    language: LanguageCode = "en"


class ChecklistGenerateResponse(BaseModel):
    title: str
    language: LanguageCode
    items: List[ChecklistItem]
    uncertainty_warnings: List[str]
    citations: List[SourceCitation]
    disclaimer: str


class SaveChecklistRequest(BaseModel):
    service_id: str
    title: str
    checked_item_ids: List[str] = Field(default_factory=list)
    language: LanguageCode = "en"


class SaveChecklistResponse(BaseModel):
    saved_id: str
    storage_backend: Literal["firestore", "local_fallback"]
    saved_at: str
