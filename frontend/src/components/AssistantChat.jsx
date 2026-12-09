import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  Info,
  Mic,
  MicOff,
  Send,
  Sparkles,
  Volume2,
} from "lucide-react";
import { api } from "../api/client";
import { SERVICE_VISUALS } from "../utils/serviceVisuals";
import { handleSpotlightLeave, handleSpotlightMove } from "../utils/visualEffects";

const THINKING_STEPS = [
  "Searching 10 verified .gov.lk sources...",
  "Cross-checking official fees & steps...",
  "Crafting plain-language grounded answer...",
];

const SUGGESTED_QUESTIONS = {
  en: [
    "How do I register online for a free Sri Lankan TIN number (18+)?",
    "What documents and fees are needed for a Sri Lanka Passport (One-Day vs Normal)?",
    "How do I renew my Vehicle Revenue Licence online via eRL 2.0?",
    "How do I get an official G.C.E. O/L or A/L certificate copy from doenets.lk?",
  ],
  si: [
    "වයස 18 සම්පූර්ණ වූ පසු නොමිලේ TIN අංකයක් මාර්ගගතව ලබා ගන්නේ කෙසේද?",
    "ශ්‍රී ලංකා විදේශ ගමන් බලපත්‍රය සඳහා අවශ්‍ය ලියකියවිලි සහ ගාස්තු මොනවාද?",
    "eRL 2.0 මගින් වාහන ආදායම් බලපත්‍රය අලුත් කරන්නේ කෙසේද?",
    "ග්‍රාම නිලධාරී පදිංචි සහතිකයක් ලබා ගැනීමට අවශ්‍ය ලියකියවිලි මොනවාද?",
  ],
  ta: [
    "இலங்கையில் இலவச TIN எண் இணையவழியில் பதிவு செய்வது எப்படி?",
    "இலங்கை கடவுச்சீட்டு (Passport) பெற தேவையான ஆவணங்கள் மற்றும் கட்டணங்கள் என்ன?",
    "eRL 2.0 மூலம் வாகன வருமான உரிமத்தை புதுப்பிப்பது எப்படி?",
    "கிராம அலுவலர் வதிவிடச் சான்றிதழ் பெற என்ன ஆவணங்கள் தேவை?",
  ],
};

const QUICK_VISUAL_TOPICS = [
  { id: "tin-registration", label: "TIN (Free 18+)" },
  { id: "sri-lanka-passport", label: "Passport" },
  { id: "vehicle-revenue-licence", label: "Revenue Licence" },
  { id: "exam-certificate-verification", label: "O/L & A/L Certs" },
];

/**
 * Lightweight, safe Markdown-to-JSX renderer for Gemini responses
 * (handles headings, **bold**, *italic*, [links](url), bullet & numbered lists).
 */
function renderInline(text) {
  const tokenRe = /(\*\*[^*]+\*\*|\[[^\]]+\]\(https?:\/\/[^)]+\)|\*[^*]+\*)/g;
  const parts = text.split(tokenRe);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-bold text-civic-navy">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return (
        <em key={i} className="italic text-slate-700">
          {part.slice(1, -1)}
        </em>
      );
    }
    const linkMatch = part.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/);
    if (linkMatch) {
      return (
        <a
          key={i}
          href={linkMatch[2]}
          target="_blank"
          rel="noreferrer"
          className="font-semibold text-civic-blue underline decoration-blue-300 underline-offset-2 hover:text-civic-teal"
        >
          {linkMatch[1]}
        </a>
      );
    }
    return part;
  });
}

