// Full-screen look at a template before using it: the real invitation large
// (or, for premium designs, the live website in a phone), with previous/next
// (arrows, keys or swipe) and "Use this template" always in reach.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, Crown, X } from "lucide-react";
import InviteCanvas from "@/components/InviteCanvas";
import PremiumSite from "@/components/premium/PremiumSite";
import { Button } from "@/components/ui/button";

// Fits fixed-size content inside the box it is given (width and height).
function Fit({ width, height, children }) {
  const ref = useRef(null);
  const [s, setS] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    const update = () => setS(Math.min(el.clientWidth / width, el.clientHeight / height, 1.2));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [width, height]);
  return (
    <div ref={ref} className="flex h-full w-full items-center justify-center">
      {s > 0 && (
        <div style={{ width: width * s, height: height * s }}>
          <div style={{ width, height, transform: `scale(${s})`, transformOrigin: "top left" }}>{children}</div>
        </div>
      )}
    </div>
  );
}

export default function TemplatePreview({ tpl, index, total, meta, onClose, onPrev, onNext, onUse, creating }) {
  const touch = useRef(null);
  useEffect(() => {
    const key = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onPrev();
      if (e.key === "ArrowRight") onNext();
    };
    window.addEventListener("keydown", key);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", key); document.body.style.overflow = prev; };
  }, [onClose, onPrev, onNext]);
  const name = tpl.name.split("·")[0].trim();
  const variant = tpl.name.includes("·") ? tpl.name.split("·").slice(1).join("·").trim() : "";
  return (
    <div className="fixed inset-0 z-[90] flex flex-col bg-[#141210]/95 text-white" role="dialog" aria-modal="true" aria-label={`Preview of ${name}`} data-testid="template-preview">
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            {tpl.premium
              ? <span className="flex items-center gap-1 rounded-full bg-[#F2D488] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#1A1A1A]"><Crown className="h-3 w-3" /> Premium</span>
              : <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-emerald-300">Free</span>}
            <span className="text-xs text-white/50">{index + 1} / {total}</span>
          </div>
          <div className="mt-1 truncate font-display text-2xl" data-testid="template-preview-name">{name}</div>
          <div className="truncate text-xs text-white/60">{[meta, variant].filter(Boolean).join(" · ")}</div>
        </div>
        <button type="button" onClick={onClose} className="rounded-full bg-white/10 p-2.5 hover:bg-white/20" aria-label="Close preview" data-testid="template-preview-close"><X className="h-5 w-5" /></button>
      </div>

      <div
        className="relative min-h-0 flex-1 px-3 sm:px-16"
        onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => {
          if (touch.current == null) return;
          const dx = e.changedTouches[0].clientX - touch.current;
          touch.current = null;
          if (dx > 60) onPrev();
          if (dx < -60) onNext();
        }}
      >
        {tpl.premium ? (
          <Fit width={390} height={780}>
            <div key={tpl.id} className="relative h-[780px] w-[390px] overflow-y-auto overflow-x-hidden rounded-[36px] border-[10px] border-[#2A2623] bg-black" data-testid="template-preview-site">
              <PremiumSite data={{ ...tpl.data, website: { ...tpl.data.website, blessings_wall: false } }} embedded />
            </div>
          </Fit>
        ) : (
          <Fit width={600} height={800}>
            <div key={tpl.id} className="overflow-hidden rounded-md shadow-2xl" data-testid="template-preview-card"><InviteCanvas data={{ ...tpl.data, event_type: tpl.event_type }} /></div>
          </Fit>
        )}
        <button type="button" onClick={onPrev} className="absolute left-2 top-1/2 hidden -translate-y-1/2 rounded-full bg-white/10 p-3 hover:bg-white/20 sm:block" aria-label="Previous template" data-testid="template-preview-prev"><ChevronLeft className="h-6 w-6" /></button>
        <button type="button" onClick={onNext} className="absolute right-2 top-1/2 hidden -translate-y-1/2 rounded-full bg-white/10 p-3 hover:bg-white/20 sm:block" aria-label="Next template" data-testid="template-preview-next"><ChevronRight className="h-6 w-6" /></button>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 px-4 pb-5 pt-3">
        <button type="button" onClick={onPrev} className="rounded-full bg-white/10 p-3 sm:hidden" aria-label="Previous template"><ChevronLeft className="h-5 w-5" /></button>
        <Button onClick={onUse} disabled={creating} className="h-11 rounded-full bg-[#D97757] px-7 text-sm text-white hover:bg-[#B85C3E]" data-testid="template-preview-use">
          {creating ? "Creating…" : "Use this template"}
        </Button>
        {tpl.premium && (
          <Link to={`/designs/${tpl.id}`} className="rounded-full border border-white/25 px-5 py-2.5 text-sm text-white/90 hover:bg-white/10" data-testid="template-preview-full">Open full screen</Link>
        )}
        <button type="button" onClick={onNext} className="rounded-full bg-white/10 p-3 sm:hidden" aria-label="Next template"><ChevronRight className="h-5 w-5" /></button>
      </div>
    </div>
  );
}
