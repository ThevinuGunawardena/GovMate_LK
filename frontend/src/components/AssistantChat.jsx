import React, { useState } from "react";
import {
  AlertTriangle,
  ExternalLink,
  Info,
  Mic,
  MicOff,
  Send,
  Volume2,
  ArrowRight,
} from "lucide-react";
import { api } from "../api/client";

const SUGGESTED_QUESTIONS = {
  en: [
    "How do I apply for my first National Identity Card (NIC) and what are the fees?",
    "What documents and fees are needed for a Sri Lanka Passport (One-Day vs Normal)?",
    "What are the steps to get a new Driving Licence and NTMI medical?",
    "How do I apply for a Sri Lanka Police Clearance Certificate online?",
  ],
  si: [
    "පළමු වරට ජාතික හැඳුනුම්පත (NIC) සඳහා අයදුම් කරන්නේ කෙසේද?",
    "ශ්‍රී ලංකා විදේශ ගමන් බලපත්‍රය සඳහා අවශ්‍ය ලියකියවිලි සහ ගාස්තු මොනවාද?",
    "නව රියදුරු බලපත්‍රයක් සහ NTMI වෛද්‍ය සහතිකය ලබා ගන්නේ කෙසේද?",
  ],
  ta: [
    "முதல் முறையாக தேசிய அடையாள அட்டை (NIC) பெற விண்ணப்பிப்பது எப்படி?",
    "இலங்கை கடவுச்சீட்டு (Passport) பெற தேவையான ஆவணங்கள் மற்றும் கட்டணங்கள் என்ன?",
    "புதிய சாரதி அனுமதிப்பத்திரம் மற்றும் NTMI மருத்துவச் சான்றிதழ் பெறுவது எப்படி?",
  ],
};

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

  const suggestions = SUGGESTED_QUESTIONS[language] || SUGGESTED_QUESTIONS.en;

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-bold text-civic-navy">{t.tabs.assistant}</h2>
            <p className="text-xs text-slate-500">
              Grounded in curated official Sri Lankan sources • Answers only from verified evidence
            </p>
          </div>
          {documentContext && (
            <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-medium text-teal-800 ring-1 ring-teal-200">
              Uploaded Document Context Attached
            </span>
          )}
        </div>

        {/* Suggested prompts */}
        <div className="mt-4 flex flex-wrap gap-2">
          {suggestions.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => handleAsk(s)}
              className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-left text-xs font-medium text-slate-700 transition hover:border-civic-blue hover:bg-blue-50 hover:text-civic-navy"
            >
              {s}
            </button>
          ))}
        </div>

        {/* Message feed */}
        <div className="mt-5 space-y-4">
          {messages.length === 0 && (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center text-sm text-slate-500">
              Ask a question in <strong>English</strong>, <strong>සිංහල</strong>, or{" "}
              <strong>தமிழ்</strong>—or click a sample question above to test source-grounded guidance.
            </div>
          )}

          {messages.map((msg, idx) =>
            msg.role === "user" ? (
              <div key={idx} className="flex justify-end">
                <div className="max-w-2xl rounded-2xl rounded-br-sm bg-civic-navy px-4 py-3 text-sm text-white shadow-sm">
                  {msg.text}
                </div>
              </div>
            ) : (
              <div
                key={idx}
                className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-civic-navy px-2.5 py-0.5 text-xs font-semibold text-white">
                      GovMate AI
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        msg.data.insufficient_evidence
                          ? "bg-rose-100 text-rose-800"
                          : "bg-emerald-100 text-emerald-800"
                      }`}
                    >
                      {msg.data.insufficient_evidence
                        ? "Insufficient Official Evidence"
                        : "Grounded in Official Sources"}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakText(msg.data.answer)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    {t.voiceSpeak}
                  </button>
                </div>

                <div className="whitespace-pre-line text-sm leading-relaxed text-slate-800">
                  {msg.data.answer}
                </div>

                {msg.data.uncertainty_warning && (
                  <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                    <span>{msg.data.uncertainty_warning}</span>
                  </div>
                )}

                {msg.data.citations?.length > 0 && (
                  <div className="space-y-1.5 border-t border-slate-200 pt-3">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Official Sources Cited
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {msg.data.citations.map((cit) => (
                        <a
                          key={cit.service_id}
                          href={cit.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-civic-blue hover:bg-blue-50"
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
                      className="inline-flex items-center gap-1 rounded-lg bg-civic-teal px-3 py-1.5 text-xs font-semibold text-white hover:opacity-95"
                    >
                      {t.openGuide}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenChecklist(msg.data.suggested_service_id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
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
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
              Retrieving verified official sources and generating grounded explanation...
            </div>
          )}
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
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
          className="mt-5 flex flex-col gap-2 sm:flex-row"
        >
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={t.askPlaceholder}
            className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-civic-blue focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={toggleVoiceInput}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                listening
                  ? "border-rose-300 bg-rose-50 text-rose-700"
                  : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
              }`}
              title="Voice Assistance (stretch goal)"
            >
              {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              <span className="hidden sm:inline">{listening ? t.voiceStop : t.voiceListen}</span>
            </button>
            <button
              type="submit"
              disabled={loading || !question.trim()}
              className="inline-flex items-center gap-2 rounded-xl bg-civic-navy px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:opacity-50"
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
