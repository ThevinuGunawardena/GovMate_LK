import React from "react";
import { ShieldCheck } from "lucide-react";

export default function ResponsibleAIBanner({ text }) {
  return (
    <div className="no-print border-b border-amber-200/80 bg-gradient-to-r from-amber-50/90 via-orange-50/70 to-amber-50/90 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-start gap-2.5 px-4 py-2 text-xs text-amber-950 sm:items-center sm:px-6">
        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-200/70 text-amber-800 sm:mt-0">
          <ShieldCheck className="h-3.5 w-3.5" />
        </span>
        <p className="leading-relaxed">{text}</p>
      </div>
    </div>
  );
}
