# NoSleep.exe Hackathon Submission Pack — GovMate LK

> [!TIP]
> Every text block below is plain-text formatted and **character-count verified** (including worst-case `\r\n` browser line endings) so any team member can click **Copy** on each code block and paste directly into the submission form without hitting a single truncation limit.

---

## 1. Overview *(Presentation and clarity · 10%)*

### Project name \*
```text
GovMate LK
```
*(Optional longer variant if you prefer including the subtitle: `GovMate LK – Your AI Government Assistant`)*

### One-line pitch \* *(192 chars)*
```text
A trilingual AI assistant for Sri Lankan citizens that explains official government forms, estimates LKR fees, and builds source-verified application checklists in Sinhala, Tamil, and English.
```

### Track \*
- Select: **Government Digitalisation** *(Make public services easier to find, understand and use, for citizens and for the people who run them.)*

---

## 2. Problem and impact *(Impact and fit to the theme · 25%)*

### The problem and who it affects \* *(1,428 / 1,500 chars)*
```text
Accessing everyday public services in Sri Lanka—applying for a first NIC, Passport, Driving Licence, TIN, Birth Certificate, Police Clearance, or registering a company—forces citizens to piece together rules scattered across dozens of siloed .gov.lk portals (DRP, Immigration, DMT/NTMI, IRD, RGD, Police, DoE, Provincial eRL 2.0), dense gazettes, and multi-page PDF forms like Passport Form K-35A.

This affects millions of Sri Lankans: students turning 18 navigating civic paperwork for the first time, Sinhala- and Tamil-speaking citizens confronting English-heavy portals or complex administrative phrasing, senior citizens, overseas study/work applicants, and small business founders.

In our own experiences and conversations with peers queuing at Battaramulla (Suhurupaya DRP & Immigration), DMT Werahera, and Divisional Secretariats, one missing conditional item—an uncertified birth extract, expired 6-month NTMI medical, missing Divisional Secretary counter-signature on a Grama Niladhari DS-04 form, or a name mismatch needing an affidavit—costs a full lost workday, hours of travel, and 2–3 repeat visits. Many citizens pay informal third-party form-fillers outside offices just to interpret requirements, while generic AI chatbots routinely hallucinate outdated LKR fees or invent eligibility rules. Sri Lanka needs civic guidance that is trilingual, plain-language, and strictly tied to verifiable official sources.
```

### Impact in your track \* *(944 / 1,000 chars)*
```text
For citizens, GovMate LK turns 30–45 minutes of cross-portal searching and confusing form legalese into a 2-minute guided workflow in Sinhala, Tamil, or English—delivering clear steps, LKR fee breakdowns, and a personalized required-vs-conditional checklist before leaving home. For public officers at Grama Niladhari, Divisional Secretariat, DRP, and Immigration counters, better-prepared applicants mean fewer incomplete submissions, shorter queues, and fewer repetitive inquiries.

How we measure Government Digitalisation impact:
1. Discovery time: Time to find accurate fees, steps, and required documents (target: <2 mins vs. 30+ mins across separate .gov.lk PDFs).
2. Checklist accuracy: % of required/conditional items accurately matched and cited against official .gov.lk sources (100% source-attributed across 10 curated services).
3. First-visit readiness: Guided task-completion rate across Sinhala, Tamil, and English user testing.
```

---

## 3. Solution and Google AI *(Use of Google AI and technical depth · 25%)*

### What you built \* *(1,874 / 2,000 chars)*
```text
GovMate LK is a trilingual (English, Sinhala සිංහල, Tamil தமிழ்) AI civic platform unifying 10 high-demand Sri Lankan public services—DRP NIC, Immigration Passport, DMT Driving Licence + NTMI Medical, RGD Birth Certificate, eROC Company Registration, Police Clearance, IRD TIN, eRL 2.0 Vehicle Revenue Licence, Grama Niladhari Certificate, and DoE O/L & A/L Verification—into six connected modules.

Main Citizen Flow:
1. Choose Language & Entry Point: Toggle instantly between English, Sinhala, and Tamil. Start by asking a question, picking a Life Journey, or uploading an official form.
2. GovMate AI Assistant (Grounded RAG + Voice): Type or speak (via Web Speech mic input) a question in EN/SI/TA. GovMate retrieves verified .gov.lk evidence, answers in plain language with inline official citations, verification dates, and read-aloud audio—or explicitly refuses to guess when no verified source covers the query.
3. Smart Document Reader: Upload an official PDF or form photo/scan (or test instantly with bundled DRP NIC, Passport K-35A, and DMT Driving Licence PDFs). Gemini extracts the form's purpose, section-by-section explanations, stated requirements, and fees/deadlines in the chosen language, auto-links the matching .gov.lk service, and immediately deletes the temporary file.
4. Life Journeys & LKR Fee Estimator: Explore 4 cross-ministry roadmaps (Turning 18 Starter Pack, Going Abroad, Launch a Business, Driver & Vehicle Owner) with sequencing tips and deduplicated master checklists, or toggle options (Normal vs. One-Day, Adult vs. Child, EV VET exemption) to calculate exact/indicative LKR fees and timelines.
5. Service Directory, Guide & Checklist Generator: Browse all 10 verified services, follow step-by-step office procedures, and carry extracted form requirements into a printable, saveable (Firestore/local) required-vs-conditional checklist.
```

