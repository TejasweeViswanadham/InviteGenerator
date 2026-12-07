// Extra premium-site sections shared by every design:
//   Wardrobe — "What to wear": colours and a dress note for each function
//   Hashtag  — the couple's wedding hashtag, easy to copy
// and the automatic night look (dark page after 6 PM, light by day).
import { useState } from "react";
import { Check, Copy, Shirt } from "lucide-react";
import { firstName } from "@/components/premium/helpers";

// Colours offered in the editor for each function's dress code.
export const DRESS_COLORS = [
  { hex: "#F5C518", name: "Haldi yellow" }, { hex: "#F97316", name: "Marigold" }, { hex: "#E11D74", name: "Rani pink" },
  { hex: "#B91C1C", name: "Red" }, { hex: "#7A1428", name: "Maroon" }, { hex: "#15803D", name: "Mehendi green" },
  { hex: "#0F766E", name: "Peacock" }, { hex: "#1E3A8A", name: "Royal blue" }, { hex: "#6D28D9", name: "Purple" },
  { hex: "#F9A8D4", name: "Blush" }, { hex: "#D4AF37", name: "Gold" }, { hex: "#F5F0E6", name: "Ivory" },
  { hex: "#C0C0C0", name: "Silver" }, { hex: "#111111", name: "Black" },
];
const colorName = (hex) => DRESS_COLORS.find((c) => c.hex.toLowerCase() === (hex || "").toLowerCase())?.name || "";

export const suggestHashtag = (w) => {
  const a = firstName(w.bride).replace(/[^\p{L}\p{N}]/gu, "");
  const b = firstName(w.groom).replace(/[^\p{L}\p{N}]/gu, "");
  return a && b ? `#${a}Weds${b}` : "";
};

