import React, { useEffect, useState } from "react";
import { BookOpen, CheckSquare, Compass, FileText, MessageSquare } from "lucide-react";
import { api } from "./api/client";
import ApplicationGuide from "./components/ApplicationGuide";
import AssistantChat from "./components/AssistantChat";
import ChecklistGenerator from "./components/ChecklistGenerator";
import HeroOverview from "./components/HeroOverview";
import Navbar from "./components/Navbar";
import ResponsibleAIBanner from "./components/ResponsibleAIBanner";
import ServiceDirectory from "./components/ServiceDirectory";
import SmartDocumentReader from "./components/SmartDocumentReader";
import { TRANSLATIONS } from "./i18n/translations";

export default function App() {
  const [language, setLanguage] = useState("en");
  const [activeTab, setActiveTab] = useState("assistant");
  const [selectedServiceId, setSelectedServiceId] = useState("nic-application");
  const [extractedRequirements, setExtractedRequirements] = useState([]);
  const [documentContext, setDocumentContext] = useState("");
  const [health, setHealth] = useState(null);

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
    { id: "reader", label: t.tabs.reader, icon: FileText },
    { id: "directory", label: t.tabs.directory, icon: BookOpen },
    { id: "guide", label: t.tabs.guide, icon: Compass },
    { id: "checklist", label: t.tabs.checklist, icon: CheckSquare },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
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
        <nav className="no-print flex gap-2 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
          {navTabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition sm:text-sm ${
                  active
                    ? "bg-civic-navy text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* Active Module */}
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
      </main>

      <footer className="no-print mt-12 border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
        <p>
          <strong>{t.brand}</strong> — {t.subtitle}
        </p>
        <p className="mt-1">
          Built with Google Gemini API, React, Tailwind CSS, Python FastAPI & Firebase-ready storage.
        </p>
      </footer>
    </div>
  );
}
