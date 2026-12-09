/**
 * Visual metadata (bespoke illustrations, gradient accents, and badge colors)
 * for all 10 Sri Lankan public services and sample documents.
 */

export const HERO_VISUAL = "/images/hero-colombo.jpg";
export const DOC_READER_VISUAL = "/images/doc-reader-banner.jpg";

export const SERVICE_VISUALS = {
  "nic-application": {
    image: "/images/service-nic.jpg",
    gradient: "from-civic-navy via-blue-900 to-teal-800",
    badge: "bg-sky-500/20 text-sky-100 ring-sky-300/40",
    accentBorder: "hover:border-sky-400/60",
    shortLabel: "DRP • Identity",
  },
  "sri-lanka-passport": {
    image: "/images/service-passport.jpg",
    gradient: "from-civic-maroon via-slate-900 to-civic-navy",
    badge: "bg-rose-500/20 text-rose-100 ring-rose-300/40",
    accentBorder: "hover:border-rose-400/60",
    shortLabel: "Immigration • Travel",
  },
  "driving-licence": {
    image: "/images/service-driving.jpg",
    gradient: "from-teal-900 via-emerald-900 to-civic-navy",
    badge: "bg-emerald-500/20 text-emerald-100 ring-emerald-300/40",
    accentBorder: "hover:border-emerald-400/60",
    shortLabel: "DMT • Licensing",
  },
  "birth-certificate": {
    image: "/images/service-birth.jpg",
    gradient: "from-amber-900 via-teal-900 to-civic-navy",
    badge: "bg-amber-500/20 text-amber-100 ring-amber-300/40",
    accentBorder: "hover:border-amber-400/60",
    shortLabel: "RGD • e-BMD",
  },
  "business-registration": {
    image: "/images/service-business.jpg",
    gradient: "from-slate-900 via-civic-navy to-amber-800",
    badge: "bg-amber-500/20 text-amber-100 ring-amber-300/40",
    accentBorder: "hover:border-amber-400/60",
    shortLabel: "DRC • eROC",
  },
  "police-clearance": {
    image: "/images/service-police.jpg",
    gradient: "from-slate-900 via-indigo-950 to-teal-900",
    badge: "bg-indigo-500/20 text-indigo-100 ring-indigo-300/40",
    accentBorder: "hover:border-indigo-400/60",
    shortLabel: "SL Police • Security",
  },
  "tin-registration": {
    image: "/images/service-tin.jpg",
    gradient: "from-civic-navy via-teal-900 to-amber-800",
    badge: "bg-amber-500/25 text-amber-100 ring-amber-300/40",
    accentBorder: "hover:border-amber-400/60",
    shortLabel: "IRD • Tax & Finance",
  },
  "vehicle-revenue-licence": {
    image: "/images/service-erl.jpg",
    gradient: "from-slate-900 via-emerald-900 to-cyan-900",
    badge: "bg-cyan-500/20 text-cyan-100 ring-cyan-300/40",
    accentBorder: "hover:border-cyan-400/60",
    shortLabel: "eRL 2.0 • Transport",
  },
  "grama-niladhari-certificate": {
    image: "/images/service-gn.jpg",
    gradient: "from-civic-navy via-amber-900 to-teal-900",
    badge: "bg-orange-500/20 text-orange-100 ring-orange-300/40",
    accentBorder: "hover:border-orange-400/60",
    shortLabel: "MoHA • GN Office",
  },
  "exam-certificate-verification": {
    image: "/images/service-exam.jpg",
    gradient: "from-indigo-950 via-civic-navy to-teal-900",
    badge: "bg-violet-500/20 text-violet-100 ring-violet-300/40",
    accentBorder: "hover:border-violet-400/60",
    shortLabel: "DoE • Education",
  },
};

export const SAMPLE_DOC_VISUALS = {
  "nic-drp": "/images/service-nic.jpg",
  "passport-k35a": "/images/service-passport.jpg",
  "driving-dmt": "/images/service-driving.jpg",
};

export function getServiceVisual(serviceId) {
  return (
    SERVICE_VISUALS[serviceId] || {
      image: HERO_VISUAL,
      gradient: "from-civic-navy via-slate-900 to-teal-900",
      badge: "bg-teal-500/20 text-teal-100 ring-teal-300/40",
      accentBorder: "hover:border-teal-400/60",
      shortLabel: "Official Service",
    }
  );
}
