import React from "react";
import { Globe, Sparkles } from "lucide-react";
import { LANGUAGES } from "../i18n/translations";

export default function Navbar({ language, onLanguageChange, health, t }) {
  const geminiOn = Boolean(health?.gemini_configured);

  return (
    <header className="no-print sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 shadow-[0_2px_18px_rgba(15,42,74,0.06)] backdrop-blur-xl">
      {/* Subtle animated Sri Lankan civic accent stripe */}
      <div className="sri-lanka-stripe animate-gradient-x h-1 w-full" />

      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="group flex items-center gap-3">
          <div className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-civic-navy/5 to-teal-500/10 p-1 ring-1 ring-slate-200/80 transition-all duration-300 group-hover:scale-105 group-hover:shadow-md group-hover:shadow-teal-500/15">
            <img
              src="/govmate-icon.png"
              alt="GovMate LK Logo"
              className="h-9 w-9 object-contain transition-transform duration-300 group-hover:rotate-3"
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-gradient-to-r from-civic-navy via-slate-800 to-civic-teal bg-clip-text text-lg font-extrabold tracking-tight text-transparent">
                {t.brand}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-semibold text-teal-800 ring-1 ring-teal-200/80">
                <span className="h-1.5 w-1.5 rounded-full bg-teal-500" />
                Sri Lanka
              </span>
            </div>
            <p className="text-xs text-slate-500">{t.tagline}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            className={`hidden items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-300 md:flex ${
              geminiOn
                ? "bg-emerald-50/90 text-emerald-800 ring-1 ring-emerald-200/90 shadow-sm shadow-emerald-500/10"
                : "bg-amber-50/90 text-amber-800 ring-1 ring-amber-200/90"
            }`}
          >
            <span className="relative flex h-2 w-2">
              {geminiOn && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              )}
              <span
                className={`relative inline-flex h-2 w-2 rounded-full ${
                  geminiOn ? "bg-emerald-500" : "bg-amber-500"
                }`}
              />
            </span>
            <Sparkles className="h-3.5 w-3.5" />
            <span>{geminiOn ? t.aiModeGemini : t.aiModeFallback}</span>
          </div>

          <div className="flex items-center gap-1 rounded-xl border border-slate-200/90 bg-slate-100/80 p-1 shadow-inner">
            <Globe className="ml-1.5 h-4 w-4 text-slate-500" />
            {LANGUAGES.map((lang) => {
              const active = language === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => onLanguageChange(lang.code)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all duration-200 ${
                    active
                      ? "bg-gradient-to-r from-civic-navy to-slate-800 text-white shadow-sm"
                      : "text-slate-600 hover:bg-white/90 hover:text-civic-navy"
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
