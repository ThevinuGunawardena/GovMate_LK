import React, { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, ExternalLink, MapPin, ArrowRight } from "lucide-react";
import { api } from "../api/client";

export default function ApplicationGuide({
  language,
  t,
  selectedServiceId,
  onSelectService,
  onOpenChecklist,
}) {
  const [services, setServices] = useState([]);
  const [detail, setDetail] = useState(null);
  const [completedSteps, setCompletedSteps] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.listServices().then(setServices).catch(() => setServices([]));
  }, []);

  useEffect(() => {
    const targetId = selectedServiceId || "nic-application";
    setLoading(true);
    api
      .getService(targetId)
      .then((d) => setDetail(d))
      .catch(() => setDetail(null))
      .finally(() => setLoading(false));
  }, [selectedServiceId]);

  const toggleStep = (stepNum) => {
    const key = `${detail?.id}:${stepNum}`;
    setCompletedSteps((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-civic-navy">{t.tabs.guide}</h2>
            <p className="text-xs text-slate-500">
              Interactive step-by-step guidance traceable to official Sri Lankan authorities.
            </p>
          </div>
          <select
            value={selectedServiceId || "nic-application"}
            onChange={(e) => onSelectService(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-civic-navy focus:border-civic-blue focus:outline-none"
          >
            {services.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title[language] || s.title.en}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
          Loading official application guide...
        </div>
      )}

      {!loading && detail && (
        <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-800">
                {detail.category}
              </span>
              <h3 className="mt-2 text-xl font-bold text-civic-navy">
                {detail.title[language] || detail.title.en}
              </h3>
              <p className="mt-1 text-xs font-medium text-slate-500">
                {detail.authority} • Last verified: {detail.last_verified}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <a
                href={detail.official_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-civic-blue hover:bg-blue-50"
              >
                Visit Official Portal
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <button
                type="button"
                onClick={() => onOpenChecklist(detail.id)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-civic-navy px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                {t.openChecklist}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-slate-700">
            {detail.summary[language] || detail.summary.en}
          </p>

          {/* Steps */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500">
              Guided Citizen Steps (Click to mark completed)
            </h4>
            {detail.steps.map((step) => {
              const done = !!completedSteps[`${detail.id}:${step.step_number}`];
              return (
                <button
                  key={step.step_number}
                  type="button"
                  onClick={() => toggleStep(step.step_number)}
                  className={`flex w-full items-start gap-3.5 rounded-xl border p-4 text-left transition ${
                    done
                      ? "border-emerald-300 bg-emerald-50/70"
                      : "border-slate-200 bg-slate-50 hover:border-civic-blue/50"
                  }`}
                >
                  <div
                    className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                      done ? "bg-emerald-600 text-white" : "bg-civic-navy text-white"
                    }`}
                  >
                    {done ? <CheckCircle2 className="h-4 w-4" /> : step.step_number}
                  </div>
                  <div className="flex-1">
                    <h5 className={`text-sm font-bold ${done ? "text-emerald-900 line-through" : "text-civic-navy"}`}>
                      {step.title}
                    </h5>
                    <p className="mt-1 text-xs leading-relaxed text-slate-700">{step.description}</p>
                    {step.where && (
                      <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                        <MapPin className="h-3 w-3" />
                        {step.where}
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Eligibility, Fees & Deadlines */}
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-xl border border-slate-200 p-4">
              <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500">Eligibility</h4>
              <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs text-slate-700">
                {detail.eligibility.map((e, i) => (
                  <li key={i}>{e}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-slate-200 p-4">
              <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500">Official Fees</h4>
              <ul className="mt-2 space-y-2 text-xs text-slate-700">
                {detail.fees.map((f, i) => (
                  <li key={i} className="rounded-lg bg-slate-50 p-2">
                    <span className="font-semibold text-civic-navy">{f.item}:</span> {f.amount}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-slate-200 p-4">
              <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Deadlines & Validity
              </h4>
              <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs text-slate-700">
                {detail.deadlines_and_validity.map((d, i) => (
                  <li key={i}>{d}</li>
                ))}
              </ul>
            </div>
          </div>

          {detail.uncertainty_notes?.length > 0 && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
              <div className="flex items-center gap-1.5 font-semibold">
                <AlertTriangle className="h-4 w-4 text-amber-700" />
                <span>Important Notes</span>
              </div>
              <ul className="mt-1.5 list-disc space-y-1 pl-5">
                {detail.uncertainty_notes.map((n, i) => (
                  <li key={i}>{n}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