### Google AI products used \*
Select these checkboxes based on what our runtime codebase ([`backend/app/services/gemini_client.py`](../backend/app/services/gemini_client.py)) actually uses:
- [x] **Gemini API** *(Required — powers `google-genai` trilingual RAG synthesis and multimodal PDF/image form analysis)*
- [x] **Google AI Studio** *(API key provisioning and grounding/JSON prompt iteration)*

> [!IMPORTANT]
> Leave unused runtime checkboxes (such as Vertex AI, Gemini Live API, or Cloud Speech-to-Text) unchecked—judges inspect [`backend/requirements.txt`](../backend/requirements.txt) and appreciate exact technical accuracy (voice input/output in the frontend uses the browser Web Speech API).

### How you use Google AI \* *(1,349 / 1,500 chars)*
```text
Gemini API (google-genai SDK, with API keys & prompt testing in Google AI Studio) powers two workflows using gemini-3.5-flash as primary model and automatic failover to gemini-3.5-flash-lite for quota/latency resilience:

1. Strictly Grounded Trilingual RAG: Chosen for native Sinhala, Tamil, and English fluency without external translation chains. Gemini is never treated as the source of policy. Our cross-lingual TF-IDF retriever expands Sinhala/Tamil tokens and scores 40 curated .gov.lk chunks (min_score >= 0.85). Out-of-scope queries short-circuit before the LLM with a localized refusal. Valid queries inject top-4 [Source N] blocks (authority, .gov.lk URL, last_verified date) + active form context into a 5-rule prompt forbidding invented fees, deadlines, offices, or legal guarantees.

2. Multimodal Form Extraction: Smart Document Reader sends raw PDF/image bytes (types.Part.from_bytes) + pypdf text to Gemini with a schema-constrained JSON prompt returning localized document_purpose, sections, stated_requirements, fees_and_deadlines, and uncertainty_warnings, then cross-matches against our RAG index.

Verification: Checked via pytest suites testing EN/SI/TA retrieval, out-of-scope refusal (insufficient_evidence=True), citation URLs, JSON validation + deterministic fallback, and manual trilingual checks against .gov.lk tariffs.
```

### Architecture \* *(1,400 / 1,500 chars)*
```text
- Interface (React 18, Vite, Tailwind CSS): Responsive trilingual SPA (EN/SI/TA) connecting 6 modules—AI Assistant (Web Speech mic input & TTS read-aloud), Life Journeys & LKR Fee Estimator, Smart Document Reader, Service Directory, Application Guide, and Checklist Generator. Shared state carries detected service IDs and extracted form requirements seamlessly across tabs.
- Back End (Python FastAPI, Pydantic, pypdf): REST API (/api/assistant/ask, /api/documents/analyze, /api/services, /api/checklist/generate, /api/checklist/save, /api/health). Enforces upload validation (10 MB max; PDF/PNG/JPG/WEBP) and writes transient uploads to isolated temp storage with guaranteed try/finally deletion (temp_file_deleted=True).
- Data & Persistence: Curated knowledge base (services_data.json) of 10 Sri Lankan .gov.lk services indexed into 40 metadata-tagged chunks (overview/eligibility, fees/timelines, step-by-step procedures, required/conditional documents, official URLs, last_verified dates). Checklists persist to Firebase Firestore (firebase-admin) with automatic local JSON fallback.
- AI & Deployment: Cross-lingual TF-IDF RAG engine (rag.py) with Sinhala/Tamil lexical hints feeds verified evidence to Google Gemini API (gemini-3.5-flash -> gemini-3.5-flash-lite -> deterministic grounded fallback). Configured for local dev, Docker/Render, and Vercel serverless (vercel.json + api/index.py).
```

