import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  FileCheck2,
  FileUp,
  Lock,
  Sparkles,
} from "lucide-react";
import { api } from "../api/client";
import { DOC_READER_VISUAL, SAMPLE_DOC_VISUALS } from "../utils/serviceVisuals";
import { handleSpotlightLeave, handleSpotlightMove } from "../utils/visualEffects";

const SCAN_STEPS = [
  "1. Parsing PDF / Image...",
  "2. Gemini Multimodal Reading...",
  "3. Matching .gov.lk Catalog...",
  "4. Auto-Deleting Temp File...",
];

export default function SmartDocumentReader({
  language,
  t,
  onAnalysisReady,
  onOpenGuide,
  onOpenChecklist,
}) {
  const [samples, setSamples] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [scanStepIdx, setScanStepIdx] = useState(0);

  useEffect(() => {
    if (!loading) {
      setScanStepIdx(0);
      return;
    }
    const id = setInterval(() => {
      setScanStepIdx((prev) => (prev + 1) % SCAN_STEPS.length);
    }, 1200);
    return () => clearInterval(id);
  }, [loading]);

  useEffect(() => {
    api.listSampleDocuments().then(setSamples).catch(() => setSamples([]));
  }, []);

  const handleAnalyzeUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile || loading) return;
    setError("");
    setLoading(true);
    try {
      const res = await api.analyzeDocument(selectedFile, language);
      setResult(res);
      onAnalysisReady?.(res);
    } catch (err) {
      setError(err.message || "Failed to analyze document.");
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyzeSample = async (sampleId) => {
    if (loading) return;
    setError("");
    setLoading(true);
    try {
      const res = await api.analyzeSampleDocument(sampleId, language);
      setResult(res);
      onAnalysisReady?.(res);
    } catch (err) {
      setError(err.message || "Failed to analyze sample document.");
    } finally {
      setLoading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) setSelectedFile(file);
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel overflow-hidden rounded-3xl shadow-lg shadow-slate-900/5">
        {/* Visual Header Banner */}
        <div className="grid items-center gap-6 bg-gradient-to-r from-civic-navy via-[#13335A] to-teal-900 p-6 text-white lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-semibold text-emerald-200 ring-1 ring-emerald-300/30">
              <Lock className="h-3.5 w-3.5" />
              Auto-delete after processing • Privacy-First
            </span>
            <h2 className="mt-3 text-xl font-extrabold tracking-tight sm:text-2xl">
              {t.uploadTitle}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-200/90 sm:text-sm">
              {t.uploadHint}
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-2xl border border-white/20 bg-slate-950/40 shadow-xl">
              <img
                src={DOC_READER_VISUAL}
                alt="AI Smart Document Reader Illustration"
                className="h-40 w-full object-cover transition-transform duration-700 hover:scale-105"
              />
              {loading && (
                <div className="pointer-events-none absolute inset-0 overflow-hidden bg-teal-950/40 backdrop-blur-[1px]">
                  <div className="animate-scan-line h-14 w-full bg-gradient-to-b from-transparent via-teal-300/75 to-transparent" />
                  {/* Corner targeting brackets */}
                  <span className="animate-pulse absolute left-3 top-3 h-4 w-4 border-l-2 border-t-2 border-teal-300" />
                  <span className="animate-pulse absolute right-3 top-3 h-4 w-4 border-r-2 border-t-2 border-teal-300" />
                  <span className="animate-pulse absolute bottom-10 left-3 h-4 w-4 border-b-2 border-l-2 border-teal-300" />
                  <span className="animate-pulse absolute bottom-10 right-3 h-4 w-4 border-b-2 border-r-2 border-teal-300" />
                </div>
              )}
              <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between text-[11px] font-semibold">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-950/75 px-2.5 py-1 text-teal-200 ring-1 ring-teal-400/30 backdrop-blur-md">
                  {loading && <span className="h-2 w-2 animate-ping rounded-full bg-teal-300" />}
                  {loading ? SCAN_STEPS[scanStepIdx] : "PDF • PNG • JPG • WEBP"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Upload Dropzone & Samples */}
        <div className="p-6">
          <form onSubmit={handleAnalyzeUpload} className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
            <label
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`group flex flex-1 cursor-pointer items-center gap-3.5 rounded-2xl border-2 border-dashed px-5 py-4 text-sm transition-all duration-300 ${
                isDragging
                  ? "animate-glow-pulse scale-[1.01] border-civic-teal bg-teal-50/85 text-civic-navy shadow-md"
                  : selectedFile
                  ? "border-emerald-400 bg-emerald-50/40 text-civic-navy"
                  : "border-slate-300 bg-slate-50/80 text-slate-700 hover:border-civic-teal hover:bg-teal-50/30"
              }`}
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-civic-teal shadow-sm ring-1 ring-slate-200 transition-transform duration-300 group-hover:-translate-y-0.5">
                <FileUp className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-civic-navy">
                  {selectedFile ? selectedFile.name : "Drop a government PDF or image here, or browse"}
                </p>
                <p className="text-xs text-slate-500">
                  {selectedFile
                    ? `${Math.max(1, Math.round(selectedFile.size / 1024))} KB ready for instant analysis`
                    : "Supports PDF, PNG, JPG, WEBP up to 10 MB"}
                </p>
              </div>
              <input
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,.webp"
                className="hidden"
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
              />
            </label>

            <button
              type="submit"
              disabled={!selectedFile || loading}
              className="shimmer-btn inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-civic-navy to-civic-teal px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-civic-navy/15 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg disabled:translate-y-0 disabled:opacity-50"
            >
              <Sparkles className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              {loading ? "Analyzing..." : t.analyzeBtn}
            </button>
          </form>

          {samples.length > 0 && (
            <div className="mt-6 border-t border-slate-200/70 pt-5">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {t.orTrySample}
              </p>
              <div className="mt-3 grid gap-3.5 sm:grid-cols-3">
                {samples.map((sample, idx) => {
                  const thumb = SAMPLE_DOC_VISUALS[sample.id] || DOC_READER_VISUAL;
                  return (
                    <button
                      key={sample.id}
                      type="button"
                      disabled={loading}
                      onClick={() => handleAnalyzeSample(sample.id)}
                      onMouseMove={handleSpotlightMove}
                      onMouseLeave={handleSpotlightLeave}
                      className={`animate-fade-up stagger-${idx + 1} spotlight-card card-lift group overflow-hidden rounded-2xl border border-slate-200/90 bg-white text-left disabled:opacity-50`}
                    >
                      <div className="relative h-24 overflow-hidden bg-civic-navy">
                        <img
                          src={thumb}
                          alt={sample.title}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-civic-navy/80 via-civic-navy/20 to-transparent" />
                        <span className="absolute bottom-2 left-3 inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-md">
                          Sample PDF
                        </span>
                      </div>
                      <div className="p-3.5">
                        <span className="line-clamp-2 text-xs font-bold text-civic-navy group-hover:text-civic-teal">
                          {sample.title}
                        </span>
                        <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                          <span className="truncate">{sample.authority}</span>
                          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-civic-teal transition-transform duration-200 group-hover:translate-x-1" />
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {error && (
            <div className="animate-scale-in mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-800">
              {error}
            </div>
          )}
        </div>
      </div>

      {result && (
        <div className="animate-fade-up glass-panel space-y-5 rounded-3xl p-6 shadow-lg shadow-slate-900/5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/70 pb-4">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-civic-teal ring-1 ring-teal-200">
                  <FileCheck2 className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-lg font-bold text-civic-navy">{result.filename}</h3>
                  {result.detected_service_title && (
                    <p className="text-xs font-semibold text-civic-teal">
                      Matched Official Service: {result.detected_service_title}
                    </p>
                  )}
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {result.temp_file_deleted && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Temp File Deleted
                </span>
              )}
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 ring-1 ring-slate-200">
                Mode: {result.ai_mode === "gemini" ? "Gemini Multimodal" : "Structured Extractor + RAG"}
              </span>
            </div>
          </div>

          {/* Purpose */}
          <div className="rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50/80 to-teal-50/50 p-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-civic-navy">
              Document Purpose
            </h4>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-800">{result.document_purpose}</p>
          </div>

          {/* Key sections */}
          {result.sections?.length > 0 && (
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Key Sections Explained
              </h4>
              <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
                {result.sections.map((sec, idx) => (
                  <div
                    key={idx}
                    className={`animate-fade-up stagger-${Math.min(idx + 1, 6)} rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition hover:border-civic-teal/40`}
                  >
                    <h5 className="text-sm font-bold text-civic-navy">{sec.heading}</h5>
                    <p className="mt-1 text-xs leading-relaxed text-slate-700">{sec.summary}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Stated Requirements & Fees */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Stated Requirements
              </h4>
              {result.stated_requirements?.length > 0 ? (
                <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-xs text-slate-700">
                  {result.stated_requirements.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-xs text-slate-500">No explicit requirement lines detected.</p>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Fees, Validity & Deadlines
              </h4>
              {result.fees_and_deadlines?.length > 0 ? (
                <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-xs text-slate-700">
                  {result.fees_and_deadlines.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-xs text-slate-500">
                  No fees or deadlines explicitly extracted from the document text.
                </p>
              )}
            </div>
          </div>

          {/* Uncertainty warnings */}
          {result.uncertainty_warnings?.length > 0 && (
            <div className="space-y-1.5 rounded-2xl border border-amber-200 bg-amber-50/90 p-4 text-xs text-amber-900">
              <div className="flex items-center gap-1.5 font-bold">
                <AlertTriangle className="h-4 w-4 text-amber-700" />
                <span>Important Notes & Uncertainty Warnings</span>
              </div>
              <ul className="list-disc space-y-1 pl-5">
                {result.uncertainty_warnings.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Citations & Next Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/70 pt-4">
            <div className="flex flex-wrap gap-2">
              {result.citations?.map((c) => (
                <a
                  key={c.service_id}
                  href={c.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-civic-blue transition hover:-translate-y-0.5 hover:bg-blue-50"
                >
                  <span>
                    {c.authority} (Verified {c.last_verified})
                  </span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              {result.detected_service_id && (
                <button
                  type="button"
                  onClick={() => onOpenGuide(result.detected_service_id)}
                  className="shimmer-btn group inline-flex items-center gap-1.5 rounded-xl bg-civic-teal px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-teal-700"
                >
                  {t.openGuide}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => onOpenChecklist(result.detected_service_id, result.stated_requirements)}
                className="shimmer-btn group inline-flex items-center gap-1.5 rounded-xl bg-civic-navy px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-slate-800"
              >
                {t.openChecklist}
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>
          </div>

          <p className="text-[11px] text-slate-500">
            {result.privacy_notice} • {result.disclaimer}
          </p>
        </div>
      )}
    </div>
  );
}
