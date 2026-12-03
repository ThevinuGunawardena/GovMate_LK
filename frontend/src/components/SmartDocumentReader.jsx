import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  FileCheck2,
  FileUp,
  Lock,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { api } from "../api/client";

export default function SmartDocumentReader({
  language,
  t,
  onAnalysisReady,
  onOpenGuide,
  onOpenChecklist,
}) {
  const [samples, setSamples] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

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

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-civic-navy">{t.uploadTitle}</h2>
            <p className="mt-1 text-xs text-slate-500">{t.uploadHint}</p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 ring-1 ring-emerald-200">
            <Lock className="h-3.5 w-3.5" />
            Auto-delete after processing
          </span>
        </div>

        <form onSubmit={handleAnalyzeUpload} className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="flex flex-1 cursor-pointer items-center gap-3 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-700 transition hover:border-civic-blue hover:bg-blue-50/40">
            <FileUp className="h-5 w-5 shrink-0 text-civic-blue" />
            <span className="truncate">
              {selectedFile ? selectedFile.name : "Choose a PDF or image (PNG/JPG/WEBP)..."}
            </span>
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
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-civic-navy px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:opacity-50"
          >
            <Sparkles className="h-4 w-4" />
            {loading ? "Analyzing..." : t.analyzeBtn}
          </button>
        </form>

        {samples.length > 0 && (
          <div className="mt-5 border-t border-slate-100 pt-4">
            <p className="text-xs font-semibold text-slate-600">{t.orTrySample}</p>
            <div className="mt-2.5 grid gap-2.5 sm:grid-cols-3">
              {samples.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  disabled={loading}
                  onClick={() => handleAnalyzeSample(sample.id)}
                  className="flex flex-col items-start rounded-xl border border-slate-200 bg-slate-50 p-3 text-left transition hover:border-civic-teal hover:bg-teal-50/50 disabled:opacity-50"
                >
                  <span className="text-xs font-bold text-civic-navy">{sample.title}</span>
                  <span className="mt-1 text-[11px] text-slate-500">{sample.authority}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {error && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
            {error}
          </div>
        )}
      </div>

      {result && (
        <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <FileCheck2 className="h-5 w-5 text-civic-teal" />
                <h3 className="text-lg font-bold text-civic-navy">{result.filename}</h3>
              </div>
              {result.detected_service_title && (
                <p className="mt-1 text-xs font-medium text-civic-teal">
                  Matched Official Service: {result.detected_service_title}
                </p>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {result.temp_file_deleted && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 ring-1 ring-emerald-200">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Temp File Deleted
                </span>
              )}
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                Mode: {result.ai_mode === "gemini" ? "Gemini Multimodal" : "Structured Extractor + RAG"}
              </span>
            </div>
          </div>

          {/* Purpose */}
          <div className="rounded-xl bg-blue-50/60 p-4">
            <h4 className="text-xs font-bold uppercase tracking-wide text-civic-navy">
              Document Purpose
            </h4>
            <p className="mt-1 text-sm leading-relaxed text-slate-800">{result.document_purpose}</p>
          </div>

          {/* Key sections */}
          {result.sections?.length > 0 && (
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Key Sections Explained
              </h4>
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                {result.sections.map((sec, idx) => (
                  <div key={idx} className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                    <h5 className="text-sm font-semibold text-civic-navy">{sec.heading}</h5>
                    <p className="mt-1 text-xs leading-relaxed text-slate-700">{sec.summary}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Stated Requirements & Fees */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 p-4">
              <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Stated Requirements
              </h4>
              {result.stated_requirements?.length > 0 ? (
                <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs text-slate-700">
                  {result.stated_requirements.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-xs text-slate-500">No explicit requirement lines detected.</p>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 p-4">
              <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Fees, Validity & Deadlines
              </h4>
              {result.fees_and_deadlines?.length > 0 ? (
                <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs text-slate-700">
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
            <div className="space-y-1.5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
              <div className="flex items-center gap-1.5 font-semibold">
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
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <div className="flex flex-wrap gap-2">
              {result.citations?.map((c) => (
                <a
                  key={c.service_id}
                  href={c.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-civic-blue hover:bg-blue-50"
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
                  className="inline-flex items-center gap-1.5 rounded-xl bg-civic-teal px-4 py-2 text-xs font-semibold text-white hover:opacity-95"
                >
                  {t.openGuide}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => onOpenChecklist(result.detected_service_id, result.stated_requirements)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-civic-navy px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                {t.openChecklist}
                <ArrowRight className="h-3.5 w-3.5" />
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