### Other tools and services *(Optional)*
- [x] **Firebase** *(Firestore checklist persistence via `firebase-admin`)*
- [x] **Next.js / React** *(React 18 + Vite SPA)*
- [x] **Python** *(Python 3.11+ FastAPI backend)*
- [x] **Node.js** *(Frontend build runtime)*
- [x] **Runs locally**
- Click **Add** *(optional)*: `FastAPI`, `Tailwind CSS`, `Vercel` *(if deployed on Vercel)*

### Architecture diagram *(Optional: PNG, JPG or PDF, up to 5 MB)*
Ready-to-upload diagram files in this folder (both well under 5 MB):
- **PNG (487 KB):** [`GovMate_LK_Architecture_Diagram.png`](./GovMate_LK_Architecture_Diagram.png)
- **PDF (9.6 KB):** [`GovMate_LK_Architecture_Diagram.pdf`](./GovMate_LK_Architecture_Diagram.pdf)

![GovMate LK Architecture Diagram](./GovMate_LK_Architecture_Diagram.png)

---

## 4. What's new *(Innovation and originality · 20%)*

### What makes it different \* *(970 / 1,000 chars)*
```text
Today, Sri Lankans face two flawed options: fragmented portals (gic.gov.lk and separate ministry sites) listing raw PDFs without explaining forms or connecting cross-agency steps, or generic AI chatbots that hallucinate LKR tariffs, miss conditional documents, and lack official citations.

GovMate LK introduces three local innovations:
1. Actionable Task Loop, Not Just Chat: Uploading an official PDF/scan in Smart Document Reader extracts its clauses in Sinhala, Tamil, or English and merges them directly with verified .gov.lk rules into an interactive checklist.
2. Cross-Ministry Life Journeys: Bundles 4 Sri Lankan milestones (Turning 18, Going Abroad, Launching a Business, Vehicle Ownership) across 3–4 agencies with sequencing tips (NIC before TIN/NTMI; Passport before Police Clearance), deduplicated checklists, and LKR fee calculators.
3. Zero-Guessing Grounding: Pre-LLM evidence gating (min_score >= 0.85), localized refusals, and 3-tier Gemini failover.
```

---

## 5. Working prototype *(Working prototype · 15%)*

### Demo video \*
- Paste your public YouTube (Unlisted/Public) or Google Drive ("Anyone with the link can view") URL (`https://...`, **3 minutes or less**).
- **Recommended 2m 45s Demo Run-of-Show:**
  1. **0:00 – 0:25 | Hook & Trilingual Toggle:** Show GovMate LK switching live between **English**, **සිංහල**, and **தமிழ்**; highlight the Responsible AI grounding banner.
  2. **0:25 – 1:05 | Grounded AI Assistant + Refusal Safeguard:** Ask a Sinhala or Tamil Passport/TIN question -> show Gemini's grounded answer with clickable `.gov.lk` citation & read-aloud button -> ask one out-of-scope question to demonstrate the **zero-guessing refusal** live.
  3. **1:05 – 1:50 | Smart Document Reader -> Checklist Loop:** Upload (or click bundled) **Passport Form K-35A PDF** in Sinhala/English -> show Gemini extracting purpose, sections, fees, and the auto-deleted temp-file privacy confirmation -> click **Open Checklist** to show extracted form items merged with official `.gov.lk` requirements.
  4. **1:50 – 2:30 | Life Journeys & Interactive LKR Fee Estimator:** Open *Turning 18 Starter Pack* or *Going Abroad* master checklist, then toggle *Normal vs. One-Day* in the LKR Fee Estimator.
  5. **2:30 – 2:45 | Save / Print & Wrap-up:** Save/print the completed checklist and close with impact metric summary.

### Code repository \*
```text
https://github.com/ThevinuGunawardena/GovMate_LK
```

### Live link *(Optional)*
- If deployed to Vercel (via [`vercel.json`](../vercel.json)) or Render (via [`render.yaml`](../render.yaml)), paste your `https://...` URL here and keep it active through **3 Jan**. Otherwise leave blank.

