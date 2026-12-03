import React, { useEffect, useState } from "react";
import { ArrowRight, ExternalLink, Search } from "lucide-react";
import { api } from "../api/client";

const CATEGORIES = [
  "All",
  "Identity & Civil Status",
  "Travel & Immigration",
  "Transport & Licensing",
  "Business & Commerce",
  "Legal & Security",
];

export default function ServiceDirectory({ language, t, onOpenGuide, onOpenChecklist }) {
  const [services, setServices] = useState([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .listServices(query, category)
      .then((data) => {
        if (active) {
          setServices(data);
          setError("");
        }
      })
      .catch((err) => {
        if (active) setError(err.message || "Could not load service directory.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [query, category]);

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-bold text-civic-navy">{t.tabs.directory}</h2>
        <p className="mt-1 text-xs text-slate-500">
          Curated Sri Lankan public services with verified official portals and last-checked dates.
        </p>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full rounded-xl border border-slate-300 py-2.5 pl-9 pr-4 text-sm focus:border-civic-blue focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 focus:border-civic-blue focus:outline-none"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat === "All" ? t.allCategories : cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-44 animate-pulse rounded-2xl border border-slate-200 bg-white p-5" />
          ))}
        </div>
      ) : services.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          No matching services found. Try clearing your search filter.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {services.map((svc) => (
            <article
              key={svc.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-civic-blue/50 hover:shadow-md"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-civic-blue">
                    {svc.category}
                  </span>
                  <span className="text-[11px] text-slate-500">Verified: {svc.last_verified}</span>
                </div>

                <h3 className="mt-2.5 text-base font-bold text-civic-navy">
                  {svc.title[language] || svc.title.en}
                </h3>
                <p className="mt-1 text-xs font-medium text-slate-500">{svc.authority}</p>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">
                  {svc.summary[language] || svc.summary.en}
                </p>

                <div className="mt-3 space-y-1 rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
                  <p>
                    <strong>Fees:</strong> {svc.fee_summary}
                  </p>
                  <p>
                    <strong>Timeline:</strong> {svc.estimated_timeline}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <a
                  href={svc.official_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-civic-blue hover:underline"
                >
                  Official Portal
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenGuide(svc.id)}
                    className="inline-flex items-center gap-1 rounded-lg bg-civic-teal px-3 py-1.5 text-xs font-semibold text-white hover:opacity-95"
                  >
                    {t.openGuide}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenChecklist(svc.id)}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    {t.openChecklist}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
