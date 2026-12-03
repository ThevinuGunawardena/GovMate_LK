import React from "react";
import { Globe, Landmark, Sparkles } from "lucide-react";
import { LANGUAGES } from "../i18n/translations";

export default function Navbar({ language, onLanguageChange, health, t }) {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-civic-navy text-white shadow-sm">
            <Landmark className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold tracking-tight text-civic-navy">{t.brand}</span>
              <span className="rounded-full bg-teal-50 px-2 py-0.5 text-xs font-medium text-teal-800 ring-1 ring-teal-200">
                Sri Lanka
              </span>
            </div>
            <p className="text-xs text-slate-500">{t.tagline}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            className={`hidden items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium md:flex ${
              health?.gemini_configured
                ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200"
                : "bg-amber-50 text-amber-800 ring-1 ring-amber-200"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{health?.gemini_configured ? t.aiModeGemini : t.aiModeFallback}</span>
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1">
            <Globe className="ml-1.5 h-4 w-4 text-slate-500" />
            {LANGUAGES.map((lang) => {
              const active = language === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => onLanguageChange(lang.code)}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                    active
                      ? "bg-civic-navy text-white shadow-sm"
                      : "text-slate-600 hover:bg-white hover:text-slate-900"
                  }`}
                >
                  {lang.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </header>
  );
}
