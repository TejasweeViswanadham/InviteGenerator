// "Maison" premium design: couture, one idea per screen. A full-photo hero,
// a short letter, the date behind a wax seal (press and hold), one screen per
// event, the dress code as colour swatches, the venue full-bleed, a quiet
// countdown, a swipeable gallery and a closing note. One colour family,
// Bodoni Moda with small italic labels, nothing floating around.
import { useEffect, useRef, useState } from "react";
import { fileUrl } from "@/lib/templates";
import { firstName, parseWhen } from "@/components/premium/helpers";

const ONES = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
const ORD = { one: "first", two: "second", three: "third", five: "fifth", eight: "eighth", nine: "ninth", twelve: "twelfth", twenty: "twentieth", thirty: "thirtieth" };
const words = (n) => (n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : ""));
const ordinal = (n) => {
  const w = words(n);
  const parts = w.split("-");
  const last = parts.pop();
  const o = ORD[last] || (last.endsWith("y") ? `${last.slice(0, -1)}ieth` : `${last}th`);
  return [...parts, o].join("-");
};
const yearWords = (y) => (y >= 2000 && y < 2100 ? `two thousand ${y % 100 ? words(y % 100).replace("-", " ") : ""}`.trim() : String(y));
// "Saturday, the nineteenth of June two thousand twenty seven"
export function dateInWords(d) {
  if (!d) return "";
  const wd = d.toLocaleDateString("en-GB", { weekday: "long" });
  const m = d.toLocaleDateString("en-GB", { month: "long" });
  return `${wd}, the ${ordinal(d.getDate())} of ${m} ${yearWords(d.getFullYear())}`;
}

const Screen = ({ tone = "dark", className = "", children, style, testid }) => (
  <section className={`mz-screen mz-${tone} ${className}`} style={style} data-testid={testid}>{children}</section>
);

function SectionHead({ eyebrow, title, hint }) {
  return (
    <div className="mb-6 text-center">
      <div className="mz-ital">{eyebrow}</div>
      <h2 className="mz-h2">{title}</h2>
      {hint && <div className="mt-1 text-sm opacity-70">{hint}</div>}
    </div>
  );
}

