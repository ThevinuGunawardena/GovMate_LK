import { useEffect, useState } from "react";

function prefersReducedMotion() {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Smoothly animates a numeric value using requestAnimationFrame with cubic ease-out.
 */
export function useCountUp(target, duration = 650) {
  const numericTarget = Number.isFinite(target) ? target : 0;
  const [displayValue, setDisplayValue] = useState(numericTarget);

  useEffect(() => {
    if (prefersReducedMotion() || duration <= 0) {
      setDisplayValue(numericTarget);
      return;
    }

    const startValue = displayValue;
    if (startValue === numericTarget) return;

    let rafId = 0;
    const startTime = performance.now();
    const diff = numericTarget - startValue;

    const tick = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(startValue + diff * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
    // Intentionally animate from current rendered value whenever target changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [numericTarget, duration]);

  return displayValue;
}

/**
 * Tracks vertical scroll progress (0..100) and scrollY for scroll bar & Back-to-Top UI.
 */
export function useScrollProgress() {
  const [state, setState] = useState({ progress: 0, scrollY: 0 });

  useEffect(() => {
    let ticking = false;
    const update = () => {
      const doc = document.documentElement;
      const scrollTop = window.scrollY || doc.scrollTop || 0;
      const maxScroll = Math.max(doc.scrollHeight - window.innerHeight, 0);
      const progress = maxScroll > 0 ? Math.min(100, Math.round((scrollTop / maxScroll) * 100)) : 0;
      setState({ progress, scrollY: scrollTop });
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return state;
}

/**
 * Sets --mx and --my CSS custom properties on spotlight-card elements without React re-renders.
 */
export function handleSpotlightMove(e) {
  const el = e.currentTarget;
  const rect = el.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  el.style.setProperty("--mx", `${x}px`);
  el.style.setProperty("--my", `${y}px`);
  el.style.setProperty("--spotlight-opacity", "1");
}

export function handleSpotlightLeave(e) {
  e.currentTarget.style.setProperty("--spotlight-opacity", "0");
}

const CONFETTI_COLORS = ["#14b8a6", "#f59e0b", "#10b981", "#3b82f6", "#be123c"];

/**
 * Spawns a lightweight GPU-animated confetti burst when a user hits 100% completion.
 */
export function triggerCelebrationBurst(x, y) {
  if (typeof document === "undefined" || prefersReducedMotion()) return;

  const originX = Number.isFinite(x) ? x : window.innerWidth / 2;
  const originY = Number.isFinite(y) ? y : window.innerHeight * 0.35;

  const container = document.createElement("div");
  container.className = "no-print pointer-events-none fixed inset-0 z-50 overflow-hidden";
  document.body.appendChild(container);

  const count = 22;
  for (let i = 0; i < count; i += 1) {
    const piece = document.createElement("span");
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
    const distance = 65 + Math.random() * 115;
    const tx = Math.cos(angle) * distance;
    const ty = Math.sin(angle) * distance - 35;
    const rot = Math.round((Math.random() - 0.5) * 520);
    const size = 6 + Math.round(Math.random() * 5);
    const color = CONFETTI_COLORS[i % CONFETTI_COLORS.length];

    piece.className = "confetti-piece";
    piece.style.left = `${originX}px`;
    piece.style.top = `${originY}px`;
    piece.style.width = `${size}px`;
    piece.style.height = `${Math.max(4, Math.round(size * 0.65))}px`;
    piece.style.backgroundColor = color;
    piece.style.setProperty("--tx", `${tx.toFixed(1)}px`);
    piece.style.setProperty("--ty", `${ty.toFixed(1)}px`);
    piece.style.setProperty("--rot", `${rot}deg`);
    container.appendChild(piece);
  }

  window.setTimeout(() => {
    container.remove();
  }, 950);
}

