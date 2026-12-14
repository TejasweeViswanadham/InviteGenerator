// Opening animations for premium invitations (website.opener).
// Each opener covers the site until the guest taps; `onStart` runs on the tap
// (a user gesture, so music may start), `onDone` when the animation finishes
// and the overlay can be removed. The site is already visible underneath, so
// doors, curtains and light open onto it.
import { useMemo, useState } from "react";
import { firstName as first } from "@/components/premium/helpers";
import { MAGIC, MAGIC_OPENERS } from "@/components/premium/Magic";

export const OPENERS = [
  { id: "envelope", label: "Sealed envelope" },
  { id: "doors", label: "Temple doors" },
  { id: "diya", label: "Light the diya" },
  { id: "curtain", label: "Curtain reveal" },
  { id: "scroll", label: "Royal scroll" },
  { id: "carved", label: "Carved wooden doors" },
  { id: "ribbon", label: "Ribbon & bow" },
  // Interactive "Jaadu" openers (blow, swipe, shake, tilt) — see Magic.jsx.
  ...MAGIC_OPENERS,
];

const reduced = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

function useOpening(onStart, onDone, duration) {
  const [state, setState] = useState("closed"); // closed | opening
  const go = () => {
    if (state !== "closed") return;
    setState("opening");
    onStart?.();
    setTimeout(() => onDone?.(), reduced() ? 300 : duration);
  };
  return [state, go];
}

function Names({ w, color, size = 44 }) {
  return (
    <div style={{ fontFamily: "'Great Vibes', cursive", fontSize: size, color, lineHeight: 1.1, textShadow: "0 2px 10px rgba(0,0,0,.35)" }}>
      {first(w.bride)} <span style={{ fontSize: size * 0.7 }}>&amp;</span> {first(w.groom)}
    </div>
  );
}

function Petals({ count = 26, active }) {
  const petals = useMemo(
    () => Array.from({ length: count }, (_, i) => ({
      left: Math.random() * 100, delay: Math.random() * 1.2, dur: 2.2 + Math.random() * 1.8,
      size: 8 + Math.random() * 10, hue: ["#F39A1E", "#F7B733", "#E8445A", "#F4A6B8", "#FFFFFF"][i % 5], rot: Math.random() * 360,
    })),
    [count]
  );
  if (!active) return null;
  return (
    <div className="op-petals" aria-hidden>
      {petals.map((p, i) => (
        <span key={i} style={{ left: `${p.left}%`, width: p.size, height: p.size * 0.7, background: p.hue,
          animationDelay: `${p.delay}s`, animationDuration: `${p.dur}s`, transform: `rotate(${p.rot}deg)` }} />
      ))}
    </div>
  );
}

// ---------------------------------------------------------------- temple doors
function Doors({ w, pos, onStart, onDone, greeting }) {
  const [state, go] = useOpening(onStart, onDone, 2600);
  const panel = (side) => (
    <div className={`op-door op-door-${side} ${state === "opening" ? "op-door-open" : ""}`}>
      <div className="op-door-inner">
        {[0, 1, 2].map((r) => (
          <div key={r} className="op-door-panel">
            <div className="op-door-rosette" />
          </div>
        ))}
        <div className={`op-door-ring op-door-ring-${side}`} />
      </div>
    </div>
  );
  return (
    <div className={`${pos} inset-0 z-50 overflow-hidden op-root`} style={{ background: "transparent" }} data-testid="opener-doors">
      <div className={`op-door-glow ${state === "opening" ? "op-glow-on" : ""}`} />
      <div className="op-door-stage">
        {panel("left")}
        {panel("right")}
      </div>
      <div className={`op-lintel ${state === "opening" ? "op-fade-out" : ""}`}>
        <div className="op-toran">
          {Array.from({ length: 15 }).map((_, i) => <span key={i} className={i % 2 ? "op-leaf" : "op-marigold"} />)}
        </div>
        <div className="op-bells">
          {[0, 1, 2, 3].map((i) => <span key={i} className="op-bell" style={{ animationDelay: `${i * 0.2}s` }} />)}
        </div>
      </div>
      <button
        onClick={go}
        className={`op-plaque ${state === "opening" ? "op-fade-out" : ""}`}
        aria-label="Open the doors"
        data-testid="opener-tap"
      >
        {greeting && <div className="op-greeting">{greeting}</div>}
        <div className="op-small">The wedding of</div>
        <Names w={w} color="#F6DFA0" size={40} />
        <div className="op-small" style={{ marginTop: 10 }}>{[w.date_label, w.city].filter(Boolean).join(" · ")}</div>
        <div className="op-tap">tap to open the doors</div>
      </button>
      <Petals active={state === "opening"} />
    </div>
  );
}

