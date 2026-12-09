import React, { useEffect, useRef, useState } from "react";
import { AlertTriangle, Check, CheckCircle2, ExternalLink, Printer, Save } from "lucide-react";
import { api } from "../api/client";
import { getServiceVisual } from "../utils/serviceVisuals";
import { triggerCelebrationBurst } from "../utils/visualEffects";

export default function ChecklistGenerator({
  language,
  t,
  selectedServiceId,
  extractedRequirements,
  onSelectService,
}) {
  const [services, setServices] = useState([]);
  const [situation, setSituation] = useState("");
  const [checklist, setChecklist] = useState(null);
  const [checkedIds, setCheckedIds] = useState({});
  const [saveInfo, setSaveInfo] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.listServices().then(setServices).catch(() => setServices([]));
  }, []);

  const loadChecklist = async (sid, extraReqs, sit) => {
    setLoading(true);
    setSaveInfo("");
    try {
      const res = await api.generateChecklist({
        service_id: sid || "nic-application",
        extracted_requirements: extraReqs || [],
        applicant_situation: sit || null,
        language,
      });
      setChecklist(res);
    } catch {
      setChecklist(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadChecklist(selectedServiceId || "nic-application", extractedRequirements, situation);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedServiceId, language, extractedRequirements]);

  const toggleItem = (id) => {
    setCheckedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSave = async () => {
    if (!checklist) return;
    try {
      const checkedList = checklist.items.filter((i) => checkedIds[i.id]).map((i) => i.id);
      const res = await api.saveChecklist({
        service_id: selectedServiceId || "nic-application",
        title: checklist.title,
        checked_item_ids: checkedList,
        language,
      });
      setSaveInfo(`Saved (${res.storage_backend}) • ID: ${res.saved_id}`);
    } catch (err) {
      setSaveInfo(`Save error: ${err.message}`);
    }
  };

  const visual = getServiceVisual(selectedServiceId || "nic-application");
  const totalCount = checklist?.items?.length || 0;
  const doneCount = checklist?.items?.filter((i) => checkedIds[i.id]).length || 0;
  const progressPct = totalCount ? Math.round((doneCount / totalCount) * 100) : 0;
  const allReady = totalCount > 0 && doneCount === totalCount;
  const prevAllReadyRef = useRef(false);

  useEffect(() => {
    if (allReady && !prevAllReadyRef.current) {
      triggerCelebrationBurst();
    }
    prevAllReadyRef.current = allReady;
  }, [allReady]);

  return (
    <div className="space-y-5">
      <div className="no-print glass-panel rounded-3xl p-5 shadow-lg shadow-slate-900/5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-civic-navy">{t.tabs.checklist}</h2>
            <p className="text-xs text-slate-500">
              Source-attributed preparation checklist with mandatory vs. conditional document rules.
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

        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadChecklist(selectedServiceId || "nic-application", extractedRequirements, situation);
          }}
          className="mt-4 flex flex-col gap-2.5 sm:flex-row"
        >
          <input
            type="text"
            value={situation}
            onChange={(e) => setSituation(e.target.value)}
            placeholder="Optional context (e.g., 'Lost NIC replacement' or 'Applying for a child under 16')..."
            className="flex-1 rounded-xl border border-slate-300/90 bg-white px-4 py-2.5 text-sm shadow-inner transition focus:border-civic-teal focus:outline-none focus:ring-2 focus:ring-teal-500/20"
          />
          <button
            type="submit"
            className="shimmer-btn rounded-xl bg-civic-teal px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-teal-700"
          >
            Update Checklist
          </button>
        </form>
      </div>

      {loading && (
        <div className="glass-panel space-y-3 rounded-3xl p-6">
          <div className="h-16 animate-pulse rounded-2xl bg-slate-200/80" />
          <div className="h-16 animate-pulse rounded-2xl bg-slate-100" />
          <div className="h-16 animate-pulse rounded-2xl bg-slate-100" />
        </div>
      )}

      {!loading && checklist && (
        <div className="animate-fade-up glass-panel space-y-5 rounded-3xl p-6 shadow-lg shadow-slate-900/5">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/70 pb-5">
            <div className="flex items-center gap-4">
              <div className="no-print hidden h-16 w-24 shrink-0 overflow-hidden rounded-2xl border border-slate-200 shadow-sm sm:block">
                <img
                  src={visual.image}
                  alt={checklist.title}
                  className="h-full w-full object-cover"
                />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-civic-navy">{checklist.title}</h3>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span>
                    Prepared: <strong className="text-civic-navy">{doneCount}</strong> of{" "}
                    <strong className="text-civic-navy">{totalCount}</strong> items ({progressPct}%)
                  </span>
                  {allReady && (
                    <span className="animate-check-pop inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 ring-1 ring-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      All Documents Ready!
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="no-print flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleSave}
                className="shimmer-btn inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-civic-navy to-slate-800 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow"
              >
                <Save className="h-3.5 w-3.5" />
                {t.saveProgress}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-civic-navy hover:bg-slate-50 hover:text-civic-navy"
              >
                <Printer className="h-3.5 w-3.5" />
                {t.printChecklist}
              </button>
            </div>
          </div>

          {saveInfo && (
            <div className="no-print animate-scale-in flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>{saveInfo}</span>
            </div>
          )}

          {/* Animated Progress bar */}
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200/80">
            <div
              className={`progress-shimmer h-full rounded-full transition-all duration-500 ease-out ${
                allReady
                  ? "bg-gradient-to-r from-emerald-500 to-teal-400"
                  : "bg-gradient-to-r from-civic-navy via-civic-teal to-emerald-400"
              }`}
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="space-y-3">
            {checklist.items.map((item, idx) => {
              const checked = !!checkedIds[item.id];
              return (
                <div
                  key={item.id}
                  onClick={() => toggleItem(item.id)}
                  role="checkbox"
                  aria-checked={checked}
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === " " || e.key === "Enter") {
                      e.preventDefault();
                      toggleItem(item.id);
                    }
                  }}
                  className={`animate-fade-up stagger-${Math.min(idx + 1, 6)} flex cursor-pointer items-start gap-3.5 rounded-2xl border p-4 transition-all duration-200 ${
                    checked
                      ? "border-emerald-300 bg-emerald-50/75 shadow-sm"
                      : "border-slate-200/90 bg-white hover:-translate-y-0.5 hover:border-civic-teal/50 hover:shadow-md"
                  }`}
                >
                  <div
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 transition-all duration-200 ${
                      checked
                        ? "animate-check-pop border-emerald-600 bg-emerald-600 text-white shadow-sm"
                        : "border-slate-300 bg-white"
                    }`}
                  >
                    {checked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                  </div>

                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-sm font-bold transition-colors ${
                          checked ? "text-emerald-900 line-through" : "text-civic-navy"
                        }`}
                      >
                        {item.item}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                          item.required
                            ? "bg-blue-100 text-blue-800"
                            : "bg-slate-200/90 text-slate-700"
                        }`}
                      >
                        {item.required ? "Required" : "Conditional"}
                      </span>
                    </div>
                    {item.condition && (
                      <p className="mt-1 text-xs text-slate-600">{item.condition}</p>
                    )}
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                      <span>Source: {item.source_title}</span>
                      <span>• Verified: {item.last_verified}</span>
                      {item.source_url && (
                        <a
                          href={item.source_url}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 font-semibold text-civic-blue hover:underline"
                        >
                          Link <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {checklist.uncertainty_warnings?.length > 0 && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50/90 p-4 text-xs text-amber-900">
              <div className="flex items-center gap-1.5 font-bold">
                <AlertTriangle className="h-4 w-4 text-amber-700" />
                <span>Uncertainty Warnings & Verification Notes</span>
              </div>
              <ul className="mt-1.5 list-disc space-y-1 pl-5">
                {checklist.uncertainty_warnings.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>
          )}

          <p className="text-[11px] text-slate-500">{checklist.disclaimer}</p>
        </div>
      )}
    </div>
  );
}
