import React from "react";
import { ArrowRight, BookOpen, CheckSquare, FileText, MessageSquare } from "lucide-react";

export default function HeroOverview({ t, onSelectTab }) {
  return (
    <section className="no-print relative overflow-hidden rounded-2xl bg-gradient-to-br from-civic-navy via-slate-900 to-teal-900 p-6 text-white shadow-lg sm:p-8">
      <div className="relative z-10 max-w-3xl">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-teal-200 ring-1 ring-white/20">
          Build Something Real with Google AI • DevFest Sri Lanka
        </span>
        <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">{t.heroTitle}</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-200 sm:text-base">{t.heroDesc}</p>

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onSelectTab("reader")}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-500 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-sm transition hover:bg-teal-400"
          >
            <FileText className="h-4 w-4" />
            {t.startDemoBtn}
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onSelectTab("directory")}
            className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-white/25 transition hover:bg-white/20"
          >
            <BookOpen className="h-4 w-4" />
            {t.browseServicesBtn}
          </button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 border-t border-white/15 pt-5 text-xs sm:grid-cols-4">
        <div className="flex items-center gap-2 text-slate-200">
          <MessageSquare className="h-4 w-4 text-teal-300" />
          <span>EN • සිංහල • தமிழ் RAG</span>
        </div>
        <div className="flex items-center gap-2 text-slate-200">
          <FileText className="h-4 w-4 text-teal-300" />
          <span>PDF & Image Form Reader</span>
        </div>
        <div className="flex items-center gap-2 text-slate-200">
          <BookOpen className="h-4 w-4 text-teal-300" />
          <span>Curated .gov.lk Sources</span>
        </div>
        <div className="flex items-center gap-2 text-slate-200">
          <CheckSquare className="h-4 w-4 text-teal-300" />
          <span>Printable Document Checklists</span>
        </div>
      </div>
    </section>
  );
}
