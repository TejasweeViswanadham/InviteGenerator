// "Temple Heritage" premium design: South Indian temple look — gopuram over
// the deity artwork in a temple arch, brass-lamp timeline, sloka-style story,
// temple-pillar gallery frames, kolam borders and brass bells.
import { useState } from "react";
import { MapPin } from "lucide-react";
import { fileUrl } from "@/lib/templates";
import { firstName, parseWhen, placeShort, shortDate } from "@/components/premium/helpers";

function Gopuram({ width = 220 }) {
  // Stepped temple tower with kalasams on top, drawn in the theme's gold.
  const tiers = [
    [20, 180, 30], [34, 166, 30], [48, 152, 28], [62, 138, 26], [76, 124, 24],
  ];
  let y = 170;
  return (
    <svg viewBox="0 0 200 200" width={width} height={width} aria-hidden className="tp-gopuram">
      {tiers.map(([x1, x2, h], i) => {
        y -= h;
        const top = y;
        const win = Array.from({ length: Math.max(1, 5 - i) }, (_, k) => {
          const n = Math.max(1, 5 - i);
          const cx = x1 + ((x2 - x1) / (n + 1)) * (k + 1);
          return <path key={k} d={`M${cx - 4} ${top + h - 4} v-${h * 0.45} q4 -6 8 0 v${h * 0.45}z`} fill="var(--pd)" opacity=".55" />;
        });
        return (
          <g key={i}>
            <path d={`M${x1} ${top + h} L${x1 + 6} ${top} L${x2 - 6} ${top} L${x2} ${top + h}Z`} fill="var(--g)" stroke="var(--gl)" strokeWidth="1" />
            <line x1={x1 + 2} y1={top + 3} x2={x2 - 2} y2={top + 3} stroke="var(--gl)" strokeWidth="1.2" />
            {win}
          </g>
        );
      })}
      <path d={`M84 ${y} Q100 ${y - 22} 116 ${y}Z`} fill="var(--g)" stroke="var(--gl)" strokeWidth="1" />
      {[90, 100, 110].map((x) => (
        <g key={x}>
          <line x1={x} y1={y - 10} x2={x} y2={y - 22} stroke="var(--gl)" strokeWidth="1.4" />
          <circle cx={x} cy={y - 24} r="3" fill="var(--gl)" />
        </g>
      ))}
      <rect x="14" y="170" width="172" height="10" fill="var(--g)" />
    </svg>
  );
}

function Bell({ side }) {
  return (
    <div className={`tp-bell tp-bell-${side}`} aria-hidden>
      <span className="tp-bell-chain" />
      <span className="tp-bell-body" />
    </div>
  );
}

function Diya({ size = 26 }) {
  return (
    <svg viewBox="0 0 40 30" width={size} height={size * 0.75} aria-hidden>
      <path d="M20 2 C24 8 24 13 20 16 C16 13 16 8 20 2Z" fill="#FFB627" />
      <path d="M20 7 C22 10 22 13 20 15 C18 13 18 10 20 7Z" fill="#FFF3B0" />
      <path d="M3 17 Q20 22 37 17 Q33 29 20 29 Q7 29 3 17Z" fill="var(--g)" />
    </svg>
  );
}

function KolamBorder() {
  return <div className="tp-kolam" aria-hidden />;
}

function SectionHead({ eyebrow, title, hint }) {
  return (
    <div className="mb-7 text-center">
      <div className="flex items-center justify-center gap-2"><Diya size={22} /><span className="ps-eyebrow">{eyebrow}</span><Diya size={22} /></div>
      <h2 className="tp-title mt-2 text-3xl sm:text-4xl">{title}</h2>
      {hint && <div className="mt-2 text-sm italic" style={{ color: "var(--g)" }}>✦ {hint} ✦</div>}
      <div className="tp-dots mx-auto mt-3" />
    </div>
  );
}

