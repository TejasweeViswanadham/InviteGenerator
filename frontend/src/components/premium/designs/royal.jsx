// "Royal Palace" premium design: Rajasthani palace look — names inside a
// cusped jharokha arch under chhatri domes, firman-style event scrolls with
// wax-seal numbers, royal crest, arched gallery windows. Cinzel + Great Vibes.
import { useState } from "react";
import { MapPin } from "lucide-react";
import { fileUrl } from "@/lib/templates";
import { firstName, placeShort, shortDate } from "@/components/premium/helpers";

// Cusped (multifoil) arch outline used for the hero window and gallery frames.
const ARCH_PATH = "M0 1 L0 0.42 Q0 0.36 0.05 0.34 Q0.06 0.25 0.14 0.22 Q0.17 0.12 0.27 0.1 Q0.34 0.02 0.42 0.04 Q0.5 -0.03 0.58 0.04 Q0.66 0.02 0.73 0.1 Q0.83 0.12 0.86 0.22 Q0.94 0.25 0.95 0.34 Q1 0.36 1 0.42 L1 1 Z";

function Chhatris() {
  return (
    <svg viewBox="0 0 300 70" className="ry-chhatris" aria-hidden>
      {[[40, 0.8], [150, 1.15], [260, 0.8]].map(([x, s]) => (
        <g key={x} transform={`translate(${x} 70) scale(${s})`}>
          <rect x="-22" y="-14" width="44" height="14" fill="var(--g)" />
          <rect x="-26" y="-18" width="52" height="5" fill="var(--gl)" />
          <path d="M-22 -18 Q-22 -46 0 -52 Q22 -46 22 -18Z" fill="var(--g)" stroke="var(--gl)" strokeWidth="1.2" />
          <line x1="0" y1="-52" x2="0" y2="-62" stroke="var(--gl)" strokeWidth="1.6" />
          <circle cx="0" cy="-64" r="2.6" fill="var(--gl)" />
          {[-14, 0, 14].map((cx) => <rect key={cx} x={cx - 3} y="-12" width="6" height="10" rx="3" fill="var(--pd)" />)}
        </g>
      ))}
    </svg>
  );
}

function Crest({ size = 64 }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden>
      <path d="M32 4 L54 14 L50 40 Q44 54 32 60 Q20 54 14 40 L10 14Z" fill="var(--p)" stroke="var(--g)" strokeWidth="2.5" />
      <path d="M32 12 L46 18 L43 38 Q39 48 32 52 Q25 48 21 38 L18 18Z" fill="none" stroke="var(--gl)" strokeWidth="1" />
      <path d="M22 26 l5 -6 l5 6 l5 -6 l5 6 v6 h-20z" fill="var(--gl)" />
      <circle cx="32" cy="42" r="3" fill="var(--gl)" />
    </svg>
  );
}

function Jaali() {
  return <div className="ry-jaali" aria-hidden />;
}

function SectionHead({ eyebrow, title, hint }) {
  return (
    <div className="mb-7 text-center">
      <div className="ps-eyebrow">{eyebrow}</div>
      <h2 className="ry-title mt-2 text-[28px] sm:text-4xl">{title}</h2>
      {hint && <div className="mt-2 text-sm italic" style={{ color: "var(--g)" }}>✦ {hint} ✦</div>}
      <div className="ry-rule mx-auto mt-3"><span /></div>
    </div>
  );
}

function Hero({ w }) {
  const [imgOk, setImgOk] = useState(true);
  return (
    <section className="ry-hero relative overflow-hidden text-center">
      <Chhatris />
      <div className="ry-window mx-auto">
        <svg viewBox="0 0 1 1" preserveAspectRatio="none" className="ry-window-frame" aria-hidden>
          <path d={ARCH_PATH} fill="none" stroke="var(--g)" strokeWidth="0.012" vectorEffect="non-scaling-stroke" />
        </svg>
        <div className="ry-window-inner">
          <div className="ry-invocation">{w.invocation}</div>
          {w.hero_image && imgOk ? (
            <img src={fileUrl(w.hero_image)} alt="" className="ry-hero-img" style={{ objectPosition: w.hero_focus || "center top" }} onError={() => setImgOk(false)} />
          ) : (
            <Crest size={74} />
          )}
          {w.blessing_line && <p className="mx-auto mt-3 max-w-[260px] text-[14px] leading-snug opacity-90">{w.blessing_line}</p>}
          <div className="ry-name mt-3">{firstName(w.bride)}</div>
          <div className="ry-weds">&amp;</div>
          <div className="ry-name">{firstName(w.groom)}</div>
          {(w.bride || "").trim().includes(" ") || (w.groom || "").trim().includes(" ") ? (
            <div className="ry-fullnames">{w.bride} · {w.groom}</div>
          ) : null}
        </div>
      </div>
      <div className="ry-dateband mx-auto">
        {w.date_line && <div>{w.date_line}</div>}
        {w.hidden_date && <div>✦ Scratch below to reveal the date ✦</div>}
        {w.time_line && <div className="mt-1 normal-case italic tracking-normal opacity-90">{w.time_line}</div>}
      </div>
      {w.extra_line && <div className="ry-extra mt-3">{w.extra_line}</div>}
      {w.place_line && <div className="mt-2 pb-2 text-[15px]">{w.place_line}</div>}
      <Jaali />
    </section>
  );
}

