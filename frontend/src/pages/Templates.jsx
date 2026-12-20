import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Nav from "@/components/Nav";
import InviteCanvas from "@/components/InviteCanvas";
import ScaledBox from "@/components/ScaledBox";
import TemplatePreview from "@/components/TemplatePreview";
import PremiumSite from "@/components/premium/PremiumSite";
import api from "@/lib/api";
import { DRAFT_ID, isSignedIn, startDraft } from "@/lib/draft";
import { TEMPLATES, EVENT_TYPES, LANGUAGES, OCCASIONS, occasionOf, hasIndicScript, withIndicFallback } from "@/lib/templates";
import { PREMIUM_TEMPLATES, themeOf } from "@/lib/premium";
import { DESIGN_STYLES, designStyleOf, styleLabel } from "@/lib/templateStyles";
import { firstName } from "@/components/premium/helpers";
import { trackEvent } from "@/lib/analytics";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Crown, Eye, Plus, Search, SlidersHorizontal, X } from "lucide-react";
import { Input } from "@/components/ui/input";

// Every template, free and premium, in one list. "All" interleaves event
// types (wedding, birthday, …) so each shows up near the top.
const FREE = (() => {
  const groups = EVENT_TYPES.map((e) => TEMPLATES.filter((t) => t.event_type === e.id));
  const known = new Set(EVENT_TYPES.map((e) => e.id));
  const rest = TEMPLATES.filter((t) => !known.has(t.event_type));
  const out = [];
  for (let i = 0; groups.some((g) => i < g.length); i++) {
    for (const g of groups) if (i < g.length) out.push(g[i]);
  }
  return [...out, ...rest];
})();
const ALL = (() => {
  // A premium design after every few free ones, so both are visible early.
  const out = [];
  let p = 0;
  FREE.forEach((t, i) => {
    out.push(t);
    if (i % 4 === 3 && p < PREMIUM_TEMPLATES.length) out.push(PREMIUM_TEMPLATES[p++]);
  });
  return [...out, ...PREMIUM_TEMPLATES.slice(p)];
})().map((t) => ({ ...t, designStyle: designStyleOf(t) }));

const CATEGORY_ICONS = { all: "✦", wedding: "💍", birthday: "🎂", baby_shower: "🍼", anniversary: "🥂", housewarming: "🏡", ceremony: "🪔", corporate: "💼", festival: "🎉", graduation: "🎓", premium: "👑" };
const CATEGORIES = [{ id: "all", label: "All" }, ...EVENT_TYPES, { id: "premium", label: "Wedding websites" }];

const eventLabel = (t) => EVENT_TYPES.find((e) => e.id === t.event_type)?.label || "";
const fnLabel = (t) => OCCASIONS[t.event_type]?.find((o) => o.id === occasionOf(t))?.label || "";