function Hero({ w }) {
  return (
    <section className="tp-hero relative overflow-hidden rounded-[22px] text-center shadow-xl">
      <Bell side="l" /><Bell side="r" />
      <div className="relative px-6 pt-6">
        <div className="tp-invocation">{w.invocation}</div>
        <div className="mx-auto -mb-2 mt-2 flex justify-center"><Gopuram width={170} /></div>
        <div className="tp-arch mx-auto">
          {w.hero_image ? (
            <img src={fileUrl(w.hero_image)} alt="" style={{ objectPosition: w.hero_focus || "center top" }} />
          ) : (
            <div className="flex h-full items-center justify-center text-5xl" style={{ color: "var(--gl)" }}>{w.seal_symbol || "ॐ"}</div>
          )}
        </div>
      </div>
      <div className="relative px-6 pb-7 pt-5">
        {w.blessing_line && <p className="mx-auto max-w-sm text-[15px] leading-snug text-white/90">{w.blessing_line}</p>}
        <div className="tp-name mt-4">{w.bride}</div>
        <div className="my-1 text-sm italic" style={{ color: "var(--gl)" }}>✦ weds ✦</div>
        <div className="tp-name">{w.groom}</div>
        <div className="tp-plaque mx-auto mt-6">
          {w.date_line && <div className="tp-plaque-date">{w.date_line}</div>}
          {w.hidden_date && <div className="tp-plaque-date">✦ Scratch below to reveal the date ✦</div>}
          {w.time_line && <div className="mt-1 text-[15px] italic">{w.time_line}</div>}
          {w.extra_line && <div className="tp-plaque-extra mt-1">{w.extra_line}</div>}
        </div>
        {w.place_line && <div className="mt-4 text-sm text-white/90">{w.place_line}</div>}
      </div>
      <KolamBorder />
    </section>
  );
}

function Story({ w }) {
  if (!w.story_title && !w.story_text) return null;
  return (
    <section className="mt-16">
      <SectionHead eyebrow="Shubha Sandesham" title={w.story_title || "A Sacred Union"} />
      <div className="tp-sloka px-6 py-8 text-center">
        <div className="tp-lotus mx-auto" aria-hidden />
        {w.story_quote && <p className="tp-title mt-4 text-xl">॥ {w.story_quote} ॥</p>}
        {w.story_text && <p className="mx-auto mt-4 max-w-md text-[17px] leading-relaxed">{w.story_text}</p>}
      </div>
    </section>
  );
}