### What works today \* *(965 / 1,000 chars)*
```text
Working end-to-end today:
- Trilingual UI & RAG Assistant (EN/SI/TA) across 10 curated .gov.lk services (40 chunks) with cross-lingual retrieval, inline citations, out-of-scope refusal, and Web Speech voice input/read-aloud.
- Smart Document Reader: Live PDF/image upload + 3 bundled Sri Lankan forms (DRP NIC, Passport K-35A, DMT Driving Licence), pypdf + Gemini multimodal JSON extraction, auto-service matching, and verified temp-file deletion (pytest passing).
- 4 cross-ministry Life Journeys with deduplicated checklists + interactive LKR Fee & Timeline Estimator for all 10 services.
- Service Directory, step-by-step Guides, printable Checklist Generator, Firestore/local persistence, and grounded fallback when GEMINI_API_KEY is unset.

Still static or out of scope:
- Knowledge base is a curated snapshot (services_data.json, 10 services), not a live .gov.lk crawler.
- No citizen login UI, direct portal form submission, appointment booking, or payments.
```

---

## 6. Responsible AI and what's next *(Responsible AI and what's next · 5%)*

### Risks and safeguards \* *(977 / 1,000 chars)*
```text
- Hallucinated fees or rules (Wrong answers): Bad civic advice causes wasted trips. Safeguard: Pre-LLM retrieval gating (min_score >= 0.85) refuses unsupported queries instead of guessing; prompts restrict Gemini strictly to retrieved .gov.lk chunks; every answer/checklist item shows official URLs, last_verified dates, and uncertainty notes (e.g., provincial tariff variations).
- Treating AI as legal authority (Safety): Persistent trilingual banners and per-answer disclaimers state GovMate is informational guidance only, never legal advice or an official decision.
- Sensitive PII in uploads (Privacy): Citizens might upload filled forms with NIC/Passport numbers. Safeguard: UI warnings advise against uploading personal IDs, uploads are restricted (10 MB; PDF/images), and temp files are deleted immediately in a finally block (temp_file_deleted=True).
- Limitations: Static 10-service snapshot can lag sudden Gazette fee changes; blurry scans require checking .gov.lk.
```

### What's next *(Optional — 918 / 1,000 chars)*
```text
1. Automated Gazette & Portal Sync: Expand from 10 to 50+ Sri Lankan services (land registry, marriage/death extracts, EPF/ETF, Aswesuma welfare, municipal permits) with scheduled .gov.lk change detection and human-in-the-loop review before publishing updates.
2. Trilingual Community User Testing: Run task-completion trials with Sinhala-, Tamil-, and English-speaking citizens—including first-time 18+ applicants and seniors at Divisional Secretariats—to refine translations and benchmark time saved.
3. WhatsApp & Low-Bandwidth Voice Bot: Bring GovMate LK to WhatsApp and an offline-capable PWA backed by Google Cloud Speech-to-Text and Text-to-Speech so citizens on entry-level phones can photograph a government notice or send a voice note in Sinhala or Tamil.
4. Public Helpdesk Pilot: Partner with the 1919 Government Information Center (GIC) and Divisional Secretariats as a pre-visit self-service triage tool.
```

---

## 7. Bonus points *(Optional · up to +10 points)*

- **Did your team claim the Gemini credits from Google?**
  - Select **Yes** *(if any team member claimed the Dec 1–7 dashboard credits—keep your credit confirmation screenshot ready if an upload field appears)*, otherwise **No**.
- **Did your team use Google Antigravity to build it?**
  - Select **Yes** *(keep a screenshot of the Antigravity workspace window ready in case a proof upload appears)*.

---

## 8. How you built it *(Not scored, but required)*

### AI tools used to build it \* *(708 / 1,000 chars)*
```text
- Google Antigravity: Used as our primary agentic coding tool to scaffold the FastAPI backend and React/Tailwind frontend, build the cross-lingual Sinhala/Tamil RAG retriever and 3-tier Gemini fallback pipeline, debug edge cases (strict out-of-scope refusal and serverless /tmp cleanup), write and run pytest suites, and configure Docker/Render/Vercel deployments.
- Google AI Studio & Gemini: Used to prototype and test our strict RAG grounding prompts, design the multimodal JSON schema for Sri Lankan government form extraction, and review Sinhala and Tamil UI phrasing.
- Gemini / AI Image Generation: Used to generate the GovMate LK logo and bespoke civic illustrations across service cards and banners.
```
