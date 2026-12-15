// Signature experiences: each one replaces the usual sections of a premium
// site with something only that invite has.
//   theatre — playbill of "Acts", tear-off ticket RSVP, curtain-call applause
//   mehendi — find the groom's name in the mehendi, saree-pallu events, bangle countdown
//   diya    — kolam that draws itself, ring a bell per ceremony, light-a-diya blessings
//   mandap  — scroll walks through gate → mandap → dinner, saat phere vows
//   sky     — events that light up like sparklers, wishes launched as fireworks
// Site setting: website.signature = one of the ids above.
import { useEffect, useMemo, useRef, useState } from "react";
import { MapPin, Send } from "lucide-react";
import { firstName as first, parseWhen } from "@/components/premium/helpers";
import { useBlessings } from "@/components/premium/Surprises";
import { chime, ringBell } from "@/components/premium/Magic";

export const SIGNATURE_OPTIONS = [
  { id: "", label: "None", icon: "—" },
  { id: "theatre", label: "Theatre night", icon: "🎭" },
  { id: "mehendi", label: "Mehendi hunt", icon: "🖐️" },
  { id: "diya", label: "Bells & diyas", icon: "🪔" },
  { id: "mandap", label: "Mandap walk & vows", icon: "🔥" },
  { id: "sky", label: "Fireworks sky", icon: "🎆" },
];

const reduced = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const eventsOf = (w) => (w.events || []).filter((e) => e.name);
const couple = (w) => `${first(w.bride)} & ${first(w.groom)}`;
const when = (e) => [e.date, e.time].filter(Boolean).join(" · ");

function useInView(ref, threshold = 0.35) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return undefined;
    if (typeof IntersectionObserver === "undefined") { setSeen(true); return undefined; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, seen, threshold]);
  return seen;
}

// Nearest scrolling box (the editor preview scrolls inside a frame, guests scroll the page).
function scrollBox(el) {
  for (let p = el?.parentElement; p; p = p.parentElement) {
    const o = getComputedStyle(p).overflowY;
    if ((o === "auto" || o === "scroll") && p.scrollHeight > p.clientHeight) return p;
  }
  return null;
}

// How far a section has been scrolled through: 0 when it reaches the bottom of
// the screen, 1 when its end reaches the top.
function useScrollProgress(ref, mode = "through") {
  const [p, setP] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const box = scrollBox(el);
    const target = box || window;
    let raf = 0;
    const calc = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const top = box ? box.getBoundingClientRect().top : 0;
      const vh = box ? box.clientHeight : window.innerHeight;
      const y = r.top - top;
      const v = mode === "sticky" ? -y / Math.max(1, r.height - vh) : (vh - y) / (vh + r.height * 0.4);
      setP(Math.max(0, Math.min(1, v)));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(calc); };
    calc();
    target.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { target.removeEventListener("scroll", on); window.removeEventListener("resize", on); cancelAnimationFrame(raf); };
  }, [ref, mode]);
  return p;
}

function Form({ b, cta, placeholder, testid = "sig" }) {
  return (
    <form onSubmit={b.onSubmit} className="sg-form" data-testid={`${testid}-form`}>
      <input value={b.name} onChange={(e) => b.setName(e.target.value)} maxLength={60} placeholder="Your name" data-testid="blessing-name" />
      <textarea value={b.message} onChange={(e) => b.setMessage(e.target.value)} maxLength={300} rows={3} placeholder={placeholder} data-testid="blessing-message" />
      {b.error && <div className="text-xs text-red-500">{b.error}</div>}
      <button type="submit" disabled={b.sending} className="ps-btn w-full justify-center disabled:opacity-60" data-testid="blessing-send">
        <Send className="h-4 w-4" /> {b.sending ? "Sending…" : cta}
      </button>
    </form>
  );
}

// ======================================================================= THEATRE
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];

function Act({ e, i }) {
  const ref = useRef(null);
  const lit = useInView(ref, 0.6);
  return (
    <li ref={ref} className={`sg-act ${lit ? "sg-lit" : ""}`} data-testid="sig-act">
      <div className="sg-act-num">Act {ROMAN[i] || i + 1}</div>
      <div className="sg-act-name">{e.name}</div>
      {when(e) && <div className="sg-act-meta">{when(e)}</div>}
      {e.venue && <div className="sg-act-venue"><MapPin className="h-3.5 w-3.5" /> {e.venue}</div>}
      {e.note && <div className="sg-act-note">{e.note}</div>}
    </li>
  );
}

function Playbill({ w }) {
  const events = eventsOf(w);
  if (!events.length) return null;
  return (
    <section className="mt-16" data-testid="sig-playbill">
      <div className="sg-bill">
        <div className="sg-bill-corner sg-c1" /><div className="sg-bill-corner sg-c2" /><div className="sg-bill-corner sg-c3" /><div className="sg-bill-corner sg-c4" />
        <div className="sg-bill-eyebrow">Now showing · one season only</div>
        <div className="sg-bill-title">{couple(w)}</div>
        <div className="sg-bill-sub">A love story in {events.length} {events.length === 1 ? "act" : "acts"}</div>
        <div className="sg-rule" />
        <div className="sg-cast">
          Starring <b>{w.bride}</b> as <i>The Bride</i> and <b>{w.groom}</b> as <i>The Groom</i>
          <br />with our families, and introducing <b>you</b> as our favourite audience
        </div>
        <div className="sg-rule" />
        <ol className="sg-acts">{events.map((e, i) => <Act key={e.id || i} e={e} i={i} />)}</ol>
        <div className="sg-bill-foot">Running time: forever · No intermission</div>
      </div>
    </section>
  );
}

function TicketRsvp({ w, rsvpSlot, guestName }) {
  const [torn, setTorn] = useState(false);
  const drag = useRef(null);
  const [dx, setDx] = useState(0);
  const tear = () => { setTorn(true); chime(); };
  const down = (e) => { drag.current = e.clientX; e.currentTarget.setPointerCapture?.(e.pointerId); };
  const move = (e) => { if (drag.current != null) setDx(Math.max(0, Math.min(80, e.clientX - drag.current))); };
  const up = (e) => {
    if (drag.current == null) return;
    const d = e.clientX - drag.current;
    drag.current = null;
    if (d > 40 || Math.abs(d) < 5) tear();
    else setDx(0);
  };
  const date = parseWhen(w.countdown_at);
  return (
    <section className="mt-16 text-center" data-testid="sig-ticket">
      <div className="ps-eyebrow">Your ticket</div>
      <h2 className="ps-script mt-2 text-4xl" style={{ color: "var(--p)" }}>Admit one</h2>
      <p className="mt-1 text-sm italic opacity-70">{torn ? "Your seat is waiting. Kindly reply below." : "Tear off the stub to reply"}</p>
      <div className="sg-ticket">
        <div className="sg-ticket-main">
          <div className="sg-t-eyebrow">The wedding of</div>
          <div className="sg-t-names">{couple(w)}</div>
          <div className="sg-t-row">
            <span><small>Guest</small>{guestName ? guestName.replace(/,$/, "") : "Our dear guest"}</span>
            <span><small>Date</small>{date ? date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "Save the date"}</span>
            <span><small>Seat</small>Row of Love · ∞</span>
          </div>
        </div>
        <button
          type="button"
          className={`sg-stub ${torn ? "sg-torn" : ""}`}
          style={torn ? undefined : { transform: `translateX(${dx}px) rotate(${dx / 8}deg)` }}
          onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
          aria-label="Tear off the stub to reply"
          data-testid="sig-stub"
        >
          <span className="sg-stub-text">RSVP</span>
          <span className="sg-barcode" />
          <span className="sg-stub-hint">tear →</span>
        </button>
      </div>
      {rsvpSlot && <div className={`sg-reply ${torn ? "sg-reply-on" : ""}`}>{torn && <div className="ps-rsvp flex justify-center">{rsvpSlot}</div>}</div>}
    </section>
  );
}

// Clapping: short bursts of filtered noise.
function clapSound() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    const ac = (clapSound.ac = clapSound.ac || new AC());
    ac.resume?.();
    const len = Math.floor(ac.sampleRate * 0.06);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    for (let k = 0; k < 7; k++) {
      const src = ac.createBufferSource();
      src.buffer = buf;
      const f = ac.createBiquadFilter();
      f.type = "bandpass"; f.frequency.value = 1100 + Math.random() * 900; f.Q.value = 0.8;
      const g = ac.createGain(); g.gain.value = 0.35;
      src.connect(f).connect(g).connect(ac.destination);
      src.start(ac.currentTime + k * 0.09 + Math.random() * 0.04);
    }
  } catch { /* no sound */ }
}