function Story({ w }) {
  if (!w.story_title && !w.story_text) return null;
  return (
    <section className="mt-16">
      <SectionHead eyebrow="A royal union" title={w.story_title || "Our Story"} />
      <div className="ry-panel px-6 py-8 text-center">
        <Crest size={46} />
        {w.story_quote && <p className="ry-quote mt-3">“{w.story_quote}”</p>}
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
      <SectionHead eyebrow="The royal itinerary" title="Festivities" hint={canReveal ? "Break each seal to read the firman" : ""} />
      <div className="space-y-7">
        {events.map((e, i) => {
          const hidden = canReveal && !revealed[e.id];
          return (
            <div key={e.id} className="ry-firman">
              <span className="ry-seal">{["I", "II", "III", "IV", "V", "VI", "VII", "VIII"][i] || i + 1}</span>
              {hidden ? (
                <button onClick={() => setRevealed((r) => ({ ...r, [e.id]: true }))} className="ry-firman-body ry-firman-closed" data-testid="royal-reveal">
                  <span className="ry-title text-xl">{e.name}</span>
                  <span className="mt-2 text-sm italic opacity-80">✦ tap to break the seal ✦</span>
                </button>
              ) : (
                <div className="ry-firman-body ps-pop">
                  <div className="ry-title text-2xl">{e.name}</div>
                  {(e.date || e.time) && <div className="ry-when mt-2">{[e.date, e.time].filter(Boolean).join(" · ")}</div>}
                  {e.venue && (
                    <div className="mt-2 flex items-start justify-center gap-1.5 text-[15px]">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0" style={{ color: "var(--p)" }} /> {e.venue}
                    </div>
                  )}
                  {e.note && <div className="mt-2 text-[15px] italic opacity-75">{e.note}</div>}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function Gallery({ images, onOpen }) {
  const list = images.filter(Boolean);
  if (!list.length) return null;
  return (
    <section className="mt-16">
      <SectionHead eyebrow="Through the jharokha" title="Gallery" />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {list.map((src, i) => (
          <button key={`${src}-${i}`} onClick={() => onOpen(src)} className="ry-arched">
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
      <Crest size={70} />
      <div className="mt-4"><SectionHead eyebrow="With warm regards" title="Family Blessings" /></div>
      {w.blessings_text && <p className="mx-auto max-w-md text-lg italic leading-relaxed">{w.blessings_text}</p>}
      {w.family && <p className="mt-4 text-[15px] opacity-80">{w.family}</p>}
      <div className="ry-when mt-5">{firstName(w.bride)} &amp; {firstName(w.groom)}</div>
      <div className="mt-2 text-xs uppercase tracking-[0.3em]" style={{ color: "var(--g)" }}>
        {[w.hidden_date ? "" : shortDate(w.countdown_at), placeShort(w)].filter(Boolean).join(" · ")}
      </div>
      {w.closing && <div className="ry-closing mx-auto mt-8">{w.closing}</div>}
    </section>
  );
}

const JAALI_SVG = encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='28' height='28' viewBox='0 0 28 28'><g fill='none' stroke='#E9C77B' stroke-width='1'><circle cx='14' cy='14' r='9'/><path d='M14 0 L28 14 L14 28 L0 14Z'/></g></svg>`
);

const css = `
.ps-design-royal{ font-family:'Cormorant Garamond', serif; }
.ps-design-royal .ps-pattern{ background-image: url("data:image/svg+xml,${JAALI_SVG}"); background-size:34px 34px; opacity:.16; }
.ps-design-royal .ps-card{ border-radius:2px; border:1px solid var(--g); box-shadow: inset 0 0 0 5px var(--paper), inset 0 0 0 6px color-mix(in srgb, var(--g) 60%, transparent), 0 12px 28px rgba(0,0,0,.08); }
.ps-design-royal .ps-btn{ border-radius:2px; font-family:'Cinzel', serif; letter-spacing:.16em; }
.ps-design-royal .ps-eyebrow{ font-family:'Cinzel', serif; letter-spacing:.3em; }
.ry-title{ font-family:'Cinzel', serif; color:var(--p); letter-spacing:.04em; }
.ry-hero{ background: radial-gradient(ellipse at 50% 30%, var(--p), var(--pd) 80%); color:#FBEFD9; border:2px solid var(--g); border-radius:4px; padding:14px 18px 0; }
.ry-hero::before{ content:""; position:absolute; inset:7px; border:1px solid color-mix(in srgb, var(--gl) 50%, transparent); pointer-events:none; }
.ry-chhatris{ display:block; width:100%; max-width:320px; margin:0 auto -4px; height:auto; }
.ry-window{ position:relative; width:min(88%, 330px); min-height:440px; }
.ry-window-frame{ position:absolute; inset:0; width:100%; height:100%; overflow:visible; }
.ry-window-frame path{ stroke-width:2.5px; filter: drop-shadow(0 0 6px rgba(0,0,0,.35)); }
.ry-window-inner{ position:relative; min-height:440px; padding:78px 9% 30px; display:flex; flex-direction:column; align-items:center; justify-content:flex-start;
  background: radial-gradient(circle at 50% 35%, color-mix(in srgb, var(--paper) 14%, transparent), transparent 70%); }
.ry-invocation{ font-family:'Cinzel', serif; font-size:11px; letter-spacing:.26em; color:var(--gl); margin-bottom:10px; }
.ry-hero-img{ width:58%; aspect-ratio:1; object-fit:cover; border-radius:50%; border:3px solid var(--g); box-shadow:0 0 0 5px color-mix(in srgb, var(--gl) 25%, transparent); }
.ry-fullnames{ font-family:'Cinzel', serif; font-size:11px; letter-spacing:.14em; color:var(--gl); opacity:.85; margin-top:10px; }
.ry-name{ font-family:'Cinzel', serif; font-size:34px; line-height:1.1; color:var(--gl); letter-spacing:.04em; }
.ry-weds{ font-family:'Great Vibes', cursive; font-size:34px; line-height:1; color:var(--gl); }
.ry-dateband{ display:inline-block; margin-top:14px; padding:9px 22px; border-top:1px solid var(--g); border-bottom:1px solid var(--g);
  font-family:'Cinzel', serif; font-size:13px; letter-spacing:.26em; text-transform:uppercase; color:var(--gl); }
.ry-extra{ font-family:'Cinzel', serif; font-size:11px; letter-spacing:.26em; text-transform:uppercase; color:var(--gl); }
.ry-jaali{ height:30px; margin:14px -18px 0; background: var(--pd) url("data:image/svg+xml,${JAALI_SVG}") repeat-x center/28px 28px; border-top:1.5px solid var(--g); }
.ry-rule{ width:150px; height:1px; background: linear-gradient(90deg, transparent, var(--g), transparent); position:relative; }
.ry-rule span{ position:absolute; left:50%; top:50%; width:9px; height:9px; transform:translate(-50%,-50%) rotate(45deg); background:var(--paper); border:1px solid var(--g); }
.ry-panel{ background:#fff; border:1px solid var(--g); box-shadow: inset 0 0 0 6px #fff, inset 0 0 0 7px color-mix(in srgb, var(--g) 60%, transparent); display:flex; flex-direction:column; align-items:center; }
.ry-quote{ font-family:'Great Vibes', cursive; font-size:30px; line-height:1.2; color:var(--p); }
.ry-firman{ position:relative; }
.ry-firman::before, .ry-firman::after{ content:""; position:absolute; left:-6px; right:-6px; height:14px; border-radius:7px;
  background: linear-gradient(180deg, var(--gl), var(--g) 60%, color-mix(in srgb, var(--g) 60%, black)); box-shadow:0 3px 6px rgba(0,0,0,.25); z-index:1; }
.ry-firman::before{ top:-7px; } .ry-firman::after{ bottom:-7px; }
.ry-firman-body{ display:block; width:100%; text-align:center; padding:26px 20px 24px; background: linear-gradient(90deg, rgba(0,0,0,.05), transparent 10% 90%, rgba(0,0,0,.05)), #FBF1DC; color:var(--ink); }
.ry-firman-closed{ display:flex; flex-direction:column; align-items:center; background: linear-gradient(160deg, var(--p), var(--pd)); color:#FBEFD9; cursor:pointer; }
.ry-firman-closed .ry-title{ color:var(--gl); }
.ry-seal{ position:absolute; z-index:2; right:14px; top:-16px; width:40px; height:40px; border-radius:50%; display:flex; align-items:center; justify-content:center;
  font-family:'Cinzel', serif; font-size:13px; color:var(--gl); background: radial-gradient(circle at 35% 30%, #C8273A, #7A0E1E 70%); box-shadow:0 3px 8px rgba(0,0,0,.35); }
.ry-when{ font-family:'Cinzel', serif; font-size:12px; letter-spacing:.2em; text-transform:uppercase; color:var(--g); }
.ry-arched{ overflow:hidden; aspect-ratio:3/4; border:3px solid var(--g); border-radius:48% 48% 2px 2px / 30% 30% 2px 2px; box-shadow: 0 0 0 4px var(--paper), 0 0 0 5px var(--g), 0 10px 20px rgba(0,0,0,.12); }
.ry-arched img{ width:100%; height:100%; object-fit:cover; transition: transform .5s ease; }
.ry-arched:hover img{ transform:scale(1.05); }
.ry-closing{ display:inline-block; padding:10px 30px; font-family:'Cinzel', serif; letter-spacing:.2em; font-size:13px; color:var(--gl); background:var(--p);
  border:1px solid var(--g); outline:1px solid var(--p); outline-offset:3px; }
`;

const royal = { id: "royal", label: "Royal Palace", Hero, Story, Events, Gallery, Blessings, SectionHead, css, defaultTheme: "rajwada" };
export default royal;
