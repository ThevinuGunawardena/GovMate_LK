# GovMate LK – Your AI Government Assistant

> **Government services, simplified for everyone.**  
> **Team:** NoSleep.exe  
> **Competition:** AI Kasthiram – DevFest Sri Lanka 2026  
> **Track:** Government Digitalisation  
> **Live Demo:** https://govmate-lk.vercel.app

GovMate LK is a trilingual AI-powered platform that helps Sri Lankan citizens understand public services, decode official government forms, follow step-by-step application procedures, and prepare verified document checklists in **English**, **Sinhala (සිංහල)**, and **Tamil (தமிழ்)**.

---

## 1. Problem & Intended Impact

Navigating Sri Lankan public services is frustrating and time-consuming: procedures, fees, and PDF forms are scattered across dozens of ministry portals, often written in dense bureaucratic language or only partially translated. Citizens frequently arrive at counters missing a single conditional document, leading to wasted queues and repeat trips.

**Target Users**
- Citizens needing clear guidance on everyday public services
- Students and first-time applicants (NIC, Passport, Driving Licence, O/L–A/L certificates)
- Sinhala and Tamil speakers, senior citizens, and non-tech-savvy users
- Small business owners registering companies and compliance documents (DRC eROC, IRD TIN)

---

## 2. Core Modules

| Module | Functionality |
| :--- | :--- |
| **GovMate AI Assistant** | Cross-lingual RAG Q&A in English, Sinhala, and Tamil strictly grounded in curated official `.gov.lk` sources, with inline citations, refusal-gated uncertainty warnings, and Web Speech voice input/read-aloud. |
| **Life Journeys & Fee Estimator** | Four multi-service Sri Lankan life-event roadmaps with deduplicated master checklists, plus an interactive LKR fee and processing-time estimator across all 10 curated services. |
| **Smart Document Reader** | Upload a government PDF or image (≤ 10 MB) or test with 3 bundled Sri Lankan sample forms. Extracts purpose, sections, requirements, and fees via Gemini multimodal vision, links official sources, and immediately deletes temporary files. |
| **10-Service Directory** | Search and filter 10 curated Sri Lankan public services (DRP NIC, Immigration Passport, DMT Driving Licence + NTMI Medical, RGD Birth Certificate, DRC Company Registration, Police Clearance, IRD TIN Registration, Vehicle Revenue Licence eRL 2.0, Grama Niladhari Certificate, and DoE G.C.E. O/L & A/L Certificates) with official `.gov.lk` links and verification dates. |
| **Application Guide** | Interactive step-by-step citizen journey with office locations, eligibility, fees, and deadlines. |
| **Document Checklist Generator** | Interactive required-vs-conditional checklist with per-item official citations, uncertainty warnings, print support, and Firebase Firestore / local JSON progress persistence. |

---

## 3. Technical Architecture

```mermaid
flowchart LR
    U["Citizen (EN / සිංහල / தமிழ்)"] --> FE["React 18 + Tailwind CSS Frontend"]
    FE -->|"/api/* REST"| BE["Python FastAPI Backend"]
    BE --> RAG["Cross-Lingual RAG & Refusal Gate (rag.py)"]
    BE --> DOC["Smart Document Reader (pypdf + Zero-Retention Auto-Delete)"]
    BE --> AI["Google Gemini API (google-genai)"]
    BE --> DB["Firebase Firestore (with local JSON fallback)"]
```

- **Frontend:** React 18, Vite, Tailwind CSS, Lucide Icons, Web Speech API
- **Backend:** Python 3.12, FastAPI, Pydantic v2, `pypdf`, ReportLab
- **Google AI:** Google Gemini API (`google-genai`, primary `gemini-3.5-flash` with automatic `gemini-3.5-flash-lite` quota fallback) for trilingual synthesis and multimodal PDF/image form understanding, plus a deterministic grounded fallback when `GEMINI_API_KEY` is unset
- **Data & Persistence:** Curated official `.gov.lk` service knowledge base (`services_data.json`) + optional Firebase Firestore checklist persistence (graceful local JSON fallback)

---

## 4. Responsible AI & Privacy Safeguards

1. **Evidence-Only Grounding:** Gemini is instructed to answer *only* from the top-4 retrieved official `.gov.lk` chunks or uploaded document text—never inventing fees, deadlines, or legal eligibility.
2. **Strict Refusal Gate:** Out-of-scope or unsupported queries trigger an explicit insufficient-evidence response rather than guessing.
3. **Transparent Attribution & Disclaimers:** Every guide and reply includes official `.gov.lk` URLs, last-verified dates, and localized EN/SI/TA AI disclaimers.
4. **Zero-Retention Uploads:** Users are warned upfront not to upload sensitive personal IDs; uploaded temporary files are deleted immediately inside a `finally:` block (verified by `pytest`).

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
API docs are available at `http://127.0.0.1:8000/docs`.

### 3. Run the React Frontend
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

### 4. Run Automated Tests & Production Build
```bash
# Backend tests (from backend/)
pytest -v

# Frontend production build (from frontend/)
npm run build
```

---

## 6. AI Tools Used During Development
- **Google Gemini API (`google-genai`) & Google AI Studio** — Multilingual citizen responses and multimodal PDF/image document analysis
- **Google Antigravity** — Agent-first IDE for architecture, full-stack implementation, and verification
