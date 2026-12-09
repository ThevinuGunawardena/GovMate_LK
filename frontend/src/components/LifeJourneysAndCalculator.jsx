import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Banknote,
  Calculator,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  ExternalLink,
  Info,
  Layers,
  MapPin,
  Printer,
  Sparkles,
} from "lucide-react";
import { api } from "../api/client";
import { FEE_ESTIMATOR_MODELS, LIFE_JOURNEYS } from "../data/citizenJourneys";
import { getServiceVisual } from "../utils/serviceVisuals";
import {
  handleSpotlightLeave,
  handleSpotlightMove,
  triggerCelebrationBurst,
  useCountUp,
} from "../utils/visualEffects";

function formatLkr(value) {
  if (!value || value === 0) return "Free (LKR 0)";
  return `LKR ${value.toLocaleString("en-LK")}`;
}

export default function LifeJourneysAndCalculator({
  language,
  t,
  onOpenGuide,
  onOpenChecklist,
}) {
  const [subView, setSubView] = useState("journeys"); // 'journeys' | 'calculator'
  const [services, setServices] = useState([]);
  const [selectedJourneyId, setSelectedJourneyId] = useState(LIFE_JOURNEYS[0].id);

  // Unified master checklist state for the active journey
  const [masterDocs, setMasterDocs] = useState([]);
  const [loadingMaster, setLoadingMaster] = useState(false);
  const [checkedMaster, setCheckedMaster] = useState({});

  // Fee & Timeline Calculator state
  const [calcServiceId, setCalcServiceId] = useState("sri-lanka-passport");
  const [calcValues, setCalcValues] = useState(
    FEE_ESTIMATOR_MODELS["sri-lanka-passport"].defaults
  );

  useEffect(() => {
    api.listServices().then(setServices).catch(() => setServices([]));
  }, []);

  const servicesById = useMemo(() => {
    const map = {};
    services.forEach((s) => {
      map[s.id] = s;
    });
    return map;
  }, [services]);

  const activeJourney = useMemo(
    () => LIFE_JOURNEYS.find((j) => j.id === selectedJourneyId) || LIFE_JOURNEYS[0],
    [selectedJourneyId]
  );

  // Build deduplicated master document checklist across all services in the active journey
  useEffect(() => {
    let mounted = true;
    setLoadingMaster(true);
    Promise.all(
      activeJourney.serviceIds.map((sid) =>
        api
          .generateChecklist({ service_id: sid, language })
          .then((res) => ({ sid, res }))
          .catch(() => null)
      )
    ).then((results) => {
      if (!mounted) return;
      const seen = new Set();
      const combined = [];
      results.forEach((entry) => {
        if (!entry?.res?.items) return;
        const svcTitle =
          servicesById[entry.sid]?.title?.[language] ||
          servicesById[entry.sid]?.title?.en ||
          entry.sid;
        entry.res.items.forEach((item) => {
          const norm = item.item.toLowerCase().slice(0, 42);
          if (seen.has(norm)) return;
          seen.add(norm);
          combined.push({
            ...item,
            key: `${entry.sid}:${item.id}`,
            serviceId: entry.sid,
            serviceLabel: svcTitle,
          });
        });
      });
      setMasterDocs(combined);
      setLoadingMaster(false);
    });

    return () => {
      mounted = false;
    };
  }, [activeJourney, language, servicesById]);

  const handleSelectCalcService = (sid) => {
    setCalcServiceId(sid);
    const model = FEE_ESTIMATOR_MODELS[sid];
    if (model) {
      setCalcValues({ ...model.defaults });
    }
  };

  const activeCalcModel =
    FEE_ESTIMATOR_MODELS[calcServiceId] || FEE_ESTIMATOR_MODELS["sri-lanka-passport"];
  const calcResult = useMemo(
    () => activeCalcModel.compute(calcValues),
    [activeCalcModel, calcValues]
  );
  const calcService = servicesById[calcServiceId];
  const calcVisual = getServiceVisual(calcServiceId);

  const toggleMasterDoc = (key) => {
    setCheckedMaster((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const masterTotal = masterDocs.length;
  const masterDone = masterDocs.filter((d) => !!checkedMaster[d.key]).length;
  const masterPct = masterTotal ? Math.round((masterDone / masterTotal) * 100) : 0;
  const masterAllReady = masterTotal > 0 && masterDone === masterTotal;
  const prevMasterReadyRef = useRef(false);
  const animatedTotalLkr = useCountUp(calcResult.totalLkr, 520);

  useEffect(() => {
    if (masterAllReady && !prevMasterReadyRef.current) {
      triggerCelebrationBurst();
    }
    prevMasterReadyRef.current = masterAllReady;
  }, [masterAllReady]);

  return (
    <div className="space-y-6">
      {/* Header & Mode Switcher */}
      <div className="no-print glass-panel overflow-hidden rounded-3xl p-5 shadow-lg shadow-slate-900/5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-800 ring-1 ring-amber-200/80">
              <Sparkles className="h-3.5 w-3.5 text-amber-600" />
              Citizen Super-Tools
            </span>
            <h2 className="mt-2 text-xl font-extrabold text-civic-navy sm:text-2xl">
              {t.tabs.journeys}
            </h2>
            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              Combine multiple Sri Lankan services for major life milestones or estimate official fees, timelines & conditional documents instantly.
            </p>
          </div>

          <div className="flex shrink-0 gap-1.5 rounded-2xl border border-slate-200/90 bg-slate-100/80 p-1.5 shadow-inner">
            <button
              type="button"
              onClick={() => setSubView("journeys")}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all duration-300 sm:text-sm ${
                subView === "journeys"
                  ? "bg-gradient-to-r from-civic-navy to-civic-teal text-white shadow-md"
                  : "text-slate-600 hover:bg-white hover:text-civic-navy"
              }`}
            >
              <Layers className="h-4 w-4" />
              Life-Event Journeys
            </button>
            <button
              type="button"
              onClick={() => setSubView("calculator")}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all duration-300 sm:text-sm ${
                subView === "calculator"
                  ? "bg-gradient-to-r from-civic-navy to-civic-teal text-white shadow-md"
                  : "text-slate-600 hover:bg-white hover:text-civic-navy"
              }`}
            >
              <Calculator className="h-4 w-4" />
              Fee & Timeline Estimator
            </button>
          </div>
        </div>
      </div>

      {/* ================= VIEW A: CITIZEN LIFE-EVENT JOURNEYS ================= */}
      {subView === "journeys" && (
        <div key="journeys-view" className="animate-fade-up space-y-6">
          {/* 4 Journey Pack Cards */}
          <div className="no-print grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {LIFE_JOURNEYS.map((journey, idx) => {
              const selected = journey.id === activeJourney.id;
              return (
                <button
                  key={journey.id}
                  type="button"
                  onClick={() => setSelectedJourneyId(journey.id)}
                  onMouseMove={handleSpotlightMove}
                  onMouseLeave={handleSpotlightLeave}
                  className={`animate-fade-up stagger-${idx + 1} spotlight-card group relative overflow-hidden rounded-3xl border p-5 text-left transition-all duration-300 active:scale-[0.98] ${
                    selected
                      ? "border-civic-teal bg-gradient-to-br from-civic-navy via-[#12335A] to-teal-900 text-white shadow-xl shadow-civic-navy/20 ring-2 ring-teal-400/50 -translate-y-1"
                      : "border-slate-200/90 bg-white text-slate-800 shadow-sm hover:-translate-y-1 hover:border-civic-teal/50 hover:shadow-lg"
                  }`}
                >
                  {/* Stacked mini service thumbnails */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex -space-x-2.5">
                      {journey.serviceIds.map((sid) => {
                        const v = getServiceVisual(sid);
                        return (
                          <img
                            key={sid}
                            src={v.image}
                            alt=""
                            className={`h-9 w-9 rounded-full object-cover ring-2 ${
                              selected ? "ring-teal-300/80" : "ring-white"
                            }`}
                          />
                        );
                      })}
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                        selected
                          ? "bg-teal-400/20 text-teal-200 ring-1 ring-teal-300/40"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {journey.serviceIds.length} Services
                    </span>
                  </div>

                  <p
                    className={`mt-3 text-[11px] font-semibold uppercase tracking-wide ${
                      selected ? "text-amber-300" : "text-civic-teal"
                    }`}
                  >
                    {journey.badge}
                  </p>
                  <h3
                    className={`mt-1 text-base font-extrabold leading-snug ${
                      selected ? "text-white" : "text-civic-navy"
                    }`}
                  >
                    {journey.title[language] || journey.title.en}
                  </h3>

                  <div
                    className={`mt-3 flex flex-wrap gap-2 text-[11px] font-medium ${
                      selected ? "text-slate-200" : "text-slate-500"
                    }`}
                  >
                    <span className="inline-flex items-center gap-1">
                      <Banknote className="h-3 w-3" />
                      {journey.estimatedTotal}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Journey Roadmap Detail */}
          <div
            key={activeJourney.id}
            className="animate-scale-in glass-panel overflow-hidden rounded-3xl shadow-xl shadow-slate-900/5"
          >
            {/* Banner Header */}
            <div className={`bg-gradient-to-r ${activeJourney.accent} p-6 text-white`}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="max-w-3xl">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-teal-200 ring-1 ring-white/25 backdrop-blur-md">
                    <Compass className="h-3.5 w-3.5" />
                    {activeJourney.badge} • {activeJourney.serviceIds.length}-Step Citizen Roadmap
                  </span>
                  <h3 className="mt-2.5 text-2xl font-extrabold tracking-tight">
                    {activeJourney.title[language] || activeJourney.title.en}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
                    {activeJourney.description[language] || activeJourney.description.en}
                  </p>
                </div>

                <div className="flex flex-col gap-2 rounded-2xl border border-white/20 bg-slate-950/35 p-4 text-xs backdrop-blur-md">
                  <div className="flex items-center gap-2">
                    <Banknote className="h-4 w-4 text-amber-300" />
                    <span>
                      Est. Fees: <strong className="text-white">{activeJourney.estimatedTotal}</strong>
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-teal-300" />
                    <span>
                      Est. Time: <strong className="text-white">{activeJourney.estimatedTime}</strong>
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-start gap-2 rounded-2xl bg-white/10 px-4 py-2.5 text-xs text-teal-100 ring-1 ring-white/15">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                <p>
                  <strong className="text-white">Recommended Order Tip:</strong> {activeJourney.proTip}
                </p>
              </div>
            </div>

            <div className="space-y-6 p-6">
              {/* Ordered Service Cards */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Step-by-Step Service Sequence
                </h4>
                <div className="mt-3 grid gap-4 md:grid-cols-2">
                  {activeJourney.serviceIds.map((sid, idx) => {
                    const svc = servicesById[sid];
                    const visual = getServiceVisual(sid);
                    return (
                      <div
                        key={sid}
                        className={`animate-fade-up stagger-${idx + 1} card-lift group flex overflow-hidden rounded-2xl border border-slate-200/90 bg-white`}
                      >
                        <div className="relative w-28 shrink-0 overflow-hidden bg-civic-navy sm:w-36">
                          <img
                            src={visual.image}
                            alt={svc?.title?.en || sid}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-civic-navy/85 via-transparent to-transparent" />
                          <span className="absolute left-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/95 text-xs font-extrabold text-civic-navy shadow">
                            {idx + 1}
                          </span>
                        </div>

                        <div className="flex flex-1 flex-col justify-between p-4">
                          <div>
                            <p className="text-[11px] font-semibold text-civic-teal">
                              {svc?.authority || visual.shortLabel}
                            </p>
                            <h5 className="mt-0.5 text-sm font-extrabold text-civic-navy">
                              {svc?.title?.[language] || svc?.title?.en || sid}
                            </h5>
                            {svc && (
                              <p className="mt-1.5 text-[11px] text-slate-600">
                                <strong>Fees:</strong> {svc.fee_summary}
                              </p>
                            )}
                          </div>

                          <div className="no-print mt-3 flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => onOpenGuide(sid)}
                              className="inline-flex items-center gap-1 rounded-lg bg-civic-teal px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-teal-700"
                            >
                              {t.openGuide}
                              <ArrowRight className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                handleSelectCalcService(sid);
                                setSubView("calculator");
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 transition hover:border-civic-navy hover:text-civic-navy"
                            >
                              <Calculator className="h-3 w-3" />
                              Estimate Fee
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Unified Master Document Packing List */}
              <div className="rounded-3xl border border-slate-200/90 bg-slate-50/70 p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h4 className="text-sm font-extrabold text-civic-navy">
                      Unified Master Document Checklist (All {activeJourney.serviceIds.length} Services Combined)
                    </h4>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Deduplicated packing list • {masterDone} of {masterTotal} documents ready ({masterPct}%)
                    </p>
                  </div>
                  <div className="no-print flex items-center gap-2">
                    {masterTotal > 0 && masterDone === masterTotal && (
                      <span className="animate-check-pop inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Journey Ready!
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-civic-navy hover:text-civic-navy"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      Print Master List
                    </button>
                  </div>
                </div>

                <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className={`progress-shimmer h-full rounded-full transition-all duration-500 ${
                      masterAllReady
                        ? "bg-gradient-to-r from-emerald-500 to-teal-400"
                        : "bg-gradient-to-r from-civic-navy via-civic-teal to-emerald-400"
                    }`}
                    style={{ width: `${masterPct}%` }}
                  />
                </div>

                {loadingMaster ? (
                  <div className="mt-4 space-y-2">
                    {[1, 2, 3].map((n) => (
                      <div key={n} className="h-14 animate-pulse rounded-xl bg-white" />
                    ))}
                  </div>
                ) : (
                  <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                    {masterDocs.map((doc) => {
                      const checked = !!checkedMaster[doc.key];
                      return (
                        <div
                          key={doc.key}
                          onClick={() => toggleMasterDoc(doc.key)}
                          role="checkbox"
                          aria-checked={checked}
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === " " || e.key === "Enter") {
                              e.preventDefault();
                              toggleMasterDoc(doc.key);
                            }
                          }}
                          className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-3.5 transition-all duration-200 ${
                            checked
                              ? "border-emerald-300 bg-emerald-50/80"
                              : "border-slate-200 bg-white hover:border-civic-teal/50 hover:shadow-sm"
                          }`}
                        >
                          <div
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition ${
                              checked
                                ? "animate-check-pop border-emerald-600 bg-emerald-600 text-white"
                                : "border-slate-300 bg-white"
                            }`}
                          >
                            {checked && <Check className="h-3 w-3 stroke-[3]" />}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p
                              className={`text-xs font-bold leading-snug ${
                                checked ? "text-emerald-900 line-through" : "text-civic-navy"
                              }`}
                            >
                              {doc.item}
                            </p>
                            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10px]">
                              <span className="rounded-full bg-teal-50 px-2 py-0.5 font-semibold text-teal-800">
                                {doc.required ? "Required" : "Conditional"}
                              </span>
                              <span className="truncate text-slate-500">{doc.source_title}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= VIEW B: SMART FEE & TIMELINE ESTIMATOR ================= */}
      {subView === "calculator" && (
        <div key="calc-view" className="animate-fade-up grid gap-6 lg:grid-cols-12">
          {/* Left: Service Picker & Options */}
          <div className="glass-panel space-y-5 rounded-3xl p-6 shadow-lg shadow-slate-900/5 lg:col-span-7">
            <div>
              <h3 className="text-base font-extrabold text-civic-navy">
                1. Choose a Sri Lankan Government Service
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Select from all 10 verified public services to customize fees & processing times.
              </p>

              <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {Object.keys(FEE_ESTIMATOR_MODELS).map((sid) => {
                  const svc = servicesById[sid];
                  const vis = getServiceVisual(sid);
                  const active = calcServiceId === sid;
                  return (
                    <button
                      key={sid}
                      type="button"
                      onClick={() => handleSelectCalcService(sid)}
                      className={`group relative overflow-hidden rounded-2xl border p-2.5 text-left transition-all duration-200 ${
                        active
                          ? "border-civic-teal bg-teal-50/70 ring-2 ring-civic-teal/30 shadow-sm"
                          : "border-slate-200 bg-white hover:border-civic-teal/50 hover:bg-slate-50"
                      }`}
                    >
                      <div className="relative h-14 overflow-hidden rounded-xl bg-civic-navy">
                        <img
                          src={vis.image}
                          alt={svc?.title?.en || sid}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-civic-navy/75 to-transparent" />
                        <span className="absolute bottom-1 left-2 text-[10px] font-bold text-teal-100">
                          {vis.shortLabel}
                        </span>
                      </div>
                      <p className="mt-2 line-clamp-2 text-[11px] font-bold leading-tight text-civic-navy">
                        {svc?.title?.[language] || svc?.title?.en || sid}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-slate-200/70 pt-5">
              <h3 className="text-base font-extrabold text-civic-navy">
                2. Customize Your Application Options
              </h3>
              <div className="mt-4 space-y-4">
                {activeCalcModel.options.map((opt) => (
                  <div key={opt.key}>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      {opt.label}
                    </label>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {opt.choices.map((choice) => {
                        const selected = calcValues[opt.key] === choice.value;
                        return (
                          <button
                            key={choice.value}
                            type="button"
                            onClick={() =>
                              setCalcValues((prev) => ({ ...prev, [opt.key]: choice.value }))
                            }
                            className={`rounded-xl px-4 py-2.5 text-xs font-bold transition-all duration-200 ${
                              selected
                                ? "bg-gradient-to-r from-civic-navy to-civic-teal text-white shadow-md"
                                : "border border-slate-300 bg-white text-slate-700 hover:border-civic-teal hover:bg-teal-50/40"
                            }`}
                          >
                            {choice.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Live Estimate Result Card */}
          <div className="lg:col-span-5">
            <div className="glass-panel sticky top-24 overflow-hidden rounded-3xl shadow-xl shadow-civic-navy/10">
              <div className={`relative overflow-hidden bg-gradient-to-br ${calcVisual.gradient} p-6 text-white`}>
                <img
                  src={calcVisual.image}
                  alt=""
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-25"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-civic-navy/95 via-civic-navy/75 to-civic-navy/55" />

                <div className="relative z-10">
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-teal-200">
                    {calcResult.isIndicative ? "Indicative Official Estimate" : "Official Tariff Estimate"}
                  </span>
                  <p className="mt-3 text-xs font-medium text-slate-200">
                    {calcService?.title?.[language] || calcService?.title?.en || calcServiceId}
                  </p>
                  <div className="mt-1 text-3xl font-extrabold tracking-tight text-white tabular-nums sm:text-4xl">
                    {formatLkr(animatedTotalLkr)}
                  </div>
                  <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-teal-200">
                    <Clock className="h-3.5 w-3.5 shrink-0" />
                    <span>{calcResult.timeline}</span>
                  </p>
                </div>
              </div>

              <div className="space-y-4 p-6">
                {/* Itemized Breakdown */}
                <div>
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Fee Breakdown
                  </h4>
                  <ul className="mt-2 space-y-2">
                    {calcResult.breakdown.map((row, idx) => (
                      <li
                        key={idx}
                        className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs"
                      >
                        <span className="text-slate-700">{row.item}</span>
                        <span className="shrink-0 font-extrabold text-civic-navy">
                          {formatLkr(row.amount)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Best Channel */}
                <div className="flex items-start gap-2.5 rounded-2xl border border-teal-100 bg-teal-50/60 p-3.5 text-xs text-teal-950">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-civic-teal" />
                  <div>
                    <p className="font-bold text-civic-navy">Recommended Channel</p>
                    <p className="mt-0.5 text-slate-700">{calcResult.channel}</p>
                  </div>
                </div>

                {/* Auto-triggered conditional documents */}
                {calcResult.conditionalDocs?.length > 0 && (
                  <div>
                    <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Key Conditions for Your Selection
                    </h4>
                    <ul className="mt-2 space-y-1.5">
                      {calcResult.conditionalDocs.map((c, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2 text-xs text-slate-700"
                        >
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                          <span>{c}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Actions */}
                <div className="flex flex-col gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => onOpenChecklist(calcServiceId, [calcResult.situationHint])}
                    className="shimmer-btn group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-civic-navy to-civic-teal px-4 py-3 text-xs font-bold text-white shadow-md transition hover:-translate-y-0.5"
                  >
                    Generate Personalized Checklist
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </button>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenGuide(calcServiceId)}
                      className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-civic-navy transition hover:border-civic-teal hover:bg-teal-50/40"
                    >
                      Open Full Guide
                    </button>
                    {calcService?.official_url && (
                      <a
                        href={calcService.official_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-civic-blue transition hover:bg-blue-50"
                      >
                        Official Site
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>

                <p className="flex items-start gap-1.5 text-[11px] leading-relaxed text-slate-500">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  Official government tariffs and provincial surcharges may be revised by gazette. Always confirm final payable fees on the official `.gov.lk` portal.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
