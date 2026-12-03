import React from "react";
import { ShieldCheck } from "lucide-react";

export default function ResponsibleAIBanner({ text }) {
  return (
    <div className="no-print border-b border-amber-200 bg-amber-50/80">
      <div className="mx-auto flex max-w-7xl items-start gap-2.5 px-4 py-2.5 text-xs text-amber-950 sm:px-6">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
        <p className="leading-relaxed">{text}</p>
      </div>
    </div>
  );
}