function FormattedAnswer({ text }) {
  const lines = (text || "").split("\n");
  return (
    <div className="space-y-1.5 text-sm leading-relaxed text-slate-800">
      {lines.map((rawLine, idx) => {
        const line = rawLine.trim();
        if (!line) return <div key={idx} className="h-1" />;
        if (line === "---" || line === "***") {
          return <hr key={idx} className="my-2 border-slate-200/80" />;
        }
        if (line.startsWith("### ")) {
          return (
            <h4 key={idx} className="pt-2 text-sm font-extrabold text-civic-navy">
              {renderInline(line.slice(4))}
            </h4>
          );
        }
        if (line.startsWith("## ")) {
          return (
            <h3 key={idx} className="pt-2 text-base font-extrabold text-civic-navy">
              {renderInline(line.slice(3))}
            </h3>
          );
        }
        if (/^[-*•]\s+/.test(line)) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-civic-teal" />
              <p className="flex-1">{renderInline(line.replace(/^[-*•]\s+/, ""))}</p>
            </div>
          );
        }
        const numMatch = line.match(/^(\d+)\.\s+(.*)$/);
        if (numMatch) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-civic-navy/10 text-[11px] font-bold text-civic-navy">
                {numMatch[1]}
              </span>
              <p className="flex-1">{renderInline(numMatch[2])}</p>
            </div>
          );
        }
        return <p key={idx}>{renderInline(line)}</p>;
      })}
    </div>
  );
}