function Events({ w, revealAll }) {
  const events = (w.events || []).filter((e) => e.name);
  const [revealed, setRevealed] = useState({});
  if (!events.length) return null;
  const canReveal = w.reveal_events && !revealAll;
  return (
    <section className="mt-16">
      <SectionHead eyebrow="Muhurthams" title="Wedding Rituals" hint={canReveal ? "Tap each lamp to reveal the ritual" : ""} />
      <ol className="tp-timeline">
        {events.map((e, i) => {
          const hidden = canReveal && !revealed[e.id];
          return (
            <li key={e.id} className="tp-step">
              <span className="tp-node"><Diya size={28} /></span>
              {hidden ? (
                <button onClick={() => setRevealed((r) => ({ ...r, [e.id]: true }))} className="tp-event tp-event-hidden" data-testid="temple-reveal">
                  <span className="ps-eyebrow">Ritual {i + 1}</span>
                  <span className="tp-title mt-1 text-xl">{e.name}</span>
                  <span className="mt-2 text-sm italic opacity-70">✦ tap to light the lamp ✦</span>
                </button>
              ) : (
                <div className="tp-event ps-pop">
                  <span className="ps-eyebrow">Ritual {i + 1}</span>
                  <div className="tp-title mt-1 text-2xl">{e.name}</div>
                  {(e.date || e.time) && <div className="tp-when mt-2">{[e.date, e.time].filter(Boolean).join(" · ")}</div>}
                  {e.venue && (
                    <div className="mt-2 flex items-start gap-1.5 text-[15px]">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0" style={{ color: "var(--p)" }} /> {e.venue}
                    </div>
                  )}
                  {e.note && <div className="mt-2 text-[15px] italic opacity-75">{e.note}</div>}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function Gallery({ images, onOpen }) {
  const list = images.filter(Boolean);
  if (!list.length) return null;
  return (
    <section className="mt-16">
      <SectionHead eyebrow="Divine moments" title="Gallery" />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {list.map((src, i) => (
          <button key={`${src}-${i}`} onClick={() => onOpen(src)} className="tp-pillar">
            <img src={fileUrl(src)} alt="" loading="lazy" />
          </button>
        ))}
      </div>
    </section>
  );
}

function Blessings({ w }) {
  return (
    <section className="mt-16 text-center">
      <svg viewBox="0 0 80 80" width="70" height="70" className="mx-auto" aria-hidden>
        {[-60, -30, 0, 30, 60].map((a) => (
          <path key={a} d="M40 30 Q46 14 40 2 Q34 14 40 30Z" fill="#4F8A3A" transform={`rotate(${a} 40 30)`} />
        ))}
        <circle cx="40" cy="26" r="11" fill="#8B5A2B" />
        <path d="M24 38 L56 38 L60 44 Q74 52 70 64 Q64 76 40 77 Q16 76 10 64 Q6 52 20 44Z" fill="var(--g)" />
        <path d="M14 56 Q40 64 66 56" fill="none" stroke="var(--p)" strokeWidth="3" />
      </svg>
      <div className="mt-4"><SectionHead eyebrow="Ashirvadam" title="Family Blessings" /></div>
      {w.blessings_text && <p className="mx-auto max-w-md text-lg italic leading-relaxed">{w.blessings_text}</p>}
      {w.family && <p className="mt-4 text-[15px] opacity-80">{w.family}</p>}
      <div className="tp-when mt-5">{firstName(w.bride)} ✦ {firstName(w.groom)}</div>
      <div className="mt-2 text-xs uppercase tracking-[0.3em]" style={{ color: "var(--g)" }}>
        {[w.hidden_date ? "" : shortDate(w.countdown_at), placeShort(w)].filter(Boolean).join(" · ")}
      </div>
      {w.closing && <div className="tp-ribbon mx-auto mt-8">{w.closing}</div>}
      <div className="mt-8"><KolamBorder /></div>
    </section>
  );
}

const KOLAM_SVG = encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='40' height='20' viewBox='0 0 40 20'><g fill='none' stroke='#F3D27A' stroke-width='1.2'><path d='M0 10 Q10 0 20 10 Q30 20 40 10'/><path d='M0 10 Q10 20 20 10 Q30 0 40 10'/></g><g fill='#F3D27A'><circle cx='10' cy='10' r='1.6'/><circle cx='30' cy='10' r='1.6'/></g></svg>`
);

const css = `
.ps-design-temple{ font-family:'Cormorant Garamond', serif; }
.ps-design-temple .ps-pattern{ background-image: radial-gradient(circle, color-mix(in srgb, var(--g) 35%, transparent) 1.3px, transparent 1.6px); background-size:26px 26px; opacity:.5; }
.ps-design-temple .ps-card{ border-radius:6px; border:1.5px solid var(--g); box-shadow: 0 0 0 4px var(--paper), 0 0 0 5px color-mix(in srgb, var(--g) 45%, transparent), 0 10px 24px rgba(0,0,0,.06); }
.ps-design-temple .ps-btn{ border-radius:8px; font-family:'Marcellus', serif; letter-spacing:.14em; }
.ps-design-temple .ps-script{ font-family:'Marcellus', serif; letter-spacing:.02em; }
.tp-title{ font-family:'Marcellus', 'Tiro Telugu', serif; color:var(--p); }
.tp-invocation{ font-family:'Marcellus', serif; letter-spacing:.2em; font-size:13px; text-transform:uppercase; color:var(--gl); }
.tp-hero{ background: radial-gradient(circle at 50% 22%, var(--p), var(--pd) 75%); color:#fff; border:2px solid var(--g); }
.tp-hero::before{ content:""; position:absolute; inset:8px; border:1px solid color-mix(in srgb, var(--gl) 55%, transparent); border-radius:16px; pointer-events:none; }
.tp-arch{ width:78%; max-width:300px; aspect-ratio:3/4; overflow:hidden; border:4px solid var(--g); border-radius:50% 50% 10px 10px / 34% 34% 10px 10px;
  box-shadow: 0 0 0 6px color-mix(in srgb, var(--gl) 25%, transparent), 0 14px 30px rgba(0,0,0,.35); background:var(--paper); }
.tp-arch img{ width:100%; height:100%; object-fit:cover; }
.tp-name{ font-family:'Marcellus', serif; font-size:34px; line-height:1.1; color:var(--gl); }
.tp-plaque{ display:inline-block; padding:10px 22px; border-radius:6px; background: linear-gradient(180deg, color-mix(in srgb, var(--gl) 30%, transparent), color-mix(in srgb, var(--g) 25%, transparent));
  border:1.5px solid var(--g); }
.tp-plaque-date{ font-family:'Marcellus', serif; letter-spacing:.24em; font-size:13px; text-transform:uppercase; color:var(--gl); }
.tp-plaque-extra{ font-size:12px; letter-spacing:.22em; text-transform:uppercase; color:var(--gl); }
.tp-kolam{ height:22px; background: var(--pd) url("data:image/svg+xml,${KOLAM_SVG}") repeat-x center/40px 20px; border-top:1.5px solid var(--g); }
.tp-bell{ position:absolute; top:0; z-index:2; display:flex; flex-direction:column; align-items:center; animation: tp-swing 3s ease-in-out infinite; transform-origin: top center; }
.tp-bell-l{ left:16px; } .tp-bell-r{ right:16px; animation-delay:.6s; }
.tp-bell-chain{ width:2px; height:46px; background: repeating-linear-gradient(var(--gl) 0 4px, var(--g) 4px 7px); }
.tp-bell-body{ width:22px; height:26px; border-radius:50% 50% 18% 18% / 70% 70% 18% 18%; background: radial-gradient(circle at 35% 30%, var(--gl), var(--g) 60%, #6E4A12); }
@keyframes tp-swing{ 0%,100%{ transform:rotate(-5deg) } 50%{ transform:rotate(5deg) } }
.tp-dots{ width:120px; height:8px; background: radial-gradient(circle, var(--g) 2px, transparent 2.5px) 0 0/15px 8px repeat-x; }
.tp-sloka{ position:relative; background: var(--paper); border:2px solid var(--p); border-radius:4px; box-shadow: inset 0 0 0 6px var(--paper), inset 0 0 0 7px var(--g); }
.tp-lotus{ width:56px; height:30px; background:
  radial-gradient(ellipse 9px 15px at 50% 60%, var(--p) 98%, transparent) ,
  radial-gradient(ellipse 8px 13px at 32% 70%, color-mix(in srgb, var(--p) 75%, white) 98%, transparent),
  radial-gradient(ellipse 8px 13px at 68% 70%, color-mix(in srgb, var(--p) 75%, white) 98%, transparent); }
.tp-timeline{ position:relative; margin-left:14px; padding-left:30px; border-left:2px dashed var(--g); }
.tp-step{ position:relative; margin-bottom:22px; }
.tp-node{ position:absolute; left:-47px; top:14px; width:32px; height:32px; border-radius:50%; background:var(--paper); border:1.5px solid var(--g); display:flex; align-items:center; justify-content:center; }
.tp-event{ display:block; width:100%; text-align:left; background:#fff; border-radius:6px; padding:16px 18px; border:1px solid color-mix(in srgb, var(--g) 50%, transparent);
  border-left:6px solid #4F8A3A; box-shadow: 0 8px 20px rgba(0,0,0,.05); }
.tp-event-hidden{ display:flex; flex-direction:column; background: linear-gradient(135deg, var(--p), var(--pd)); color:#fff; border-left-color: var(--g); cursor:pointer; }
.tp-event-hidden .tp-title{ color:var(--gl); }
.tp-when{ font-family:'Marcellus', serif; font-size:12px; letter-spacing:.22em; text-transform:uppercase; color:var(--g); }
.tp-pillar{ position:relative; overflow:hidden; aspect-ratio:3/4; border-radius:50% 50% 4px 4px / 26% 26% 4px 4px; border:3px solid var(--g);
  box-shadow: 0 0 0 4px var(--paper), 0 0 0 5px color-mix(in srgb, var(--g) 50%, transparent), 0 8px 18px rgba(0,0,0,.12); }
.tp-pillar img{ width:100%; height:100%; object-fit:cover; transition: transform .5s ease; }
.tp-pillar:hover img{ transform:scale(1.05); }
.tp-ribbon{ display:inline-block; padding:8px 26px; font-family:'Marcellus', serif; letter-spacing:.16em; color:var(--gl);
  background:var(--p); clip-path: polygon(0 0, 100% 0, 94% 50%, 100% 100%, 0 100%, 6% 50%); }
@media (prefers-reduced-motion: reduce){ .tp-bell{ animation:none; } }
`;

const temple = { id: "temple", label: "Temple Heritage", Hero, Story, Events, Gallery, Blessings, SectionHead, css, defaultTheme: "kumkum" };
export default temple;
