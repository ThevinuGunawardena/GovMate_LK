import React, { useEffect, useState } from "react";
import { ArrowRight, Banknote, Clock, ExternalLink, Search, ShieldCheck } from "lucide-react";
import { api } from "../api/client";
import { getServiceVisual } from "../utils/serviceVisuals";
import { handleSpotlightLeave, handleSpotlightMove } from "../utils/visualEffects";

const CATEGORIES = [
  "All",
  "Identity & Civil Status",
  "Travel & Immigration",
  "Transport & Licensing",
  "Tax & Finance",
  "Education & Examinations",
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
    <div className="space-y-6">
      <div className="glass-panel rounded-3xl p-5 shadow-lg shadow-slate-900/5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-civic-navy">{t.tabs.directory}</h2>
            <p className="mt-1 text-xs text-slate-500">
              Curated Sri Lankan public services with verified official portals and last-checked dates.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800 ring-1 ring-teal-200/80">
            <ShieldCheck className="h-3.5 w-3.5" />
            {services.length} Services Available
          </span>
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full rounded-xl border border-slate-300/90 bg-white py-2.5 pl-10 pr-4 text-sm shadow-inner transition focus:border-civic-teal focus:outline-none focus:ring-2 focus:ring-teal-500/20"
            />
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-slate-300/90 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 focus:border-civic-teal focus:outline-none sm:hidden"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat === "All" ? t.allCategories : cat}
              </option>
            ))}
          </select>
        </div>

        {/* Interactive Category Pills on tablet/desktop */}
        <div className="mt-3.5 hidden flex-wrap gap-2 sm:flex">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 active:scale-95 ${
                  active
                    ? "bg-civic-navy text-white shadow-sm"
                    : "border border-slate-200 bg-white/80 text-slate-600 hover:-translate-y-0.5 hover:border-civic-teal/50 hover:bg-teal-50/50 hover:text-civic-navy"
                }`}
              >
                {cat === "All" ? t.allCategories : cat}
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <div className="animate-scale-in rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm"
            >
              <div className="h-40 animate-pulse bg-slate-200/80" />
              <div className="space-y-3 p-5">
                <div className="h-4 w-3/4 animate-pulse rounded bg-slate-200" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-slate-100" />
                <div className="h-14 animate-pulse rounded-xl bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      ) : services.length === 0 ? (
        <div className="glass-panel rounded-3xl p-10 text-center text-sm text-slate-500">
          No matching services found. Try clearing your search filter.
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {services.map((svc, idx) => {
            const visual = getServiceVisual(svc.id);
            return (
              <article
                key={svc.id}
                onMouseMove={handleSpotlightMove}
                onMouseLeave={handleSpotlightLeave}
                className={`animate-fade-up stagger-${Math.min(idx + 1, 10)} spotlight-card card-lift group flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-sm ${visual.accentBorder}`}
              >
                <div>
                  {/* Service Visual Banner */}
                  <div className={`relative h-44 overflow-hidden bg-gradient-to-br ${visual.gradient}`}>
                    <img
                      src={visual.image}
                      alt={svc.title[language] || svc.title.en}
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-civic-navy/90 via-civic-navy/25 to-transparent" />

                    <div className="absolute left-3.5 right-3.5 top-3 flex items-center justify-between gap-2">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ring-1 backdrop-blur-md ${visual.badge}`}
                      >
                        {svc.category}
                      </span>
                      <span className="rounded-full bg-slate-950/60 px-2.5 py-1 text-[10px] font-medium text-slate-100 backdrop-blur-md">
                        Verified {svc.last_verified}
                      </span>
                    </div>

                    <div className="absolute bottom-3 left-3.5 right-3.5">
                      <p className="text-[11px] font-semibold text-teal-200/95">{svc.authority}</p>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-5">
                    <h3 className="text-base font-extrabold leading-snug text-civic-navy transition-colors group-hover:text-civic-teal">
                      {svc.title[language] || svc.title.en}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-600">
                      {svc.summary[language] || svc.summary.en}
                    </p>

                    <div className="mt-4 space-y-2 rounded-2xl border border-slate-100 bg-slate-50/90 p-3 text-xs text-slate-700">
                      <p className="flex items-start gap-2">
                        <Banknote className="mt-0.5 h-3.5 w-3.5 shrink-0 text-civic-teal" />
                        <span>
                          <strong className="text-civic-navy">Fees:</strong> {svc.fee_summary}
                        </span>
                      </p>
                      <p className="flex items-start gap-2">
                        <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                        <span>
                          <strong className="text-civic-navy">Timeline:</strong> {svc.estimated_timeline}
                        </span>
                      </p>
                    </div>
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/40 px-5 py-3.5">
                  <a
                    href={svc.official_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-civic-blue transition hover:text-civic-navy hover:underline"
                  >
                    Official Portal
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenGuide(svc.id)}
                      className="shimmer-btn group/btn inline-flex items-center gap-1 rounded-xl bg-civic-teal px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-teal-700"
                    >
                      {t.openGuide}
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover/btn:translate-x-0.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenChecklist(svc.id)}
                      className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-civic-navy hover:bg-slate-50 hover:text-civic-navy"
                    >
                      {t.openChecklist}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
