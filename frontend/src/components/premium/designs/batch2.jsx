// Showcase designs, batch 2 — built around 2026's most-loved invitation looks:
//   midnight  · Midnight Gold   — dark & moody luxury, art-deco, gold-foil type
//   marigold  · Marigold Mela   — floral maximalism, swaying marigold garlands, rangoli tiles
//   tanjore   · Tanjore Gold    — temple-painting frame with gems and pillars, palm-leaf story
//   lovestory · Love Story      — photo-led: film strip, polaroids, story timeline, cinema tickets
import { useState } from "react";
import { MapPin } from "lucide-react";
import { fileUrl } from "@/lib/templates";
import { firstName, placeShort, shortDate } from "@/components/premium/helpers";

const both = (w) => [firstName(w.bride), firstName(w.groom)];
const when = (e) => [e.date, e.time].filter(Boolean).join(" · ");
const initials = (w) => both(w).map((n) => (n || "")[0] || "").join("");

// Shared reveal logic: events can be hidden until tapped (website setting).
function useReveal(w, revealAll) {
  const [open, setOpen] = useState({});
  const can = w.reveal_events && !revealAll;
  return { hidden: (e) => can && !open[e.id], show: (e) => setOpen((o) => ({ ...o, [e.id]: true })), can };
}
const eventsOf = (w) => (w.events || []).filter((e) => e.name);
const photos = (list) => (list || []).filter(Boolean);

function HeroPhoto({ w, className, style }) {
  const [ok, setOk] = useState(true);
  if (!w.hero_image || !ok) return null;
  return <img src={fileUrl(w.hero_image)} alt="" className={className} style={{ objectPosition: w.hero_focus || "center", ...style }} onError={() => setOk(false)} />;
}

// =============================================================================
// Midnight Gold — art-deco luxury
// =============================================================================
const DecoFan = ({ className = "" }) => (
  <svg viewBox="0 0 200 100" className={className} aria-hidden>
    {Array.from({ length: 13 }, (_, i) => {
      const a = Math.PI * (i / 12);
      return <line key={i} x1="100" y1="100" x2={100 - Math.cos(a) * 96} y2={100 - Math.sin(a) * 96} stroke="var(--g)" strokeWidth={i % 2 ? 0.6 : 1.4} />;
    })}
    <path d="M10 100 A90 90 0 0 1 190 100" fill="none" stroke="var(--g)" strokeWidth="1.5" />
    <path d="M40 100 A60 60 0 0 1 160 100" fill="none" stroke="var(--gl)" strokeWidth="1" />
    <circle cx="100" cy="100" r="14" fill="var(--g)" />
  </svg>
);

function MnHead({ eyebrow, title, hint }) {
  return (
    <div className="mb-8 text-center">
      <DecoFan className="mx-auto h-7 w-14 opacity-80" />
      <div className="ps-eyebrow mt-2">{eyebrow}</div>
      <h2 className="mn-foil mt-2 text-[30px] sm:text-4xl">{title}</h2>
      {hint && <div className="mt-2 text-sm italic" style={{ color: "var(--g)" }}>{hint}</div>}
    </div>
  );
}

function MnHero({ w }) {
  const [a, b] = both(w);
  return (
    <section className="mn-hero relative text-center">
      <span className="mn-corner mn-tl" /><span className="mn-corner mn-tr" /><span className="mn-corner mn-bl" /><span className="mn-corner mn-br" />
      <DecoFan className="mx-auto mt-2 h-16 w-32" />
      <div className="ps-eyebrow mt-3">{w.invocation}</div>
      <div className="mn-mono mx-auto mt-5">{initials(w)}</div>
      <HeroPhoto w={w} className="mn-photo mx-auto mt-6" />
      {w.blessing_line && <p className="mx-auto mt-6 max-w-[290px] text-[15px] leading-snug opacity-85">{w.blessing_line}</p>}
      <h1 className="mn-names mn-foil mt-4">{a}<span className="mn-amp">&amp;</span>{b}</h1>
      <div className="mn-rule mx-auto mt-5" />
      <div className="mn-date mt-4">{w.hidden_date ? "✦ Scratch below to reveal the date ✦" : w.date_line}</div>
      {w.time_line && <div className="mt-2 italic opacity-85">{w.time_line}</div>}
      {w.place_line && <div className="mt-1 pb-8 text-[15px] opacity-85">{w.place_line}</div>}
    </section>
  );
}

function MnStory({ w }) {
  if (!w.story_title && !w.story_text) return null;
  return (
    <section className="mt-16 text-center">
      <MnHead eyebrow="Our story" title={w.story_title || "How it began"} />
      {w.story_quote && <p className="mn-quote mn-foil mx-auto max-w-md">“{w.story_quote}”</p>}
      {w.story_text && <p className="mx-auto mt-5 max-w-md text-[17px] leading-relaxed opacity-90">{w.story_text}</p>}
    </section>
  );
}

function MnEvents({ w, revealAll }) {
  const list = eventsOf(w);
  const r = useReveal(w, revealAll);
  if (!list.length) return null;
  return (
    <section className="mt-16">
      <MnHead eyebrow="The celebrations" title="Programme" hint={r.can ? "Tap each panel to unveil it" : ""} />
      <div className="grid gap-4">
        {list.map((e, i) => (
          r.hidden(e) ? (
            <button key={e.id} className="mn-tile mn-tile-closed" onClick={() => r.show(e)} data-testid="midnight-reveal">
              <span className="mn-num">{String(i + 1).padStart(2, "0")}</span>
              <span className="mn-tile-name mn-foil">{e.name}</span>
              <span className="mt-1 text-xs uppercase tracking-[0.3em]" style={{ color: "var(--g)" }}>Unveil ✦</span>
            </button>
          ) : (
            <div key={e.id} className="mn-tile ps-pop">
              <span className="mn-num">{String(i + 1).padStart(2, "0")}</span>
              <div className="mn-tile-name mn-foil">{e.name}</div>
              {when(e) && <div className="mn-date mt-2">{when(e)}</div>}
              {e.venue && <div className="mt-2 flex items-center justify-center gap-1.5 text-[15px] opacity-90"><MapPin className="h-4 w-4" style={{ color: "var(--g)" }} />{e.venue}</div>}
              {e.note && <div className="mt-1 text-[15px] italic opacity-70">{e.note}</div>}
            </div>
          )
        ))}
      </div>
    </section>
  );
}