export default function Templates() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [cat, setCat] = useState(() => {
    const t = params.get("type");
    return EVENT_TYPES.some((e) => e.id === t) || t === "premium" ? t : "all";
  });
  const [lang, setLang] = useState(() => (LANGUAGES.some((x) => x.id === params.get("lang")) ? params.get("lang") : "all"));
  const [occasion, setOccasion] = useState(() => params.get("occasion") || "all");
  const [design, setDesign] = useState(() => (DESIGN_STYLES.some((s) => s.id === params.get("design")) ? params.get("design") : "all"));
  // Wedding traditions (South Indian, Nikah…), kept from earlier links (?style=).
  const [tradition, setTradition] = useState(() => params.get("style") || "");
  const [price, setPrice] = useState(() => (["free", "premium"].includes(params.get("price")) ? params.get("price") : "all"));
  const [query, setQuery] = useState(() => params.get("q") || "");
  const [showFilters, setShowFilters] = useState(false);
  const [creating, setCreating] = useState(null);
  const [previewId, setPreviewId] = useState(null);
  const occasions = cat === "premium" ? [] : OCCASIONS[cat] || [];

  // Keep the address in step, so a filtered gallery can be shared or bookmarked.
  useEffect(() => {
    const next = new URLSearchParams();
    if (cat !== "all") next.set("type", cat);
    if (lang !== "all") next.set("lang", lang);
    if (occasion !== "all") next.set("occasion", occasion);
    if (design !== "all") next.set("design", design);
    if (tradition) next.set("style", tradition);
    if (price !== "all") next.set("price", price);
    if (query.trim()) next.set("q", query.trim());
    setParams(next, { replace: true });
  }, [cat, lang, occasion, design, tradition, price, query]); // eslint-disable-line react-hooks/exhaustive-deps

  const inCat = (t) => (cat === "all" ? true : cat === "premium" ? !!t.premium : t.event_type === cat);
  const traditions = useMemo(
    () => (cat === "wedding" ? [...new Set(ALL.filter((t) => t.event_type === "wedding" && !t.premium).map((t) => t.style).filter(Boolean))].filter((s) => !/^(modern|classic)$/i.test(s)) : []),
    [cat]
  );
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL.filter((t) => {
      if (!inCat(t)) return false;
      if (price === "free" && t.premium) return false;
      if (price === "premium" && !t.premium) return false;
      if (lang !== "all" && (t.language || "en") !== lang) return false;
      if (design !== "all" && t.designStyle !== design) return false;
      if (occasions.length && occasion !== "all" && occasionOf(t) !== occasion) return false;
      if (tradition && (t.style || "").toLowerCase() !== tradition.toLowerCase()) return false;
      if (!q) return true;
      return [t.name, t.style, eventLabel(t), fnLabel(t), styleLabel(t.designStyle), t.data.title, t.data.subtitle, t.premium ? "premium website" : "free"]
        .some((v) => (v || "").toLowerCase().includes(q));
    });
  }, [cat, lang, occasion, design, tradition, price, query]); // eslint-disable-line react-hooks/exhaustive-deps

  const chooseCat = (id) => {
    setCat(id);
    setOccasion("all");
    setTradition("");
    if (id === "premium") setPrice("all");
  };
  const clearAll = () => { setCat("all"); setLang("all"); setOccasion("all"); setDesign("all"); setTradition(""); setPrice("all"); setQuery(""); };
  const active = [
    cat !== "all" && { k: "cat", label: CATEGORIES.find((c) => c.id === cat)?.label, clear: () => chooseCat("all") },
    lang !== "all" && { k: "lang", label: LANGUAGES.find((l) => l.id === lang)?.native, clear: () => setLang("all") },
    occasion !== "all" && occasions.length > 0 && { k: "fn", label: occasions.find((o) => o.id === occasion)?.label, clear: () => setOccasion("all") },
    design !== "all" && { k: "design", label: styleLabel(design), clear: () => setDesign("all") },
    tradition && { k: "trad", label: tradition, clear: () => setTradition("") },
    price !== "all" && { k: "price", label: price === "free" ? "Free" : "Premium", clear: () => setPrice("all") },
    query.trim() && { k: "q", label: `“${query.trim()}”`, clear: () => setQuery("") },
  ].filter(Boolean);
  const extraFilters = [design !== "all", occasion !== "all" && occasions.length > 0, !!tradition, price !== "all"].filter(Boolean).length;

  const openDraft = (payload) => {
    startDraft(payload);
    navigate(`/editor/${DRAFT_ID}`);
  };
  const startFrom = async (tpl) => {
    const payload = { ...tpl.data, event_type: tpl.event_type, occasion: occasionOf(tpl) };
    trackEvent("template_view", { template_category: tpl.event_type || "other", language: tpl.language || "en" });
    if (!isSignedIn()) return openDraft(payload);
    setCreating(tpl.id);
    try {
      const { data } = await api.post("/invitations", payload);
      toast.success("Invitation created — start customizing");
      navigate(`/editor/${data.id}`);
    } catch (e) {
      toast.error("Could not create invitation");
    } finally {
      setCreating(null);
    }
  };
  const startBlank = async (type) => {
    const payload = {
      title: "Untitled Invitation",
      event_type: type || "wedding",
      occasion: (occasion !== "all" && occasion) || OCCASIONS[type || "wedding"]?.[0]?.id || "",
      subtitle: "",
      hosts: "You are invited",
      date_text: "Saturday, 12 June 2027",
      time_text: "4:00 PM",
      venue: "Venue · City",
      rsvp: "RSVP by mail",
      message: "Please join us for a special celebration.",
      background_url: "",
      background_data: "",
      accent_color: "#D97757",
      text_color: "#1A1A1A",
      heading_font: "'Cormorant Garamond', serif",
      body_font: "'Outfit', sans-serif",
      overlay_opacity: 0.35,
    };
    if (!isSignedIn()) return openDraft(payload);
    try {
      const { data } = await api.post("/invitations", payload);
      navigate(`/editor/${data.id}`);
    } catch {
      toast.error("Could not create blank invite");
    }
  };

  const previewIndex = filtered.findIndex((t) => t.id === previewId);
  const chip = (on) => `shrink-0 rounded-full border px-3.5 py-1.5 text-sm smooth ${on ? "border-[#1A1A1A] bg-[#1A1A1A] text-white" : "border-stone-200 bg-white text-stone-700 hover:border-stone-400"}`;
  const soft = (on) => `shrink-0 rounded-full border px-3 py-1.5 text-[13px] smooth ${on ? "border-[#D97757] bg-[#FBEEE1] text-[#B85C3E]" : "border-stone-200 bg-white text-stone-600 hover:border-stone-400"}`;

  return (
    <div className="min-h-screen bg-[#FAF9F6]">
      <Nav />
      <div className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-10 sm:pt-12">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-4xl sm:text-5xl">Templates</h1>
            <p className="mt-1 hidden text-sm text-stone-600 sm:block">
              Pick a design, then change anything.{!isSignedIn() && <span className="font-medium text-stone-800"> No sign-up needed to start.</span>}{" "}
              <a href={`${process.env.PUBLIC_URL || ""}/order`} onClick={(e) => { e.preventDefault(); navigate("/order"); }} className="text-[#B85C3E] underline" data-testid="templates-order-link">Or have us design it →</a>
            </p>
          </div>
          <Button variant="outline" size="sm" className="shrink-0 rounded-full" onClick={() => startBlank(cat === "all" || cat === "premium" ? "wedding" : cat)} data-testid="templates-blank-btn">
            <Plus className="mr-1.5 h-4 w-4" /> Start blank
          </Button>
        </div>

        {/* Search + categories stay at hand while scrolling. */}
        <div className="sticky top-0 z-30 -mx-4 mt-4 border-b border-stone-200/70 bg-[#FAF9F6]/95 px-4 pb-3 pt-3 backdrop-blur sm:-mx-10 sm:px-10" data-testid="template-toolbar">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search designs" className="h-10 rounded-full bg-white pl-9 pr-9" data-testid="template-search" />
              {query && (
                <button onClick={() => setQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700" aria-label="Clear search"><X className="h-4 w-4" /></button>
              )}
            </div>
            <button type="button" onClick={() => setShowFilters((v) => !v)} className={`flex h-10 shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm lg:hidden ${showFilters || extraFilters ? "border-[#1A1A1A] bg-[#1A1A1A] text-white" : "border-stone-200 bg-white text-stone-700"}`} data-testid="template-filters-toggle">
              <SlidersHorizontal className="h-4 w-4" /> Filters{extraFilters ? ` · ${extraFilters}` : ""}
            </button>
          </div>
          <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 sm:-mx-10 sm:px-10" data-testid="template-categories">
            {CATEGORIES.map((c) => (
              <button key={c.id} onClick={() => chooseCat(c.id)} className={chip(cat === c.id)} data-testid={`template-filter-${c.id}`}>
                <span className="mr-1.5" aria-hidden>{CATEGORY_ICONS[c.id]}</span>{c.label}
              </button>
            ))}
          </div>
          {/* Language is always one tap away. */}
          <div className="no-scrollbar -mx-4 mt-2 flex items-center gap-2 overflow-x-auto px-4 sm:-mx-10 sm:px-10" data-testid="template-languages">
            <span className="shrink-0 text-xs text-stone-500">Language</span>
            {[{ id: "all", native: "All" }, ...LANGUAGES].map((l) => (
              <button key={l.id} onClick={() => setLang(l.id)} className={soft(lang === l.id)} data-testid={`template-lang-${l.id}`}>{l.native}</button>
            ))}
          </div>
        </div>

        {/* More filters: open on desktop, behind "Filters" on phones. */}
        <div className={`${showFilters ? "block" : "hidden"} mt-3 space-y-2.5 rounded-2xl border border-stone-200 bg-white p-3 lg:block lg:border-0 lg:bg-transparent lg:p-0`} data-testid="template-more-filters">
          <FilterRow label="Style">
            {[{ id: "all", label: "Any" }, ...DESIGN_STYLES].map((s) => (
              <button key={s.id} onClick={() => setDesign(s.id)} className={soft(design === s.id)} data-testid={`template-design-${s.id}`}>
                {s.swatch && <span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full align-middle" style={{ background: s.swatch }} />}{s.label}
              </button>
            ))}
          </FilterRow>
          {occasions.length > 0 && (
            <FilterRow label="Function" testid="template-occasions">
              {[{ id: "all", label: "All" }, ...occasions].map((o) => (
                <button key={o.id} onClick={() => setOccasion(o.id)} className={soft(occasion === o.id)} data-testid={`template-occasion-${o.id}`}>{o.label}</button>
              ))}
            </FilterRow>
          )}
          {traditions.length > 0 && (
            <FilterRow label="Tradition">
              {["", ...traditions].map((s) => (
                <button key={s || "any"} onClick={() => setTradition(s)} className={soft(tradition.toLowerCase() === s.toLowerCase())} data-testid={`template-style-${s || "any"}`}>{s || "Any"}</button>
              ))}
            </FilterRow>
          )}
          {cat !== "premium" && (
            <FilterRow label="Price">
              {[{ id: "all", label: "All" }, { id: "free", label: "Free" }, { id: "premium", label: "Premium" }].map((o) => (
                <button key={o.id} onClick={() => setPrice(o.id)} className={soft(price === o.id)} data-testid={`template-price-${o.id}`}>{o.id === "premium" && <Crown className="mr-1 inline h-3.5 w-3.5 -translate-y-px" />}{o.label}</button>
              ))}
            </FilterRow>
          )}
        </div>

        {/* Result count and active filters */}
        <div className="mt-4 flex flex-wrap items-center gap-2 text-sm" data-testid="template-results">
          <span className="font-medium text-stone-800" data-testid="template-count">{filtered.length} {filtered.length === 1 ? "design" : "designs"}</span>
          {active.map((a) => (
            <button key={a.k} onClick={a.clear} className="flex items-center gap-1 rounded-full bg-stone-200/70 px-2.5 py-1 text-xs text-stone-700 hover:bg-stone-300/70" aria-label={`Remove filter ${a.label}`}>
              {a.label} <X className="h-3 w-3" />
            </button>
          ))}
          {active.length > 1 && <button onClick={clearAll} className="text-xs text-stone-500 underline hover:text-stone-800" data-testid="template-clear">Clear all</button>}
        </div>

        {filtered.length === 0 && (
          <div className="mt-8 rounded-2xl border border-dashed border-stone-300 p-10 text-center text-sm text-stone-600">
            No templates match. <button className="underline hover:text-[#D97757]" onClick={clearAll}>Clear filters</button> or{" "}
            <button className="underline hover:text-[#D97757]" onClick={() => startBlank(cat === "all" || cat === "premium" ? "wedding" : cat)}>start blank</button>.
          </div>
        )}

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4" data-testid="template-grid">
          {filtered.map((tpl) => (
            <TemplateCard key={tpl.id} tpl={tpl} creating={creating === tpl.id} onUse={() => startFrom(tpl)} onPreview={() => setPreviewId(tpl.id)} />
          ))}
        </div>
      </div>

      {previewIndex >= 0 && (
        <TemplatePreview
          tpl={filtered[previewIndex]}
          index={previewIndex}
          total={filtered.length}
          onClose={() => setPreviewId(null)}
          onPrev={() => setPreviewId(filtered[(previewIndex - 1 + filtered.length) % filtered.length].id)}
          onNext={() => setPreviewId(filtered[(previewIndex + 1) % filtered.length].id)}
          onUse={() => startFrom(filtered[previewIndex])}
          creating={creating === previewId}
          meta={metaOf(filtered[previewIndex])}
        />
      )}
    </div>
  );
}

function FilterRow({ label, children, testid }) {
  return (
    <div className="no-scrollbar flex items-center gap-2 overflow-x-auto lg:flex-wrap lg:overflow-visible" data-testid={testid}>
      <span className="w-16 shrink-0 text-xs text-stone-500">{label}</span>
      {children}
    </div>
  );
}

export const metaOf = (t) => [t.premium ? "Wedding website" : eventLabel(t), fnLabel(t) && occasionOf(t) !== "wedding" ? fnLabel(t) : "", styleLabel(t.designStyle || designStyleOf(t))].filter(Boolean).join(" · ");

// The design itself: free cards show the real invitation; premium ones show
// a miniature of the website's first screen in its own design and colours.
export function TemplateThumb({ tpl }) {
  return tpl.premium ? (
    <div className="pointer-events-none" aria-hidden data-testid="premium-mini">
      <ScaledBox width={390} height={520}>
        <div style={{ width: 390, height: 520, overflow: "hidden", position: "relative" }}>
          <PremiumSite data={{ ...tpl.data, effects: [], website: { ...tpl.data.website, blessings_wall: false } }} embedded skipIntro />
        </div>
      </ScaledBox>
    </div>
  ) : (
    <ScaledBox width={600} height={800}><InviteCanvas data={{ ...tpl.data, event_type: tpl.event_type }} /></ScaledBox>
  );
}

// Draws the preview only once the card is near the screen.
function LazyThumb({ tpl }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(typeof IntersectionObserver === "undefined");
  useEffect(() => {
    if (seen) return undefined;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { rootMargin: "400px" });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [seen]);
  return <div ref={ref} className="absolute inset-0">{seen && <TemplateThumb tpl={tpl} />}</div>;
}

function TemplateCard({ tpl, creating, onUse, onPreview }) {
  const indic = hasIndicScript(tpl.name);
  const langName = tpl.language && tpl.language !== "en" ? LANGUAGES.find((l) => l.id === tpl.language)?.native : "";
  return (
    <div className="group flex flex-col overflow-hidden rounded-xl border border-stone-200 bg-white smooth hover:shadow-lg" data-testid={`template-card-${tpl.id}`}>
      <button type="button" onClick={onPreview} className="relative block aspect-[3/4] w-full overflow-hidden bg-stone-100 text-left" aria-label={`Preview ${tpl.name}`} data-testid={`template-preview-${tpl.id}`}>
        <LazyThumb tpl={tpl} />
        {tpl.premium ? (
          <span className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-[#1A1A1A] px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-[#F2D488]" data-testid="badge-premium"><Crown className="h-3 w-3" /> Premium</span>
        ) : (
          <span className="absolute left-2 top-2 rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-emerald-700 shadow-sm" data-testid="badge-free">Free</span>
        )}
        {langName && <span className="absolute right-2 top-2 rounded-full bg-white/95 px-2 py-0.5 text-[11px] text-stone-700 shadow-sm">{langName}</span>}
        <span className="absolute inset-x-0 bottom-0 hidden translate-y-full items-center justify-center gap-1.5 bg-black/55 py-2.5 text-xs font-medium text-white smooth group-hover:translate-y-0 sm:flex"><Eye className="h-4 w-4" /> Preview</span>
      </button>
      <div className="flex flex-1 flex-col gap-2 p-2.5 sm:p-3.5">
        <div className="min-w-0">
          <div className="truncate font-display text-[17px] leading-tight sm:text-lg" style={indic ? { fontFamily: withIndicFallback(tpl.data.heading_font), letterSpacing: "normal" } : undefined} title={tpl.name}>{tpl.name.split("·")[0].trim()}</div>
          <div className="mt-0.5 truncate text-[11px] text-stone-500">{metaOf(tpl)}</div>
        </div>
        <div className="mt-auto flex gap-1.5">
          <button type="button" onClick={onPreview} className="flex h-8 flex-1 items-center justify-center gap-1 rounded-full border border-stone-200 text-xs text-stone-700 hover:border-stone-400 sm:hidden" data-testid={`template-look-${tpl.id}`}><Eye className="h-3.5 w-3.5" /> View</button>
          <Button onClick={onUse} disabled={creating} className="h-8 flex-1 rounded-full bg-[#1A1A1A] px-4 text-xs text-white hover:bg-[#D97757]" data-testid={`template-use-${tpl.id}`}>
            {creating ? "Creating…" : "Use"}
          </Button>
        </div>
      </div>
    </div>
  );
}

// Mock of the premium site's sealed-envelope opening, in the template's theme.
export function PremiumCardPreview({ tpl, badge = true }) {
  const t = themeOf(tpl.theme);
  const w = tpl.data.website || {};
  const first = firstName;
  const date = w.countdown_at ? new Date(w.countdown_at) : null;
  const dateText = date && !Number.isNaN(date.getTime())
    ? date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
    : "";
  const place = (w.venue?.address || "").split(",").map((x) => x.trim()).filter(Boolean).slice(-2, -1)[0] || w.venue?.name || "";
  const features = ["Events", "Venue map", "Countdown", "Gallery"];
  return (
    <div className="relative flex aspect-[3/4] flex-col items-center overflow-hidden" style={{ background: t.paper }}>
      <div className="h-10 w-full shrink-0" style={{ background: t.primary, clipPath: "polygon(0 0, 100% 0, 50% 100%)" }} />
      <div
        className="mx-5 -mt-1 mb-4 flex flex-1 flex-col items-center rounded-md bg-white px-4 pb-4 pt-3 text-center shadow-xl"
        style={{ fontFamily: "'Cormorant Garamond', serif", width: "calc(100% - 2.5rem)" }}
      >
        <div className="text-[11px] font-semibold tracking-[0.15em]" style={{ color: t.gold }}>{w.invocation}</div>
        {/* main image fills the top half of the card */}
        <div
          className="relative mt-2 w-full flex-1 overflow-hidden rounded border-2"
          style={{ borderColor: t.gold, background: `linear-gradient(160deg, ${t.primary}, ${t.primaryDark})`, minHeight: 0 }}
        >
          {w.hero_image ? (
            // absolutely positioned so the image's own size can't push the text off the card
            <img src={w.hero_image} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: w.hero_focus || "center top" }} />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center" style={{ fontFamily: "'Great Vibes', cursive", fontSize: 54, color: t.goldLight }}>
              {first(w.bride)[0]}&amp;{first(w.groom)[0]}
            </div>
          )}
        </div>
        <div className="mt-2 text-3xl leading-tight" style={{ fontFamily: "'Great Vibes', cursive", color: t.primary }}>
          {first(w.bride)} &amp; {first(w.groom)}
        </div>
        <div className="my-1.5 flex w-3/4 items-center gap-2">
          <span className="h-px flex-1" style={{ background: t.gold }} />
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: t.gold }} />
          <span className="h-px flex-1" style={{ background: t.gold }} />
        </div>
        <div className="text-[11px] font-semibold uppercase tracking-[0.22em]" style={{ color: t.ink }}>
          {[dateText, place].filter(Boolean).join(" · ")}
        </div>
        {/* what the website includes */}
        <div className="mt-2 flex flex-wrap justify-center gap-1" style={{ fontFamily: "'Outfit', sans-serif" }}>
          {features.map((f) => (
            <span key={f} className="rounded-full px-2 py-0.5 text-[10px]" style={{ background: `${t.gold}22`, color: t.primaryDark }}>{f}</span>
          ))}
        </div>
        <div className="mt-auto flex items-center gap-3 pt-2">
          <div className="flex h-11 w-11 items-center justify-center rounded-full text-xl" style={{ background: t.primary, color: t.goldLight, boxShadow: `0 0 0 5px ${t.gold}40` }}>
            {w.seal_symbol}
          </div>
          <span className="text-xs italic" style={{ color: t.primary }}>tap the seal to open</span>
        </div>
      </div>
      {badge && (
        <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-[#1A1A1A] px-2.5 py-1 text-[10px] uppercase tracking-[0.2em] text-[#F2D488]">
          <Crown className="h-3 w-3" /> Premium
        </span>
      )}
    </div>
  );
}