function CurtainCall({ w, shareId, embedded, guestName }) {
  const b = useBlessings(shareId, embedded, guestName);
  const [claps, setClaps] = useState(0);
  const [roses, setRoses] = useState([]);
  const throwRoses = (n = 7) => {
    const id = Date.now();
    const add = Array.from({ length: n }, (_, k) => ({ id: `${id}-${k}`, x: 8 + Math.random() * 84, d: Math.random() * 0.4, r: Math.random() * 360 }));
    setRoses((r) => [...r, ...add].slice(-40));
    setTimeout(() => setRoses((r) => r.filter((x) => !add.includes(x))), 2600);
  };
  const applaud = () => { clapSound(); setClaps((c) => c + 1); throwRoses(); };
  const onSubmit = async (e) => { const item = await b.send(e); if (item) { clapSound(); throwRoses(14); } };
  return (
    <section className="mt-16 text-center" data-testid="sig-curtain-call">
      <div className="ps-eyebrow">Curtain call</div>
      <h2 className="ps-script mt-2 text-4xl" style={{ color: "var(--p)" }}>A standing ovation</h2>
      <div className="sg-callstage">
        {roses.map((r) => <span key={r.id} className="sg-rose" style={{ left: `${r.x}%`, animationDelay: `${r.d}s`, "--r": `${r.r}deg` }} />)}
        <div className="sg-callnames">{couple(w)}</div>
        <button type="button" className="sg-clap" onClick={applaud} data-testid="sig-applaud">
          <span aria-hidden>👏</span> Applaud {claps > 0 && <b>× {claps}</b>}
        </button>
      </div>
      <p className="mt-6 text-sm italic opacity-70">Leave a note backstage for the stars</p>
      <Form b={{ ...b, onSubmit }} cta="Send to backstage" placeholder="Bravo! Write your wishes…" testid="sig-backstage" />
      {b.items.length > 0 && (
        <div className="sg-notes" data-testid="blessings-list">
          {b.items.map((x) => (
            <figure key={x.id} className="sg-note">
              <blockquote>“{x.message}”</blockquote>
              <figcaption>— {x.name}</figcaption>
            </figure>
          ))}
        </div>
      )}
    </section>
  );
}

// ======================================================================= MEHENDI
const HAND = (
  <>
    <rect x="66" y="196" width="168" height="200" rx="70" />
    <rect x="72" y="70" width="38" height="170" rx="19" transform="rotate(-8 91 155)" />
    <rect x="116" y="34" width="38" height="200" rx="19" />
    <rect x="160" y="48" width="38" height="190" rx="19" transform="rotate(5 179 143)" />
    <rect x="200" y="100" width="34" height="150" rx="17" transform="rotate(14 217 175)" />
    <rect x="50" y="200" width="42" height="135" rx="21" transform="rotate(-28 71 330)" />
    <rect x="92" y="360" width="116" height="80" rx="20" />
  </>
);
const SPOTS = [
  { x: 135, y: 150, r: -90 }, // up the middle finger
  { x: 150, y: 318, r: -18 }, // inside the palm mandala ring
  { x: 150, y: 418, r: 0 }, // on the wrist band
];