function MnGallery({ images, onOpen }) {
  const list = photos(images);
  if (!list.length) return null;
  return (
    <section className="mt-16">
      <MnHead eyebrow="Moments" title="Gallery" />
      <div className="grid grid-cols-2 gap-4">
        {list.map((src, i) => (
          <button key={`${src}-${i}`} onClick={() => onOpen(src)} className={`mn-frame ${i % 3 === 0 ? "col-span-2 aspect-[16/10]" : "aspect-[3/4]"}`}>
            <img src={fileUrl(src)} alt="" loading="lazy" />
          </button>
        ))}
      </div>
    </section>
  );
}

function MnBlessings({ w }) {
  return (
    <section className="mt-16 text-center">
      <MnHead eyebrow="With love" title="Blessings" />
      {w.blessings_text && <p className="mx-auto max-w-md text-lg italic leading-relaxed opacity-90">{w.blessings_text}</p>}
      {w.family && <p className="mt-4 opacity-75">{w.family}</p>}
      <div className="mn-mono mx-auto mt-8">{initials(w)}</div>
      <div className="mn-date mt-4">{[w.hidden_date ? "" : shortDate(w.countdown_at), placeShort(w)].filter(Boolean).join(" · ")}</div>
      {w.closing && <div className="mn-names mn-foil mt-6 text-3xl">{w.closing}</div>}
    </section>
  );
}

const midnightCss = `
.ps-design-midnight{ font-family:'Cormorant Garamond', serif; }
.ps-design-midnight .ps-pattern{ background-image: linear-gradient(115deg, transparent 49.5%, color-mix(in srgb, var(--g) 18%, transparent) 50%, transparent 50.5%), linear-gradient(65deg, transparent 49.5%, color-mix(in srgb, var(--g) 18%, transparent) 50%, transparent 50.5%); background-size:46px 80px; opacity:.5; }
.ps-design-midnight .ps-card{ background:#FBF6EA; color:#1D2620; border:1px solid var(--g); border-radius:2px; --p:#0F2E25; }
.ps-design-midnight .ps-btn{ background:linear-gradient(135deg, var(--gl), var(--g)); color:#0B1A16; border:none; border-radius:2px; }
.ps-design-midnight .ps-btn-outline{ background:transparent; color:var(--gl); border:1px solid var(--g); }
.ps-design-midnight .ps-script{ color:var(--gl) !important; }
.ps-design-midnight h2[style*="var(--p)"]{ color:var(--gl) !important; }
.ps-design-midnight .bw-note{ color:#1D2620; background:#FBF6EA; }
.ps-design-midnight .fc-half{ background:#132B24; } .ps-design-midnight .fc-top{ background:linear-gradient(#0A1813,#132B24); }
.mn-foil{ background: linear-gradient(100deg, #9C7A2E 0%, var(--gl) 22%, #FFF6D6 30%, var(--g) 42%, #8A6A22 58%, var(--gl) 78%, #9C7A2E 100%); background-size:250% 100%;
  -webkit-background-clip:text; background-clip:text; color:transparent; animation: mn-shine 6s linear infinite; }
@keyframes mn-shine{ from{ background-position:100% 0; } to{ background-position:-150% 0; } }
.mn-hero{ border:1px solid var(--g); padding:22px 18px 0; background: radial-gradient(ellipse at 50% 0%, color-mix(in srgb, var(--gl) 14%, transparent), transparent 60%); }
.mn-hero::before{ content:""; position:absolute; inset:8px; border:1px solid color-mix(in srgb, var(--g) 45%, transparent); pointer-events:none; }
.mn-corner{ position:absolute; width:26px; height:26px; border-color:var(--gl); border-style:solid; }
.mn-tl{ top:-1px; left:-1px; border-width:3px 0 0 3px; } .mn-tr{ top:-1px; right:-1px; border-width:3px 3px 0 0; }
.mn-bl{ bottom:-1px; left:-1px; border-width:0 0 3px 3px; } .mn-br{ bottom:-1px; right:-1px; border-width:0 3px 3px 0; }
.mn-mono{ width:92px; height:92px; display:flex; align-items:center; justify-content:center; font-family:'Bodoni Moda', serif; font-size:34px; letter-spacing:.06em; color:var(--gl);
  clip-path: polygon(30% 0, 70% 0, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0 70%, 0 30%);
  background: linear-gradient(var(--paper), var(--paper)) padding-box, linear-gradient(135deg, var(--gl), var(--g)) border-box; border:1.5px solid transparent; }
.mn-photo{ width:72%; aspect-ratio:4/5; object-fit:cover; clip-path: polygon(50% 0, 100% 14%, 100% 100%, 0 100%, 0 14%); border-bottom:3px solid var(--g); filter: saturate(.9) contrast(1.05); }
.mn-names{ font-family:'Italiana', serif; font-size:clamp(46px, 13vw, 64px); line-height:1.02; display:flex; flex-direction:column; align-items:center; }
.mn-amp{ font-family:'Pinyon Script', cursive; font-size:.6em; line-height:1.3; }
.mn-rule{ width:180px; height:9px; background: linear-gradient(var(--g),var(--g)) center/100% 1px no-repeat, linear-gradient(var(--g),var(--g)) center/40% 5px no-repeat; }
.mn-date{ font-family:'Outfit', sans-serif; font-size:12px; letter-spacing:.32em; text-transform:uppercase; color:var(--g); }
.mn-quote{ font-family:'Pinyon Script', cursive; font-size:34px; line-height:1.25; }
.mn-tile{ position:relative; display:flex; flex-direction:column; align-items:center; text-align:center; width:100%; padding:26px 20px 22px; border:1px solid var(--g);
  background: linear-gradient(180deg, color-mix(in srgb, var(--gl) 8%, transparent), transparent);
  box-shadow: inset 0 0 0 5px var(--paper), inset 0 0 0 6px color-mix(in srgb, var(--g) 55%, transparent); }
.mn-tile-closed{ cursor:pointer; background: repeating-linear-gradient(90deg, color-mix(in srgb, var(--g) 10%, transparent) 0 1px, transparent 1px 12px); }
.mn-num{ font-family:'Bodoni Moda', serif; font-size:13px; letter-spacing:.2em; color:var(--g); }
.mn-tile-name{ font-family:'Italiana', serif; font-size:30px; line-height:1.15; margin-top:4px; }
.mn-frame{ overflow:hidden; border:1px solid var(--g); padding:6px; background:color-mix(in srgb, var(--g) 10%, transparent);
  box-shadow: 0 0 0 4px var(--paper), 0 0 0 5px color-mix(in srgb, var(--g) 45%, transparent); }
.mn-frame img{ width:100%; height:100%; object-fit:cover; filter: saturate(.85); transition: transform .6s ease; } .mn-frame:hover img{ transform:scale(1.05); }
`;