// ---------------------------------------------------------------- diya
function Diya({ w, pos, onStart, onDone, greeting }) {
  const [state, go] = useOpening(onStart, onDone, 3000);
  const lit = state === "opening";
  return (
    <div className={`${pos} inset-0 z-50 overflow-hidden op-root op-diya-root ${lit ? "op-diya-lit" : ""}`} data-testid="opener-diya">
      <div className="op-diya-dark" />
      <div className="op-diya-light" />
      <div className="op-diya-center">
        {greeting && <div className="op-greeting" style={{ color: "#E9C77B" }}>{greeting}</div>}
        <div className={`op-diya-text ${lit ? "op-fade-out" : ""}`}>
          <div className="op-small" style={{ color: "#C9A24A" }}>An invitation to light up our celebration</div>
          <Names w={w} color="#E9C77B" size={42} />
        </div>
        <button onClick={go} className="op-diya-btn" aria-label="Light the diya" data-testid="opener-tap">
          <svg viewBox="0 0 120 90" width="150" height="112" aria-hidden>
            <defs>
              <radialGradient id="opf" cx=".5" cy=".7" r=".6"><stop offset="0" stopColor="#FFF7C2" /><stop offset=".55" stopColor="#FFC93C" /><stop offset="1" stopColor="#F26A1B" /></radialGradient>
              <linearGradient id="opclay" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#C8642E" /><stop offset="1" stopColor="#7A3512" /></linearGradient>
            </defs>
            <g className="op-flame">
              <ellipse cx="60" cy="30" rx="16" ry="26" fill="#FFB627" opacity=".35" />
              <path d="M60 6 C70 22 70 36 60 44 C50 36 50 22 60 6Z" fill="url(#opf)" />
              <path d="M60 22 C64 30 64 36 60 41 C56 36 56 30 60 22Z" fill="#FFFBE0" />
            </g>
            <line x1="60" y1="44" x2="60" y2="50" stroke="#2A1608" strokeWidth="2" />
            <path d="M14 50 Q60 60 106 50 Q96 82 60 84 Q24 82 14 50Z" fill="url(#opclay)" />
            <path d="M14 50 Q60 60 106 50" fill="none" stroke="#E7B45A" strokeWidth="3" />
            <path d="M30 66 Q60 74 90 66" fill="none" stroke="#E7B45A" strokeWidth="1.5" opacity=".7" />
          </svg>
        </button>
        <div className={`op-tap ${lit ? "op-fade-out" : ""}`} style={{ color: "#C9A24A" }}>tap the diya to light it</div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- curtain
function Curtain({ w, pos, onStart, onDone, greeting }) {
  const [state, go] = useOpening(onStart, onDone, 2400);
  const open = state === "opening";
  return (
    <div className={`${pos} inset-0 z-50 overflow-hidden op-root`} data-testid="opener-curtain">
      <div className={`op-curtain op-curtain-left ${open ? "op-curtain-open" : ""}`}><div className="op-fringe" /></div>
      <div className={`op-curtain op-curtain-right ${open ? "op-curtain-open" : ""}`}><div className="op-fringe" /></div>
      <div className={`op-valance ${open ? "op-valance-up" : ""}`}>
        <div className="op-marigold-row">
          {Array.from({ length: 22 }).map((_, i) => <span key={i} className="op-marigold" />)}
        </div>
      </div>
      <button onClick={go} className={`op-curtain-medal ${open ? "op-fade-out" : ""}`} aria-label="Open the curtains" data-testid="opener-tap">
        {greeting && <div className="op-greeting">{greeting}</div>}
        <Names w={w} color="#F6DFA0" size={44} />
        <div className="op-small" style={{ marginTop: 8 }}>{[w.date_label, w.city].filter(Boolean).join(" · ")}</div>
        <div className="op-tap">tap to raise the curtain</div>
      </button>
      <Petals active={open} count={20} />
    </div>
  );
}

// ---------------------------------------------------------------- royal scroll
function Scroll({ w, pos, onStart, onDone, greeting }) {
  const [state, go] = useOpening(onStart, onDone, 4200);
  const open = state === "opening";
  return (
    <div className={`${pos} inset-0 z-50 overflow-hidden op-root op-scroll-root ${open ? "op-scroll-going" : ""}`} data-testid="opener-scroll">
      <div className="op-scroll-backdrop" />
      <div className="op-scroll-wrap">
        {greeting && <div className={`op-greeting ${open ? "op-fade-out" : ""}`} style={{ marginBottom: 14 }}>{greeting}</div>}
        <div className="op-roller op-roller-top"><span /><span /></div>
        <div className={`op-paper ${open ? "op-paper-open" : ""}`}>
          <div className="op-paper-content">
            <div className="op-scroll-invocation">{w.invocation || "|| Shubh Vivah ||"}</div>
            <div className="op-small" style={{ color: "#7A4A1E", marginTop: 14 }}>request the honour of your presence at the wedding of</div>
            <Names w={w} color="#7A1E2A" size={46} />
            <div className="op-scroll-rule" />
            <div className="op-small" style={{ color: "#7A4A1E" }}>{[w.date_label, w.city].filter(Boolean).join(" · ")}</div>
          </div>
        </div>
        <div className={`op-roller op-roller-bottom ${open ? "op-roller-down" : ""}`}><span /><span /></div>
        <button onClick={go} className={`op-wax ${open ? "op-wax-break" : ""}`} aria-label="Break the seal" data-testid="opener-tap">
          <span className="op-wax-half op-wax-l" /><span className="op-wax-half op-wax-r" />
          <span className="op-wax-mark">{(first(w.bride)[0] || "") + (first(w.groom)[0] || "")}</span>
        </button>
        <div className={`op-tap ${open ? "op-fade-out" : ""}`} style={{ color: "#F6DFA0" }}>tap the seal to unroll</div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- carved wooden doors
// Heavy teak temple doors (Kerala / Chettinad style): carved arch panels with
// brass lotus medallions, brass studs and knocker rings, opening onto light.
const Lotus = ({ size = 64 }) => (
  <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden className="op-lotus">
    <defs>
      <radialGradient id="opbrass" cx=".4" cy=".35" r=".7"><stop offset="0" stopColor="#FFF0B3" /><stop offset=".5" stopColor="#D9A93F" /><stop offset="1" stopColor="#7A5210" /></radialGradient>
    </defs>
    {Array.from({ length: 8 }, (_, i) => (
      <path key={i} d="M32 32 C26 22 28 10 32 4 C36 10 38 22 32 32Z" fill="url(#opbrass)" stroke="#6B460C" strokeWidth=".6" transform={`rotate(${i * 45} 32 32)`} />
    ))}
    <circle cx="32" cy="32" r="8" fill="url(#opbrass)" stroke="#6B460C" strokeWidth=".8" />
    <circle cx="32" cy="32" r="3" fill="#6B460C" />
  </svg>
);

function CarvedDoors({ w, pos, onStart, onDone, greeting }) {
  const [state, go] = useOpening(onStart, onDone, 2800);
  const open = state === "opening";
  const panel = (side) => (
    <div className={`op-door op-carved-door op-door-${side} ${open ? "op-door-open" : ""}`}>
      <div className="op-carved-frame">
        <div className="op-carved-arch"><Lotus size={58} /></div>
        <div className="op-carved-studs" />
        <div className="op-carved-low"><Lotus size={40} /></div>
      </div>
      <div className={`op-carved-knocker op-carved-knocker-${side}`}><span /></div>
    </div>
  );
  return (
    <div className={`${pos} inset-0 z-50 overflow-hidden op-root op-carved-root`} data-testid="opener-carved">
      <div className={`op-door-glow ${open ? "op-glow-on" : ""}`} />
      <div className="op-door-stage">{panel("left")}{panel("right")}</div>
      <div className={`op-carved-beam ${open ? "op-fade-out" : ""}`}>
        <div className="op-toran">{Array.from({ length: 15 }).map((_, i) => <span key={i} className={i % 2 ? "op-leaf" : "op-marigold"} />)}</div>
        <div className="op-bells">{[0, 1, 2, 3].map((i) => <span key={i} className="op-bell" style={{ animationDelay: `${i * 0.2}s` }} />)}</div>
      </div>
      <button onClick={go} className={`op-plaque op-carved-plaque ${open ? "op-fade-out" : ""}`} aria-label="Open the doors" data-testid="opener-tap">
        {greeting && <div className="op-greeting">{greeting}</div>}
        <div className="op-small">The wedding of</div>
        <Names w={w} color="#F6DFA0" size={40} />
        <div className="op-small" style={{ marginTop: 10 }}>{[w.date_label, w.city].filter(Boolean).join(" · ")}</div>
        <div className="op-tap">tap to open the doors</div>
      </button>
      <Petals active={open} />
    </div>
  );
}

// ---------------------------------------------------------------- ribbon & bow
// A painted card wrapped in satin ribbon; tapping the bow unties it, the
// ribbons slide away and the card lifts to reveal the site.
const Bloom = ({ className }) => (
  <svg viewBox="0 0 120 120" className={className} aria-hidden>
    {[[38, 40, 22], [74, 30, 15], [28, 78, 13], [70, 66, 18]].map(([x, y, r], k) => (
      <g key={k} opacity=".92">
        {Array.from({ length: 6 }, (_, i) => (
          <ellipse key={i} cx={x} cy={y - r * 0.55} rx={r * 0.42} ry={r * 0.62} fill={k % 2 ? "var(--gl)" : "color-mix(in srgb, var(--p) 55%, white)"} transform={`rotate(${i * 60} ${x} ${y})`} />
        ))}
        <circle cx={x} cy={y} r={r * 0.28} fill="var(--g)" />
      </g>
    ))}
    <path d="M10 100 C30 80 50 92 60 70 M60 70 C64 88 84 96 104 86" stroke="color-mix(in srgb, var(--pd) 60%, #5F7A61)" strokeWidth="2" fill="none" />
    {[[30, 92], [48, 84], [80, 90], [94, 88]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="7" ry="3.4" fill="#7E9C76" transform={`rotate(${i % 2 ? 30 : -30} ${x} ${y})`} />)}
  </svg>
);

function Ribbon({ w, pos, onStart, onDone, greeting }) {
  const [state, go] = useOpening(onStart, onDone, 2700);
  const open = state === "opening";
  return (
    <div className={`${pos} inset-0 z-50 overflow-hidden op-root op-ribbon-root ${open ? "op-ribbon-going" : ""}`} data-testid="opener-ribbon">
      <div className="op-ribbon-card">
        <Bloom className="op-bloom op-bloom-tl" /><Bloom className="op-bloom op-bloom-br" />
        <div className="op-ribbon-text">
          {greeting && <div className="op-greeting" style={{ color: "var(--pd)" }}>{greeting}</div>}
          <div className="op-small" style={{ color: "var(--g)" }}>You're invited to the wedding of</div>
          <Names w={w} color="var(--pd)" size={44} />
          <div className="op-small" style={{ color: "var(--g)", marginTop: 8 }}>{[w.date_label, w.city].filter(Boolean).join(" · ")}</div>
        </div>
        <div className="op-band op-band-v" />
        <div className="op-band op-band-h" />
        <button onClick={go} className="op-bow" aria-label="Untie the bow" data-testid="opener-tap">
          <svg viewBox="0 0 160 110" width="150" height="104" aria-hidden>
            <defs>
              <linearGradient id="opsatin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="color-mix(in srgb, var(--p) 70%, white)" /><stop offset=".5" stopColor="var(--p)" /><stop offset="1" stopColor="var(--pd)" /></linearGradient>
            </defs>
            <g className="op-bow-tail op-bow-tail-l"><path d="M78 56 L44 104 L56 100 L60 108 L84 62Z" fill="url(#opsatin)" /></g>
            <g className="op-bow-tail op-bow-tail-r"><path d="M82 56 L116 104 L104 100 L100 108 L76 62Z" fill="url(#opsatin)" /></g>
            <g className="op-bow-loop op-bow-loop-l"><path d="M80 52 C52 18 10 22 14 48 C18 74 56 66 80 52Z" fill="url(#opsatin)" /><path d="M76 50 C56 34 30 34 26 46" stroke="rgba(255,255,255,.45)" strokeWidth="3" fill="none" /></g>
            <g className="op-bow-loop op-bow-loop-r"><path d="M80 52 C108 18 150 22 146 48 C142 74 104 66 80 52Z" fill="url(#opsatin)" /><path d="M84 50 C104 34 130 34 134 46" stroke="rgba(255,255,255,.45)" strokeWidth="3" fill="none" /></g>
            <rect className="op-bow-knot" x="70" y="42" width="20" height="22" rx="7" fill="url(#opsatin)" />
          </svg>
        </button>
      </div>
      <div className={`op-tap op-ribbon-tap ${open ? "op-fade-out" : ""}`}>tap the bow to untie</div>
    </div>
  );
}

export default function Opener({ kind, ...props }) {
  if (kind === "doors") return <Doors {...props} />;
  if (kind === "diya") return <Diya {...props} />;
  if (kind === "curtain") return <Curtain {...props} />;
  if (kind === "scroll") return <Scroll {...props} />;
  if (kind === "carved") return <CarvedDoors {...props} />;
  if (kind === "ribbon") return <Ribbon {...props} />;
  const Magic = MAGIC[kind];
  if (Magic) return <Magic {...props} />;
  return null;
}

export const OPENER_CSS = `
.op-root{ font-family:'Outfit',sans-serif; }
.op-small{ font-size:12px; letter-spacing:.22em; text-transform:uppercase; color:#F6DFA0; opacity:.9; }
.op-tap{ margin-top:14px; font-family:'Cormorant Garamond',serif; font-style:italic; font-size:15px; color:#F6DFA0; animation: op-breathe 2.2s ease-in-out infinite; }
.op-greeting{ font-family:'Cormorant Garamond',serif; font-size:19px; font-style:italic; color:#F6DFA0; margin-bottom:10px; }
.op-fade-out{ opacity:0 !important; transition:opacity .6s ease !important; pointer-events:none; }
@keyframes op-breathe{ 0%,100%{ opacity:.55 } 50%{ opacity:1 } }

/* petals */
.op-petals{ position:absolute; inset:0; pointer-events:none; z-index:6; overflow:hidden; }
.op-petals span{ position:absolute; top:-20px; border-radius:60% 0 60% 0; opacity:.9; animation: op-fall linear forwards; }
@keyframes op-fall{ to{ transform: translateY(110vh) rotate(540deg); opacity:.2; } }

/* temple doors */
.op-door-stage{ position:absolute; inset:0; display:flex; perspective:1400px; }
.op-door{ position:relative; width:50%; height:100%; transition: transform 2.2s cubic-bezier(.65,0,.35,1); box-shadow: inset 0 0 40px rgba(0,0,0,.45); z-index:2;
  background:
    repeating-linear-gradient(90deg, rgba(0,0,0,.08) 0 2px, transparent 2px 14px),
    linear-gradient(180deg, #7A3E1A, #5A2A10 60%, #4A220C); }
.op-door-left{ transform-origin:left center; border-right:2px solid #2E1406; }
.op-door-right{ transform-origin:right center; border-left:2px solid #2E1406; }
.op-door-left.op-door-open{ transform: rotateY(-108deg); }
.op-door-right.op-door-open{ transform: rotateY(108deg); }
.op-door-inner{ position:absolute; inset:9% 12% 6%; display:flex; flex-direction:column; gap:5%; }
.op-door-panel{ flex:1; border:3px solid #C9A24A; border-radius:6px; box-shadow: inset 0 0 0 4px #5A2A10, inset 0 0 0 6px rgba(201,162,74,.6), inset 0 0 30px rgba(0,0,0,.5);
  display:flex; align-items:center; justify-content:center; background: linear-gradient(160deg, #6A3314, #4E230B); }
.op-door-rosette{ width:34%; aspect-ratio:1; border-radius:50%; background: radial-gradient(circle, #F6DFA0 0 18%, #C9A24A 19% 34%, #8C5B14 35% 40%, #C9A24A 41% 60%, transparent 61%);
  box-shadow: 0 0 0 3px rgba(201,162,74,.5); }
.op-door-ring{ position:absolute; top:52%; width:34px; height:34px; border-radius:50%; border:4px solid #E2BC5C; box-shadow:0 3px 6px rgba(0,0,0,.4); }
.op-door-ring-left{ right:-6%; } .op-door-ring-right{ left:-6%; }
.op-door-glow{ position:absolute; inset:0; z-index:1; opacity:0; background: radial-gradient(circle at 50% 45%, rgba(255,236,170,.95), rgba(255,190,80,.45) 35%, transparent 70%); transition: opacity 1.4s ease .3s; }
.op-glow-on{ opacity:1; animation: op-glow-fade 2.6s ease forwards; }
@keyframes op-glow-fade{ 0%{opacity:0} 40%{opacity:1} 100%{opacity:0} }
.op-lintel{ position:absolute; top:0; left:0; right:0; z-index:4; transition:opacity .8s ease 1.2s; }
.op-toran{ display:flex; justify-content:space-around; padding:0 4px; height:40px; background: linear-gradient(#8C3A16, #6E2C10); border-bottom:3px solid #C9A24A; align-items:flex-end; }
.op-leaf{ width:12px; height:26px; margin-bottom:-18px; background: linear-gradient(#7DB548,#2E6B2C); border-radius:50% 50% 50% 50% / 70% 70% 30% 30%; }
.op-marigold{ width:16px; height:16px; margin-bottom:-10px; border-radius:50%; background: radial-gradient(circle, #E0701A 0 25%, #F7B733 26% 55%, #F39A1E 56%); }
.op-bells{ display:flex; justify-content:space-between; padding:0 16%; }
.op-bell{ width:20px; height:24px; margin-top:22px; border-radius:50% 50% 20% 20% / 70% 70% 20% 20%; background: radial-gradient(circle at 35% 30%, #F7DA8E, #8C5B14);
  transform-origin: 50% -22px; animation: op-swing 2.4s ease-in-out infinite; position:relative; }
.op-bell::before{ content:""; position:absolute; left:9px; top:-22px; width:2px; height:22px; background:#8C5B14; }
@keyframes op-swing{ 0%,100%{ transform:rotate(-7deg) } 50%{ transform:rotate(7deg) } }
.op-plaque{ position:absolute; z-index:5; left:50%; top:52%; transform:translate(-50%,-50%); width:min(78%, 320px); padding:22px 16px 18px; text-align:center; cursor:pointer;
  background: radial-gradient(circle at 50% 30%, rgba(90,14,26,.92), rgba(50,8,14,.95)); border:2px solid #C9A24A; border-radius:14px; box-shadow:0 0 0 6px rgba(201,162,74,.25), 0 18px 40px rgba(0,0,0,.5); }

/* diya */
.op-diya-root{ background: transparent; }
.op-diya-dark{ position:absolute; inset:0; background: radial-gradient(circle at 50% 58%, #2A1608, #0B0603 70%); transition: opacity 1.4s ease 1.3s; }
.op-diya-lit .op-diya-dark{ opacity:0; }
.op-diya-light{ position:absolute; left:50%; top:58%; width:40px; height:40px; margin:-20px; border-radius:50%; opacity:0;
  background: radial-gradient(circle, rgba(255,240,190,1), rgba(255,200,90,.6) 40%, rgba(255,170,60,0) 70%); }
.op-diya-lit .op-diya-light{ animation: op-spread 2.6s ease-in forwards; }
@keyframes op-spread{ 0%{ opacity:0; transform:scale(1) } 20%{ opacity:1; transform:scale(3) } 100%{ opacity:0; transform:scale(60) } }
.op-diya-center{ position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; padding:24px; gap:8px; transition: opacity .8s ease 1.8s; }
.op-diya-lit .op-diya-center{ opacity:0; }
.op-diya-text{ margin-bottom:26px; transition: opacity .6s ease; }
.op-diya-btn{ background:none; border:0; cursor:pointer; filter: drop-shadow(0 6px 14px rgba(0,0,0,.6)); }
.op-diya-btn .op-flame{ transform-origin: 60px 46px; transform: scale(0); transition: transform .7s cubic-bezier(.2,1.6,.4,1); }
.op-diya-lit .op-diya-btn .op-flame{ transform: scale(1); animation: op-flicker .25s ease-in-out .7s infinite alternate; }
@keyframes op-flicker{ from{ transform: scale(1) skewX(-2deg) } to{ transform: scale(1.06,.96) skewX(2deg) } }

/* curtain */
.op-curtain{ position:absolute; top:0; bottom:0; width:51%; z-index:2; transition: transform 2.1s cubic-bezier(.7,0,.3,1);
  background:
    repeating-linear-gradient(90deg, rgba(0,0,0,.28) 0 6px, rgba(255,255,255,.06) 14px, rgba(0,0,0,.18) 24px, rgba(0,0,0,.28) 30px),
    linear-gradient(180deg, #A0142A, #7A0E1E 70%, #5E0A16); box-shadow: inset 0 0 60px rgba(0,0,0,.5); }
.op-curtain-left{ left:0; transform-origin:left top; } .op-curtain-right{ right:0; transform-origin:right top; }
.op-curtain-left.op-curtain-open{ transform: translateX(-88%) scaleX(.35); }
.op-curtain-right.op-curtain-open{ transform: translateX(88%) scaleX(.35); }
.op-fringe{ position:absolute; left:0; right:0; bottom:0; height:18px; background: repeating-linear-gradient(90deg, #E2BC5C 0 3px, #B8862E 3px 6px); }
.op-valance{ position:absolute; top:0; left:0; right:0; height:70px; z-index:3; transition: transform 1.6s ease .5s;
  background: radial-gradient(circle at 50% -10px, #7A0E1E 70%, transparent 71%) 0 0/60px 70px repeat-x;
  filter: drop-shadow(0 4px 6px rgba(0,0,0,.35)); }
.op-valance-up{ transform: translateY(-110%); }
.op-marigold-row{ display:flex; justify-content:space-around; padding-top:4px; }
.op-curtain-medal{ position:absolute; z-index:5; left:50%; top:50%; transform:translate(-50%,-50%); text-align:center; cursor:pointer; padding:26px 22px; width:min(80%,320px);
  border-radius:50% / 40%; background: radial-gradient(circle, rgba(60,6,14,.75), rgba(60,6,14,.2) 70%, transparent); border:0; }

/* royal scroll */
.op-scroll-backdrop{ position:absolute; inset:0; background: radial-gradient(circle at 50% 40%, #5A0E1A, #2A050C 75%); transition: opacity 1s ease 3.1s; }
.op-scroll-going .op-scroll-backdrop{ opacity:0; }
.op-scroll-wrap{ position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:30px 18px; transition: opacity 1s ease 3.1s, transform 1s ease 3.1s; }
.op-scroll-going .op-scroll-wrap{ opacity:0; transform: translateY(-30px); }
.op-roller{ position:relative; width:min(86%, 340px); height:22px; border-radius:11px; z-index:3;
  background: linear-gradient(180deg, #E8C98A, #A9783A 55%, #7A5224); box-shadow: 0 4px 10px rgba(0,0,0,.45); }
.op-roller span{ position:absolute; top:-5px; width:16px; height:32px; border-radius:8px; background: radial-gradient(circle at 40% 30%, #F7DA8E, #8C5B14); }
.op-roller span:first-child{ left:-12px } .op-roller span:last-child{ right:-12px }
.op-paper{ width:min(80%, 316px); height:0; overflow:hidden; transition: height 2.2s cubic-bezier(.45,0,.2,1) .7s;
  background: linear-gradient(90deg, rgba(0,0,0,.08), transparent 8% 92%, rgba(0,0,0,.08)), linear-gradient(#F7EBD0, #EFDDB4); box-shadow: inset 0 0 30px rgba(120,80,20,.25); }
.op-paper-open{ height: min(56vh, 440px); }
.op-paper-content{ padding:34px 20px; text-align:center; }
.op-scroll-invocation{ font-family:'Cormorant Garamond',serif; font-weight:600; letter-spacing:.14em; color:#9C6B1E; }
.op-scroll-rule{ width:80px; height:1px; background:#9C6B1E; margin:16px auto; }
.op-roller-bottom{ margin-top:-4px; }
.op-wax{ position:relative; z-index:4; width:70px; height:70px; margin-top:-46px; border:0; background:none; cursor:pointer; transition: opacity .4s ease .9s; }
.op-wax-half{ position:absolute; top:0; width:35px; height:70px; background: radial-gradient(circle at 70% 35%, #C8273A, #7A0E1E 70%); transition: transform .8s cubic-bezier(.4,1.6,.6,1); }
.op-wax-l{ left:0; border-radius:35px 0 0 35px; } .op-wax-r{ right:0; border-radius:0 35px 35px 0; }
.op-wax-mark{ position:absolute; inset:0; display:flex; align-items:center; justify-content:center; font-family:'Great Vibes',cursive; font-size:28px; color:#F6DFA0; transition: opacity .3s ease; }
.op-wax-break{ opacity:0; }
.op-wax-break .op-wax-l{ transform: translate(-26px, 40px) rotate(-40deg); }
.op-wax-break .op-wax-r{ transform: translate(26px, 40px) rotate(40deg); }
.op-wax-break .op-wax-mark{ opacity:0; }

@media (prefers-reduced-motion: reduce){
  .op-door, .op-curtain, .op-paper, .op-valance{ transition-duration:.2s !important; transition-delay:0s !important; }
  .op-petals, .op-bell, .op-tap{ animation:none !important; }
}

/* carved wooden doors */
.op-carved-root{ background:#1A0D06; }
.op-carved-door{ background:
    repeating-linear-gradient(90deg, rgba(0,0,0,.12) 0 1px, transparent 1px 7px),
    repeating-linear-gradient(90deg, rgba(255,200,140,.04) 0 3px, transparent 3px 19px),
    linear-gradient(180deg, #5A2D12, #3B1C0A 55%, #2C1406); }
.op-carved-frame{ position:absolute; inset:6% 9% 5%; display:flex; flex-direction:column; gap:3.5%; padding:5%;
  border:9px solid transparent; border-image: repeating-linear-gradient(45deg, #6B3A18 0 6px, #2C1406 6px 9px, #8A5326 9px 12px) 12;
  box-shadow: inset 0 0 26px rgba(0,0,0,.6); }
.op-carved-arch{ flex:1.25; display:flex; align-items:center; justify-content:center; border-radius:999px 999px 8px 8px;
  background: radial-gradient(circle at 50% 45%, #6A3615, #3A1B0A 70%); box-shadow: inset 0 0 0 3px #2C1406, inset 0 0 0 6px #7A4420, inset 0 6px 18px rgba(0,0,0,.6); }
.op-carved-studs{ flex:1.1; border-radius:6px; box-shadow: inset 0 0 0 3px #2C1406, inset 0 0 0 6px #7A4420, inset 0 0 18px rgba(0,0,0,.55);
  background: radial-gradient(circle at 40% 35%, #FFF0B3 0 1.5px, #D9A93F 2.5px 5px, #6B460C 6px, transparent 7px) 0 0/26px 26px, linear-gradient(160deg, #5E2F12, #3A1B0A); }
.op-carved-low{ flex:.7; display:flex; align-items:center; justify-content:center; border-radius:6px; background: linear-gradient(160deg, #5E2F12, #3A1B0A);
  box-shadow: inset 0 0 0 3px #2C1406, inset 0 0 0 6px #7A4420, inset 0 0 18px rgba(0,0,0,.55); }
.op-lotus{ filter: drop-shadow(0 2px 3px rgba(0,0,0,.6)); }
.op-carved-knocker{ position:absolute; top:50%; width:44px; height:58px; display:flex; justify-content:center; }
.op-carved-knocker::before{ content:""; position:absolute; top:0; width:20px; height:20px; border-radius:50%; background: radial-gradient(circle at 40% 35%, #FFF0B3, #D9A93F 50%, #6B460C); box-shadow:0 2px 4px rgba(0,0,0,.6); }
.op-carved-knocker span{ position:absolute; top:12px; width:40px; height:40px; border-radius:50%; border:5px solid #D9A93F; box-shadow: 0 3px 6px rgba(0,0,0,.6), inset 0 0 0 1px #6B460C; transform-origin:50% 0; animation: op-knock 3s ease-in-out infinite; }
@keyframes op-knock{ 0%,80%,100%{ transform:rotate(0) } 85%{ transform:rotate(9deg) } 92%{ transform:rotate(-6deg) } }
.op-carved-knocker-left{ right:2%; } .op-carved-knocker-right{ left:2%; }
.op-carved-beam{ position:absolute; left:0; right:0; top:0; height:58px; z-index:4; background: linear-gradient(180deg, #4A230D, #2C1406); box-shadow: 0 6px 14px rgba(0,0,0,.5);
  border-bottom:3px solid #D9A93F; }
.op-carved-beam .op-toran{ position:absolute; top:44px; left:0; right:0; }
.op-carved-beam .op-bells{ top:52px; }
.op-carved-plaque{ background: radial-gradient(ellipse at 50% 30%, rgba(58,27,10,.96), rgba(26,13,6,.96)); border:2px solid #D9A93F; }

/* ribbon & bow */
.op-ribbon-root{ display:flex; flex-direction:column; align-items:center; justify-content:center; gap:16px;
  background: radial-gradient(circle at 50% 40%, var(--paper), color-mix(in srgb, var(--pd) 30%, var(--paper))); transition: opacity .6s ease 2s; }
.op-ribbon-going{ opacity:0; }
.op-ribbon-card{ position:relative; width:min(84%, 360px); aspect-ratio:3/4.1; overflow:hidden; border-radius:6px;
  background: radial-gradient(circle at 30% 20%, #fff, color-mix(in srgb, var(--paper) 70%, #f3e6d2)); box-shadow: 0 24px 50px rgba(0,0,0,.25), inset 0 0 0 10px #fff, inset 0 0 0 11px color-mix(in srgb, var(--g) 50%, transparent);
  transition: transform 1s cubic-bezier(.5,0,.3,1) 1.3s, opacity 1s ease 1.3s; }
.op-ribbon-going .op-ribbon-card{ transform: translateY(-40px) scale(1.06); opacity:0; }
.op-bloom{ position:absolute; width:46%; }
.op-bloom-tl{ left:-6%; top:-6%; } .op-bloom-br{ right:-6%; bottom:-6%; transform:rotate(180deg); }
.op-ribbon-text{ position:absolute; z-index:2; left:9%; right:9%; top:12%; text-align:center; padding:16px 12px 14px; border-radius:10px;
  background: color-mix(in srgb, var(--paper) 85%, #fff); box-shadow: 0 8px 20px rgba(0,0,0,.14), inset 0 0 0 1px color-mix(in srgb, var(--g) 45%, transparent); }
.op-band{ position:absolute; background: linear-gradient(90deg, var(--pd), var(--p) 30%, color-mix(in srgb, var(--p) 60%, white) 50%, var(--p) 70%, var(--pd)); box-shadow: 0 2px 8px rgba(0,0,0,.25); }
.op-band-v{ top:0; bottom:0; left:50%; width:34px; transform:translateX(-50%); transition: transform .9s cubic-bezier(.6,0,.4,1) .45s; }
.op-band-h{ left:0; right:0; top:64%; height:34px; background: linear-gradient(180deg, var(--pd), var(--p) 30%, color-mix(in srgb, var(--p) 60%, white) 50%, var(--p) 70%, var(--pd)); transition: transform .9s cubic-bezier(.6,0,.4,1) .6s; }
.op-ribbon-going .op-band-v{ transform: translate(-50%, 115%); }
.op-ribbon-going .op-band-h{ transform: translateX(115%); }
.op-bow{ position:absolute; left:50%; top:64%; transform:translate(-50%, -48%); background:none; border:0; cursor:pointer; z-index:3; filter: drop-shadow(0 6px 10px rgba(0,0,0,.3)); animation: op-bow-wiggle 2.6s ease-in-out infinite; }
@keyframes op-bow-wiggle{ 0%,85%,100%{ transform:translate(-50%,-48%) rotate(0) } 90%{ transform:translate(-50%,-48%) rotate(-4deg) } 95%{ transform:translate(-50%,-48%) rotate(4deg) } }
.op-ribbon-going .op-bow{ animation:none; }
.op-bow-loop, .op-bow-tail, .op-bow-knot{ transform-box: fill-box; transition: transform .7s cubic-bezier(.5,0,.4,1), opacity .6s ease; }
.op-bow-loop-l{ transform-origin: right center; } .op-bow-loop-r{ transform-origin: left center; }
.op-ribbon-going .op-bow-loop-l{ transform: translateX(-30px) rotate(-70deg) scale(.2); opacity:0; }
.op-ribbon-going .op-bow-loop-r{ transform: translateX(30px) rotate(70deg) scale(.2); opacity:0; }
.op-ribbon-going .op-bow-tail{ transform: translateY(60px); opacity:0; }
.op-ribbon-going .op-bow-knot{ transform: scale(0); opacity:0; }
.op-ribbon-tap{ color:var(--pd) !important; }
@media (prefers-reduced-motion: reduce){ .op-band, .op-ribbon-card, .op-bow-loop, .op-bow-tail, .op-bow-knot{ transition-duration:.2s !important; transition-delay:0s !important; } .op-carved-knocker span, .op-bow{ animation:none; } }
`;