function Hero({ w }) {
  const d = parseWhen(w.countdown_at);
  const [ok, setOk] = useState(true);
  return (
    <Screen className="mz-hero" testid="mz-hero">
      {w.hero_image && ok && <img className="mz-bg" src={fileUrl(w.hero_image)} alt="" style={{ objectPosition: w.hero_focus || "center" }} onError={() => setOk(false)} />}
      <div className="mz-shade" />
      <div className="mz-hero-in">
        <div className="mz-ital">{w.invocation || "We are getting married"}</div>
        <h1 className="mz-names">
          <span>{firstName(w.bride)}</span>
          <span className="mz-amp">&amp;</span>
          <span>{firstName(w.groom)}</span>
        </h1>
        {!w.hidden_date && d && <div className="mz-small">{d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</div>}
      </div>
      <div className="mz-scroll">scroll</div>
    </Screen>
  );
}

function Seal({ letters, onOpen, open }) {
  const [holding, setHolding] = useState(false);
  const [tried, setTried] = useState(false);
  const timer = useRef(0);
  const start = (e) => {
    e.preventDefault();
    if (open) return;
    setHolding(true);
    timer.current = setTimeout(() => { setHolding(false); onOpen(); }, 900);
  };
  const stop = () => {
    if (!holding) return;
    clearTimeout(timer.current);
    setHolding(false);
    setTried(true);
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <div className="mz-seal-wrap">
      <button
        type="button"
        className={`mz-seal ${holding ? "mz-holding" : ""} ${open ? "mz-cracked" : ""}`}
        onPointerDown={start} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") onOpen(); }}
        onContextMenu={(e) => e.preventDefault()}
        aria-label="Press and hold the seal to reveal the date"
        data-testid="mz-seal"
      >
        <svg viewBox="0 0 120 120" aria-hidden>
          <circle cx="60" cy="60" r="56" className="mz-ring" pathLength="1" />
          <g className="mz-half mz-half-l"><use href="#mzwax" /></g>
          <g className="mz-half mz-half-r"><use href="#mzwax" /></g>
          <defs>
            <g id="mzwax">
              <path d="M60 14 C70 12 76 18 84 18 C94 20 96 30 102 36 C108 44 104 52 106 60 C108 70 102 76 100 84 C96 94 86 96 80 102 C72 108 66 104 60 106 C50 108 44 102 36 100 C26 96 24 86 18 80 C12 72 16 66 14 60 C12 50 18 44 20 36 C24 26 34 24 40 18 C46 14 52 16 60 14Z" fill="var(--p)" />
              <circle cx="60" cy="60" r="32" fill="none" stroke="rgba(0,0,0,.25)" strokeWidth="2" />
              <circle cx="60" cy="60" r="30" fill="none" stroke="rgba(255,255,255,.18)" strokeWidth="1" />
              <text x="60" y="68" textAnchor="middle" className="mz-seal-txt">{letters}</text>
            </g>
          </defs>
        </svg>
      </button>
      {!open && <div className="mz-ital mt-3">{holding ? "keep holding…" : tried ? "hold a little longer" : "Press and hold the seal"}</div>}
    </div>
  );
}

function toIcs(w) {
  const d = parseWhen(w.countdown_at);
  if (!d) return;
  const f = (x) => x.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const end = new Date(d.getTime() + 4 * 3600000);
  const body = ["BEGIN:VCALENDAR", "VERSION:2.0", "BEGIN:VEVENT", `DTSTART:${f(d)}`, `DTEND:${f(end)}`, `SUMMARY:${firstName(w.bride)} & ${firstName(w.groom)}`, `LOCATION:${(w.venue?.name || w.place_line || "").replace(/,/g, "\\,")}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([body], { type: "text/calendar" }));
  a.download = "save-the-date.ics";
  a.click();
}

function Story({ w, revealAll }) {
  const d = parseWhen(w.countdown_at);
  const [open, setOpen] = useState(!!revealAll);
  const letter = w.story_quote || w.story_text || w.blessing_line;
  return (
    <>
      {letter && (
        <Screen testid="mz-letter">
          <div className="mz-ital">A letter</div>
          <div className="mz-small mt-3">Dear family &amp; friends,</div>
          <p className="mz-letter">{letter}</p>
          <div className="mz-sign">{firstName(w.bride)} &amp; {firstName(w.groom)}</div>
        </Screen>
      )}
      {d && !w.hidden_date && (
        <Screen tone="light" testid="mz-date">
          <div className="mz-ital">Seal the date</div>
          <Seal letters={`${(firstName(w.bride) || "A")[0]}${(firstName(w.groom) || "B")[0]}`} open={open} onOpen={() => setOpen(true)} />
          <div className={`mz-datewords ${open ? "mz-on" : ""}`} data-testid="mz-datewords">
            <h2 className="mz-h2 mz-date-big">{dateInWords(d)}</h2>
            <div className="mz-small mt-3">{[w.time_line, w.place_line].filter(Boolean).join(" · ")}</div>
            <button type="button" className="mz-pill mz-pill-soft mt-5" onClick={() => toIcs(w)}>Add to calendar</button>
          </div>
        </Screen>
      )}
    </>
  );
}

function Events({ w }) {
  const events = (w.events || []).filter((e) => e.name);
  if (!events.length) return null;
  const palette = events.find((e) => (e.dress_colors || []).length);
  return (
    <>
      {events.map((e, i) => (
        <Screen key={e.id || i} tone={i % 2 ? "dark" : "deep"} testid="mz-event">
          <div className="mz-ital">{e.date || (i === 0 ? "The celebrations" : "And then")}</div>
          <div className="mz-ev">
            {e.time && <div className="mz-time">{e.time}</div>}
            <h2 className="mz-h1">{e.name}</h2>
            {e.note && <p className="mz-note">{e.note}</p>}
            {e.venue && <div className="mz-small mt-4">{e.venue}</div>}
          </div>
          <div className="mz-count">{String(i + 1).padStart(2, "0")} / {String(events.length).padStart(2, "0")}</div>
        </Screen>
      ))}
      {palette && (
        <Screen testid="mz-dress">
          <div className="mz-ital">Dress code · {palette.name}</div>
          <h2 className="mz-h2 mt-2">{palette.dress_code || "Dress in these colours"}</h2>
          <div className="mz-swatches">
            {palette.dress_colors.map((c, k) => <span key={c + k} style={{ background: c, height: `${100 - k * 12}%` }} />)}
          </div>
        </Screen>
      )}
    </>
  );
}

function Venue({ v }) {
  const [ok, setOk] = useState(true);
  if (!v.name && !v.address) return null;
  const q = encodeURIComponent(v.map_query || `${v.name || ""} ${v.address || ""}`);
  return (
    <Screen className="mz-venue" testid="mz-venue">
      {v.photo && ok && <img className="mz-bg" src={fileUrl(v.photo)} alt="" onError={() => setOk(false)} />}
      <div className="mz-shade" />
      <div className="mz-hero-in">
        <div className="mz-ital">{v.title || "Where we begin"}</div>
        <h2 className="mz-h1 mt-2">{v.name}</h2>
        {v.address && <div className="mz-small mt-3">{v.address}</div>}
        <a className="mz-pill mt-6" href={`https://www.google.com/maps/search/?api=1&query=${q}`} target="_blank" rel="noreferrer">Get directions</a>
      </div>
    </Screen>
  );
}

function Countdown({ w }) {
  const d = parseWhen(w.countdown_at);
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 30000); return () => clearInterval(t); }, []);
  if (!d || w.hidden_date) return null;
  const ms = Math.max(0, d - now);
  const days = Math.floor(ms / 86400000);
  const hrs = Math.floor((ms % 86400000) / 3600000);
  return (
    <Screen tone="light" testid="mz-countdown">
      <div className="mz-ital">Counting down</div>
      <div className="mz-days">{days}</div>
      <div className="mz-h2">{days === 1 ? "day" : "days"} to go</div>
      <div className="mz-small mt-2">and {hrs} {hrs === 1 ? "hour" : "hours"}</div>
    </Screen>
  );
}