// =============================================================================
// Marigold Mela — floral maximalism
// =============================================================================
const MARIGOLD = ["#F59E0B", "#EA580C", "#FBBF24", "#F97316"];
function Garland({ count = 9, className = "" }) {
  // Hanging strings of marigolds with mango leaves on a toran rope.
  const lens = [7, 10, 6, 12, 8, 12, 6, 10, 7, 11, 8];
  return (
    <svg viewBox={`0 0 ${count * 40} 150`} className={`mg-garland ${className}`} preserveAspectRatio="xMidYMin slice" aria-hidden>
      <path d={`M0 10 Q${count * 20} 26 ${count * 40} 10`} stroke="#7C2D12" strokeWidth="3" fill="none" />
      {Array.from({ length: count }, (_, i) => {
        const x = 20 + i * 40;
        const n = lens[i % lens.length];
        return (
          <g key={i} className="mg-string" style={{ animationDelay: `${(i % 4) * 0.4}s`, transformOrigin: `${x}px 14px` }}>
            <path d={`M${x - 9} 14 q9 18 18 0 q-9 -6 -18 0`} fill="#3F7D3A" />
            {Array.from({ length: n }, (_, k) => (
              <circle key={k} cx={x} cy={24 + k * 10} r={k === n - 1 ? 7 : 5.6} fill={MARIGOLD[(i + k) % 4]} stroke="#B45309" strokeWidth=".6" />
            ))}
          </g>
        );
      })}
    </svg>
  );
}

const Rangoli = ({ color = "var(--p)" }) => (
  <svg viewBox="0 0 60 60" className="mg-rangoli" aria-hidden>
    {Array.from({ length: 8 }, (_, i) => (
      <ellipse key={i} cx="30" cy="14" rx="6" ry="13" fill={color} opacity=".85" transform={`rotate(${i * 45} 30 30)`} />
    ))}
    <circle cx="30" cy="30" r="8" fill="#FDE68A" /><circle cx="30" cy="30" r="3.5" fill="#BE185D" />
  </svg>
);

function MgHead({ eyebrow, title, hint }) {
  return (
    <div className="mb-8 text-center">
      <div className="mg-dots mx-auto" />
      <div className="ps-eyebrow mt-3">{eyebrow}</div>
      <h2 className="mg-title mt-1 text-[34px] sm:text-[42px]">{title}</h2>
      {hint && <div className="mt-1 text-sm italic" style={{ color: "var(--pd)" }}>{hint}</div>}
    </div>
  );
}

function MgHero({ w }) {
  const [a, b] = both(w);
  return (
    <section className="mg-hero relative text-center">
      <Garland count={9} />
      <div className="relative z-[1] px-5 pb-10">
        <div className="ps-eyebrow" style={{ color: "#FDE68A" }}>{w.invocation}</div>
        <div className="mg-ring mx-auto mt-5">
          <HeroPhoto w={w} className="mg-ring-img" />
          {!w.hero_image && <div className="mg-ring-img flex items-center justify-center text-5xl" style={{ fontFamily: "'Great Vibes', cursive", color: "#fff" }}>{initials(w)}</div>}
        </div>
        {w.blessing_line && <p className="mx-auto mt-6 max-w-[300px] text-[15px] leading-snug" style={{ color: "#FFF7ED" }}>{w.blessing_line}</p>}
        <h1 className="mg-names mt-3">{a} <span className="mg-amp">&amp;</span> {b}</h1>
        <div className="mg-date mx-auto mt-5">{w.hidden_date ? "Scratch below for the date" : w.date_line}</div>
        {w.time_line && <div className="mt-3 text-[15px] italic" style={{ color: "#FFEDD5" }}>{w.time_line}</div>}
        {w.place_line && <div className="mt-1 text-[15px]" style={{ color: "#FFEDD5" }}>{w.place_line}</div>}
      </div>
      <div className="mg-band" />
    </section>
  );
}

function MgStory({ w }) {
  if (!w.story_title && !w.story_text) return null;
  return (
    <section className="mt-16">
      <MgHead eyebrow="Our story" title={w.story_title || "How it began"} />
      <div className="mg-story">
        <Garland count={7} className="mg-story-garland" />
        {w.story_quote && <p className="mg-quote">“{w.story_quote}”</p>}
        {w.story_text && <p className="mt-3 text-[17px] leading-relaxed">{w.story_text}</p>}
      </div>
    </section>
  );
}