export default function AssistantChat({
  language,
  t,
  selectedServiceId,
  documentContext,
  onOpenServiceGuide,
  onOpenChecklist,
}) {
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [messages, setMessages] = useState([]);
  const [listening, setListening] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState(null);
  const [thinkingIdx, setThinkingIdx] = useState(0);

  useEffect(() => {
    if (!loading) {
      setThinkingIdx(0);
      return;
    }
    const id = setInterval(() => {
      setThinkingIdx((prev) => (prev + 1) % THINKING_STEPS.length);
    }, 1500);
    return () => clearInterval(id);
  }, [loading]);

  const handleAsk = async (promptText) => {
    const q = (promptText ?? question).trim();
    if (!q || loading) return;
    setError("");
    setLoading(true);
    setMessages((prev) => [...prev, { role: "user", text: q }]);
    if (!promptText) setQuestion("");

    try {
      const res = await api.askAssistant({
        question: q,
        language,
        service_id: selectedServiceId || null,
        document_context: documentContext || null,
      });
      setMessages((prev) => [...prev, { role: "assistant", data: res }]);
    } catch (err) {
      setError(err.message || "Failed to contact GovMate AI Assistant.");
    } finally {
      setLoading(false);
    }
  };

  // Optional stretch goal: Web Speech API voice input & spoken output
  const toggleVoiceInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError("Voice input is not supported in this browser. Please type your question.");
      return;
    }
    if (listening) return;

    const recognition = new SpeechRecognition();
    recognition.lang = language === "si" ? "si-LK" : language === "ta" ? "ta-LK" : "en-US";
    recognition.interimResults = false;
    setListening(true);

    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || "";
      setQuestion(transcript);
      setListening(false);
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognition.start();
  };

  const speakText = (text) => {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text.replace(/[*#]/g, ""));
    utter.lang = language === "si" ? "si-LK" : language === "ta" ? "ta-LK" : "en-US";
    window.speechSynthesis.speak(utter);
  };

  const copyAnswer = (text, idx) => {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(text).then(() => {
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 1800);
    });
  };

  const suggestions = SUGGESTED_QUESTIONS[language] || SUGGESTED_QUESTIONS.en;

  return (
    <div className="space-y-5">
      <div className="glass-panel overflow-hidden rounded-3xl p-5 shadow-lg shadow-slate-900/5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/70 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-civic-navy to-civic-teal text-white shadow-md shadow-civic-navy/20">
              <Sparkles className="h-5 w-5 text-teal-200" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-civic-navy">{t.tabs.assistant}</h2>
              <p className="text-xs text-slate-500">
                Grounded in 10 curated official Sri Lankan services • Answers only from verified evidence
              </p>
            </div>
          </div>
          {documentContext && (
            <span className="animate-scale-in inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800 ring-1 ring-teal-200">
              <span className="h-1.5 w-1.5 rounded-full bg-teal-500" />
              Uploaded Document Context Attached
            </span>
          )}
        </div>

        {/* Suggested prompts */}
        <div className="mt-4 flex flex-wrap gap-2">
          {suggestions.map((s, idx) => (
            <button
              key={s}
              type="button"
              onClick={() => handleAsk(s)}
              className={`animate-fade-up stagger-${Math.min(idx + 1, 6)} group inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white px-3.5 py-2 text-left text-xs font-medium text-slate-700 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-civic-teal/60 hover:bg-teal-50/60 hover:text-civic-navy hover:shadow`}
            >
              <span>{s}</span>
              <ArrowRight className="h-3 w-3 shrink-0 text-slate-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-civic-teal" />
            </button>
          ))}
        </div>

        {/* Message feed */}
        <div className="mt-5 space-y-4">
          {messages.length === 0 && (
            <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-gradient-to-br from-slate-50 via-white to-teal-50/40 p-6 text-center">
              <div className="mx-auto flex max-w-2xl flex-col items-center">
                <div className="animate-pulse-glow mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-white p-2 shadow-md ring-1 ring-slate-200/80">
                  <img
                    src="/govmate-icon.png"
                    alt="GovMate LK"
                    className="h-10 w-10 object-contain"
                  />
                </div>
                <p className="text-sm font-medium text-slate-700">
                  Ask a question in <strong className="text-civic-navy">English</strong>,{" "}
                  <strong className="text-civic-teal">සිංහල</strong>, or{" "}
                  <strong className="text-civic-maroon">தமிழ்</strong> — or click any topic below.
                </p>

                {/* Visual quick topic strip */}
                <div className="mt-5 grid w-full grid-cols-2 gap-3 sm:grid-cols-4">
                  {QUICK_VISUAL_TOPICS.map((topic, i) => {
                    const visual = SERVICE_VISUALS[topic.id];
                    return (
                      <button
                        key={topic.id}
                        type="button"
                        onClick={() => handleAsk(suggestions[i] || suggestions[0])}
                        onMouseMove={handleSpotlightMove}
                        onMouseLeave={handleSpotlightLeave}
                        className={`animate-fade-up stagger-${i + 1} spotlight-card group relative overflow-hidden rounded-xl border border-slate-200/90 bg-slate-900 text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg`}
                      >
                        <img
                          src={visual.image}
                          alt={topic.label}
                          className="h-20 w-full object-cover opacity-90 transition-transform duration-500 group-hover:scale-110"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-civic-navy/90 via-civic-navy/30 to-transparent" />
                        <span className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between text-[11px] font-bold text-white">
                          <span>{topic.label}</span>
                          <ArrowRight className="h-3 w-3 opacity-70 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:opacity-100" />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {messages.map((msg, idx) =>
            msg.role === "user" ? (
              <div key={idx} className="animate-message-pop flex justify-end">
                <div className="max-w-2xl rounded-2xl rounded-br-sm bg-gradient-to-r from-civic-navy to-slate-800 px-4 py-3 text-sm text-white shadow-md shadow-civic-navy/15">
                  {msg.text}
                </div>
              </div>
            ) : (
              <div
                key={idx}
                className="animate-message-pop space-y-3 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-md shadow-slate-900/5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-civic-navy to-civic-teal px-3 py-1 text-xs font-semibold text-white shadow-sm">
                      <Sparkles className="h-3 w-3 text-teal-200" />
                      GovMate AI
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        msg.data.insufficient_evidence
                          ? "bg-rose-100 text-rose-800 ring-1 ring-rose-200"
                          : "bg-emerald-100 text-emerald-800 ring-1 ring-emerald-200"
                      }`}
                    >
                      {msg.data.insufficient_evidence
                        ? "Insufficient Official Evidence"
                        : "Grounded in Official Sources"}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => copyAnswer(msg.data.answer, idx)}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-civic-teal/50 hover:bg-teal-50 hover:text-civic-navy"
                    >
                      {copiedIdx === idx ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5 text-slate-500" />
                          Copy
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => speakText(msg.data.answer)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-civic-teal/50 hover:bg-teal-50 hover:text-civic-navy"
                    >
                      <Volume2 className="h-3.5 w-3.5 text-civic-teal" />
                      {t.voiceSpeak}
                    </button>
                  </div>
                </div>

                <FormattedAnswer text={msg.data.answer} />

                {msg.data.uncertainty_warning && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/90 p-3.5 text-xs text-amber-900">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                    <span>{msg.data.uncertainty_warning}</span>
                  </div>
                )}

                {msg.data.citations?.length > 0 && (
                  <div className="space-y-2 border-t border-slate-100 pt-3">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Official Sources Cited
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {msg.data.citations.map((cit) => (
                        <a
                          key={cit.service_id}
                          href={cit.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-1.5 text-xs font-semibold text-civic-blue transition hover:-translate-y-0.5 hover:border-blue-300 hover:bg-blue-50"
                        >
                          <span>
                            {cit.authority} (Verified {cit.last_verified})
                          </span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {msg.data.suggested_service_id && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onOpenServiceGuide(msg.data.suggested_service_id)}
                      className="shimmer-btn group inline-flex items-center gap-1.5 rounded-xl bg-civic-teal px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-teal-700"
                    >
                      {t.openGuide}
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenChecklist(msg.data.suggested_service_id)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-civic-navy hover:bg-slate-50 hover:text-civic-navy"
                    >
                      {t.openChecklist}
                    </button>
                  </div>
                )}

                <p className="flex items-center gap-1.5 text-[11px] text-slate-500">
                  <Info className="h-3.5 w-3.5 shrink-0" />
                  {msg.data.disclaimer}
                </p>
              </div>
            )
          )}

          {loading && (
            <div className="animate-message-pop space-y-3 rounded-2xl border border-teal-200/80 bg-gradient-to-r from-teal-50/80 via-white to-blue-50/60 p-4 text-sm text-slate-700 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-civic-navy to-civic-teal text-white shadow">
                  <Sparkles className="h-4 w-4 animate-pulse text-teal-200" />
                  <span className="absolute -inset-1 animate-ping rounded-xl bg-teal-400/25" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-extrabold text-civic-navy">GovMate AI is thinking</p>
                    <span className="flex items-center gap-1">
                      <span className="typing-dot h-1.5 w-1.5 rounded-full bg-civic-teal" />
                      <span className="typing-dot h-1.5 w-1.5 rounded-full bg-civic-teal" />
                      <span className="typing-dot h-1.5 w-1.5 rounded-full bg-civic-teal" />
                    </span>
                  </div>
                  <p className="animate-fade-in text-xs font-medium text-civic-teal">
                    {THINKING_STEPS[thinkingIdx]}
                  </p>
                </div>
              </div>
              <div className="space-y-1.5 pl-12">
                <div className="progress-shimmer h-2 w-4/5 rounded-full bg-slate-200/80" />
                <div className="progress-shimmer h-2 w-3/5 rounded-full bg-slate-200/60" />
              </div>
            </div>
          )}

          {error && (
            <div className="animate-scale-in rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-800">
              {error}
            </div>
          )}
        </div>

        {/* Input bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAsk();
          }}
          className="mt-5 flex flex-col gap-2.5 sm:flex-row"
        >
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={t.askPlaceholder}
            className="flex-1 rounded-xl border border-slate-300/90 bg-white px-4 py-3 text-sm shadow-inner transition focus:border-civic-teal focus:outline-none focus:ring-2 focus:ring-teal-500/20"
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={toggleVoiceInput}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-all duration-200 ${
                listening
                  ? "animate-pulse border-rose-400 bg-rose-50 text-rose-700 ring-2 ring-rose-300/60"
                  : "border-slate-300 bg-white text-slate-700 hover:border-civic-teal hover:bg-teal-50/50 hover:text-civic-navy"
              }`}
              title="Voice Assistance (stretch goal)"
            >
              {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4 text-civic-teal" />}
              {listening && (
                <span className="flex h-3.5 items-end gap-0.5" aria-hidden="true">
                  <span className="animate-voice-wave h-full w-0.5 origin-bottom rounded-full bg-rose-500" />
                  <span
                    className="animate-voice-wave h-full w-0.5 origin-bottom rounded-full bg-rose-500"
                    style={{ animationDelay: "0.15s" }}
                  />
                  <span
                    className="animate-voice-wave h-full w-0.5 origin-bottom rounded-full bg-rose-500"
                    style={{ animationDelay: "0.3s" }}
                  />
                  <span
                    className="animate-voice-wave h-full w-0.5 origin-bottom rounded-full bg-rose-500"
                    style={{ animationDelay: "0.45s" }}
                  />
                </span>
              )}
              <span className="hidden sm:inline">{listening ? t.voiceStop : t.voiceListen}</span>
            </button>
            <button
              type="submit"
              disabled={loading || !question.trim()}
              className="shimmer-btn inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-civic-navy to-civic-teal px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-civic-navy/15 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg disabled:translate-y-0 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              {t.askButton}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
