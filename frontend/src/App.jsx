import React, { useEffect, useState } from "react";
import {
  ArrowUp,
  BookOpen,
  CheckSquare,
  Compass,
  FileText,
  Layers,
  MessageSquare,
  Sparkles,
} from "lucide-react";
import { api } from "./api/client";
import ApplicationGuide from "./components/ApplicationGuide";
import AssistantChat from "./components/AssistantChat";
import ChecklistGenerator from "./components/ChecklistGenerator";
import HeroOverview from "./components/HeroOverview";
import LifeJourneysAndCalculator from "./components/LifeJourneysAndCalculator";
import Navbar from "./components/Navbar";
import ResponsibleAIBanner from "./components/ResponsibleAIBanner";
import ServiceDirectory from "./components/ServiceDirectory";
import SmartDocumentReader from "./components/SmartDocumentReader";
import { TRANSLATIONS } from "./i18n/translations";
import { useScrollProgress } from "./utils/visualEffects";

export default function App() {
  const [language, setLanguage] = useState("en");
  const [activeTab, setActiveTab] = useState("assistant");
  const [selectedServiceId, setSelectedServiceId] = useState("nic-application");
  const [extractedRequirements, setExtractedRequirements] = useState([]);
  const [documentContext, setDocumentContext] = useState("");
  const [health, setHealth] = useState(null);
  const { progress: scrollProgress, scrollY } = useScrollProgress();

  const t = TRANSLATIONS[language] || TRANSLATIONS.en;

  useEffect(() => {
    api.health().then(setHealth).catch(() => setHealth(null));
  }, []);

  const handleOpenGuide = (serviceId) => {
    if (serviceId) setSelectedServiceId(serviceId);
    setActiveTab("guide");
  };

  const handleOpenChecklist = (serviceId, extraReqs = []) => {
    if (serviceId) setSelectedServiceId(serviceId);
    if (extraReqs?.length) setExtractedRequirements(extraReqs);
    setActiveTab("checklist");
  };

  const handleDocumentAnalysis = (analysis) => {
    if (analysis.detected_service_id) {
      setSelectedServiceId(analysis.detected_service_id);
    }
    if (analysis.stated_requirements?.length) {
      setExtractedRequirements(analysis.stated_requirements);
    }
    const ctx = [
      `Uploaded file: ${analysis.filename}`,
      `Purpose: ${analysis.document_purpose}`,
      ...(analysis.stated_requirements || []),
    ].join("\n");
    setDocumentContext(ctx);
  };

  const navTabs = [
    { id: "assistant", label: t.tabs.assistant, icon: MessageSquare },
    { id: "journeys", label: t.tabs.journeys, icon: Layers, highlight: true },
    { id: "reader", label: t.tabs.reader, icon: FileText },
    { id: "directory", label: t.tabs.directory, icon: BookOpen },
    { id: "guide", label: t.tabs.guide, icon: Compass },
    { id: "checklist", label: t.tabs.checklist, icon: CheckSquare },
  ];

  return (
    <div className="relative min-h-screen overflow-x-clip text-slate-900">
      {/* Top Scroll Progress Bar */}
      <div className="no-print pointer-events-none fixed left-0 right-0 top-0 z-50 h-[3px] bg-transparent">
        <div
          className="sri-lanka-stripe h-full transition-[width] duration-150 ease-out"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* Subtle decorative ambient background blurs & civic dot matrix */}
      <div className="no-print pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="civic-dot-grid absolute inset-0 opacity-60" />
        <div className="animate-aurora absolute -left-32 top-24 h-[26rem] w-[26rem] rounded-full bg-teal-300/20 blur-3xl" />
        <div className="animate-float absolute -right-32 top-72 h-[26rem] w-[26rem] rounded-full bg-blue-300/20 blur-3xl" />
        <div className="animate-float-slow absolute bottom-10 left-1/3 h-80 w-80 rounded-full bg-amber-300/15 blur-3xl" />
      </div>

      <Navbar
        language={language}
        onLanguageChange={setLanguage}
        health={health}
        t={t}
      />
      <ResponsibleAIBanner text={t.responsibleBanner} />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        <HeroOverview t={t} onSelectTab={setActiveTab} />

        {/* Module Navigation Tabs */}
        <nav
          aria-label="GovMate LK Modules"
          className="no-print glass-panel no-scrollbar flex gap-2 overflow-x-auto rounded-2xl p-2 shadow-md shadow-slate-900/5"
        >
          {navTabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`group relative inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all duration-300 active:scale-95 sm:text-sm ${
                  active
                    ? "tab-active-glow bg-gradient-to-r from-civic-navy via-slate-800 to-civic-teal text-white"
                    : "text-slate-600 hover:-translate-y-0.5 hover:bg-slate-100/90 hover:text-civic-navy"
                }`}
              >
                <Icon
                  className={`h-4 w-4 transition-transform duration-300 ${
                    active ? "scale-110 text-teal-300" : "group-hover:scale-110 group-hover:text-civic-teal"
                  }`}
                />
                <span>{tab.label}</span>
                {tab.highlight && (
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider ${
                      active
                        ? "bg-amber-400/25 text-amber-200 ring-1 ring-amber-300/40"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    <span className="h-1.5 w-1.5 animate-ping rounded-full bg-amber-500" />
                    New
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Animated Active Module Container */}
        <div key={activeTab} className="animate-fade-up">
          {activeTab === "assistant" && (
            <AssistantChat
              language={language}
              t={t}
              selectedServiceId={selectedServiceId}
              documentContext={documentContext}
              onOpenServiceGuide={handleOpenGuide}
              onOpenChecklist={handleOpenChecklist}
            />
          )}

          {activeTab === "journeys" && (
            <LifeJourneysAndCalculator
              language={language}
              t={t}
              onOpenGuide={handleOpenGuide}
              onOpenChecklist={handleOpenChecklist}
            />
          )}

          {activeTab === "reader" && (
            <SmartDocumentReader
              language={language}
              t={t}
              onAnalysisReady={handleDocumentAnalysis}
              onOpenGuide={handleOpenGuide}
              onOpenChecklist={handleOpenChecklist}
            />
          )}

          {activeTab === "directory" && (
            <ServiceDirectory
              language={language}
              t={t}
              onOpenGuide={handleOpenGuide}
              onOpenChecklist={handleOpenChecklist}
            />
          )}

          {activeTab === "guide" && (
            <ApplicationGuide
              language={language}
              t={t}
              selectedServiceId={selectedServiceId}
              onSelectService={setSelectedServiceId}
              onOpenChecklist={handleOpenChecklist}
            />
          )}

          {activeTab === "checklist" && (
            <ChecklistGenerator
              language={language}
              t={t}
              selectedServiceId={selectedServiceId}
              extractedRequirements={extractedRequirements}
              onSelectService={setSelectedServiceId}
            />
          )}
        </div>
      </main>

      {/* Floating Back-to-Top Pill */}
      <button
        type="button"
        aria-label="Back to top"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className={`no-print fixed bottom-6 right-6 z-40 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-civic-navy to-civic-teal px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-civic-navy/25 ring-1 ring-white/25 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl ${
          scrollY > 320
            ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
            : "pointer-events-none translate-y-4 scale-90 opacity-0"
        }`}
      >
        <ArrowUp className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Top</span>
      </button>

      <footer className="no-print mt-14 border-t border-slate-200/80 bg-white/85 backdrop-blur-md">
        <div className="sri-lanka-stripe h-0.5 w-full opacity-70" />
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-center sm:flex-row sm:px-6 sm:pr-24 sm:text-left">
          <div className="flex items-center gap-3">
            <img
              src="/govmate-icon.png"
              alt="GovMate LK"
              className="h-9 w-9 rounded-lg object-contain"
            />
            <div>
              <p className="text-sm font-bold text-civic-navy">
                {t.brand} — <span className="font-medium text-slate-600">{t.subtitle}</span>
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                Built with Google Gemini API, React, Tailwind CSS, Python FastAPI & Firebase-ready storage.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] font-semibold">
            <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-3 py-1 text-teal-800 ring-1 ring-teal-200/70">
              <Sparkles className="h-3 w-3" />
              Google Gemini
            </span>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-700 ring-1 ring-slate-200/70">
              10 Verified Services
            </span>
            <span className="rounded-full bg-amber-50 px-3 py-1 text-amber-800 ring-1 ring-amber-200/70">
              DevFest Sri Lanka
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