const TILE = ["#EA580C", "#BE185D", "#15803D", "#7E22CE", "#0E7490"];
function MgEvents({ w, revealAll }) {
  const list = eventsOf(w);
  const r = useReveal(w, revealAll);
  if (!list.length) return null;
  return (
    <section className="mt-16">
      <MgHead eyebrow="Join the celebrations" title="The Functions" hint={r.can ? "Tap a flower to open each one" : ""} />
      <div className="grid gap-5 sm:grid-cols-2">
        {list.map((e, i) => {
          const c = TILE[i % TILE.length];
          return r.hidden(e) ? (
            <button key={e.id} onClick={() => r.show(e)} className="mg-tile mg-tile-closed" style={{ "--c": c }} data-testid="marigold-reveal">
              <Rangoli color={c} />
              <span className="mg-tile-name">{e.name}</span>
              <span className="text-xs uppercase tracking-[0.25em] opacity-80">tap to open</span>
            </button>
          ) : (
            <div key={e.id} className="mg-tile ps-pop" style={{ "--c": c }}>
              <Rangoli color={c} />
              <div className="mg-tile-name">{e.name}</div>
              {when(e) && <div className="mg-when">{when(e)}</div>}
              {e.venue && <div className="mt-2 flex items-center justify-center gap-1.5 text-[15px]"><MapPin className="h-4 w-4" style={{ color: c }} />{e.venue}</div>}
              {e.note && <div className="mt-1 text-[15px] italic opacity-75">{e.note}</div>}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function MgGallery({ images, onOpen }) {
  const list = photos(images);
  if (!list.length) return null;
  return (
    <section className="mt-16">
      <MgHead eyebrow="Colours of us" title="Gallery" />
      <div className="grid grid-cols-2 gap-4">
        {list.map((src, i) => (
          <button key={`${src}-${i}`} onClick={() => onOpen(src)} className="mg-photo" style={{ "--c": TILE[i % TILE.length], transform: `rotate(${i % 2 ? 1.5 : -1.5}deg)` }}>
            <img src={fileUrl(src)} alt="" loading="lazy" />
          </button>
        ))}
      </div>
    </section>
  );
}

function MgBlessings({ w }) {
  return (
    <section className="mt-16 text-center">
      <MgHead eyebrow="With blessings" title="Our Families" />
      {w.blessings_text && <p className="mx-auto max-w-md text-lg italic leading-relaxed">{w.blessings_text}</p>}
      {w.family && <p className="mt-4 opacity-80">{w.family}</p>}
      <div className="mt-6 flex justify-center gap-2">{TILE.slice(0, 4).map((c) => <Rangoli key={c} color={c} />)}</div>
      {w.closing && <div className="mg-closing mx-auto mt-6">{w.closing}</div>}
    </section>
  );
}

const marigoldCss = `
.ps-design-marigold{ font-family:'Cormorant Garamond', serif; }
.ps-design-marigold .ps-pattern{ background-image: radial-gradient(circle, color-mix(in srgb, var(--g) 35%, transparent) 2px, transparent 2.5px), radial-gradient(circle, color-mix(in srgb, #BE185D 22%, transparent) 1.5px, transparent 2px); background-size:26px 26px, 26px 26px; background-position:0 0, 13px 13px; opacity:.6; }
.ps-design-marigold .ps-card{ border-radius:18px; border:2px solid var(--g); }
.ps-design-marigold .ps-btn{ background: linear-gradient(135deg, #EA580C, #BE185D); border:none; }
.mg-hero{ overflow:hidden; margin:-24px -16px 0; padding-top:0;
  background: radial-gradient(circle at 50% 30%, #DB2777, #9D174D 55%, #701A3E); }
.mg-garland{ display:block; width:100%; height:150px; }
.mg-string{ animation: mg-sway 3.2s ease-in-out infinite alternate; }
@keyframes mg-sway{ from{ transform:rotate(-2.5deg); } to{ transform:rotate(2.5deg); } }
.mg-ring{ position:relative; width:190px; height:190px; border-radius:50%; padding:10px;
  background: repeating-conic-gradient(#F59E0B 0 10deg, #EA580C 10deg 20deg, #FBBF24 20deg 30deg); box-shadow:0 0 0 4px #FDE68A, 0 12px 30px rgba(0,0,0,.35); }
.mg-ring-img{ width:100%; height:100%; border-radius:50%; object-fit:cover; border:4px solid #FFF7ED; background:#BE185D; }
.mg-names{ font-family:'Playfair Display', serif; font-style:italic; font-size:clamp(40px, 11vw, 56px); line-height:1.05; color:#FFF7ED; text-shadow:0 3px 0 rgba(0,0,0,.18); }
.mg-amp{ font-family:'Great Vibes', cursive; font-style:normal; color:#FDE68A; }
.mg-date{ display:inline-block; padding:8px 20px; border-radius:999px; background:#FDE68A; color:#7C1D12; font-family:'Outfit', sans-serif; font-weight:600; font-size:12px; letter-spacing:.22em; text-transform:uppercase; }
.mg-band{ height:18px; background: repeating-linear-gradient(90deg, #F59E0B 0 18px, #15803D 18px 36px, #BE185D 36px 54px, #7E22CE 54px 72px); }
.mg-dots{ width:120px; height:10px; background: radial-gradient(circle, #EA580C 4px, transparent 4.5px) 0 0/20px 10px repeat-x; }
.mg-title{ font-family:'Playfair Display', serif; font-style:italic; color:#9D174D; }
.mg-story{ position:relative; overflow:hidden; text-align:center; padding:120px 22px 28px; border-radius:22px; background:#FFF7ED; border:2px solid var(--g); }
.mg-story-garland{ position:absolute; left:0; top:0; height:110px; }
.mg-quote{ font-family:'Great Vibes', cursive; font-size:32px; line-height:1.2; color:#BE185D; }
.mg-tile{ display:flex; flex-direction:column; align-items:center; gap:4px; width:100%; padding:22px 18px; border-radius:22px; text-align:center;
  background:#fff; border:2px solid var(--c); box-shadow: 6px 6px 0 color-mix(in srgb, var(--c) 30%, transparent); }
.mg-tile-closed{ cursor:pointer; background: color-mix(in srgb, var(--c) 10%, #fff); }
.mg-rangoli{ width:52px; height:52px; animation: mg-spin 16s linear infinite; }
@keyframes mg-spin{ to{ transform:rotate(360deg); } }
.mg-tile-name{ font-family:'Playfair Display', serif; font-style:italic; font-size:26px; color:var(--c); }
.mg-when{ font-family:'Outfit', sans-serif; font-size:12px; letter-spacing:.18em; text-transform:uppercase; font-weight:600; color:#7C1D12; }
.mg-photo{ overflow:hidden; aspect-ratio:3/4; border-radius:16px; border:5px solid var(--c); box-shadow: 0 10px 20px rgba(0,0,0,.12); }
.mg-photo img{ width:100%; height:100%; object-fit:cover; }
.mg-closing{ display:inline-block; padding:10px 26px; border-radius:999px; color:#fff; background: linear-gradient(135deg, #EA580C, #BE185D); font-family:'Playfair Display', serif; font-style:italic; font-size:20px; }
@media (prefers-reduced-motion: reduce){ .mg-string, .mg-rangoli{ animation:none; } }
`;

// =============================================================================
// Tanjore Gold — temple painting frame
// =============================================================================
function Gems({ n = 9 }) {
  const colors = ["#B91C1C", "#047857", "#B91C1C", "#1D4ED8"];
  return <div className="tj-gems">{Array.from({ length: n }, (_, i) => <span key={i} style={{ background: `radial-gradient(circle at 35% 30%, #fff8, ${colors[i % 4]} 60%)` }} />)}</div>;
}
const Pillar = ({ side }) => (
  <svg viewBox="0 0 24 300" className={`tj-pillar tj-pillar-${side}`} preserveAspectRatio="none" aria-hidden>
    <rect x="6" y="20" width="12" height="260" fill="url(#tjg)" />
    <rect x="2" y="8" width="20" height="14" fill="url(#tjg)" /><rect x="2" y="278" width="20" height="14" fill="url(#tjg)" />
    {[60, 120, 180, 240].map((y) => <rect key={y} x="4" y={y} width="16" height="6" fill="#8A6114" />)}
    <defs><linearGradient id="tjg" x1="0" x2="1"><stop offset="0" stopColor="#8A6114" /><stop offset=".45" stopColor="#F6E27A" /><stop offset="1" stopColor="#9C7417" /></linearGradient></defs>
  </svg>
);

function TjHead({ eyebrow, title, hint }) {
  return (
    <div className="mb-8 text-center">
      <div className="ps-eyebrow">{eyebrow}</div>
      <h2 className="tj-title mt-2 text-[30px] sm:text-4xl">{title}</h2>
      <Gems n={5} />
      {hint && <div className="mt-2 text-sm italic" style={{ color: "var(--pd)" }}>{hint}</div>}
    </div>
  );
}

function TjHero({ w }) {
  const [a, b] = both(w);
  return (
    <section className="tj-frame">
      <div className="tj-inner relative text-center">
        <Pillar side="l" /><Pillar side="r" />
        <div className="tj-crown mx-auto" />
        <div className="tj-invocation">{w.invocation}</div>
        <div className="tj-arch mx-auto mt-3">
          <HeroPhoto w={w} className="h-full w-full object-cover" />
        </div>
        <Gems n={9} />
        {w.blessing_line && <p className="mx-auto mt-3 max-w-[280px] text-[15px] leading-snug">{w.blessing_line}</p>}
        <h1 className="tj-names mt-3">{w.bride || a}</h1>
        <div className="tj-weds">weds</div>
        <h1 className="tj-names">{w.groom || b}</h1>
        <div className="tj-date mx-auto mt-4">{w.hidden_date ? "Scratch below for the Muhurtham" : w.date_line}</div>
        {w.time_line && <div className="mt-2 font-semibold" style={{ color: "var(--p)" }}>{w.time_line}</div>}
        {w.extra_line && <div className="text-sm opacity-80">{w.extra_line}</div>}
        {w.place_line && <div className="mt-1 pb-6 text-[15px]">{w.place_line}</div>}
      </div>
    </section>
  );
}

function TjStory({ w }) {
  if (!w.story_title && !w.story_text) return null;
  return (
    <section className="mt-16">
      <TjHead eyebrow="Sacred union" title={w.story_title || "Kalyanam"} />
      <div className="tj-leaf">
        <span className="tj-hole" /><span className="tj-hole tj-hole-r" />
        {w.story_quote && <p className="tj-quote">{w.story_quote}</p>}
        {w.story_text && <p className="mt-3 text-[16px] leading-relaxed">{w.story_text}</p>}
      </div>
    </section>
  );
}

function TjEvents({ w, revealAll }) {
  const list = eventsOf(w);
  const r = useReveal(w, revealAll);
  if (!list.length) return null;
  return (
    <section className="mt-16">
      <TjHead eyebrow="Auspicious occasions" title="Celebrations" hint={r.can ? "Tap the gold leaf to reveal" : ""} />
      <div className="grid gap-5">
        {list.map((e) => (
          <div key={e.id} className="tj-panel">
            {r.hidden(e) ? (
              <button onClick={() => r.show(e)} className="tj-panel-body tj-closed" data-testid="tanjore-reveal">
                <span className="tj-title text-2xl">{e.name}</span>
                <span className="mt-1 text-xs uppercase tracking-[0.25em]">✦ tap to reveal ✦</span>
              </button>
            ) : (
              <div className="tj-panel-body ps-pop">
                <div className="tj-title text-2xl">{e.name}</div>
                {when(e) && <div className="tj-when mt-1">{when(e)}</div>}
                {e.venue && <div className="mt-2 flex items-center justify-center gap-1.5 text-[15px]"><MapPin className="h-4 w-4" style={{ color: "var(--p)" }} />{e.venue}</div>}
                {e.note && <div className="mt-1 text-[15px] italic opacity-75">{e.note}</div>}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

function TjGallery({ images, onOpen }) {
  const list = photos(images);
  if (!list.length) return null;
  return (
    <section className="mt-16">
      <TjHead eyebrow="Divine moments" title="Gallery" />
      <div className="grid grid-cols-2 gap-5">
        {list.map((src, i) => (
          <button key={`${src}-${i}`} onClick={() => onOpen(src)} className="tj-photo"><img src={fileUrl(src)} alt="" loading="lazy" /></button>
        ))}
      </div>
    </section>
  );
}

function TjBlessings({ w }) {
  return (
    <section className="mt-16 text-center">
      <TjHead eyebrow="Aashirvadam" title="With Blessings" />
      {w.blessings_text && <p className="mx-auto max-w-md text-lg italic leading-relaxed">{w.blessings_text}</p>}
      {w.family && <p className="mt-4 font-semibold" style={{ color: "var(--p)" }}>{w.family}</p>}
      {w.closing && <div className="tj-date mx-auto mt-6">{w.closing}</div>}
    </section>
  );
}

const GOLD_LEAF = "linear-gradient(135deg, #8A6114 0%, #F6E27A 18%, #C9A23F 35%, #FFF1B8 50%, #B8892A 68%, #F6E27A 84%, #8A6114 100%)";
const tanjoreCss = `
.ps-design-tanjore{ font-family:'Cormorant Garamond', serif; }
.ps-design-tanjore .ps-pattern{ background-image: radial-gradient(circle at 50% 50%, color-mix(in srgb, var(--g) 30%, transparent) 1.5px, transparent 2px); background-size:18px 18px; opacity:.5; }
.ps-design-tanjore .ps-card{ border-radius:4px; border:3px solid transparent; background: linear-gradient(#fff,#fff) padding-box, ${GOLD_LEAF} border-box; }
.ps-design-tanjore .ps-btn{ border-radius:4px; font-family:'Marcellus', serif; }
.tj-title{ font-family:'Marcellus', serif; color:var(--p); }
.tj-frame{ padding:12px; background:${GOLD_LEAF}; box-shadow: 0 14px 34px rgba(80,40,0,.3), inset 0 0 0 2px #8A6114; border-radius:6px; }
.tj-inner{ overflow:hidden; padding:24px 34px 10px; border-radius:3px; box-shadow: inset 0 0 0 2px #8A6114, inset 0 0 0 6px #F6E27A, inset 0 0 0 8px #8A6114;
  background: radial-gradient(ellipse at 50% 30%, #fff8e6, var(--paper) 60%), var(--paper); color:var(--ink); }
.tj-pillar{ position:absolute; top:10px; bottom:10px; width:22px; height:calc(100% - 20px); }
.tj-pillar-l{ left:8px; } .tj-pillar-r{ right:8px; }
.tj-crown{ width:120px; height:34px; background:${GOLD_LEAF}; clip-path: polygon(0 100%, 8% 55%, 18% 80%, 30% 30%, 42% 70%, 50% 0, 58% 70%, 70% 30%, 82% 80%, 92% 55%, 100% 100%); }
.tj-invocation{ margin-top:8px; font-family:'Marcellus', serif; font-size:13px; letter-spacing:.24em; text-transform:uppercase; color:var(--p); }
.tj-arch{ width:82%; aspect-ratio:4/5; overflow:hidden; border-radius:999px 999px 6px 6px; border:6px solid transparent;
  background: linear-gradient(var(--p), var(--pd)) padding-box, ${GOLD_LEAF} border-box; box-shadow: 0 0 0 3px #8A6114, 0 10px 24px rgba(0,0,0,.2); }
.tj-gems{ display:flex; justify-content:center; gap:7px; margin:12px auto 0; }
.tj-gems span{ width:11px; height:11px; border-radius:50%; box-shadow: 0 0 0 2px #C9A23F, 0 1px 3px rgba(0,0,0,.4); }
.tj-names{ font-family:'Marcellus', serif; font-size:clamp(26px, 7.5vw, 34px); line-height:1.15; color:var(--p); }
.tj-weds{ font-family:'Great Vibes', cursive; font-size:30px; color:#9C7417; line-height:1.1; }
.tj-date{ display:inline-block; padding:8px 16px; background:${GOLD_LEAF}; color:#3B1D12; font-family:'Marcellus', serif; font-size:12px; letter-spacing:.08em; text-transform:uppercase; box-shadow: inset 0 0 0 1px #8A6114; }
.tj-leaf{ position:relative; padding:26px 46px; text-align:center; border-radius:60px / 18px; color:#4A2C10;
  background: repeating-linear-gradient(0deg, transparent 0 22px, rgba(120,80,20,.12) 22px 23px), linear-gradient(90deg, #E6C98E, #F3DFAE 20% 80%, #E6C98E); box-shadow: 0 8px 18px rgba(80,40,0,.2); }
.tj-hole{ position:absolute; left:22px; top:50%; width:10px; height:10px; border-radius:50%; background:#6B4416; transform:translateY(-50%); } .tj-hole-r{ left:auto; right:22px; }
.tj-quote{ font-family:'Marcellus', serif; font-size:22px; color:var(--p); }
.tj-panel{ padding:6px; background:${GOLD_LEAF}; box-shadow: inset 0 0 0 1px #8A6114, 0 8px 18px rgba(80,40,0,.18); }
.tj-panel-body{ display:flex; flex-direction:column; align-items:center; width:100%; text-align:center; padding:20px 16px; background:var(--paper); box-shadow: inset 0 0 0 1px #8A6114; }
.tj-closed{ cursor:pointer; background:${GOLD_LEAF}; color:#3B1D12; }
.tj-when{ font-family:'Marcellus', serif; font-size:13px; letter-spacing:.12em; text-transform:uppercase; color:#9C7417; }
.tj-photo{ aspect-ratio:3/4; padding:6px; background:${GOLD_LEAF}; border-radius:999px 999px 4px 4px; box-shadow:0 8px 16px rgba(80,40,0,.2); }
.tj-photo img{ width:100%; height:100%; object-fit:cover; border-radius:999px 999px 2px 2px; }
`;

// =============================================================================
// Love Story — photo-led
// =============================================================================
function FilmStrip({ images }) {
  const list = photos(images);
  if (!list.length) return null;
  const loop = [...list, ...list, ...list];
  return (
    <div className="ls-film" aria-hidden>
      <div className="ls-film-track">{loop.map((src, i) => <img key={i} src={fileUrl(src)} alt="" />)}</div>
    </div>
  );
}

function LsHead({ eyebrow, title, hint }) {
  return (
    <div className="mb-8 text-center">
      <div className="ls-eyebrow">{eyebrow}</div>
      <h2 className="ls-title mt-1 text-[40px] sm:text-5xl">{title}</h2>
      {hint && <div className="mt-1 text-sm italic opacity-70">{hint}</div>}
    </div>
  );
}

function LsHero({ w }) {
  const [a, b] = both(w);
  const stamp = (() => {
    const d = w.countdown_at ? new Date(w.countdown_at) : null;
    if (!d || Number.isNaN(d.getTime()) || w.hidden_date) return "";
    return `${String(d.getDate()).padStart(2, "0")} ${String(d.getMonth() + 1).padStart(2, "0")} '${String(d.getFullYear()).slice(2)}`;
  })();
  return (
    <section className="ls-hero text-center">
      <FilmStrip images={w.gallery} />
      <div className="ls-eyebrow mt-6">{w.invocation}</div>
      <div className="ls-polaroid mx-auto mt-5">
        <span className="ls-tape" />
        <div className="relative aspect-[4/5] overflow-hidden bg-stone-200">
          <HeroPhoto w={w} className="h-full w-full object-cover" />
          {stamp && <span className="ls-stamp">{stamp}</span>}
        </div>
        <div className="ls-hand mt-3">{a} &amp; {b}</div>
      </div>
      {w.blessing_line && <p className="mx-auto mt-7 max-w-[300px] text-[16px] leading-snug">{w.blessing_line}</p>}
      <div className="ls-names mt-2">{w.bride} <span className="ls-amp">&amp;</span> {w.groom}</div>
      <div className="ls-date mt-4">{w.hidden_date ? "Scratch below for our date" : w.date_line}</div>
      {w.time_line && <div className="mt-2 italic opacity-80">{w.time_line}</div>}
      {w.place_line && <div className="mt-1 text-[15px] opacity-80">{w.place_line}</div>}
    </section>
  );
}

function LsStory({ w }) {
  if (!w.story_title && !w.story_text) return null;
  // Each sentence of the story becomes a step on the timeline.
  const steps = (w.story_text || "").split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter(Boolean);
  return (
    <section className="mt-16">
      <LsHead eyebrow="Our love story" title={w.story_title || "How it began"} />
      {w.story_quote && <p className="ls-hand mx-auto max-w-md text-center text-[28px]">“{w.story_quote}”</p>}
      <ol className="ls-timeline mt-8">
        {steps.map((s, i) => (
          <li key={i}><span className="ls-dot">{i === steps.length - 1 ? "♥" : i + 1}</span><p>{s}</p></li>
        ))}
      </ol>
    </section>
  );
}

function LsEvents({ w, revealAll }) {
  const list = eventsOf(w);
  const r = useReveal(w, revealAll);
  if (!list.length) return null;
  return (
    <section className="mt-16">
      <LsHead eyebrow="Your tickets" title="The Big Days" hint={r.can ? "Tap a ticket to tear it open" : ""} />
      <div className="grid gap-5">
        {list.map((e, i) => (
          <div key={e.id} className="ls-ticket">
            <div className="ls-stub"><span>ADMIT</span><b>{String(i + 1).padStart(2, "0")}</b><span>ALL</span></div>
            {r.hidden(e) ? (
              <button onClick={() => r.show(e)} className="ls-ticket-body ls-closed" data-testid="lovestory-reveal">
                <span className="ls-ticket-name">{e.name}</span>
                <span className="text-xs uppercase tracking-[0.25em] opacity-70">tap to tear open</span>
              </button>
            ) : (
              <div className="ls-ticket-body ps-pop">
                <div className="ls-ticket-name">{e.name}</div>
                {when(e) && <div className="ls-date mt-1 !text-[11px]">{when(e)}</div>}
                {e.venue && <div className="mt-1 flex items-center gap-1.5 text-[15px]"><MapPin className="h-4 w-4" style={{ color: "var(--p)" }} />{e.venue}</div>}
                {e.note && <div className="mt-1 text-[14px] italic opacity-70">{e.note}</div>}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

function LsGallery({ images, onOpen }) {
  const list = photos(images);
  if (!list.length) return null;
  return (
    <section className="mt-16">
      <LsHead eyebrow="Scrapbook" title="Little moments" />
      <div className="ls-board">
        {list.map((src, i) => (
          <button key={`${src}-${i}`} onClick={() => onOpen(src)} className="ls-snap" style={{ transform: `rotate(${[-4, 3, -2, 5, -3, 2][i % 6]}deg)` }}>
            <span className="ls-tape" />
            <img src={fileUrl(src)} alt="" loading="lazy" />
          </button>
        ))}
      </div>
    </section>
  );
}

function LsBlessings({ w }) {
  return (
    <section className="mt-16">
      <div className="ls-note mx-auto">
        <span className="ls-tape" />
        <div className="ls-hand text-[30px]">With love,</div>
        {w.blessings_text && <p className="mt-2 text-[17px] leading-relaxed">{w.blessings_text}</p>}
        {w.family && <p className="mt-3 opacity-75">{w.family}</p>}
        <div className="ls-hand mt-4 text-right text-[34px]">— {both(w).join(" & ")}</div>
      </div>
      {w.closing && <div className="ls-date mt-8 text-center">{w.closing}</div>}
    </section>
  );
}

const loveCss = `
.ps-design-lovestory{ font-family:'Cormorant Garamond', serif; }
.ps-design-lovestory .ps-pattern{ background-image: linear-gradient(color-mix(in srgb, var(--g) 14%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in srgb, var(--g) 14%, transparent) 1px, transparent 1px); background-size:28px 28px; opacity:.6; }
.ps-design-lovestory .ps-card{ border-radius:6px; box-shadow: 0 10px 24px rgba(60,30,20,.12); }
.ps-design-lovestory .ps-btn{ border-radius:6px; }
.ls-eyebrow{ font-family:'Outfit', sans-serif; font-size:11px; letter-spacing:.35em; text-transform:uppercase; color:var(--p); font-weight:600; }
.ls-title{ font-family:'Dancing Script', cursive; color:var(--p); line-height:1; }
.ls-hand{ font-family:'Dancing Script', cursive; font-size:32px; color:var(--pd); line-height:1.15; }
.ls-film{ overflow:hidden; margin:-24px -16px 0; padding:14px 0; background:#1A1514;
  background-image: radial-gradient(circle, #FEFAE0 3px, transparent 3.5px), radial-gradient(circle, #FEFAE0 3px, transparent 3.5px);
  background-size:18px 18px; background-position:0 2px, 0 calc(100% + 7px); background-repeat:repeat-x; }
.ls-film-track{ display:flex; gap:8px; width:max-content; animation: ls-roll 40s linear infinite; }
.ls-film-track img{ width:110px; height:78px; object-fit:cover; border-radius:3px; filter:sepia(.25) saturate(1.1); }
@keyframes ls-roll{ to{ transform:translateX(-33.33%); } }
.ls-polaroid{ position:relative; width:min(80%, 300px); padding:12px 12px 16px; background:#fff; box-shadow: 0 18px 36px rgba(60,30,20,.25); transform:rotate(-2.5deg); }
.ls-tape{ position:absolute; left:50%; top:-12px; width:96px; height:26px; transform:translateX(-50%) rotate(-3deg); z-index:2;
  background: color-mix(in srgb, var(--gl) 80%, transparent); box-shadow:0 1px 2px rgba(0,0,0,.1); }
.ls-stamp{ position:absolute; right:10px; bottom:10px; font-family:'Outfit', monospace; font-weight:600; font-size:17px; letter-spacing:.08em; color:#FF8A1E; text-shadow:0 0 6px rgba(255,120,0,.6); }
.ls-names{ font-family:'Playfair Display', serif; font-size:clamp(24px, 7vw, 32px); color:var(--ink); }
.ls-amp{ font-family:'Dancing Script', cursive; color:var(--p); }
.ls-date{ font-family:'Outfit', sans-serif; font-size:12px; letter-spacing:.28em; text-transform:uppercase; color:var(--p); font-weight:600; }
.ls-timeline{ position:relative; display:grid; gap:22px; padding-left:46px; }
.ls-timeline::before{ content:""; position:absolute; left:17px; top:6px; bottom:6px; border-left:2px dashed color-mix(in srgb, var(--p) 45%, transparent); }
.ls-timeline li{ position:relative; } .ls-timeline p{ font-size:17px; line-height:1.6; }
.ls-dot{ position:absolute; left:-46px; top:0; width:36px; height:36px; border-radius:50%; display:flex; align-items:center; justify-content:center;
  background:var(--p); color:#fff; font-family:'Outfit', sans-serif; font-weight:600; font-size:14px; box-shadow:0 0 0 4px var(--paper), 0 0 0 5px color-mix(in srgb, var(--p) 40%, transparent); }
.ls-ticket{ display:flex; filter: drop-shadow(0 8px 14px rgba(60,30,20,.15)); }
.ls-stub{ width:64px; flex:none; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:2px; padding:10px 4px; color:#fff; background:var(--p);
  border-radius:10px 0 0 10px; border-right:2px dashed var(--paper); font-family:'Outfit', sans-serif; font-size:9px; letter-spacing:.2em; }
.ls-stub b{ font-size:22px; letter-spacing:0; }
.ls-ticket-body{ flex:1; display:flex; flex-direction:column; align-items:flex-start; text-align:left; padding:16px 18px; background:#fff; border-radius:0 10px 10px 0;
  -webkit-mask: radial-gradient(circle 9px at 0 50%, transparent 98%, #000) ; mask: radial-gradient(circle 9px at 0 50%, transparent 98%, #000); }
.ls-closed{ cursor:pointer; background: repeating-linear-gradient(-45deg, #fff 0 10px, color-mix(in srgb, var(--gl) 55%, #fff) 10px 20px); }
.ls-ticket-name{ font-family:'Playfair Display', serif; font-size:23px; color:var(--pd); }
.ls-board{ display:grid; grid-template-columns:1fr 1fr; gap:22px 16px; padding:8px; }
.ls-snap{ position:relative; padding:8px 8px 26px; background:#fff; box-shadow:0 10px 20px rgba(60,30,20,.18); transition: transform .3s ease; }
.ls-snap:hover{ transform:rotate(0deg) scale(1.03) !important; }
.ls-snap img{ width:100%; aspect-ratio:1; object-fit:cover; }
.ls-snap .ls-tape{ width:60px; height:20px; top:-9px; }
.ls-note{ position:relative; max-width:440px; padding:30px 26px 24px; background:#FFFDF4; box-shadow:0 12px 26px rgba(60,30,20,.15); transform:rotate(1deg);
  background-image: repeating-linear-gradient(180deg, transparent 0 31px, color-mix(in srgb, var(--p) 18%, transparent) 31px 32px); }
@media (prefers-reduced-motion: reduce){ .ls-film-track{ animation:none; } }
`;

// =============================================================================
const design = (id, label, defaultTheme, parts, css, extra = {}) => ({ id, label, defaultTheme, css, ...parts, ...extra });

export const midnight = design("midnight", "Midnight Gold", "emeraldnoir",
  { Hero: MnHero, Story: MnStory, Events: MnEvents, Gallery: MnGallery, Blessings: MnBlessings, SectionHead: MnHead }, midnightCss, { dark: true });
export const marigold = design("marigold", "Marigold Mela", "marigold",
  { Hero: MgHero, Story: MgStory, Events: MgEvents, Gallery: MgGallery, Blessings: MgBlessings, SectionHead: MgHead }, marigoldCss);
export const tanjore = design("tanjore", "Tanjore Gold", "tanjore",
  { Hero: TjHero, Story: TjStory, Events: TjEvents, Gallery: TjGallery, Blessings: TjBlessings, SectionHead: TjHead }, tanjoreCss);
export const lovestory = design("lovestory", "Love Story", "film",
  { Hero: LsHero, Story: LsStory, Events: LsEvents, Gallery: LsGallery, Blessings: LsBlessings, SectionHead: LsHead }, loveCss);