function MehendiHand({ name, spot }) {
  const petals = (cx, cy, rr, n, len) => Array.from({ length: n }, (_, i) => (
    <path key={i} d={`M${cx} ${cy - rr} q ${len / 2.2} ${-len / 2} 0 ${-len} q ${-len / 2.2} ${len / 2} 0 ${len}Z`} transform={`rotate(${(360 / n) * i} ${cx} ${cy})`} />
  ));
  return (
    <>
      <defs><clipPath id="sg-hand">{HAND}</clipPath></defs>
      <g fill="#E2AE84" stroke="#C98E63" strokeWidth="1">{HAND}</g>
      <g clipPath="url(#sg-hand)" stroke="#7A3510" fill="none" strokeWidth="1.6" strokeLinecap="round">
        {/* fingertips */}
        {[[91, 78], [135, 42], [179, 56], [217, 108], [26, 236]].map(([x, y]) => <circle key={x} cx={x} cy={y + 8} r="16" fill="#7A3510" />)}
        {/* finger bands and lattices */}
        {[[91, 120], [135, 90], [179, 104], [217, 150]].map(([x, y]) => (
          <g key={x}>
            <path d={`M${x - 20} ${y} h40 M${x - 20} ${y + 6} h40 M${x - 20} ${y + 40} h40`} />
            <path d={`M${x - 18} ${y + 8} l8 14 l8 -14 l8 14 l8 -14`} />
            {[0, 1, 2].map((k) => <circle key={k} cx={x - 10 + k * 10} cy={y + 30} r="2" fill="#7A3510" />)}
            <path d={`M${x - 14} ${y + 56} q14 -16 28 0 q-14 16 -28 0Z`} />
          </g>
        ))}
        {/* palm mandala */}
        <circle cx="150" cy="300" r="62" /><circle cx="150" cy="300" r="56" strokeDasharray="2 5" />
        <g fill="none">{petals(150, 300, 18, 12, 30)}</g>
        <circle cx="150" cy="300" r="16" fill="#7A3510" /><circle cx="150" cy="300" r="8" stroke="#E2AE84" />
        <circle cx="150" cy="300" r="78" strokeDasharray="1 6" strokeWidth="3" />
        {/* paisleys */}
        <path d="M92 228 c-18 10 -12 36 6 30 c14 -6 8 -26 -6 -30 c10 -10 24 -6 26 6" />
        <path d="M208 228 c18 10 12 36 -6 30 c-14 -6 -8 -26 6 -30 c-10 -10 -24 -6 -26 6" />
        <path d="M72 300 q-14 30 6 58 M228 300 q14 30 -6 58" />
        {/* wrist */}
        <path d="M92 392 h116 M92 400 h116 M92 432 h116" />
        {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${96 + i * 11.5} 400 q5.75 12 11.5 0`} />)}
      </g>
      {/* The hidden name, drawn in the same henna colour. */}
      <text x={spot.x} y={spot.y} transform={`rotate(${spot.r} ${spot.x} ${spot.y})`} textAnchor="middle" className="sg-hidden-name" fill="#7A3510" fontSize="15">{name}</text>
    </>
  );
}

function MehendiHunt({ w, embedded }) {
  const name = first(w.groom) || "Him";
  const spot = useMemo(() => SPOTS[(name.length + (w.bride || "").length) % SPOTS.length], [name, w.bride]);
  const [found, setFound] = useState(false);
  const [misses, setMisses] = useState(0);
  const [miss, setMiss] = useState(null);
  const [hint, setHint] = useState(false);
  const svgRef = useRef(null);
  useEffect(() => { const t = setTimeout(() => setHint(true), 15000); return () => clearTimeout(t); }, []);
  const tap = (e) => {
    if (found) return;
    const svg = svgRef.current;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX; pt.y = e.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM().inverse());
    if (Math.hypot(p.x - spot.x, p.y - spot.y) < 42) { setFound(true); chime(); return; }
    setMisses((m) => m + 1);
    setMiss({ x: p.x, y: p.y, k: Date.now() });
  };
  const showHint = hint || misses >= 3;
  return (
    <section className="mt-16 text-center" data-testid="sig-mehendi">
      <div className="ps-eyebrow">A little game</div>
      <h2 className="ps-script mt-2 text-4xl" style={{ color: "var(--p)" }}>Find {name} in the mehendi</h2>
      <p className="mt-1 text-sm italic opacity-70">Every bride hides the groom's name in her mehendi. Can you spot it? Tap on it.</p>
      <div className="sg-hand-wrap">
        <svg ref={svgRef} viewBox="0 0 300 450" className={`sg-hand ${found ? "sg-found" : ""}`} onClick={tap} data-testid="sig-hand" data-spot={`${spot.x},${spot.y}`}>
          <MehendiHand name={name} spot={spot} />
          {showHint && !found && <circle cx={spot.x} cy={spot.y} r="40" className="sg-hint-ring" />}
          {miss && !found && <circle key={miss.k} cx={miss.x} cy={miss.y} r="16" className="sg-miss" />}
          {found && <ellipse cx={spot.x} cy={spot.y} rx={spot.r === -90 ? 16 : 46} ry={spot.r === -90 ? 46 : 16} className="sg-found-ring" />}
        </svg>
      </div>
      <p className="sg-hunt-msg" data-testid="sig-hunt-msg">
        {found ? `You found ${name}! He'll be searching for it on the wedding night too.` : misses ? (showHint ? "Here's a hint: look where it glows." : "Not there… keep looking!") : embedded ? "Guests tap to search" : ""}
      </p>
    </section>
  );
}

const PALLU = ["var(--p)", "#0F766E", "#B45309", "#7E22CE", "#BE185D", "#1D4ED8"];
function PalluEvents({ w, revealAll }) {
  const events = eventsOf(w);
  const [open, setOpen] = useState(() => (revealAll ? events.map((_, i) => i) : []));
  if (!events.length) return null;
  const toggle = (i) => setOpen((o) => (o.includes(i) ? o.filter((x) => x !== i) : [...o, i]));
  return (
    <section className="mt-16" data-testid="sig-pallu">
      <div className="text-center">
        <div className="ps-eyebrow">The celebrations</div>
        <h2 className="ps-script mt-2 text-4xl" style={{ color: "var(--p)" }}>Unfold each function</h2>
        <p className="mt-1 text-sm italic opacity-70">Tap a pallu to unfold it</p>
      </div>
      <div className="mt-6 space-y-4">
        {events.map((e, i) => {
          const on = open.includes(i);
          const c = e.dress_colors?.[0] || PALLU[i % PALLU.length];
          return (
            <div key={e.id || i} className={`sg-pallu ${on ? "sg-unfold" : ""}`} style={{ "--c": c }}>
              <button type="button" className="sg-pallu-head" onClick={() => toggle(i)} data-testid="sig-pallu-head">
                <span className="sg-zari" />
                <span className="sg-pallu-name">{e.name}</span>
                <span className="sg-pallu-tap">{on ? "fold" : "unfold"}</span>
                <span className="sg-zari sg-zari-b" />
              </button>
              <div className="sg-pallu-body"><div className="sg-pallu-in">
                {when(e) && <div className="sg-pallu-when">{when(e)}</div>}
                {e.venue && <div className="mt-1 flex items-start justify-center gap-1.5"><MapPin className="mt-1 h-4 w-4 shrink-0" /> {e.venue}</div>}
                {e.note && <div className="mt-2 italic opacity-80">{e.note}</div>}
                {e.dress_code && <div className="sg-pallu-dress">Wear: {e.dress_code}</div>}
              </div></div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function Bangles({ w }) {
  const target = parseWhen(w.countdown_at);
  const [jingle, setJingle] = useState(0);
  if (!target) return null;
  const days = Math.max(0, Math.ceil((target - Date.now()) / 86400000));
  const COLORS = ["#B91C1C", "#D4A017", "#15803D", "#B91C1C", "#D4A017", "#BE185D", "#D4A017", "#B91C1C", "#15803D", "#D4A017", "#B91C1C", "#D4A017"];
  const play = () => {
    setJingle((j) => j + 1);
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      const ac = (play.ac = play.ac || new AC());
      ac.resume?.();
      for (let k = 0; k < 6; k++) {
        const o = ac.createOscillator(); const g = ac.createGain(); const t = ac.currentTime + k * 0.05 + Math.random() * 0.03;
        o.type = "sine"; o.frequency.value = 2400 + Math.random() * 2600;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.08, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
        o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.4);
      }
    } catch { /* no sound */ }
  };
  return (
    <section className="mt-16 text-center" data-testid="sig-bangles">
      <div className="ps-eyebrow">Counting down</div>
      <button type="button" className="sg-wrist" onClick={play} aria-label="Jingle the bangles" data-testid="sig-bangles-btn">
        {COLORS.map((c, i) => <span key={`${i}-${jingle}`} className="sg-bangle" style={{ "--c": c, animationDelay: `${i * 0.025}s` }} />)}
      </button>
      <div className="sg-days"><b>{days}</b> {days === 1 ? "day" : "days"} to go</div>
      <p className="text-sm italic opacity-70">until every bangle jingles for {couple(w)} · tap them</p>
    </section>
  );
}

// ======================================================================= DIYA (temple)
function Kolam() {
  const ref = useRef(null);
  const p = useScrollProgress(ref);
  const draw = Math.min(1, p * 1.6);
  const dots = [];
  for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) if (Math.abs(r - 2) + Math.abs(c - 2) <= 2) dots.push([60 + c * 45, 30 + r * 45]);
  const loops = dots.map(([x, y]) => `M${x - 16} ${y} a16 16 0 1 0 32 0 a16 16 0 1 0 -32 0`).join(" ");
  const diamond = "M150 2 L268 120 L150 238 L32 120Z M150 22 L248 120 L150 218 L52 120Z";
  const petal = "M150 120 q12 -40 0 -90 q-12 40 0 90";
  return (
    <div ref={ref} className="sg-kolam" data-testid="sig-kolam" data-progress={draw.toFixed(2)}>
      <svg viewBox="0 0 300 240">
        {dots.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="2.6" />)}
        <path d={diamond} pathLength="1" style={{ strokeDashoffset: 1 - draw }} />
        <path d={loops} pathLength="1" style={{ strokeDashoffset: 1 - draw }} />
        <g>{Array.from({ length: 8 }, (_, i) => <path key={i} d={petal} transform={`rotate(${i * 45} 150 120)`} pathLength="1" style={{ strokeDashoffset: 1 - Math.max(0, draw * 1.2 - 0.2) }} />)}</g>
      </svg>
    </div>
  );
}

const SmallBell = () => (
  <svg viewBox="0 0 40 56" width="38" height="53" aria-hidden>
    <defs><radialGradient id="sgbrass" cx=".35" cy=".3" r=".8"><stop offset="0" stopColor="#FFF0B3" /><stop offset=".5" stopColor="#D9A93F" /><stop offset="1" stopColor="#6B460C" /></radialGradient></defs>
    <line x1="20" y1="0" x2="20" y2="10" stroke="#B88A2E" strokeWidth="2" />
    <path d="M20 10 C10 10 9 22 8 34 C7 42 3 45 2 47 L38 47 C37 45 33 42 32 34 C31 22 30 10 20 10Z" fill="url(#sgbrass)" stroke="#6B460C" strokeWidth=".8" />
    <circle cx="20" cy="51" r="3.6" fill="url(#sgbrass)" />
  </svg>
);

function BellEvents({ w, revealAll }) {
  const events = eventsOf(w);
  const [rung, setRung] = useState(() => (revealAll ? events.map((_, i) => i) : []));
  const [swing, setSwing] = useState(null);
  if (!events.length) return null;
  const ring = (i) => {
    ringBell([392, 440, 494, 523, 587][i % 5]);
    setSwing(`${i}-${Date.now()}`);
    setRung((r) => (r.includes(i) ? r : [...r, i]));
  };
  return (
    <section className="mt-16" data-testid="sig-bells">
      <Kolam />
      <div className="mt-4 text-center">
        <div className="ps-eyebrow">The ceremonies</div>
        <h2 className="ps-script mt-2 text-4xl" style={{ color: "var(--p)" }}>Ring the bell to reveal</h2>
      </div>
      <div className="sg-bell-list">
        {events.map((e, i) => {
          const on = rung.includes(i);
          return (
            <div key={e.id || i} className={`sg-bell-item ${on ? "sg-rung" : ""}`}>
              <button type="button" className={`sg-bellbtn ${swing?.startsWith(`${i}-`) ? "sg-swing" : ""}`} key={swing?.startsWith(`${i}-`) ? swing : `b${i}`} onClick={() => ring(i)} aria-label={`Ring the bell for ${e.name}`} data-testid="sig-bell">
                <SmallBell />
              </button>
              <div className="sg-bell-card">
                <div className="sg-bell-name">{e.name}</div>
                <div className="sg-bell-body"><div>
                  {when(e) && <div className="sg-bell-when">{when(e)}</div>}
                  {e.venue && <div className="mt-1 flex items-start gap-1.5"><MapPin className="mt-1 h-4 w-4 shrink-0" style={{ color: "var(--p)" }} /> {e.venue}</div>}
                  {e.note && <div className="mt-1 italic opacity-75">{e.note}</div>}
                </div></div>
                {!on && <div className="sg-bell-tap">tap the bell</div>}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

const Diya = ({ lit = true, fresh = false }) => (
  <svg viewBox="0 0 60 60" className={`sg-diya ${lit ? "" : "sg-unlit"} ${fresh ? "sg-fresh" : ""}`} aria-hidden>
    <defs>
      <radialGradient id="sgflame" cx=".5" cy=".7" r=".6"><stop offset="0" stopColor="#FFF7D6" /><stop offset=".45" stopColor="#FFC93C" /><stop offset="1" stopColor="#F97316" /></radialGradient>
      <radialGradient id="sgglow" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="rgba(255,200,90,.55)" /><stop offset="1" stopColor="rgba(255,200,90,0)" /></radialGradient>
    </defs>
    {lit && <circle cx="30" cy="26" r="24" fill="url(#sgglow)" className="sg-glow" />}
    {lit && <path className="sg-flame" d="M30 10 C35 20 36 27 30 32 C24 27 25 20 30 10Z" fill="url(#sgflame)" />}
    <path d="M6 36 Q30 30 54 36 Q50 52 30 54 Q10 52 6 36Z" fill="#B45309" stroke="#78350F" />
    <path d="M6 36 Q30 30 54 36" stroke="#F6C453" strokeWidth="2.4" fill="none" />
    {[16, 24, 36, 44].map((x) => <circle key={x} cx={x} cy="44" r="1.6" fill="#F6C453" />)}
  </svg>
);

function DiyaWall({ shareId, embedded, guestName }) {
  const b = useBlessings(shareId, embedded, guestName);
  const [open, setOpen] = useState(null);
  const [fresh, setFresh] = useState(null);
  const onSubmit = async (e) => { const item = await b.send(e); if (item) { setFresh(item.id); setOpen(item.id); chime(); } };
  const n = b.items.length;
  const slots = Math.max(12, Math.ceil((n + 1) / 6) * 6);
  const shown = b.items.find((x) => x.id === open);
  return (
    <section className="mt-16 text-center" data-testid="sig-diya-wall">
      <div className="ps-eyebrow">Blessings</div>
      <h2 className="ps-script mt-2 text-4xl" style={{ color: "var(--p)" }}>Light a diya for us</h2>
      <p className="mt-1 text-sm italic opacity-70">{n} of 108 diyas lit · tap a diya to read its blessing</p>
      <div className="sg-diyas">
        {Array.from({ length: slots }, (_, i) => {
          const x = b.items[i];
          return x ? (
            <button key={x.id} type="button" className={`sg-diya-btn ${open === x.id ? "sg-sel" : ""}`} onClick={() => setOpen(open === x.id ? null : x.id)} data-testid="sig-diya">
              <Diya fresh={fresh === x.id} /><span>{first(x.name)}</span>
            </button>
          ) : <div key={`u${i}`} className="sg-diya-btn sg-empty"><Diya lit={false} /></div>;
        })}
      </div>
      {shown && <div className="sg-diya-msg" data-testid="sig-diya-msg">“{shown.message}”<small>— {shown.name}</small></div>}
      <Form b={{ ...b, onSubmit }} cta="Light my diya" placeholder="Your blessing for the couple…" testid="sig-diya" />
    </section>
  );
}

// ======================================================================= MANDAP walk + vows
const Gold = () => <defs><linearGradient id="sggold" x1="0" x2="1"><stop offset="0" stopColor="#8A6114" /><stop offset=".45" stopColor="#F6E27A" /><stop offset="1" stopColor="#9C7417" /></linearGradient></defs>;
const SceneGate = () => (
  <svg viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice" aria-hidden>
    <Gold />
    <path d="M0 600 L170 330 L230 330 L400 600Z" fill="#6B2E12" opacity=".55" />
    {[0, 1, 2, 3, 4].map((k) => { const t = k / 4; const y = 350 + t * 230; const dx = 30 + t * 150; return <g key={k}>{[200 - dx, 200 + dx].map((x) => <g key={x}><ellipse cx={x} cy={y} rx={5 + t * 8} ry={2 + t * 3} fill="#B45309" /><path d={`M${x} ${y - 6 - t * 14} q${3 + t * 4} ${5 + t * 7} 0 ${6 + t * 12} q${-3 - t * 4} ${-5 - t * 7} 0 ${-6 - t * 12}Z`} fill="#FFC93C" className="mj-flame" /></g>)}</g>; })}
    <path d="M70 600 L70 210 Q70 70 200 50 Q330 70 330 210 L330 600 L290 600 L290 220 Q290 112 200 96 Q110 112 110 220 L110 600Z" fill="url(#sggold)" />
    <path d="M110 120 Q200 170 290 120" stroke="#F59E0B" strokeWidth="9" fill="none" strokeDasharray="1 11" strokeLinecap="round" />
    {Array.from({ length: 13 }, (_, i) => <path key={i} d={`M${118 + i * 14} ${130 + Math.sin((i / 12) * Math.PI) * 22} l-6 16 h12Z`} fill={i % 2 ? "#15803D" : "#22C55E"} />)}
    <circle cx="200" cy="40" r="12" fill="url(#sggold)" />
  </svg>
);
const SceneMandap = () => (
  <svg viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice" aria-hidden>
    <Gold />
    <path d="M60 230 L200 140 L340 230Z" fill="#9F1239" stroke="url(#sggold)" strokeWidth="6" />
    {[80, 150, 250, 320].map((x) => <g key={x}><rect x={x - 8} y="230" width="16" height="300" fill="url(#sggold)" />{Array.from({ length: 12 }, (_, k) => <circle key={k} cx={x + (x < 200 ? 22 : -22)} cy={240 + k * 15} r="5.5" fill={["#F59E0B", "#EA580C", "#FBBF24"][k % 3]} />)}</g>)}
    <rect x="40" y="525" width="320" height="22" fill="url(#sggold)" />
    <path d="M170 500 h60 l-8 24 h-44Z" fill="#78350F" />
    <path className="mj-flame" d="M200 430 C218 460 222 480 200 500 C178 480 182 460 200 430Z" fill="#FFB020" />
    <path className="mj-flame" d="M200 455 C208 470 210 482 200 494 C190 482 192 470 200 455Z" fill="#FFF3C4" />
  </svg>
);
const SceneDinner = () => (
  <svg viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice" aria-hidden>
    <Gold />
    {[0, 1, 2].map((r) => <g key={r}><path d={`M-20 ${90 + r * 50} Q200 ${170 + r * 60} 420 ${90 + r * 50}`} stroke="#3F2A1C" fill="none" />
      {Array.from({ length: 15 }, (_, i) => { const t = i / 14; const x = -20 + t * 440; const y = (1 - t) * (1 - t) * (90 + r * 50) + 2 * (1 - t) * t * (170 + r * 60) + t * t * (90 + r * 50); return <circle key={i} cx={x} cy={y + 4} r="4" fill="#FFE8A3" className="sg-bulb" style={{ animationDelay: `${(i + r) * 0.17}s` }} />; })}</g>)}
    {[[90, 440, 1], [310, 440, 1], [200, 520, 1.3]].map(([x, y, s]) => <g key={x} transform={`translate(${x} ${y}) scale(${s})`}><ellipse rx="62" ry="18" fill="#F5EBDD" /><rect x="-62" y="0" width="124" height="34" fill="#E9DCC8" /><ellipse cy="34" rx="62" ry="10" fill="#D8C7AE" />{[-30, 0, 30].map((cx) => <g key={cx}><rect x={cx - 2} y="-22" width="4" height="16" fill="#FFF" /><circle className="mj-flame" cx={cx} cy="-26" r="3.5" fill="#FFC93C" /></g>)}</g>)}
  </svg>
);
const SCENES = [
  { Art: SceneGate, label: "Welcome", sub: "Step through the gate" },
  { Art: SceneMandap, label: "The Wedding", sub: "Around the sacred fire" },
  { Art: SceneDinner, label: "Dinner & Celebrations", sub: "Under a thousand lights" },
];

// Each scene fades in, then the camera moves gently into it as you scroll on.
function sceneLook(p, i, n) {
  const t = p * n - i;
  const last = i === n - 1;
  let o = t < -0.15 ? 0 : t < 0 ? 1 + t / 0.15 : !last && t > 0.8 ? Math.max(0, 1 - (t - 0.8) / 0.3) : 1;
  if (i === 0 && t < 0) o = 1;
  const sc = 1 + Math.max(0, Math.min(t, last ? 0.5 : 1.1)) * 0.65;
  return { o, sc };
}

function MandapWalk({ w, embedded }) {
  const ref = useRef(null);
  const p = useScrollProgress(ref, "sticky");
  const events = eventsOf(w);
  // Use the couple's own events for the three stops when they have them.
  const stops = SCENES.map((s, i) => {
    const e = events.length >= 3 ? events[Math.round((i / 2) * (events.length - 1))] : events[i];
    return { ...s, e };
  });
  if (embedded) {
    // The editor shows the three scenes side by side instead of a long scroll.
    return (
      <section className="mt-16" data-testid="sig-walk">
        <div className="text-center"><div className="ps-eyebrow">Walk with us</div><h2 className="ps-script mt-2 text-4xl" style={{ color: "var(--p)" }}>Your journey through the day</h2></div>
        <div className="mt-6 grid grid-cols-3 gap-2">{stops.map((s, i) => <div key={i} className="sg-scene-mini"><s.Art /><div className="sg-scene-mini-label">{s.e?.name || s.label}</div></div>)}</div>
      </section>
    );
  }
  return (
    <section ref={ref} className="sg-walk" data-testid="sig-walk" data-progress={p.toFixed(2)}>
      <div className="sg-walk-sticky">
        <div className="sg-walk-sky" />
        {stops.map((s, i) => {
          const { o, sc } = sceneLook(p, i, stops.length);
          return (
            <div key={i} className="sg-scene" style={{ opacity: o, transform: `scale(${sc})`, visibility: o > 0.01 ? "visible" : "hidden" }}>
              <s.Art />
            </div>
          );
        })}
        {/* Captions sit above the zooming scenes so they stay readable. */}
        {stops.map((s, i) => {
          const t = p * 3 - i;
          const last = i === stops.length - 1;
          const to = last && t > 0.4 ? 1 : Math.max(0, 1 - Math.abs(t - 0.4) / 0.42);
          return (
            <div key={`t${i}`} className="sg-scene-text" style={{ opacity: i === 0 && t < 0.4 ? 1 : to }} data-testid="sig-walk-caption">
              <div className="ps-eyebrow" style={{ color: "#F6E27A" }}>{`Stop ${i + 1} of 3 · ${s.sub}`}</div>
              <div className="sg-scene-title">{s.e?.name || s.label}</div>
              {s.e && when(s.e) && <div className="sg-scene-when">{when(s.e)}</div>}
              {s.e?.venue && <div className="sg-scene-when">{s.e.venue}</div>}
            </div>
          );
        })}
        <div className="sg-walk-hint" style={{ opacity: p < 0.05 ? 1 : 0 }}>scroll to walk in ↓</div>
        <div className="sg-walk-bar"><span style={{ width: `${p * 100}%` }} /></div>
      </div>
    </section>
  );
}

const VOWS = [
  ["Nourishment", "To provide for and nourish each other, always."],
  ["Strength", "To grow strong together — in body, mind and spirit."],
  ["Prosperity", "To share our fortunes and build a life of plenty."],
  ["Family", "To love and respect each other's families as our own."],
  ["Children", "To raise our family with kindness and good values."],
  ["Seasons", "To walk together through every season, in health and in peace."],
  ["Friendship", "To be best friends for life — for seven lifetimes."],
];
function SaatPhere({ w }) {
  const [step, setStep] = useState(0);
  const take = () => { if (step < 7) { setStep(step + 1); ringBell(392 + step * 30); if (step === 6) setTimeout(chime, 500); } };
  const ang = (k) => (k / 7) * Math.PI * 2 - Math.PI / 2;
  const pos = step === 0 ? null : ang(step - 1);
  return (
    <section className="mt-16 text-center" data-testid="sig-phere">
      <div className="ps-eyebrow">Saat phere</div>
      <h2 className="ps-script mt-2 text-4xl" style={{ color: "var(--p)" }}>Seven steps, seven promises</h2>
      <p className="mt-1 text-sm italic opacity-70">Walk around the sacred fire with {couple(w)}</p>
      <svg viewBox="0 0 300 300" className="sg-phere">
        <circle cx="150" cy="150" r="110" className="sg-phere-path" />
        <circle cx="150" cy="150" r="110" className="sg-phere-done" pathLength="7" style={{ strokeDashoffset: 7 - step }} transform="rotate(-90 150 150)" />
        {VOWS.map((_, k) => <circle key={k} cx={150 + Math.cos(ang(k)) * 110} cy={150 + Math.sin(ang(k)) * 110} r={k < step ? 9 : 6} className={k < step ? "sg-step-on" : "sg-step"} />)}
        <path d="M128 182 h44 l-6 16 h-32Z" fill="#78350F" />
        <path className="mj-flame" d="M150 112 C166 140 170 160 150 182 C130 160 134 140 150 112Z" fill="#FFB020" />
        <path className="mj-flame" d="M150 136 C157 150 159 164 150 176 C141 164 143 150 150 136Z" fill="#FFF3C4" />
        {pos !== null && <g transform={`translate(${150 + Math.cos(pos) * 110} ${150 + Math.sin(pos) * 110})`}><circle r="15" className="sg-walker" /><text y="4" textAnchor="middle" fontSize="11" fill="#fff">{step}</text></g>}
      </svg>
      <div className="sg-vow" data-testid="sig-vow">
        {step === 0 && <span className="opacity-70">Tap “Take a step” to begin the first phera.</span>}
        {step > 0 && step <= 7 && (
          <div key={step} className="sg-vow-in">
            <div className="ps-eyebrow">Step {step} · {VOWS[step - 1][0]}</div>
            <div className="sg-vow-text">{VOWS[step - 1][1]}</div>
          </div>
        )}
      </div>
      {step < 7 ? (
        <button type="button" className="ps-btn mt-4" onClick={take} data-testid="sig-step">Take a step ({step}/7)</button>
      ) : (
        <div className="sg-bound">Bound for seven lifetimes ✦</div>
      )}
    </section>
  );
}

// ======================================================================= SKY (fireworks)
function GlowEvents({ w }) {
  const events = eventsOf(w);
  if (!events.length) return null;
  return (
    <section className="mt-16" data-testid="sig-glow-events">
      <div className="text-center"><div className="ps-eyebrow">The celebrations</div><h2 className="ps-script mt-2 text-4xl" style={{ color: "var(--p)" }}>Nights to remember</h2></div>
      <div className="mt-6 space-y-5">{events.map((e, i) => <GlowCard key={e.id || i} e={e} />)}</div>
    </section>
  );
}
function GlowCard({ e }) {
  const ref = useRef(null);
  const on = useInView(ref, 0.5);
  return (
    <div ref={ref} className={`sg-glow-card ${on ? "sg-glow-on" : ""}`} data-testid="sig-glow-card">
      <div className="sg-glow-in">
        <div className="sg-glow-name">{e.name}</div>
        {when(e) && <div className="sg-glow-when">{when(e)}</div>}
        {e.venue && <div className="mt-1 flex items-start justify-center gap-1.5 text-[15px]"><MapPin className="mt-1 h-4 w-4 shrink-0" /> {e.venue}</div>}
        {e.note && <div className="mt-1 text-[15px] italic opacity-75">{e.note}</div>}
      </div>
    </div>
  );
}

function SkyWall({ shareId, embedded, guestName }) {
  const b = useBlessings(shareId, embedded, guestName);
  const canvasRef = useRef(null);
  const boxRef = useRef(null);
  const launchRef = useRef(() => {});
  const [labels, setLabels] = useState([]);
  const items = useRef(b.items);
  items.current = b.items;
  useEffect(() => {
    const c = canvasRef.current;
    const box = boxRef.current;
    if (!c || !box) return undefined;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let W = 0; let H = 0;
    const size = () => { W = box.clientWidth; H = box.clientHeight; c.width = W * dpr; c.height = H * dpr; };
    size();
    const ctx = c.getContext("2d");
    const stars = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random() * 0.8, s: Math.random() * 1.4 + 0.3, t: Math.random() * 6 }));
    const rockets = [];
    const sparks = [];
    const PAL = ["#FFD166", "#F472B6", "#60A5FA", "#34D399", "#F87171", "#FDE68A", "#C4B5FD"];
    let visible = true;
    let next = 0;
    let idx = 0;
    launchRef.current = (msg, x) => {
      const tx = x ?? (0.2 + Math.random() * 0.6) * W;
      rockets.push({ x: tx + (Math.random() - 0.5) * 40, y: H, tx, ty: H * (0.22 + Math.random() * 0.2), msg, col: PAL[(Math.random() * PAL.length) | 0] });
    };
    const burst = (r) => {
      const n = 70;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const v = 1.6 + Math.random() * 2.4;
        sparks.push({ x: r.x, y: r.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, col: Math.random() < 0.2 ? "#FFFFFF" : r.col });
      }
      if (r.msg) {
        const id = `${Date.now()}-${Math.random()}`;
        setLabels((l) => [...l.slice(-2), { id, x: Math.max(18, Math.min(82, (r.x / W) * 100)), y: Math.max(14, (r.y / H) * 100), msg: r.msg }]);
        setTimeout(() => setLabels((l) => l.filter((q) => q.id !== id)), 3800);
      }
    };
    let raf;
    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      if (!visible) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "rgba(8,6,20,0.28)";
      ctx.fillRect(0, 0, W, H);
      for (const s of stars) { ctx.globalAlpha = 0.4 + 0.4 * Math.sin(now / 700 + s.t); ctx.fillStyle = "#fff"; ctx.fillRect(s.x * W, s.y * H, s.s, s.s); }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "lighter";
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        const py = r.y;
        r.y -= 6.5; r.x += (r.tx - r.x) * 0.04;
        ctx.strokeStyle = "rgba(255,220,160,.8)"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(r.x, py + 10); ctx.lineTo(r.x, r.y); ctx.stroke();
        if (r.y <= r.ty) { burst(r); rockets.splice(i, 1); }
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx; s.y += s.vy; s.vy += 0.035; s.vx *= 0.985; s.vy *= 0.985; s.life -= 0.012;
        if (s.life <= 0) { sparks.splice(i, 1); continue; }
        ctx.globalAlpha = s.life; ctx.fillStyle = s.col;
        ctx.beginPath(); ctx.arc(s.x, s.y, 1.8, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      // Replay the guests' wishes one after another.
      if (now > next && !reduced()) {
        next = now + 3400;
        const list = items.current;
        if (list.length) { const x = list[idx % list.length]; idx++; launchRef.current(`${x.message} — ${first(x.name)}`); }
        else launchRef.current("");
      }
    };
    raf = requestAnimationFrame(tick);
    const io = typeof IntersectionObserver !== "undefined" ? new IntersectionObserver(([e]) => { visible = e.isIntersecting; }) : null;
    io?.observe(box);
    window.addEventListener("resize", size);
    return () => { cancelAnimationFrame(raf); io?.disconnect(); window.removeEventListener("resize", size); };
  }, []);
  const tapSky = (e) => {
    const r = boxRef.current.getBoundingClientRect();
    launchRef.current("", e.clientX - r.left);
  };
  const onSubmit = async (e) => { const item = await b.send(e); if (item) launchRef.current(`${item.message} — ${first(item.name)}`); };
  return (
    <section className="mt-16 text-center" data-testid="sig-sky">
      <div className="ps-eyebrow">Wishes in the sky</div>
      <h2 className="ps-script mt-2 text-4xl" style={{ color: "var(--p)" }}>Launch a firework for us</h2>
      <p className="mt-1 text-sm italic opacity-70">Every wish bursts across the sky · tap the sky for fun</p>
      <div ref={boxRef} className="sg-sky" onClick={tapSky} data-testid="sig-sky-canvas">
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
        {labels.map((l) => <div key={l.id} className="sg-sky-msg" style={{ left: `${l.x}%`, top: `${l.y}%` }}>{l.msg}</div>)}
      </div>
      <Form b={{ ...b, onSubmit }} cta="Launch my wish" placeholder="Your wish for the couple…" testid="sig-sky" />
    </section>
  );
}

// ======================================================================= registry
// Slots: Events replaces the events timeline; Before/After sit around it;
// Rsvp wraps the reply form; Wall replaces the blessings wall.
export const SIGNATURES = {
  theatre: { Events: Playbill, Rsvp: TicketRsvp, Wall: CurtainCall },
  mehendi: { Before: MehendiHunt, Events: PalluEvents, After: Bangles },
  diya: { Events: BellEvents, Wall: DiyaWall },
  mandap: { Events: MandapWalk, After: SaatPhere },
  sky: { Events: GlowEvents, Wall: SkyWall },
};

export const SIGNATURE_CSS = `
.sg-form{ max-width:28rem; margin:1.25rem auto 0; display:flex; flex-direction:column; gap:.6rem; font-family:'Outfit', sans-serif; text-align:left; }
.sg-form input, .sg-form textarea{ width:100%; border-radius:.6rem; border:1px solid color-mix(in srgb, var(--g) 55%, transparent); background: color-mix(in srgb, var(--paper) 88%, #fff); color:var(--ink); padding:.55rem .75rem; font-size:14px; outline:none; resize:none; }

/* theatre */
.sg-bill{ position:relative; margin:0 auto; max-width:30rem; padding:2.2rem 1.6rem 1.6rem; text-align:center; color:#2A1418; font-family:'Cormorant Garamond', serif;
  background: radial-gradient(ellipse at 50% 0, #FFF8EA, #F3E5C8); border:2px solid #8B1028; outline:1px solid #C9A24D; outline-offset:-9px; box-shadow:0 18px 40px rgba(0,0,0,.35); }
.sg-bill-corner{ position:absolute; width:26px; height:26px; border:2px solid #C9A24D; }
.sg-c1{ top:14px; left:14px; border-right:0; border-bottom:0; } .sg-c2{ top:14px; right:14px; border-left:0; border-bottom:0; }
.sg-c3{ bottom:14px; left:14px; border-right:0; border-top:0; } .sg-c4{ bottom:14px; right:14px; border-left:0; border-top:0; }
.sg-bill-eyebrow{ font-family:'Outfit', sans-serif; font-size:10px; letter-spacing:.32em; text-transform:uppercase; color:#8B1028; }
.sg-bill-title{ font-family:'Great Vibes', cursive; font-size:48px; color:#8B1028; line-height:1.1; margin-top:.4rem; }
.sg-bill-sub{ font-style:italic; font-size:18px; }
.sg-rule{ height:1px; margin:1rem auto; width:70%; background: linear-gradient(90deg, transparent, #C9A24D, transparent); }
.sg-cast{ font-size:16px; line-height:1.6; } .sg-cast b{ color:#8B1028; }
.sg-acts{ list-style:none; padding:0; margin:0; }
.sg-act{ position:relative; padding:1rem .5rem; border-bottom:1px dashed #C9A24D; opacity:.32; filter:grayscale(.8); transition: opacity 1s ease, filter 1s ease; }
.sg-act:last-child{ border-bottom:0; }
.sg-act::before{ content:""; position:absolute; inset:-6px -12px; background: radial-gradient(ellipse at 50% 40%, rgba(255,226,150,.55), transparent 65%); opacity:0; transform:scale(.6); transition: opacity 1s ease, transform 1s ease; pointer-events:none; }
.sg-lit{ opacity:1; filter:none; } .sg-lit::before{ opacity:1; transform:scale(1); }
.sg-act-num{ font-family:'Outfit', sans-serif; font-size:11px; letter-spacing:.3em; text-transform:uppercase; color:#B08A2E; }
.sg-act-name{ font-size:26px; font-weight:600; color:#8B1028; }
.sg-act-meta{ font-family:'Outfit', sans-serif; font-size:12px; letter-spacing:.14em; text-transform:uppercase; }
.sg-act-venue{ display:flex; gap:.3rem; justify-content:center; align-items:center; font-size:15px; margin-top:.2rem; }
.sg-act-note{ font-style:italic; opacity:.75; font-size:15px; }
.sg-bill-foot{ margin-top:1rem; font-family:'Outfit', sans-serif; font-size:10px; letter-spacing:.28em; text-transform:uppercase; color:#8B1028; }
.sg-ticket{ position:relative; display:flex; max-width:26rem; margin:1.25rem auto 0; filter: drop-shadow(0 12px 22px rgba(0,0,0,.35)); font-family:'Outfit', sans-serif; text-align:left; }
.sg-ticket-main{ flex:1; padding:1rem 1.1rem; color:#2A1418; border-radius:12px 0 0 12px; background: linear-gradient(135deg, #F6E3B4, #E9C97B);
  -webkit-mask: radial-gradient(10px at 100% 50%, transparent 98%, #000); mask: radial-gradient(10px at 100% 50%, transparent 98%, #000); }
.sg-t-eyebrow{ font-size:10px; letter-spacing:.3em; text-transform:uppercase; color:#8B1028; }
.sg-t-names{ font-family:'Great Vibes', cursive; font-size:34px; color:#8B1028; line-height:1.1; }
.sg-t-row{ display:flex; gap:.9rem; margin-top:.4rem; font-size:12px; } .sg-t-row small{ display:block; font-size:9px; letter-spacing:.2em; text-transform:uppercase; opacity:.6; }
.sg-stub{ width:86px; flex:none; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:.4rem; border-left:2px dashed rgba(139,16,40,.5); border-radius:0 12px 12px 0;
  background: linear-gradient(135deg, #8B1028, #5A0A1A); color:#F6E3B4; cursor:grab; touch-action:none; transform-origin: 0 100%; transition: transform .25s ease; }
.sg-stub-text{ font-size:13px; letter-spacing:.3em; font-weight:600; writing-mode: vertical-rl; }
.sg-barcode{ width:44px; height:16px; background: repeating-linear-gradient(90deg, #F6E3B4 0 2px, transparent 2px 4px, #F6E3B4 4px 5px, transparent 5px 8px); }
.sg-stub-hint{ font-size:10px; opacity:.8; animation: sg-nudge 1.6s ease-in-out infinite; }
@keyframes sg-nudge{ 50%{ transform:translateX(4px); } }
.sg-torn{ transition: transform 1.1s cubic-bezier(.5,0,.7,1), opacity 1.1s ease; transform: translate(60px, 220px) rotate(48deg) !important; opacity:0; pointer-events:none; }
.sg-reply{ display:grid; grid-template-rows:0fr; transition: grid-template-rows .8s ease; } .sg-reply > *{ overflow:hidden; } .sg-reply-on{ grid-template-rows:1fr; margin-top:1rem; }
.sg-callstage{ position:relative; overflow:hidden; margin:1.25rem auto 0; max-width:30rem; height:200px; border-radius:16px 16px 6px 6px;
  background: radial-gradient(ellipse at 50% 120%, rgba(255,230,180,.55), transparent 60%), linear-gradient(180deg, #2A0509, #12060A); border-top:10px solid #8B1028;
  display:flex; flex-direction:column; align-items:center; justify-content:center; gap:.9rem; }
.sg-callnames{ font-family:'Great Vibes', cursive; font-size:40px; color:#F6E3B4; text-shadow:0 0 18px rgba(255,210,140,.6); }
.sg-clap{ border-radius:999px; padding:.5rem 1.2rem; background:#F6E3B4; color:#5A0A1A; font-family:'Outfit', sans-serif; font-size:14px; box-shadow:0 0 0 0 rgba(246,227,180,.5); animation: mj-pulse 2s infinite; }
.sg-rose{ position:absolute; top:-20px; width:16px; height:16px; border-radius:50% 0 50% 50%; background: radial-gradient(circle at 30% 30%, #FB7185, #9F1239); animation: sg-rosefall 2.4s ease-in forwards; transform: rotate(var(--r)); }
@keyframes sg-rosefall{ to{ transform: translateY(230px) rotate(calc(var(--r) + 220deg)); } }
.sg-notes{ display:grid; gap:.8rem; margin-top:1.2rem; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); }
.sg-note{ margin:0; padding:.9rem 1rem; text-align:left; background:#F6E3B4; color:#2A1418; border-left:6px solid #8B1028; border-radius:4px; font-size:16px; box-shadow:0 6px 14px rgba(0,0,0,.25); }
.sg-note figcaption{ margin-top:.4rem; font-family:'Outfit', sans-serif; font-size:11px; letter-spacing:.18em; text-transform:uppercase; color:#8B1028; }

/* mehendi */
.sg-hand-wrap{ margin:1rem auto 0; max-width:300px; }
.sg-hand{ width:100%; height:auto; cursor:crosshair; filter: drop-shadow(0 12px 24px rgba(0,0,0,.25)); }
.sg-hidden-name{ font-family:'Great Vibes', cursive; transition: fill .6s ease, font-size .6s ease; }
.sg-found .sg-hidden-name{ fill:#B91C1C; font-size:20px; }
.sg-hint-ring{ fill: rgba(255,215,120,.25); stroke:#F6C453; stroke-width:2; animation: sg-pulse 1.4s ease-in-out infinite; transform-box: fill-box; transform-origin:center; }
@keyframes sg-pulse{ 50%{ transform:scale(1.15); opacity:.5; } }
.sg-miss{ fill:none; stroke:#fff; stroke-width:2; animation: sg-missfade .7s ease forwards; transform-box: fill-box; transform-origin:center; }
@keyframes sg-missfade{ to{ transform:scale(1.8); opacity:0; } }
.sg-found-ring{ fill:none; stroke:#D4A017; stroke-width:3; stroke-dasharray: 300; stroke-dashoffset:300; animation: sg-drawring 1s ease forwards; }
@keyframes sg-drawring{ to{ stroke-dashoffset:0; } }
.sg-hunt-msg{ min-height:1.6em; margin-top:.6rem; font-style:italic; font-size:17px; color:var(--p); }
.sg-pallu{ border-radius:10px; overflow:hidden; box-shadow:0 8px 18px rgba(0,0,0,.18); }
.sg-pallu-head{ position:relative; display:flex; width:100%; align-items:center; justify-content:space-between; padding:1.25rem 1.1rem; color:#FFF6E3;
  background: radial-gradient(circle, rgba(255,226,140,.5) 1.4px, transparent 2px) 0 0/18px 18px, linear-gradient(135deg, var(--c), color-mix(in srgb, var(--c) 70%, #000)); }
.sg-zari{ position:absolute; left:0; right:0; top:0; height:8px; background: repeating-linear-gradient(90deg, #D4A017 0 6px, #F6E27A 6px 10px, #8A6114 10px 12px); }
.sg-zari-b{ top:auto; bottom:0; }
.sg-pallu-name{ font-size:24px; font-weight:600; } .sg-pallu-tap{ font-family:'Outfit', sans-serif; font-size:11px; letter-spacing:.2em; text-transform:uppercase; opacity:.85; }
.sg-pallu-body{ display:grid; grid-template-rows:0fr; transition: grid-template-rows .7s ease; background: color-mix(in srgb, var(--c) 10%, var(--paper)); }
.sg-pallu-body > div{ overflow:hidden; } .sg-unfold .sg-pallu-body{ grid-template-rows:1fr; }
.sg-pallu-in{ padding:0 1rem; text-align:center; font-size:16px; transform: perspective(600px) rotateX(-70deg); transform-origin:top; opacity:0; transition: transform .7s ease, opacity .7s ease, padding .7s ease; }
.sg-unfold .sg-pallu-in{ transform:none; opacity:1; padding:1rem; }
.sg-pallu-when{ font-family:'Outfit', sans-serif; font-size:12px; letter-spacing:.18em; text-transform:uppercase; color:var(--c); font-weight:600; }
.sg-pallu-dress{ margin-top:.5rem; font-family:'Outfit', sans-serif; font-size:12px; }
.sg-wrist{ display:flex; justify-content:center; margin:1rem auto .6rem; padding:.6rem; }
.sg-bangle{ width:18px; height:110px; margin-left:-6px; border-radius:50%; border:6px solid var(--c); box-shadow: inset 0 0 0 1px rgba(255,255,255,.5), 0 4px 8px rgba(0,0,0,.25);
  background: radial-gradient(circle at 50% 20%, rgba(255,255,255,.6) 0 1px, transparent 2px) 0 0/8px 10px; animation: sg-jingle .5s ease; }
@keyframes sg-jingle{ 30%{ transform: translateY(-6px) rotate(-6deg); } 60%{ transform: translateY(2px) rotate(4deg); } }
.sg-days{ font-size:22px; } .sg-days b{ font-family:'Great Vibes', cursive; font-size:54px; color:var(--p); font-weight:400; margin-right:.2rem; }

/* diya */
.sg-kolam{ max-width:240px; margin:0 auto; }
.sg-kolam svg{ width:100%; } .sg-kolam circle{ fill:var(--g); }
.sg-kolam path{ fill:none; stroke:var(--p); stroke-width:2; stroke-linecap:round; stroke-dasharray:1; transition: stroke-dashoffset .2s linear; }
.sg-bell-list{ margin-top:1.4rem; display:flex; flex-direction:column; gap:1.1rem; }
.sg-bell-item{ display:flex; gap:.8rem; align-items:flex-start; }
.sg-bellbtn{ flex:none; transform-origin:50% 0; padding-top:4px; } .sg-swing{ animation: mj-ring 1.3s ease-out; }
.sg-bell-card{ flex:1; padding:.9rem 1.1rem; border-radius:14px; border:1.5px solid var(--g); background: color-mix(in srgb, var(--paper) 85%, #fff); box-shadow:0 6px 16px rgba(0,0,0,.12); }
.sg-bell-name{ font-size:24px; font-weight:600; color:var(--p); }
.sg-bell-body{ display:grid; grid-template-rows:0fr; transition: grid-template-rows .7s ease; font-size:16px; } .sg-bell-body > div{ overflow:hidden; } .sg-rung .sg-bell-body{ grid-template-rows:1fr; }
.sg-bell-when{ font-family:'Outfit', sans-serif; font-size:12px; letter-spacing:.18em; text-transform:uppercase; color:var(--g); font-weight:600; margin-top:.2rem; }
.sg-bell-tap{ font-family:'Outfit', sans-serif; font-size:11px; letter-spacing:.22em; text-transform:uppercase; opacity:.6; }
.sg-diyas{ display:grid; grid-template-columns: repeat(6, 1fr); gap:.3rem; margin:1.2rem auto 0; max-width:28rem; padding:1rem .6rem; border-radius:16px; background: radial-gradient(ellipse at 50% 100%, #3B1A08, #1A0C05); }
.sg-diya-btn{ display:flex; flex-direction:column; align-items:center; font-family:'Outfit', sans-serif; font-size:10px; color:#FDE7B0; border-radius:10px; padding:.2rem 0; }
.sg-diya-btn.sg-sel{ background: rgba(255,200,90,.15); }
.sg-diya{ width:100%; max-width:52px; } .sg-unlit{ opacity:.45; }
.sg-flame{ transform-box: fill-box; transform-origin:50% 100%; animation: mj-flick 1.3s ease-in-out infinite alternate; }
.sg-fresh .sg-flame, .sg-fresh .sg-glow{ animation: sg-ignite 1s ease-out, mj-flick 1.3s ease-in-out 1s infinite alternate; }
@keyframes sg-ignite{ from{ transform:scale(0); opacity:0; } }
.sg-diya-msg{ max-width:26rem; margin:.9rem auto 0; padding:.8rem 1rem; border-radius:12px; background: color-mix(in srgb, var(--g) 18%, var(--paper)); font-size:17px; font-style:italic; }
.sg-diya-msg small{ display:block; margin-top:.3rem; font-style:normal; font-family:'Outfit', sans-serif; font-size:11px; letter-spacing:.16em; text-transform:uppercase; opacity:.7; }

/* mandap walk */
.sg-walk{ position:relative; height:330vh; margin:4rem -1rem 0; }
.sg-walk-sticky{ position:sticky; top:0; height:100vh; overflow:hidden; }
.sg-walk-sky{ position:absolute; inset:0; background: radial-gradient(ellipse at 50% 30%, #7A2E1C, #2A0F0A 70%); }
.sg-scene{ position:absolute; inset:0; transform-origin:50% 45%; will-change: transform, opacity; }
.sg-scene svg{ position:absolute; inset:0; width:100%; height:100%; }
.sg-scene-text{ position:absolute; z-index:2; left:6%; right:6%; top:7%; padding:.8rem .6rem; border-radius:14px; text-align:center; color:#FFF4E0; text-shadow:0 2px 10px rgba(0,0,0,.8); background: radial-gradient(ellipse, rgba(20,6,4,.6), transparent 72%); transition: opacity .2s linear; pointer-events:none; }
.sg-scene-title{ font-family:'Great Vibes', cursive; font-size:clamp(30px, 9vw, 42px); line-height:1.15; color:#F6E27A; overflow-wrap:anywhere; }
.sg-scene-when{ font-family:'Outfit', sans-serif; font-size:12px; letter-spacing:.16em; text-transform:uppercase; }
.sg-walk-hint{ position:absolute; left:0; right:0; bottom:9%; text-align:center; color:#FFF4E0; font-family:'Outfit', sans-serif; font-size:12px; letter-spacing:.2em; text-transform:uppercase; transition: opacity .4s ease; }
.sg-walk-bar{ position:absolute; left:20%; right:20%; bottom:5%; height:3px; border-radius:3px; background: rgba(255,255,255,.2); } .sg-walk-bar span{ display:block; height:100%; background:#F6E27A; border-radius:3px; }
.sg-bulb{ animation: sg-twinkle 1.8s ease-in-out infinite alternate; } @keyframes sg-twinkle{ to{ opacity:.45; } }
.sg-scene-mini{ position:relative; aspect-ratio:2/3; border-radius:10px; overflow:hidden; background: radial-gradient(ellipse at 50% 30%, #7A2E1C, #2A0F0A 70%); }
.sg-scene-mini svg{ position:absolute; inset:0; width:100%; height:100%; }
.sg-scene-mini-label{ position:absolute; left:0; right:0; top:8%; text-align:center; font-size:13px; color:#F6E27A; }
.sg-phere{ width:min(100%, 300px); margin:1rem auto 0; display:block; }
.sg-phere-path{ fill:none; stroke: color-mix(in srgb, var(--g) 40%, transparent); stroke-width:3; stroke-dasharray: 2 8; }
.sg-phere-done{ fill:none; stroke:var(--g); stroke-width:4; stroke-dasharray:7; transition: stroke-dashoffset .9s ease; }
.sg-step{ fill: color-mix(in srgb, var(--g) 35%, var(--paper)); } .sg-step-on{ fill:var(--p); stroke:var(--g); stroke-width:2; }
.sg-walker{ fill:var(--p); stroke:var(--gl); stroke-width:2; }
.sg-vow{ min-height:5.2rem; max-width:24rem; margin:.4rem auto 0; display:flex; align-items:center; justify-content:center; }
.sg-vow-in{ animation: sg-rise .7s ease; } @keyframes sg-rise{ from{ opacity:0; transform:translateY(10px); } }
.sg-vow-text{ font-size:21px; font-style:italic; margin-top:.3rem; }
.sg-bound{ margin-top:1rem; font-family:'Great Vibes', cursive; font-size:36px; color:var(--p); animation: sg-rise .8s ease; }

/* sky */
.sg-glow-card{ position:relative; border-radius:16px; padding:2px; background: rgba(255,255,255,.08); overflow:hidden; }
.sg-glow-card::before{ content:""; position:absolute; inset:-60%; background: conic-gradient(from 0deg, transparent 0 70%, #FFD166 80%, #FFF 85%, #F97316 90%, transparent 100%); opacity:0; }
.sg-glow-on::before{ opacity:1; animation: sg-spin 3.4s linear infinite; }
@keyframes sg-spin{ to{ transform: rotate(1turn); } }
.sg-glow-in{ position:relative; border-radius:14px; padding:1.2rem 1rem; text-align:center; background: color-mix(in srgb, var(--paper) 92%, #000); }
.sg-glow-name{ font-family:'Great Vibes', cursive; font-size:40px; line-height:1.1; color:var(--gl); transition: text-shadow 1s ease; }
.sg-glow-on .sg-glow-name{ text-shadow: 0 0 10px #FFB347, 0 0 24px rgba(255,140,26,.7); }
.sg-glow-when{ font-family:'Outfit', sans-serif; font-size:12px; letter-spacing:.18em; text-transform:uppercase; color:var(--g); }
.sg-sky{ position:relative; height:340px; margin:1.2rem auto 0; max-width:34rem; border-radius:18px; overflow:hidden; background:#080614; cursor:pointer; box-shadow: inset 0 -40px 60px rgba(60,20,80,.5); }
.sg-sky-msg{ position:absolute; transform:translate(-50%, -50%); max-width:70%; padding:.3rem .6rem; color:#FFF8E1; font-size:16px; font-style:italic; line-height:1.3;
  text-shadow: 0 0 8px rgba(255,200,120,.9), 0 2px 6px #000; pointer-events:none; animation: sg-skymsg 3.8s ease forwards; }
@keyframes sg-skymsg{ 0%{ opacity:0; transform:translate(-50%,-30%) scale(.8);} 15%{ opacity:1; transform:translate(-50%,-50%) scale(1);} 75%{ opacity:1;} 100%{ opacity:0; transform:translate(-50%,-60%);} }
@media (prefers-reduced-motion: reduce){ .sg-glow-on::before, .sg-bulb, .sg-flame, .sg-rose, .sg-bangle{ animation:none !important; } }
`;
