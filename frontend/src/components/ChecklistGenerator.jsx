import React, { useEffect, useState } from "react";
import { AlertTriangle, Check, ExternalLink, Printer, Save } from "lucide-react";
import { api } from "../api/client";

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

  const totalCount = checklist?.items?.length || 0;
  const doneCount = checklist?.items?.filter((i) => checkedIds[i.id]).length || 0;

  return (
    <div className="space-y-5">
      <div className="no-print rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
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
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-civic-navy focus:border-civic-blue focus:outline-none"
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
          className="mt-4 flex flex-col gap-2 sm:flex-row"
        >
          <input
            type="text"
            value={situation}
            onChange={(e) => setSituation(e.target.value)}
            placeholder="Optional context (e.g., 'Lost NIC replacement' or 'Applying for a child under 16')..."
            className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-civic-blue focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-xl bg-civic-teal px-4 py-2 text-xs font-semibold text-white hover:opacity-95"
          >
            Update Checklist
          </button>
        </form>
      </div>

      {loading && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
          Generating verified checklist...
        </div>
      )}

      {!loading && checklist && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-lg font-bold text-civic-navy">{checklist.title}</h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Prepared: {doneCount} of {totalCount} items checked
              </p>
            </div>
            <div className="no-print flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleSave}
                className="inline-flex items-center gap-1.5 rounded-xl bg-civic-navy px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <Save className="h-3.5 w-3.5" />
                {t.saveProgress}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Printer className="h-3.5 w-3.5" />
                {t.printChecklist}
              </button>
            </div>
          </div>

          {saveInfo && (
            <div className="no-print rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-medium text-emerald-800">
              {saveInfo}
            </div>
          )}

          {/* Progress bar */}
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full bg-civic-teal transition-all"
              style={{ width: `${totalCount ? Math.round((doneCount / totalCount) * 100) : 0}%` }}
            />
          </div>

          <div className="space-y-2.5">
            {checklist.items.map((item) => {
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
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition ${
                    checked
                      ? "border-emerald-300 bg-emerald-50/70"
                      : "border-slate-200 bg-slate-50/60 hover:border-civic-blue/50"
                  }`}
                >
                  <div
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                      checked
                        ? "border-emerald-600 bg-emerald-600 text-white"
                        : "border-slate-300 bg-white"
                    }`}
                  >
                    {checked && <Check className="h-3.5 w-3.5" />}
                  </div>

                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-sm font-semibold ${
                          checked ? "text-emerald-900 line-through" : "text-civic-navy"
                        }`}
                      >
                        {item.item}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                          item.required
                            ? "bg-blue-100 text-blue-800"
                            : "bg-slate-200 text-slate-700"
                        }`}
                      >
                        {item.required ? "Required" : "Conditional"}
                      </span>
                    </div>
                    {item.condition && (
                      <p className="mt-1 text-xs text-slate-600">{item.condition}</p>
                    )}
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                      <span>Source: {item.source_title}</span>
                      <span>• Verified: {item.last_verified}</span>
                      {item.source_url && (
                        <a
                          href={item.source_url}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 font-medium text-civic-blue hover:underline"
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
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
              <div className="flex items-center gap-1.5 font-semibold">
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