function Gallery({ images, onOpen }) {
  if (!images.length) return null;
  return (
    <Screen tone="deep" className="mz-gal" testid="mz-gallery">
      <div className="mz-ital">Moments</div>
      <div className="mz-strip">
        {images.map((src, i) => (
          <button key={src + i} type="button" onClick={() => onOpen(src)}><img src={fileUrl(src)} alt="" loading="lazy" /></button>
        ))}
      </div>
      <div className="mz-small">swipe</div>
    </Screen>
  );
}

function Blessings({ w }) {
  return (
    <Screen testid="mz-closing">
      <div className="mz-ital">With love,</div>
      <h2 className="mz-h1 mt-2">{w.closing || `${firstName(w.bride)} & ${firstName(w.groom)}`}</h2>
      {w.blessings_text && <p className="mz-note mt-4">{w.blessings_text}</p>}
      {w.family && <div className="mz-small mt-6">{w.family}</div>}
    </Screen>
  );
}

const css = `
.ps-design-maison{ --screen-h: 100svh; font-family:'Cormorant Garamond', serif; }
.ps-design-maison .ps-pattern{ display:none; }
html:has(.ps-design-maison:not(.ps-embedded)){ scroll-snap-type: y proximity; }
.ps-design-maison .ps-full{ padding:0 0 0; }
.ps-design-maison .ps-full > section:not(.mz-screen){ max-width:640px; margin-left:auto; margin-right:auto; padding:3.5rem 1.25rem; }
.mz-screen{ position:relative; min-height:var(--screen-h); display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center;
  padding:72px 28px 104px; scroll-snap-align:start; overflow:hidden; }
.mz-dark{ background: radial-gradient(ellipse at 30% 0%, color-mix(in srgb, var(--p) 85%, #fff 6%), transparent 60%), linear-gradient(180deg, var(--p), var(--pd)); color:var(--gl); }
.mz-deep{ background: radial-gradient(ellipse at 70% 100%, color-mix(in srgb, var(--p) 60%, transparent), transparent 60%), var(--pd); color:var(--gl); }
.mz-light{ background: var(--paper); color:var(--p); }
.mz-bg{ position:absolute; inset:0; width:100%; height:100%; object-fit:cover; }
.mz-shade{ position:absolute; inset:0; background: linear-gradient(180deg, color-mix(in srgb, var(--pd) 35%, transparent), color-mix(in srgb, var(--pd) 70%, transparent) 55%, var(--pd)); }
.mz-hero-in{ position:relative; z-index:1; display:flex; flex-direction:column; align-items:center; margin-top:auto; padding-bottom:8vh; }
.mz-ital{ font-family:'Playfair Display', serif; font-style:italic; font-size:17px; letter-spacing:.01em; opacity:.92; }
.mz-small{ font-family:'Outfit', sans-serif; font-size:12px; letter-spacing:.08em; opacity:.85; }
.mz-names{ font-family:'Bodoni Moda', serif; font-weight:400; font-size:clamp(56px, 17vw, 84px); line-height:.95; margin:.35em 0 .45em; display:flex; flex-direction:column; align-items:center; letter-spacing:-.01em; }
.mz-amp{ font-family:'Playfair Display', serif; font-style:italic; font-size:.42em; line-height:1.4; opacity:.85; }
.mz-scroll{ position:absolute; bottom:88px; left:0; right:0; font-family:'Outfit', sans-serif; font-size:10px; letter-spacing:.3em; text-transform:uppercase; opacity:.6; z-index:1; }
.mz-h1{ font-family:'Bodoni Moda', serif; font-weight:400; font-size:clamp(40px, 12vw, 60px); line-height:1.02; letter-spacing:-.01em; }
.mz-h2{ font-family:'Bodoni Moda', serif; font-weight:400; font-size:clamp(26px, 7.6vw, 36px); line-height:1.12; }
.mz-letter{ font-family:'Bodoni Moda', serif; font-size:clamp(26px, 7.4vw, 34px); line-height:1.14; margin:1.1rem 0 1.4rem; max-width:22ch; text-transform:lowercase; }
.mz-sign{ font-family:'Playfair Display', serif; font-style:italic; font-size:20px; }
.mz-seal-wrap{ margin:1.4rem 0 .6rem; display:flex; flex-direction:column; align-items:center; }
.mz-seal{ width:136px; height:136px; border-radius:50%; touch-action:none; -webkit-user-select:none; user-select:none; filter: drop-shadow(0 10px 16px rgba(0,0,0,.28)); transition: transform .3s ease; }
.mz-seal svg{ width:100%; height:100%; overflow:visible; }
.mz-holding{ transform: scale(.94); }
.mz-ring{ fill:none; stroke:var(--p); stroke-width:2; stroke-dasharray:1; stroke-dashoffset:1; opacity:.5; transform:rotate(-90deg); transform-origin:60px 60px; }
.mz-holding .mz-ring{ stroke-dashoffset:0; transition: stroke-dashoffset .9s linear; }
.mz-seal-txt{ font-family:'Bodoni Moda', serif; font-size:24px; fill: rgba(255,255,255,.82); letter-spacing:.04em; }
.mz-half{ transition: transform 1s cubic-bezier(.5,0,.3,1), opacity 1s ease; }
.mz-half-l{ clip-path: polygon(0 0, 52% 0, 46% 30%, 56% 55%, 47% 100%, 0 100%); }
.mz-half-r{ clip-path: polygon(52% 0, 100% 0, 100% 100%, 47% 100%, 56% 55%, 46% 30%); }
.mz-cracked .mz-half-l{ transform: translate(-30px, 18px) rotate(-14deg); opacity:0; }
.mz-cracked .mz-half-r{ transform: translate(30px, 18px) rotate(14deg); opacity:0; }
.mz-cracked .mz-ring{ opacity:0; }
.mz-cracked{ height:0; transition: height .8s ease .5s, transform .3s; }
.mz-datewords{ max-height:0; opacity:0; overflow:hidden; transition: max-height 1s ease .4s, opacity 1s ease .6s; }
.mz-datewords.mz-on{ max-height:420px; opacity:1; }
.mz-date-big{ font-size:clamp(30px, 9vw, 42px); max-width:13ch; margin:0 auto; color:var(--p); }
.mz-pill{ display:inline-flex; align-items:center; justify-content:center; padding:.75rem 1.6rem; border-radius:999px; font-family:'Outfit', sans-serif; font-size:13px; background:var(--gl); color:var(--pd); }
.mz-pill-soft{ background: color-mix(in srgb, var(--p) 12%, transparent); color:var(--p); }
.mz-ev{ margin:auto 0; display:flex; flex-direction:column; align-items:center; }
.mz-time{ font-family:'Playfair Display', serif; font-style:italic; font-size:clamp(34px, 10vw, 46px); opacity:.9; }
.mz-note{ font-size:19px; line-height:1.4; max-width:26ch; margin-top:.8rem; opacity:.85; }
.mz-count{ font-family:'Outfit', sans-serif; font-size:11px; letter-spacing:.3em; opacity:.55; }
.mz-swatches{ display:flex; align-items:flex-end; gap:10px; height:200px; margin-top:2rem; width:min(100%, 320px); }
.mz-swatches span{ flex:1; border-radius:999px 999px 6px 6px; box-shadow: inset 0 0 0 1px rgba(255,255,255,.25); }
.mz-days{ font-family:'Bodoni Moda', serif; font-size:clamp(96px, 30vw, 150px); line-height:1; margin:.6rem 0 .2rem; }
.mz-gal{ padding-left:0; padding-right:0; }
.mz-strip{ display:flex; gap:12px; width:100%; overflow-x:auto; scroll-snap-type:x mandatory; padding:1.6rem 12% 1rem; scrollbar-width:none; }
.mz-strip::-webkit-scrollbar{ display:none; }
.mz-strip button{ flex:0 0 76%; scroll-snap-align:center; aspect-ratio:3/4; border-radius:4px; overflow:hidden; }
.mz-strip img{ width:100%; height:100%; object-fit:cover; }
.ps-design-maison .ps-rsvp{ min-height:var(--screen-h); align-items:center; background:var(--paper); margin:0; max-width:none !important; scroll-snap-align:start; }
.ps-design-maison .ps-rsvp h2, .ps-design-maison .ps-rsvp .ps-script{ font-family:'Bodoni Moda', serif !important; }
/* The reply form, dressed to match: no card, underlined fields, theme colours. */
.ps-design-maison [data-testid="rsvp-block"]{ margin-top:0; background:transparent; border:0; color:var(--p); max-width:24rem; }
.ps-design-maison [data-testid="rsvp-block"] .chip-label{ font-family:'Playfair Display', serif; font-style:italic; text-transform:none; letter-spacing:0; font-size:15px; color:var(--p); opacity:.9; }
.ps-design-maison [data-testid="rsvp-block"] h2{ font-family:'Bodoni Moda', serif; font-size:40px; line-height:1.05; color:var(--p); }
.ps-design-maison [data-testid="rsvp-block"] input, .ps-design-maison [data-testid="rsvp-block"] textarea{ background:transparent; border:0; border-bottom:1px solid color-mix(in srgb, var(--p) 45%, transparent); border-radius:0; box-shadow:none; color:var(--ink); padding-left:0; }
.ps-design-maison [data-testid="rsvp-block"] label.border{ border-color: color-mix(in srgb, var(--p) 30%, transparent); background:transparent; color:var(--p); border-radius:999px; font-family:'Outfit', sans-serif; }
.ps-design-maison [data-testid="rsvp-block"] label[class*="D97757"]{ background:var(--p); color:var(--gl); border-color:var(--p); }
.ps-design-maison [data-testid="rsvp-submit-btn"]{ background:var(--p) !important; color:var(--gl) !important; font-family:'Outfit', sans-serif; letter-spacing:.04em; }
.ps-design-maison [data-testid="rsvp-block"] [class*="D97757"]:not(label){ color:var(--p); }
.ps-design-maison [data-testid="rsvp-block"] .bg-stone-50{ background: color-mix(in srgb, var(--p) 8%, transparent); }
.ps-reply-pill{ position:fixed; z-index:40; left:50%; bottom:18px; transform:translateX(-50%); width:min(88vw, 380px); padding:.9rem 1rem; border-radius:999px; text-align:center;
  font-family:'Outfit', sans-serif; font-size:14px; background:var(--gl); color:var(--pd); box-shadow:0 10px 30px rgba(0,0,0,.3); transition: opacity .4s ease, transform .4s ease; }
.ps-reply-pill.ps-hide{ opacity:0; transform:translate(-50%, 20px); pointer-events:none; }
`;

const maison = { id: "maison", label: "Maison", Hero, Story, Events, Venue, Countdown, Gallery, Blessings, SectionHead, css, defaultTheme: "rouge", dark: true, fullscreen: true, replyPill: true };
export default maison;
