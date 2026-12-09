# GovMate LK – Your AI Government Assistant

> **Government services, simplified for everyone.**  
> *Competition:* Build Something Real with Google AI – DevFest Sri Lanka  
> *Track:* Government Digitalisation  

GovMate LK is a multilingual AI-powered platform that helps Sri Lankan citizens understand public services, interpret official government forms, follow step-by-step application procedures, and prepare verified document checklists in **English**, **Sinhala (සිංහල)**, and **Tamil (தமிழ்)**.

---

## 1. Problem & Intended Impact

Citizens often struggle to navigate Sri Lankan public services because procedures, fees, and forms are spread across multiple ministry portals and PDF documents, creating language barriers and avoidable repeat visits.

**Target Users**
- Citizens needing clear guidance on everyday public services
- Students and first-time applicants (NIC, Passport, Driving Licence)
- Senior citizens and non-technical users navigating digital services
- Small business owners registering companies and compliance documents

---

## 2. Core Modules

| Module | Functionality |
| :--- | :--- |
| **GovMate AI Assistant** | Multilingual RAG Q&A in English, Sinhala, and Tamil strictly grounded in curated official sources, with rich formatted guidance, inline citations, uncertainty warnings, and Web Speech voice input/read-aloud support. |
| **Life Journeys & Fee Estimator** | Four multi-service Sri Lankan life-event roadmaps with deduplicated master checklists, plus an interactive LKR fee and processing-time estimator across all 10 curated services. |
| **Smart Document Reader** | Upload a government PDF or image (or test with bundled sample Sri Lankan forms). Extracts purpose, sections, requirements, and fees, matches official sources, and immediately deletes temporary uploaded files. |
| **Service Directory** | Search and filter 10 curated Sri Lankan public services (DRP NIC, Immigration Passport, DMT Driving Licence + NTMI Medical, RGD Birth Certificate, DRC Company Registration, Police Clearance, IRD TIN Registration, Vehicle Revenue Licence eRL 2.0, Grama Niladhari Certificate, and DoE G.C.E. O/L & A/L Certificates) with official `.gov.lk` links and verification dates. |
| **Application Guide** | Interactive step-by-step citizen journey with office locations, eligibility, fees, and deadlines. |
| **Document Checklist Generator** | Interactive required-vs-conditional checklist with per-item official citations, uncertainty warnings, print support, and Firebase/local progress persistence. |

---

## 3. Technical Architecture

```mermaid
flowchart LR
    U["Citizen (EN / සිංහල / தமிழ்)"] --> FE["React + Tailwind CSS Frontend"]
    FE -->|"/api/* REST"| BE["Python FastAPI Backend"]
    BE --> RAG["Curated Knowledge Base + RAG Retriever"]
    BE --> DOC["Smart Document Reader (pypdf + temp-file auto-delete)"]
    BE --> AI["Google Gemini API (google-genai)"]
    BE --> DB["Firebase Firestore (with local fallback)"]
```

- **Frontend:** React 18, Vite, Tailwind CSS, Lucide Icons
- **Backend:** Python FastAPI, Pydantic, `pypdf`, ReportLab
- **AI:** Google Gemini API (`google-genai`, primary `gemini-3.5-flash` with automatic `gemini-3.5-flash-lite` quota fallback) for multilingual synthesis and multimodal PDF/image form understanding (with a deterministic grounded retrieval fallback when `GEMINI_API_KEY` is unset)
- **Data & Persistence:** Curated official `.gov.lk` service knowledge base + optional Firebase Firestore checklist persistence (graceful local JSON fallback when Firebase credentials are not provided)

---

## 4. Responsible AI & Safeguards

1. **Strict Evidence Grounding:** Gemini is instructed to answer *only* from retrieved official source chunks or uploaded document text—never inventing fees, deadlines, or legal eligibility.
2. **Explicit Uncertainty & Refusal:** Out-of-scope or unsupported queries trigger a clear insufficient-evidence response rather than guessing.
3. **Clear AI Disclaimers:** Every explanation is labeled as informational AI guidance, not an official government decision or legal advice.
4. **Privacy & Auto-Cleanup:** Users are warned not to enter sensitive personal IDs; uploaded temporary files are deleted in a `finally:` block immediately after extraction.

---

## 5. Setup & Run Instructions

### Prerequisites
- **Python 3.11+**
- **Node.js 18+** & npm
- *(Optional)* A **Google Gemini API key** (`GEMINI_API_KEY`) for live Gemini LLM & multimodal document vision

### 1. Configure Environment
```bash
cp .env.example .env
# Edit .env and add your GEMINI_API_KEY (optional; grounded fallback works without it)
```

### 2. Run the FastAPI Backend
```bash
cd backend
python -m venv .venv
# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
# macOS/Linux:
# source .venv/bin/activate

pip install -r requirements.txt
python sample_docs/generate_samples.py
uvicorn app.main:app --reload --port 8000
```
API docs will be available at `http://127.0.0.1:8000/docs`.

### 3. Run the React Frontend
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

### 4. Run Automated Tests & Frontend Build
```bash
# Backend tests (from backend/)
pytest -v

# Frontend production build (from frontend/)
npm run build
```

---

## 6. AI Tools Used During Development
- **Google Gemini API (`google-genai`)** — Multilingual citizen responses and multimodal PDF/image document analysis
- **Google Antigravity** — AI-assisted architecture, implementation, and verification
