import React, { useState } from "react";
import {
  ArrowRight,
  BookOpen,
  FileText,
  Layers,
  MessageSquare,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { HERO_VISUAL } from "../utils/serviceVisuals";
import {
  handleSpotlightLeave,
  handleSpotlightMove,
  useCountUp,
} from "../utils/visualEffects";

export default function HeroOverview({ t, onSelectTab }) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  const svcCount = useCountUp(10, 750);
  const langCount = useCountUp(3, 600);

  const handleCardMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 9,
      ry: (px - 0.5) * 10,
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
      active: true,
    });
  };

  const handleCardLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  };
  const highlights = [
    {
      icon: Layers,
      label: "Life Journeys & Estimator",
      sub: "Roadmaps & LKR fee calculator",
      tab: "journeys",
    },
    {
      icon: FileText,
      label: "PDF & Image Form Reader",
      sub: "Instant multimodal analysis",
      tab: "reader",
    },
    {
      icon: BookOpen,
      label: "10 Curated .gov.lk Services",
      sub: "NIC, TIN, eRL, Passport & more",
      tab: "directory",
    },
    {
      icon: MessageSquare,
      label: "EN • සිංහල • தமிழ் RAG",
      sub: "Tri-lingual official Q&A",
      tab: "assistant",
    },
  ];

  return (
    <section className="no-print animate-fade-up relative overflow-hidden rounded-3xl bg-gradient-to-br from-civic-navy via-[#102E52] to-teal-900 p-6 text-white shadow-2xl shadow-civic-navy/20 ring-1 ring-white/10 sm:p-8 lg:p-10">
      {/* Subtle full-bleed background illustration overlay */}
      <img
        src={HERO_VISUAL}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20 mix-blend-luminosity transition-transform duration-1000"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-civic-navy/95 via-civic-navy/85 to-teal-950/75" />

      {/* Ambient animated glow orbs & floating bokeh */}
      <div className="pointer-events-none absolute -left-16 -top-16 h-64 w-64 rounded-full bg-teal-400/20 blur-3xl animate-aurora" />
      <div className="pointer-events-none absolute -bottom-24 right-1/4 h-72 w-72 rounded-full bg-amber-400/15 blur-3xl animate-float" />
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage: "radial-gradient(rgba(255,255,255,0.28) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />
      <span className="animate-float pointer-events-none absolute left-[46%] top-10 h-2 w-2 rounded-full bg-teal-300/60 blur-[1px]" />
      <span className="animate-float-delayed pointer-events-none absolute left-[54%] bottom-24 h-2.5 w-2.5 rounded-full bg-amber-300/50 blur-[1px]" />

      <div className="relative z-10 grid items-center gap-8 lg:grid-cols-12">
        {/* Left column: Copy & Actions */}
        <div className="lg:col-span-7">
          <span className="animate-glow-pulse inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-teal-200 ring-1 ring-white/25 backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            Build Something Real with Google AI • DevFest Sri Lanka
          </span>

          <h1 className="mt-4 text-2xl font-extrabold leading-tight tracking-tight sm:text-4xl">
            <span className="animate-gradient-x bg-gradient-to-r from-white via-teal-200 to-amber-200 bg-[length:220%_auto] bg-clip-text text-transparent">
              {t.heroTitle}
            </span>
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-200/95 sm:text-base">
            {t.heroDesc}
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onSelectTab("journeys")}
              className="shimmer-btn group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-teal-400 to-emerald-400 px-5 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-teal-500/25 transition-all duration-300 hover:-translate-y-0.5 hover:from-teal-300 hover:to-emerald-300 hover:shadow-teal-400/40"
            >
              <Layers className="h-4 w-4" />
              {t.startDemoBtn}
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </button>
            <button
              type="button"
              onClick={() => onSelectTab("reader")}
              className="group inline-flex items-center gap-2 rounded-xl bg-white/10 px-5 py-3 text-sm font-semibold text-white ring-1 ring-white/25 backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/20"
            >
              <FileText className="h-4 w-4 text-teal-300" />
              {t.browseServicesBtn}
            </button>
          </div>
        </div>

        {/* Right column: Interactive 3D Tilt Colombo Digital Showcase Card */}
        <div
          className="relative hidden lg:col-span-5 lg:block"
          style={{ perspective: "1000px" }}
          onMouseMove={handleCardMove}
          onMouseLeave={handleCardLeave}
        >
          <div
            className="group relative overflow-hidden rounded-2xl border border-white/25 bg-slate-900/50 p-2 shadow-2xl backdrop-blur-md transition-transform duration-200 ease-out"
            style={{
              transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            }}
          >
            {/* Dynamic cursor glare */}
            <div
              className="pointer-events-none absolute inset-0 z-20 rounded-2xl transition-opacity duration-300"
              style={{
                opacity: tilt.active ? 1 : 0,
                background: `radial-gradient(280px circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.22), transparent 65%)`,
              }}
            />
            <div className="relative overflow-hidden rounded-xl">
              <img
                src={HERO_VISUAL}
                alt="Sri Lanka Digital Civic Services Skyline"
                className="h-56 w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-civic-navy/85 via-transparent to-transparent" />

              {/* Bottom caption inside visual */}
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 rounded-lg bg-slate-950/65 px-2.5 py-1.5 text-[11px] font-semibold text-teal-200 ring-1 ring-white/15 backdrop-blur-md">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Verified .gov.lk Guidance</span>
                </div>
                <div className="rounded-lg bg-amber-400/20 px-2.5 py-1.5 text-[11px] font-bold text-amber-200 ring-1 ring-amber-300/30 backdrop-blur-md">
                  EN • සිං • தமி
                </div>
              </div>
            </div>
          </div>

          {/* Floating badge 1 */}
          <div className="animate-float pointer-events-none absolute -left-5 -top-4 z-30 flex items-center gap-2 rounded-2xl border border-white/25 bg-civic-navy/95 px-3.5 py-2 text-xs font-semibold text-white shadow-xl backdrop-blur-md">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-teal-400/20 text-teal-300">
              <Sparkles className="h-3.5 w-3.5" />
            </span>
            <div>
              <p className="text-[11px] font-bold leading-tight text-white">Gemini AI Powered</p>
              <p className="text-[10px] text-teal-200/90">Zero guesswork • Source-cited</p>
            </div>
          </div>

          {/* Floating badge 2 with live rolling counters */}
          <div className="animate-float-delayed pointer-events-none absolute -bottom-4 -right-3 z-30 flex items-center gap-3 rounded-2xl border border-teal-300/30 bg-slate-950/90 px-3.5 py-2 text-[11px] text-white shadow-xl backdrop-blur-md">
            <div>
              <span className="font-extrabold text-teal-300">{svcCount}</span>{" "}
              <span className="text-slate-300">Services</span>
            </div>
            <span className="h-3 w-px bg-white/20" />
            <div>
              <span className="font-extrabold text-amber-300">{langCount}</span>{" "}
              <span className="text-slate-300">Languages</span>
            </div>
            <span className="h-3 w-px bg-white/20" />
            <div>
              <span className="font-extrabold text-emerald-300">0s</span>{" "}
              <span className="text-slate-300">Retention</span>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Feature Strip */}
      <div className="relative z-10 mt-7 grid grid-cols-2 gap-3 border-t border-white/15 pt-5 sm:grid-cols-4">
        {highlights.map((item, idx) => {
          const Icon = item.icon;
          return (
            <button
              key={item.label}
              type="button"
              onClick={() => onSelectTab(item.tab)}
              onMouseMove={handleSpotlightMove}
              onMouseLeave={handleSpotlightLeave}
              className={`animate-fade-up stagger-${idx + 1} spotlight-card group flex items-center gap-3 overflow-hidden rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-left backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-teal-300/50 hover:bg-white/10 active:scale-[0.98]`}
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-400/15 text-teal-300 transition-transform duration-300 group-hover:scale-110 group-hover:bg-teal-400/25">
                <Icon className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-white">{item.label}</p>
                <p className="truncate text-[11px] text-slate-300/90">{item.sub}</p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
