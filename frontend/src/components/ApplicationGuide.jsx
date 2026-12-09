import React, { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Banknote,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  MapPin,
  UserCheck,
} from "lucide-react";
import { api } from "../api/client";
import { getServiceVisual } from "../utils/serviceVisuals";
import { triggerCelebrationBurst } from "../utils/visualEffects";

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

  const visual = getServiceVisual(detail?.id || selectedServiceId);
  const totalSteps = detail?.steps?.length || 0;
  const doneSteps = detail
    ? detail.steps.filter((s) => !!completedSteps[`${detail.id}:${s.step_number}`]).length
    : 0;
  const progressPct = totalSteps ? Math.round((doneSteps / totalSteps) * 100) : 0;
  const allStepsDone = totalSteps > 0 && doneSteps === totalSteps;
  const prevAllDoneRef = useRef(false);

  useEffect(() => {
    if (allStepsDone && !prevAllDoneRef.current) {
      triggerCelebrationBurst();
    }
    prevAllDoneRef.current = allStepsDone;
  }, [allStepsDone]);

  return (
    <div className="space-y-5">
      <div className="glass-panel rounded-3xl p-5 shadow-lg shadow-slate-900/5">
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
            className="rounded-xl border border-slate-300/90 bg-white px-3.5 py-2.5 text-sm font-semibold text-civic-navy shadow-sm focus:border-civic-teal focus:outline-none focus:ring-2 focus:ring-teal-500/20"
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
        <div className="glass-panel space-y-4 rounded-3xl p-6">
          <div className="h-36 animate-pulse rounded-2xl bg-slate-200/80" />
          <div className="h-20 animate-pulse rounded-2xl bg-slate-100" />
          <div className="h-20 animate-pulse rounded-2xl bg-slate-100" />
        </div>
      )}

      {!loading && detail && (
        <div className="animate-fade-up glass-panel overflow-hidden rounded-3xl shadow-lg shadow-slate-900/5">
          {/* Dynamic Service Hero Header */}
          <div className={`relative overflow-hidden bg-gradient-to-r ${visual.gradient} p-6 text-white`}>
            <img
              src={visual.image}
              alt={detail.title[language] || detail.title.en}
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-30"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-civic-navy/95 via-civic-navy/80 to-civic-navy/55" />

            <div className="relative z-10 flex flex-wrap items-center justify-between gap-5">
              <div className="max-w-2xl">
                <span
                  className={`inline-block rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wide ring-1 backdrop-blur-md ${visual.badge}`}
                >
                  {detail.category}
                </span>
                <h3 className="mt-2.5 text-xl font-extrabold tracking-tight sm:text-2xl">
                  {detail.title[language] || detail.title.en}
                </h3>
                <p className="mt-1 text-xs font-medium text-teal-100/90">
                  {detail.authority} • Last verified: {detail.last_verified}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={detail.official_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-4 py-2.5 text-xs font-semibold text-white ring-1 ring-white/25 backdrop-blur-md transition hover:bg-white/25"
                >
                  Visit Official Portal
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => onOpenChecklist(detail.id)}
                  className="shimmer-btn group inline-flex items-center gap-1.5 rounded-xl bg-teal-400 px-4 py-2.5 text-xs font-bold text-slate-950 shadow-md transition hover:bg-teal-300"
                >
                  {t.openChecklist}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-6 p-6">
            <p className="text-sm leading-relaxed text-slate-700">
              {detail.summary[language] || detail.summary.en}
            </p>

            {/* Step Progress Meter */}
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-civic-navy">Your Application Progress</span>
                <span className="text-civic-teal">
                  {doneSteps} / {totalSteps} steps completed ({progressPct}%)
                </span>
              </div>
              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-200/80">
                <div
                  className={`progress-shimmer h-full rounded-full transition-all duration-500 ease-out ${
                    allStepsDone
                      ? "bg-gradient-to-r from-emerald-500 to-teal-400"
                      : "bg-gradient-to-r from-civic-teal to-emerald-400"
                  }`}
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {/* Interactive Step Timeline */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Guided Citizen Steps (Click any step to mark completed)
              </h4>

              <div className="relative space-y-3">
                <div className="pointer-events-none absolute bottom-6 left-[29px] top-6 w-0.5 bg-slate-200">
                  <div
                    className="w-full rounded-full bg-gradient-to-b from-emerald-500 to-teal-400 transition-all duration-500 ease-out"
                    style={{ height: `${progressPct}%` }}
                  />
                </div>
                {detail.steps.map((step, idx) => {
                  const done = !!completedSteps[`${detail.id}:${step.step_number}`];
                  return (
                    <button
                      key={step.step_number}
                      type="button"
                      onClick={() => toggleStep(step.step_number)}
                      className={`animate-fade-up stagger-${Math.min(idx + 1, 6)} relative flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition-all duration-300 ${
                        done
                          ? "border-emerald-300 bg-emerald-50/75 shadow-sm"
                          : "border-slate-200/90 bg-white hover:-translate-y-0.5 hover:border-civic-teal/50 hover:shadow-md"
                      }`}
                    >
                      <div
                        className={`relative z-10 mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold shadow-sm transition-all duration-300 ${
                          done
                            ? "animate-check-pop bg-emerald-600 text-white ring-4 ring-emerald-100"
                            : "bg-gradient-to-br from-civic-navy to-civic-teal text-white ring-4 ring-white"
                        }`}
                      >
                        {done ? <CheckCircle2 className="h-4 w-4" /> : step.step_number}
                      </div>
                      <div className="flex-1">
                        <h5
                          className={`text-sm font-bold transition-colors ${
                            done ? "text-emerald-900 line-through" : "text-civic-navy"
                          }`}
                        >
                          {step.title}
                        </h5>
                        <p className="mt-1 text-xs leading-relaxed text-slate-700">{step.description}</p>
                        {step.where && (
                          <p className="mt-2 inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600">
                            <MapPin className="h-3 w-3 text-civic-teal" />
                            {step.where}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Eligibility, Fees & Deadlines */}
            <div className="grid gap-4 md:grid-cols-3">
              <div className="card-lift rounded-2xl border border-slate-200/90 bg-white p-4">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-civic-blue">
                    <UserCheck className="h-4 w-4" />
                  </span>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-civic-navy">
                    Eligibility
                  </h4>
                </div>
                <ul className="mt-3 list-disc space-y-1.5 pl-4 text-xs text-slate-700">
                  {detail.eligibility.map((e, i) => (
                    <li key={i}>{e}</li>
                  ))}
                </ul>
              </div>

              <div className="card-lift rounded-2xl border border-slate-200/90 bg-white p-4">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal-50 text-civic-teal">
                    <Banknote className="h-4 w-4" />
                  </span>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-civic-navy">
                    Official Fees
                  </h4>
                </div>
                <ul className="mt-3 space-y-2 text-xs text-slate-700">
                  {detail.fees.map((f, i) => (
                    <li key={i} className="rounded-xl bg-slate-50 p-2.5">
                      <span className="font-bold text-civic-navy">{f.item}:</span> {f.amount}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="card-lift rounded-2xl border border-slate-200/90 bg-white p-4">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                    <CalendarClock className="h-4 w-4" />
                  </span>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-civic-navy">
                    Deadlines & Validity
                  </h4>
                </div>
                <ul className="mt-3 list-disc space-y-1.5 pl-4 text-xs text-slate-700">
                  {detail.deadlines_and_validity.map((d, i) => (
                    <li key={i}>{d}</li>
                  ))}
                </ul>
              </div>
            </div>

            {detail.uncertainty_notes?.length > 0 && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50/90 p-4 text-xs text-amber-900">
                <div className="flex items-center gap-1.5 font-bold">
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
        </div>
      )}
    </div>
  );
}