export function Wardrobe({ w, Head }) {
  const list = (w.events || []).filter((e) => e.name && (e.dress_code || (e.dress_colors || []).length));
  if (!list.length) return null;
  return (
    <section className="mt-16" data-testid="wardrobe">
      <Head eyebrow="Wardrobe planner" title="What to wear" />
      <div className="ps-card divide-y divide-[color-mix(in_srgb,var(--g)_25%,transparent)] px-5 py-2">
        {list.map((e) => (
          <div key={e.id} className="flex items-start gap-4 py-4">
            <div className="flex w-[84px] shrink-0 -space-x-2 pt-1">
              {(e.dress_colors || []).slice(0, 4).map((c) => (
                <span key={c} title={colorName(c)} className="h-8 w-8 rounded-full border-2 border-white shadow" style={{ background: c }} />
              ))}
              {!(e.dress_colors || []).length && <Shirt className="h-7 w-7" style={{ color: "var(--g)" }} />}
            </div>
            <div className="min-w-0">
              <div className="text-xl font-semibold leading-tight" style={{ color: "var(--p)" }}>{e.name}</div>
              {e.dress_code && <div className="mt-0.5 text-[16px] leading-snug">{e.dress_code}</div>}
              {(e.dress_colors || []).length > 0 && (
                <div className="mt-1 text-xs uppercase tracking-[0.18em] opacity-60">{e.dress_colors.map(colorName).filter(Boolean).join(" · ")}</div>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Hashtag({ w, Head }) {
  const [copied, setCopied] = useState(false);
  const tag = (w.hashtag || "").trim();
  if (!tag) return null;
  const text = tag.startsWith("#") ? tag : `#${tag}`;
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { window.prompt("Copy the hashtag:", text); }
  };
  return (
    <section className="mt-16 text-center" data-testid="hashtag">
      <Head eyebrow="Share the love" title="Our hashtag" />
      <button type="button" onClick={copy} className="ps-hashtag mx-auto">
        <span className="break-all">{text}</span>
        {copied ? <Check className="h-5 w-5 shrink-0" /> : <Copy className="h-5 w-5 shrink-0 opacity-70" />}
      </button>
      <p className="mx-auto mt-3 max-w-sm text-[15px] opacity-75">Tag your photos and stories so we can relive every moment with you.</p>
    </section>
  );
}

// ---------------------------------------------------------------- night look
const hex2rgb = (h) => { const n = parseInt(h.replace("#", ""), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const rgb2hex = (r) => `#${r.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`;
const mix = (a, b, t) => { const x = hex2rgb(a); const y = hex2rgb(b); return rgb2hex(x.map((v, i) => v + (y[i] - v) * t)); };

/** Night is 6 PM – 6 AM in the guest's own time; `?night=1` / `?night=0` forces it (for previews). */
export function isNight(now = new Date()) {
  try {
    const q = new URLSearchParams(window.location.search).get("night");
    if (q === "1") return true;
    if (q === "0") return false;
  } catch { /* no window */ }
  const h = now.getHours();
  return h >= 18 || h < 6;
}

/** CSS variables for the night look, derived from the day theme. */
export function nightVars(t) {
  return {
    "--p-day": t.primary, "--paper-day": t.paper, "--ink-day": t.ink,
    "--paper": mix(t.primaryDark, "#07060A", 0.62),
    "--ink": "#EFE7D8",
    // Accent text turns a warm gold-tinted tone that reads well on the dark page.
    "--p": mix(t.primary, t.goldLight, 0.72),
  };
}

// Light "islands" (cards, panels, tickets…) keep the day colours so their dark
// text stays readable; headings and text on the page itself turn light.
const ISLANDS = [
  ".ps-card", ".ps-rsvp", ".bw-note", ".ps-hero",
  ".tp-hero", ".tp-sloka", ".tp-event",                                   // Temple Heritage
  ".ry-hero", ".ry-panel", ".ry-firman-body",                             // Royal Palace
  ".fl-hero", ".fl-polaroid",                                             // Floral Watercolour
  ".gd-hero", ".garden-event", ".garden-story",                           // Watercolour Garden
  ".jb-hero", ".jasmine-event", ".jasmine-story",                         // Temple Jasmine
  ".bh-card", ".boho-event",                                              // Boho
  ".mg-hero", ".mg-story", ".mg-tile",                                    // Marigold Mela
  ".tj-frame", ".tj-panel", ".tj-leaf",                                   // Tanjore Gold
  ".ls-polaroid", ".ls-ticket", ".ls-note", ".ls-snap",                   // Love Story
];
export const NIGHT_CSS = `
.ps-night{ color-scheme: dark; }
.ps-night :is(${ISLANDS.join(", ")}){ --p: var(--p-day); --paper: var(--paper-day); --ink: var(--ink-day); color: var(--ink); }
.ps-night .ps-btn{ background: linear-gradient(135deg, var(--gl), var(--g)); color:#1A140C; border-color:var(--g); }
.ps-night .ps-btn-outline{ background:transparent; color:var(--gl); border-color:var(--g); }
.ps-night .ps-card .ps-btn-outline{ color:var(--p); }
.ps-night .ps-pattern{ opacity:.35; }
.ps-night .mg-title{ color:#F9A8D4; }                 /* Marigold Mela headings */
.ps-night .ls-hand{ color:var(--p); }                 /* Love Story handwriting (stays dark on its polaroid) */
.ps-night .fc-half{ background: color-mix(in srgb, var(--p-day) 75%, #000); }
.ps-night .fc-top{ background: linear-gradient(var(--pd), color-mix(in srgb, var(--p-day) 75%, #000)); }
.ps-night .ps-moon{ position:absolute; right:18px; top:14px; z-index:5; font-size:11px; letter-spacing:.2em; text-transform:uppercase; color:var(--gl); opacity:.8; pointer-events:none; }
.ps-hashtag{ display:inline-flex; align-items:center; gap:12px; max-width:100%; padding:14px 24px; border-radius:999px; font-family:'Outfit', sans-serif; font-weight:600;
  font-size:clamp(18px, 5.5vw, 26px); color:var(--p); background: color-mix(in srgb, var(--g) 14%, transparent); border:1.5px dashed var(--g); }
`;
