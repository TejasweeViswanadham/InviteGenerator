// "Jaadu" (magic) openers: interactive reveals that use the guest's phone —
// blow on it, shake it, tilt it, swipe it. Each one also works by tapping or
// swiping when a browser won't share its microphone or motion sensors.
//   blow      — blow (or brush) away glitter; curtains part on a spotlit stage
//   veil      — swipe up to lift a sheer, embroidered veil
//   bells     — shake the phone (or tap) to ring temple bells; doors open
//   mandap    — a 3D mandap that moves as the phone tilts; tap to step inside
//   sparklers — swipe across a row of sparklers to light them
// Same contract as Openers.jsx: onStart() on the first tap (music may start),
// onDone() when the overlay can be removed.
import { useEffect, useRef, useState } from "react";
import { firstName as first } from "@/components/premium/helpers";
import { fileUrl } from "@/lib/templates";

export const MAGIC_OPENERS = [
  { id: "film", label: "Your opening video" },
  { id: "blow", label: "Blow the glitter · stage" },
  { id: "veil", label: "Lift the veil" },
  { id: "bells", label: "Shake the bells" },
  { id: "mandap", label: "3D mandap · tilt" },
  { id: "sparklers", label: "Light the sparklers" },
];
export const MAGIC_ICONS = { film: "🎬", blow: "✨", veil: "🧕", bells: "🔔", mandap: "🛕", sparklers: "🎇" };

const reduced = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const cssVar = (el, name, fallback) => (el && getComputedStyle(el).getPropertyValue(name).trim()) || fallback;
const names = (w) => `${first(w.bride)} & ${first(w.groom)}`;
const dateCity = (w) => [w.date_label, w.city].filter(Boolean).join(" · ");

// Colour stories for the "blow the glitter" stage. Each sets the curtain,
// the glitter, the spotlight and the glowing dance-floor ring.
export const GLITTER_PALETTES = [
  { id: "ruby", gown: "#FFC9D9", label: "Ruby red", curtain: "#8E0F24", deep: "#2A0509", text: "#F6E3B4", glitter: ["#E0102F", "#B3001B", "#FF2A44", "#8E0016", "#FF4D5E", "#C8102E"], flash: "#FFE3E8", light: "255,214,218", ring: "255,40,70" },
  { id: "champagne", gown: "#FBE3B2", label: "Champagne gold", curtain: "#7A6235", deep: "#140F07", text: "#F7EBCB", glitter: ["#FFF4D6", "#F3D48C", "#FFFFFF", "#D8B26A", "#FFE7A3"], light: "255,240,205", ring: "255,214,140" },
  { id: "blush", gown: "#FFBFD4", label: "Blush & rose gold", curtain: "#B0566B", deep: "#2A0E16", text: "#FFE4EC", glitter: ["#FFE4EC", "#F7B6C8", "#FFFFFF", "#E8B4A0", "#FF8FB1"], light: "255,224,234", ring: "255,150,190" },
  { id: "sapphire", gown: "#CFE0FF", label: "Sapphire & silver", curtain: "#1F3A7A", deep: "#060C20", text: "#E8F0FF", glitter: ["#E8F0FF", "#B8C8EE", "#FFFFFF", "#7FA6FF", "#D6E2FF"], light: "220,232,255", ring: "140,180,255" },
  { id: "emerald", gown: "#D2F2E2", label: "Emerald & gold", curtain: "#0F5132", deep: "#04140D", text: "#F3E7C4", glitter: ["#FFF4D6", "#E9C46A", "#FFFFFF", "#5FD39A", "#B8F0D0"], light: "235,245,215", ring: "120,230,170" },
];
const paletteOf = (id) => GLITTER_PALETTES.find((x) => x.id === id);

// Sparkle on the stage once the curtain rises: gold foil flakes that drift
// down through the spotlight and flash as they turn, star glints, a glowing
// ring of light on the dance floor with lights running round it, and a burst
// of sparkles at the moment the curtain opens. Two canvases: one behind the
// couple (back of the ring, glints) and one in front (front of the ring,
// falling foil, the burst).
function StageSparkle({ on, back, front, colors, ring, floor = true, flash = "#FFFFFF" }) {
  useEffect(() => {
    if (!on) return undefined;
    const cb = back.current;
    const cf = front.current;
    if (!cb || !cf) return undefined;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = cf.clientWidth;
    const H = cf.clientHeight;
    [cb, cf].forEach((c) => { c.width = W * dpr; c.height = H * dpr; c.getContext("2d").setTransform(dpr, 0, 0, dpr, 0, 0); });
    const xb = cb.getContext("2d");
    const xf = cf.getContext("2d");
    const pick = () => colors[(Math.random() * colors.length) | 0];
    const flashColor = flash;
    const cx = W / 2;
    const cy = H * 0.872;
    const rx = Math.min(W * 0.38, 190);
    const ry = rx * 0.2;
    // Foil flakes fall mostly inside the spotlight cone.
    const flake = (y) => {
      const t = Math.random();
      const spread = (0.08 + t * 0.34) * W;
      return { x: cx + (Math.random() * 2 - 1) * spread, y: y ?? -10 - Math.random() * H, vy: 0.35 + Math.random() * 0.9, vx: (Math.random() - 0.5) * 0.25,
        a: Math.random() * 6.28, va: (Math.random() - 0.5) * 0.12, w: 2 + Math.random() * 3.5, h: 1 + Math.random() * 1.6, c: pick(), sw: Math.random() * 6.28 };
    };
    const flakes = Array.from({ length: Math.round(Math.min(220, W * 0.45)) }, () => flake(Math.random() * H));
    const glints = Array.from({ length: 26 }, () => ({ x: cx + (Math.random() * 2 - 1) * W * 0.42, y: H * (0.08 + Math.random() * 0.75), p: Math.random() * 6.28, sp: 0.6 + Math.random() * 1.4, s: 4 + Math.random() * 9, c: pick() }));
    const burst = Array.from({ length: 120 }, () => {
      const a = -Math.PI * (0.1 + Math.random() * 0.8);
      const v = 2 + Math.random() * 6;
      return { x: cx + (Math.random() - 0.5) * rx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, c: pick() };
    });
    const star = (ctx, x, y, s, alpha, c) => {
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = c;
      ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(x - s, y); ctx.lineTo(x + s, y); ctx.moveTo(x, y - s); ctx.lineTo(x, y + s); ctx.stroke();
      ctx.lineWidth = 0.7;
      ctx.beginPath(); ctx.moveTo(x - s * 0.45, y - s * 0.45); ctx.lineTo(x + s * 0.45, y + s * 0.45); ctx.moveTo(x + s * 0.45, y - s * 0.45); ctx.lineTo(x - s * 0.45, y + s * 0.45); ctx.stroke();
      ctx.fillStyle = "#fff";
      ctx.beginPath(); ctx.arc(x, y, 1.3, 0, 6.28); ctx.fill();
    };
    const ringArc = (ctx, from, to, t) => {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const pulse = 0.75 + 0.25 * Math.sin(t / 600);
      ctx.shadowColor = `rgba(${ring},0.9)`;
      ctx.shadowBlur = 18;
      ctx.strokeStyle = `rgba(${ring},${0.75 * pulse})`;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, from, to); ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = `rgba(255,255,255,${0.55 * pulse})`;
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, from, to); ctx.stroke();
      // lights running round the ring
      for (let k = 0; k < 10; k++) {
        const a = ((t / 2600) * 6.28 + (k / 10) * 6.28) % 6.28;
        const inside = from === 0 ? a < Math.PI : a >= Math.PI;
        if (!inside) continue;
        const x = cx + Math.cos(a) * rx;
        const y = cy + Math.sin(a) * ry;
        const g = ctx.createRadialGradient(x, y, 0, x, y, 9);
        g.addColorStop(0, "rgba(255,255,255,0.95)");
        g.addColorStop(1, `rgba(${ring},0)`);
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, 9, 0, 6.28); ctx.fill();
      }
      ctx.restore();
    };
    const t0 = performance.now();
    let raf;
    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      const t = now - t0;
      const fade = Math.min(1, t / 1200);
      xb.clearRect(0, 0, W, H);
      xf.clearRect(0, 0, W, H);
      // back: glints and the far side of the ring
      xb.globalCompositeOperation = "lighter";
      for (const g of glints) {
        const a = Math.max(0, Math.sin(t / 1000 * g.sp + g.p));
        if (a > 0.05) star(xb, g.x, g.y, g.s * a, a * 0.9 * fade, g.c);
      }
      // the round stage platform: a glossy top and a dark side
      xb.globalCompositeOperation = "source-over";
      xb.globalAlpha = fade;
      if (floor) {
      const side = H * 0.045;
      const sideG = xb.createLinearGradient(0, cy, 0, cy + side);
      sideG.addColorStop(0, "rgba(40,10,18,0.95)"); sideG.addColorStop(1, "rgba(10,2,6,0.95)");
      xb.fillStyle = sideG;
      xb.beginPath(); xb.ellipse(cx, cy + side, rx, ry, 0, 0, Math.PI); xb.lineTo(cx - rx, cy); xb.ellipse(cx, cy, rx, ry, 0, Math.PI, 0, true); xb.closePath(); xb.fill();
      const topG = xb.createRadialGradient(cx, cy - ry * 0.3, 2, cx, cy, rx);
      topG.addColorStop(0, `rgba(${ring},0.35)`); topG.addColorStop(0.6, "rgba(30,8,14,0.9)"); topG.addColorStop(1, "rgba(14,3,7,0.95)");
      xb.fillStyle = topG;
      xb.beginPath(); xb.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); xb.fill();
      ringArc(xb, Math.PI, Math.PI * 2, t);
      }
      xb.globalAlpha = 1;
      // front: near side of the ring, foil, burst
      xf.globalAlpha = fade;
      if (floor) ringArc(xf, 0, Math.PI, t);
      for (const f of flakes) {
        f.y += f.vy; f.sw += 0.02; f.x += f.vx + Math.sin(f.sw) * 0.25; f.a += f.va;
        if (f.y > H + 10) Object.assign(f, flake(-10));
        const flash = Math.abs(Math.cos(f.a));
        xf.save();
        xf.translate(f.x, f.y);
        xf.rotate(f.a * 0.5);
        xf.globalAlpha = (0.35 + 0.65 * flash) * fade;
        xf.fillStyle = flash > 0.92 ? flashColor : f.c;
        xf.fillRect(-f.w / 2, -f.h / 2, f.w * (0.25 + 0.75 * flash), f.h);
        xf.restore();
      }
      if (t < 2600) {
        xf.globalCompositeOperation = "lighter";
        for (const b of burst) {
          if (b.life <= 0) continue;
          b.x += b.vx; b.y += b.vy; b.vy += 0.07; b.vx *= 0.985; b.life -= 0.012;
          xf.globalAlpha = Math.max(0, b.life);
          xf.fillStyle = b.c;
          xf.beginPath(); xf.arc(b.x, b.y, 1.6, 0, 6.28); xf.fill();
        }
        xf.globalCompositeOperation = "source-over";
      }
      xf.globalAlpha = 1;
    };
    if (!reduced()) raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [on]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

// One AudioContext per page, created on a tap (browsers require a gesture).
let sharedAudio = null;
const audio = () => {
  try {
    sharedAudio = sharedAudio || new (window.AudioContext || window.webkitAudioContext)();
    sharedAudio.resume?.();
    return sharedAudio;
  } catch {
    return null;
  }
};

// A soft brass temple-bell strike (inharmonic partials with long decays).
export function ringBell(base = 392) {
  const ac = audio();
  if (!ac) return;
  const now = ac.currentTime;
  const out = ac.createGain();
  out.gain.value = 0.22;
  out.connect(ac.destination);
  [[1, 1, 3.2], [2.0, 0.55, 2.4], [2.74, 0.4, 1.8], [3.76, 0.28, 1.4], [5.4, 0.16, 0.9]].forEach(([m, a, d]) => {
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = "sine";
    o.frequency.value = base * m;
    g.gain.setValueAtTime(0, now);
    g.gain.linearRampToValueAtTime(a, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, now + d);
    o.connect(g).connect(out);
    o.start(now);
    o.stop(now + d + 0.1);
  });
}

// A short shimmering chime for reveals.
export function chime() {
  const ac = audio();
  if (!ac) return;
  const now = ac.currentTime;
  [1318.5, 1568, 1975.5, 2637].forEach((f, i) => {
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = "triangle";
    o.frequency.value = f;
    const t = now + i * 0.07;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.06, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
    o.connect(g).connect(ac.destination);
    o.start(t);
    o.stop(t + 1.3);
  });
}

// iPhones ask once before sharing motion; must be called from a tap.
async function askMotion() {
  try {
    if (typeof DeviceMotionEvent !== "undefined" && DeviceMotionEvent.requestPermission) await DeviceMotionEvent.requestPermission();
    if (typeof DeviceOrientationEvent !== "undefined" && DeviceOrientationEvent.requestPermission) await DeviceOrientationEvent.requestPermission();
  } catch { /* declined: taps still work */ }
}

function Leave({ leaving, children, className = "", testid, pos, style, palette }) {
  return <div className={`${pos} inset-0 z-50 overflow-hidden mj-root ${leaving ? "mj-leaving" : ""} ${className}`} style={style} data-testid={testid} data-palette={palette}>{children}</div>;
}

// ============================================================ blow → stage
// Fallback couple for the glitter stage (used until a couple picture is
// added): a slow-dance embrace — the groom a black silhouette, head bowed to
// the bride's; the bride in a full sparkling ball gown whose blush follows the
// glitter palette (--gown2).
const SKIRT = "M132 178 L166 178 C190 206 226 262 244 322 C252 350 248 372 232 382 C194 394 104 394 66 382 C50 372 46 350 54 322 C72 262 108 206 132 178Z";
const GOWN_DOTS = (() => {
  let seed = 11;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  return Array.from({ length: 170 }, () => ({ x: 56 + rnd() * 188, y: 184 + rnd() * 202, r: 0.5 + rnd(), c: ["#FFFFFF", "#FFE6EE", "#F6D37A"][(rnd() * 3) | 0], d: rnd() * 3 }));
})();
const Couple = ({ className = "mj-couple", id = "a" }) => (
  <svg viewBox="0 0 300 400" className={className} aria-hidden>
    <defs>
      <radialGradient id={`gw${id}`} cx=".35" cy=".2" r=".95">
        <stop offset="0" stopColor="#FFFFFF" /><stop offset=".5" stopColor="#FBF1F4" /><stop offset="1" style={{ stopColor: "var(--gown2, #E5B2C2)" }} />
      </radialGradient>
      <linearGradient id={`gf${id}`} x1="0" x2="1">
        <stop offset="0" stopColor="#5a1a2a" stopOpacity=".22" /><stop offset=".45" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#5a1a2a" stopOpacity=".28" />
      </linearGradient>
      <clipPath id={`gc${id}`}><path d={SKIRT} /></clipPath>
    </defs>
    <g fill="#0B0507">
      <path d="M152 126 C160 114 172 108 182 108 L194 108 C206 110 216 118 220 132 C224 156 218 188 210 214 C206 232 204 250 204 262 L150 262 C150 230 150 190 150 160Z" />
      <path d="M176 96 C178 102 180 106 180 110 L194 110 C192 104 190 100 190 94Z" />
      <ellipse cx="180" cy="80" rx="12.5" ry="15.5" transform="rotate(-22 180 80)" />
      <path d="M168 72 C168 58 182 54 192 62 C196 66 196 70 194 72 C186 66 176 66 168 74Z" />
      <path d="M206 324 L216 388 L236 392 L224 322Z" />
    </g>
    <g className="mj-gown">
      <path d={SKIRT} fill={`url(#gw${id})`} />
      <g clipPath={`url(#gc${id})`}>
        <rect x="40" y="170" width="220" height="230" fill={`url(#gf${id})`} />
        <g stroke="var(--gown2, #E2A9BC)" strokeWidth="1" fill="none" opacity=".75">
          <path d="M142 182 C128 240 110 310 96 392" /><path d="M150 182 C148 250 150 320 152 394" /><path d="M158 182 C172 244 192 312 208 392" />
          <path d="M136 182 C112 236 86 296 66 364" /><path d="M162 182 C188 236 214 296 234 364" />
        </g>
        {GOWN_DOTS.map((d, i) => <circle key={i} className="mj-gdot" cx={d.x} cy={d.y} r={d.r} fill={d.c} style={{ animationDelay: `${d.d}s` }} />)}
      </g>
    </g>
    <path d="M134 136 C140 131 146 133 149 137 C152 133 158 131 164 136 C166 150 164 166 166 179 L132 179 C134 166 132 150 134 136Z" fill={`url(#gw${id})`} />
    <path d="M131 178 Q149 185 167 178" stroke="#F6D37A" strokeWidth="1.5" fill="none" />
    <g fill="#3B2026">
      <path d="M143 114 L154 114 L156 132 L142 132Z" />
      <ellipse cx="152" cy="100" rx="11" ry="13.5" transform="rotate(20 152 100)" />
      <circle cx="142" cy="90" r="7.5" />
      <path d="M159 138 C166 126 174 114 182 104 C185 101 189 104 187 107 C180 118 172 130 165 143Z" />
      <path d="M134 140 C126 154 126 168 134 176 L139 172 C134 164 134 154 139 146Z" />
    </g>
    <path d="M141 86 C145 80 153 80 157 84" stroke="#F6D37A" strokeWidth="1.6" fill="none" />
    <ellipse cx="133" cy="138" rx="5.5" ry="3.8" fill="#FFFFFF" opacity=".85" />
    <ellipse cx="165" cy="138" rx="5.5" ry="3.8" fill="#FFFFFF" opacity=".85" />
  </svg>
);

// Crystal strands hanging from the top of the stage, like a chandelier
// curtain; some crystals catch the light.
const CRYSTALS = (() => {
  let seed = 3;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  return Array.from({ length: 46 }, (_, i) => {
    const x = 4 + (i / 45) * 292;
    const u = (x - 150) / 150;
    const len = 70 + (1 - u * u) * 60 + rnd() * 20; // longer in the middle
    const beads = Array.from({ length: Math.floor(len / 9) }, (_, k) => ({ y: 6 + k * 9 + rnd() * 3, tw: rnd() < 0.18, d: rnd() * 3 }));
    return { x, len, beads };
  });
})();
const Crystals = () => (
  <svg viewBox="0 0 300 160" preserveAspectRatio="none" className="mj-crystals" aria-hidden>
    {CRYSTALS.map((c, i) => (
      <g key={i}>
        <line x1={c.x} y1="0" x2={c.x} y2={c.len} stroke="rgba(255,225,235,.28)" strokeWidth=".5" />
        {c.beads.map((b, k) => <circle key={k} cx={c.x} cy={b.y} r={b.tw ? 1.3 : 0.8} className={b.tw ? "mj-cry-tw" : ""} fill={b.tw ? "#FFFFFF" : "rgba(255,220,232,.7)"} style={b.tw ? { animationDelay: `${b.d}s` } : undefined} />)}
      </g>
    ))}
  </svg>
);

function BlowStage({ w, pos, onStart, onDone, greeting }) {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const fxBack = useRef(null);
  const fxFront = useRef(null);
  const pal = paletteOf(w.glitter_palette);
  // A couple picture (transparent PNG) can stand on the stage instead of the drawing.
  const coupleImg = w.stage_couple ? fileUrl(w.stage_couple) : "";
  // Or a whole photo as the scene behind the curtain (couple, venue, lights).
  const stagePhoto = w.stage_photo ? fileUrl(w.stage_photo) : "";
  // A chosen colour story overrides the theme's colours inside the opener only.
  const palVars = pal ? { "--p": pal.curtain, "--pd": pal.deep, "--gl": pal.text, "--g": pal.glitter[1], "--gown2": pal.gown } : undefined;
  const [phase, setPhase] = useState("glitter"); // glitter | stage | ready
  const [leaving, setLeaving] = useState(false);
  const [mic, setMic] = useState("idle"); // idle | listening | off
  const started = useRef(false);
  const blow = useRef(0); // current blowing strength 0..1
  const swipe = useRef(null);
  const micStop = useRef(() => {});

  // Glitter: particles that get blown or brushed away.
  useEffect(() => {
    const c = canvasRef.current;
    const root = rootRef.current;
    if (!c || !root) return undefined;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = root.clientWidth;
    const H = root.clientHeight;
    c.width = W * dpr;
    c.height = H * dpr;
    const ctx = c.getContext("2d");
    ctx.scale(dpr, dpr);
    const flash = pal?.flash || "#FFFFFF";
    const palette = pal ? pal.glitter : [cssVar(root, "--gl", "#F3DC9B"), cssVar(root, "--g", "#D4AF5A"), "#FFFFFF", cssVar(root, "--p", "#7F1022")];
    // A dense layer of glitter, like a sequinned cloth.
    const n = Math.min(5200, Math.round((W * H) / 66));
    const ps = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H, vx: 0, vy: 0, s: 1.3 + Math.random() * 2.9,
      c: palette[(Math.random() * palette.length) | 0], t: Math.random() * 6.3, gone: false, sh: Math.random() < 0.15,
    }));
    let alive = n;
    let raf;
    let done = false;
    const tick = (now) => {
      const b = blow.current;
      ctx.clearRect(0, 0, W, H);
      // The velvet cover thins out as the glitter leaves.
      ctx.globalAlpha = Math.max(0, alive / n - 0.08);
      ctx.fillStyle = cssVar(root, "--pd", "#2A0509");
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;
      // A soft band of light sweeping across, like light over sequins.
      if (alive / n > 0.3) {
        const span = W + H;
        const x0 = ((now / 7) % (span * 1.6)) - H;
        const g = ctx.createLinearGradient(x0, 0, x0 + H * 0.55, H);
        g.addColorStop(0, "rgba(255,255,255,0)");
        g.addColorStop(0.5, "rgba(255,255,255,0.07)");
        g.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      }
      const sw = swipe.current;
      for (const p of ps) {
        if (p.gone) continue;
        if (b > 0) {
          // Air from the bottom of the phone (where the guest's mouth is).
          const dx = p.x - W / 2;
          const dy = p.y - H * 1.05;
          const d = Math.hypot(dx, dy) || 1;
          const f = b * (0.6 + Math.random()) * 2.4;
          p.vx += (dx / d) * f;
          p.vy += (dy / d) * f;
        }
        if (sw && Math.hypot(p.x - sw.x, p.y - sw.y) < 90) {
          p.vx += sw.dx * (0.25 + Math.random() * 0.3);
          p.vy += sw.dy * (0.25 + Math.random() * 0.3) - 0.6;
        }
        if (p.vx || p.vy) {
          p.x += p.vx; p.y += p.vy; p.vx *= 0.96; p.vy *= 0.96; p.vy -= 0.03;
          if (p.x < -10 || p.x > W + 10 || p.y < -10 || p.y > H + 10) { p.gone = true; alive--; continue; }
        }
        const tw = 0.55 + 0.45 * Math.sin(now / 260 + p.t);
        ctx.globalAlpha = tw;
        ctx.fillStyle = p.c;
        ctx.fillRect(p.x, p.y, p.s, p.s);
        // Some flakes catch the light: a bright flash and a little star glint.
        if (p.sh && tw > 0.9) {
          const k = (tw - 0.9) * 10;
          ctx.globalAlpha = k;
          ctx.fillStyle = flash;
          ctx.fillRect(p.x, p.y, p.s, p.s);
          ctx.strokeStyle = flash;
          ctx.lineWidth = 0.8;
          const g = p.s * 2.6 * k + 1;
          ctx.beginPath();
          ctx.moveTo(p.x + p.s / 2 - g, p.y + p.s / 2); ctx.lineTo(p.x + p.s / 2 + g, p.y + p.s / 2);
          ctx.moveTo(p.x + p.s / 2, p.y + p.s / 2 - g); ctx.lineTo(p.x + p.s / 2, p.y + p.s / 2 + g);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
      if (swipe.current) swipe.current = { ...swipe.current, dx: swipe.current.dx * 0.6, dy: swipe.current.dy * 0.6 };
      if (!done && alive / n < 0.18) {
        done = true;
        // Sweep away whatever is left, then raise the curtain.
        ps.forEach((p) => { if (!p.gone) { p.vx = (p.x - W / 2) / 18; p.vy = -6 - Math.random() * 6; } });
        setTimeout(() => setPhase("stage"), 450);
      }
      if (alive > 0) raf = requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, W, H);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (phase !== "stage") return undefined;
    micStop.current();
    chime();
    const t = setTimeout(() => setPhase("ready"), reduced() ? 300 : 3800);
    return () => clearTimeout(t);
  }, [phase]);
  useEffect(() => () => micStop.current(), []);

  const begin = async () => {
    if (started.current) return;
    started.current = true;
    onStart?.();
    // Listen for blowing: a loud, noisy signal on the microphone.
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      const ac = audio();
      const src = ac.createMediaStreamSource(stream);
      const an = ac.createAnalyser();
      an.fftSize = 1024;
      src.connect(an);
      const buf = new Float32Array(an.fftSize);
      let raf;
      const listen = () => {
        an.getFloatTimeDomainData(buf);
        let sum = 0;
        for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
        const rms = Math.sqrt(sum / buf.length);
        blow.current = Math.max(0, Math.min(1, (rms - 0.06) * 6));
        raf = requestAnimationFrame(listen);
      };
      listen();
      setMic("listening");
      micStop.current = () => {
        cancelAnimationFrame(raf);
        blow.current = 0;
        stream.getTracks().forEach((t) => t.stop());
        src.disconnect();
        micStop.current = () => {};
      };
    } catch {
      setMic("off");
    }
  };
  const onMove = (e) => {
    if (phase !== "glitter") return;
    if (!(e.buttons === 1 || e.pointerType === "touch")) return;
    const r = rootRef.current.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    const prev = swipe.current;
    swipe.current = { x, y, dx: prev ? (x - prev.x) * 0.5 : 0, dy: prev ? (y - prev.y) * 0.5 : 0 };
  };
  const enter = () => {
    // Only once the show has played, so a stray swipe can't skip it.
    if (phase !== "ready") return;
    setLeaving(true);
    setTimeout(() => onDone?.(), reduced() ? 200 : 900);
  };
  const stage = phase !== "glitter";
  return (
    <Leave leaving={leaving} pos={pos} testid="opener-blow" className="mj-blow" style={palVars} palette={pal?.id}>
      <div ref={rootRef} className={`mj-theatre ${stage ? "mj-open" : ""}`} onClick={enter} style={pal ? { "--mj-light": pal.light, "--mj-ring": pal.ring } : undefined}>
        {stagePhoto ? (
          <>
            <img src={stagePhoto} alt="" className="mj-stage-photo" style={{ objectPosition: w.stage_photo_focus || "50% 45%" }} data-testid="stage-photo" />
            <div className="mj-photo-tint" />
            <div className="mj-photo-shade" />
          </>
        ) : (
          <>
            <div className="mj-haze" />
            <Crystals />
            <div className="mj-spot" />
            <span className="mj-beam mj-beam-l" /><span className="mj-beam mj-beam-r" />
            <div className="mj-floor" />
          </>
        )}
        <canvas ref={fxBack} className="mj-fx mj-fx-back" aria-hidden />
        {stagePhoto ? null : coupleImg ? (
          <>
            <img src={coupleImg} alt="" className="mj-couple mj-couple-ref mj-couple-img" />
            <img src={coupleImg} alt="" className="mj-couple mj-couple-img" data-testid="stage-couple-img" />
          </>
        ) : (
          <>
            <Couple className="mj-couple mj-couple-ref" id="r" />
            <Couple />
          </>
        )}
        <canvas ref={fxFront} className="mj-fx mj-fx-front" aria-hidden data-testid="stage-sparkle" />
        <StageSparkle on={stage} floor={!stagePhoto} back={fxBack} front={fxFront} colors={pal ? pal.glitter : ["#F6E3B4", "#E9C46A", "#FFFFFF", "#FF8FB1"]} ring={pal ? pal.ring : "255,160,170"} flash={pal?.flash} />
        <div className="mj-stage-text">
          {greeting && <div className="mj-greet">{greeting}</div>}
          <div className="mj-small">Together with their families</div>
          <div className="mj-write">{names(w)}</div>
          <div className="mj-small mj-late">{dateCity(w)}</div>
        </div>
        <div className="mj-curtain mj-curtain-l" /><div className="mj-curtain mj-curtain-r" />
        <span className="mj-tie mj-tie-l" /><span className="mj-tie mj-tie-r" />
        <div className="mj-valance" />
        {phase === "ready" && <button type="button" className="mj-enter" onClick={enter} data-testid="opener-enter">Open the invitation</button>}
      </div>
      <canvas
        ref={canvasRef}
        className={`mj-glitter ${stage ? "mj-glitter-gone" : ""}`}
        onPointerDown={(e) => { begin(); e.currentTarget.setPointerCapture?.(e.pointerId); onMove({ ...e, buttons: 1, clientX: e.clientX, clientY: e.clientY }); }}
        onPointerMove={onMove}
        onPointerUp={() => { swipe.current = null; }}
        data-testid="opener-tap"
      />
      {!stage && (
        <div className="mj-hint" aria-live="polite">
          {greeting && <div className="mj-greet">{greeting}</div>}
          <div className="mj-hint-big">{mic === "off" ? "Brush the glitter away" : "Blow on your screen"}</div>
          <div className="mj-small">
            {mic === "idle" && "tap, then blow gently · or swipe"}
            {mic === "listening" && "listening… blow! (or swipe)"}
            {mic === "off" && "swipe with your finger"}
          </div>
          {mic !== "off" && <div className="mj-note">Your microphone only listens for your breath here. Nothing is recorded.</div>}
        </div>
      )}
    </Leave>
  );
}

// ============================================================ lift the veil
function Veil({ w, pos, onStart, onDone, greeting }) {
  const [dy, setDy] = useState(0);
  const [lifted, setLifted] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const drag = useRef(null);
  const rootRef = useRef(null);
  const started = useRef(false);
  const start = () => { if (!started.current) { started.current = true; onStart?.(); } };
  const lift = () => { start(); setLifted(true); chime(); };
  const down = (e) => { start(); drag.current = { y: e.clientY, t: performance.now() }; e.currentTarget.setPointerCapture?.(e.pointerId); };
  const move = (e) => { if (drag.current) setDy(Math.min(0, e.clientY - drag.current.y)); };
  const up = (e) => {
    if (!drag.current) return;
    const h = rootRef.current?.clientHeight || 700;
    const dist = Math.min(0, e.clientY - drag.current.y);
    const speed = dist / Math.max(1, performance.now() - drag.current.t);
    drag.current = null;
    if (-dist > h * 0.22 || speed < -0.6 || Math.abs(dist) < 6) lift();
    else setDy(0);
  };
  const enter = () => { setLeaving(true); setTimeout(() => onDone?.(), reduced() ? 200 : 900); };
  const style = lifted ? undefined : { transform: `translateY(${dy}px) scaleY(${1 + dy / 2400})`, transition: drag.current ? "none" : undefined };
  return (
    <Leave leaving={leaving} pos={pos} testid="opener-veil" className="mj-veil-root">
      <div ref={rootRef} className={`mj-under ${lifted ? "mj-under-on" : ""}`}>
        <div className="mj-small">The wedding of</div>
        <div className="mj-bride-name">{w.bride || first(w.bride)}</div>
        <div className="mj-weds">weds</div>
        <div className="mj-groom-name">{w.groom || first(w.groom)}</div>
        <div className="mj-small mt-4">{dateCity(w)}</div>
        {lifted && <button type="button" className="mj-enter mj-enter-light" onClick={enter} data-testid="opener-enter">Open the invitation</button>}
      </div>
      <div
        className={`mj-veil ${lifted ? "mj-veil-up" : ""}`}
        style={style}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        data-testid="opener-tap"
      >
        <div className="mj-veil-hint">
          {greeting && <div className="mj-greet">{greeting}</div>}
          <div className="mj-hint-big">Lift the veil</div>
          <div className="mj-arrow">⌃</div>
          <div className="mj-small">swipe up</div>
        </div>
        <div className="mj-zari" />
      </div>
    </Leave>
  );
}

// ============================================================ shake the bells
const Lotus = () => (
  <svg viewBox="0 0 64 64" width="52" height="52" aria-hidden>
    {Array.from({ length: 8 }, (_, i) => (
      <path key={i} d="M32 32 C26 22 28 10 32 4 C36 10 38 22 32 32Z" fill="#D9A93F" stroke="#6B460C" strokeWidth=".6" transform={`rotate(${i * 45} 32 32)`} />
    ))}
    <circle cx="32" cy="32" r="8" fill="#E9C46A" stroke="#6B460C" />
  </svg>
);
const BigBell = ({ swing, onTap }) => (
  <button type="button" onClick={onTap} className={`mj-bell ${swing ? "mj-bell-ring" : ""}`} aria-label="Ring the bell" data-testid="bell">
    <svg viewBox="0 0 80 120" width="74" height="111" aria-hidden>
      <defs><radialGradient id="mjbrass" cx=".35" cy=".3" r=".8"><stop offset="0" stopColor="#FFF0B3" /><stop offset=".45" stopColor="#D9A93F" /><stop offset="1" stopColor="#6B460C" /></radialGradient></defs>
      <line x1="40" y1="0" x2="40" y2="26" stroke="#B88A2E" strokeWidth="3" />
      <circle cx="40" cy="28" r="5" fill="url(#mjbrass)" />
      <path d="M40 32 C22 32 18 52 16 76 C14 92 8 98 6 102 L74 102 C72 98 66 92 64 76 C62 52 58 32 40 32Z" fill="url(#mjbrass)" stroke="#6B460C" />
      <path d="M8 100 L72 100" stroke="#FFF0B3" strokeWidth="2" opacity=".7" />
      <circle className="mj-clapper" cx="40" cy="108" r="7" fill="url(#mjbrass)" stroke="#6B460C" />
    </svg>
  </button>
);
function Bells({ w, pos, onStart, onDone, greeting }) {
  const [rings, setRings] = useState(0);
  const [swing, setSwing] = useState(0);
  const [open, setOpen] = useState(false);
  const started = useRef(false);
  const last = useRef(0);
  const ring = () => {
    const now = performance.now();
    if (now - last.current < 450 || open) return;
    last.current = now;
    ringBell(rings % 2 ? 440 : 392);
    setSwing((s) => s + 1);
    setRings((r) => r + 1);
  };
  const begin = async () => {
    if (started.current) return;
    started.current = true;
    onStart?.();
    await askMotion();
  };
  useEffect(() => {
    let prev = null;
    const onMotion = (e) => {
      const a = e.accelerationIncludingGravity || e.acceleration;
      if (!a) return;
      const m = Math.hypot(a.x || 0, a.y || 0, a.z || 0);
      if (prev !== null && Math.abs(m - prev) > 13) ring();
      prev = m;
    };
    window.addEventListener("devicemotion", onMotion);
    return () => window.removeEventListener("devicemotion", onMotion);
  });
  useEffect(() => {
    if (rings >= 3 && !open) {
      setTimeout(() => { setOpen(true); chime(); }, 500);
      setTimeout(() => onDone?.(), reduced() ? 900 : 3600);
    }
  }, [rings, open, onDone]);
  const tapBell = () => { begin(); ring(); };
  const door = (side) => (
    <div className={`op-door op-carved-door op-door-${side} ${open ? "op-door-open" : ""}`}>
      <div className="op-carved-frame">
        <div className="op-carved-arch"><Lotus /></div>
        <div className="op-carved-studs" />
        <div className="op-carved-low"><Lotus /></div>
      </div>
    </div>
  );
  return (
    <div className={`${pos} inset-0 z-50 overflow-hidden mj-root op-carved-root ${open ? "mj-bells-open" : ""}`} data-testid="opener-bells" onClick={begin}>
      <div className={`op-door-glow ${open ? "op-glow-on" : ""}`} />
      <div className="op-door-stage">{door("left")}{door("right")}</div>
      <div className={`mj-bell-row ${open ? "mj-fade" : ""}`}>
        <BigBell swing={swing % 2 === 1} onTap={tapBell} />
        <BigBell swing={swing > 0 && swing % 2 === 0} onTap={tapBell} />
      </div>
      <div className={`mj-bell-card ${open ? "mj-fade" : ""}`}>
        {greeting && <div className="mj-greet">{greeting}</div>}
        <div className="mj-small">The wedding of</div>
        <div className="mj-write mj-write-static">{names(w)}</div>
        <div className="mj-hint-big" style={{ fontSize: 20 }}>Shake your phone to ring the bells</div>
        <div className="mj-small">or tap the bells · {Math.min(rings, 3)} / 3</div>
        <div className="mj-dots">{[0, 1, 2].map((i) => <span key={i} className={i < rings ? "on" : ""} />)}</div>
      </div>
    </div>
  );
}

// ============================================================ 3D mandap
const Pillar = ({ x }) => (
  <g transform={`translate(${x} 0)`}>
    <rect x="-9" y="70" width="18" height="300" fill="url(#mjgold)" />
    <rect x="-14" y="60" width="28" height="14" fill="url(#mjgold)" /><rect x="-14" y="366" width="28" height="14" fill="url(#mjgold)" />
    {[120, 180, 240, 300].map((y) => <rect key={y} x="-11" y={y} width="22" height="5" fill="#8A6114" />)}
  </g>
);
const Garland = ({ x, len = 9 }) => (
  <g>{Array.from({ length: len }, (_, k) => <circle key={k} cx={x} cy={80 + k * 13} r={k === len - 1 ? 7 : 5.5} fill={["#F59E0B", "#EA580C", "#FBBF24"][k % 3]} />)}</g>
);
const Flower = ({ x, y, r, c }) => (
  <g>{Array.from({ length: 6 }, (_, i) => <ellipse key={i} cx={x} cy={y - r * 0.5} rx={r * 0.4} ry={r * 0.6} fill={c} transform={`rotate(${i * 60} ${x} ${y})`} />)}<circle cx={x} cy={y} r={r * 0.28} fill="#FDE68A" /></g>
);
function Mandap({ w, pos, onStart, onDone, greeting }) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [armed, setArmed] = useState(false);
  const [inside, setInside] = useState(false);
  const base = useRef(null);
  useEffect(() => {
    let raf;
    let live = false;
    const onOrient = (e) => {
      if (e.gamma == null) return;
      live = true;
      if (base.current == null) base.current = e.beta || 0;
      setTilt({ x: Math.max(-1, Math.min(1, e.gamma / 25)), y: Math.max(-1, Math.min(1, ((e.beta || 0) - base.current) / 25)) });
    };
    // Gentle drift until the phone (or mouse) moves it.
    const drift = (t) => {
      if (!live) setTilt((p) => (p.manual ? p : { x: Math.sin(t / 1800) * 0.35, y: Math.cos(t / 2300) * 0.2 }));
      raf = requestAnimationFrame(drift);
    };
    if (!reduced()) raf = requestAnimationFrame(drift);
    window.addEventListener("deviceorientation", onOrient);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("deviceorientation", onOrient); };
  }, []);
  const onPointer = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    setTilt({ x: ((e.clientX - r.left) / r.width - 0.5) * 2, y: ((e.clientY - r.top) / r.height - 0.5) * 2, manual: true });
  };
  const tap = async () => {
    if (!armed) {
      setArmed(true);
      onStart?.();
      await askMotion();
      return;
    }
    if (inside) return;
    setInside(true);
    chime();
    setTimeout(() => onDone?.(), reduced() ? 300 : 1500);
  };
  const L = (depth, extra = "") => ({ transform: `translate3d(${tilt.x * depth}px, ${tilt.y * depth * 0.6}px, 0) ${extra}` });
  return (
    <div className={`${pos} inset-0 z-50 overflow-hidden mj-root mj-mandap ${inside ? "mj-inside" : ""}`} data-testid="opener-mandap" onPointerMove={onPointer} onClick={tap}>
      <div className="mj-sky" style={L(-6)} />
      <svg className="mj-layer" viewBox="0 0 400 700" preserveAspectRatio="xMidYMid slice" style={L(-14)} aria-hidden>
        <defs><linearGradient id="mjgold" x1="0" x2="1"><stop offset="0" stopColor="#8A6114" /><stop offset=".45" stopColor="#F6E27A" /><stop offset="1" stopColor="#9C7417" /></linearGradient></defs>
        <path d="M60 640 L60 260 Q60 120 200 90 Q340 120 340 260 L340 640" fill="none" stroke="url(#mjgold)" strokeWidth="10" />
        <path d="M84 640 L84 270 Q84 150 200 122 Q316 150 316 270 L316 640" fill="none" stroke="#F6E27A" strokeWidth="2" opacity=".6" />
        <path d="M120 96 L200 40 L280 96" fill="none" stroke="url(#mjgold)" strokeWidth="6" />
        <circle cx="200" cy="34" r="9" fill="url(#mjgold)" />
      </svg>
      <svg className="mj-layer" viewBox="0 0 400 700" preserveAspectRatio="xMidYMid slice" style={L(14)} aria-hidden>
        <g transform="translate(0 200)"><Pillar x={40} /><Pillar x={360} /></g>
        <Garland x={110} len={10} /><Garland x={150} len={7} /><Garland x={250} len={7} /><Garland x={290} len={10} />
        <ellipse cx="200" cy="610" rx="150" ry="34" fill="none" stroke="#F6E27A" strokeWidth="2" opacity=".7" />
        <ellipse cx="200" cy="610" rx="110" ry="24" fill="none" stroke="#F59E0B" strokeWidth="3" strokeDasharray="4 8" />
        {[110, 150, 200, 250, 290].map((x) => <g key={x}><ellipse cx={x} cy="640" rx="10" ry="5" fill="#B45309" /><path d={`M${x} 622 C${x + 5} 630 ${x + 4} 636 ${x} 638 C${x - 4} 636 ${x - 5} 630 ${x} 622Z`} fill="#FFC93C" className="mj-flame" /></g>)}
      </svg>
      <div className="mj-mandap-text" style={L(4)}>
        {greeting && <div className="mj-greet">{greeting}</div>}
        <div className="mj-small">{w.invocation || "Shubh Vivah"}</div>
        <div className="mj-write mj-write-static">{names(w)}</div>
        <div className="mj-small">{dateCity(w)}</div>
      </div>
      <svg className="mj-layer mj-front" viewBox="0 0 400 700" preserveAspectRatio="xMidYMid slice" style={L(34)} aria-hidden>
        <Flower x={20} y={40} r={46} c="#F9A8D4" /><Flower x={88} y={-6} r={34} c="#FDE68A" /><Flower x={380} y={660} r={50} c="#F9A8D4" /><Flower x={318} y={700} r={36} c="#FBBF24" />
        <Flower x={-4} y={690} r={40} c="#FBBF24" /><Flower x={404} y={24} r={36} c="#FDE68A" />
      </svg>
      <div className={`mj-mandap-hint ${inside ? "mj-fade" : ""}`} data-testid="opener-tap">
        <div className="mj-hint-big" style={{ fontSize: 20 }}>{armed ? "Tilt your phone to look around" : "Tap to begin"}</div>
        <div className="mj-small">{armed ? "tap the mandap to step inside" : "then tilt your phone"}</div>
      </div>
    </div>
  );
}

// ============================================================ sparklers
function Sparklers({ w, pos, onStart, onDone, greeting }) {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const COUNT = 5;
  const [lit, setLit] = useState(() => Array(COUNT).fill(false));
  const litRef = useRef(lit);
  const [leaving, setLeaving] = useState(false);
  const started = useRef(false);
  const tips = useRef([]);
  const all = lit.every(Boolean);
  useEffect(() => {
    const c = canvasRef.current;
    const root = rootRef.current;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = root.clientWidth;
    const H = root.clientHeight;
    c.width = W * dpr;
    c.height = H * dpr;
    const ctx = c.getContext("2d");
    ctx.scale(dpr, dpr);
    // Sticks fan out from the bottom centre.
    // Keep the outer tips well inside narrow screens.
    const len = Math.min(H * 0.42, 340);
    const spread = Math.asin(Math.min(0.85, (W * 0.36) / len));
    tips.current = Array.from({ length: COUNT }, (_, i) => {
      const a = (-spread + (i / (COUNT - 1)) * spread * 2) - Math.PI / 2;
      const bx = W / 2 + (i - (COUNT - 1) / 2) * 14;
      return { bx, by: H + 10, x: bx + Math.cos(a) * len, y: H + 10 + Math.sin(a) * len };
    });
    const sparks = [];
    let raf;
    const tick = () => {
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, W, H);
      tips.current.forEach((t, i) => {
        ctx.strokeStyle = "#6B6B6B";
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(t.bx, t.by); ctx.lineTo(t.x, t.y); ctx.stroke();
        if (litRef.current[i]) {
          for (let k = 0; k < 9; k++) {
            const a = Math.random() * Math.PI * 2;
            const v = 1.5 + Math.random() * 4.5;
            sparks.push({ x: t.x, y: t.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.6, life: 1, d: 0.025 + Math.random() * 0.04 });
          }
        } else {
          ctx.fillStyle = "#3B3B3B";
          ctx.beginPath(); ctx.arc(t.x, t.y, 4, 0, Math.PI * 2); ctx.fill();
        }
      });
      if (sparks.length > 900) sparks.splice(0, sparks.length - 900);
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        const px = s.x;
        const py = s.y;
        s.x += s.vx; s.y += s.vy; s.vy += 0.09; s.vx *= 0.98; s.life -= s.d;
        if (s.life <= 0) { sparks.splice(i, 1); continue; }
        ctx.strokeStyle = `rgba(255,${200 + ((s.life * 55) | 0)},${120 + ((s.life * 120) | 0)},${s.life})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(s.x, s.y); ctx.stroke();
      }
      tips.current.forEach((t, i) => {
        if (!litRef.current[i]) return;
        const g = ctx.createRadialGradient(t.x, t.y, 0, t.x, t.y, 26);
        g.addColorStop(0, "rgba(255,250,220,.95)"); g.addColorStop(1, "rgba(255,180,80,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(t.x, t.y, 26, 0, Math.PI * 2); ctx.fill();
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  const light = (x, y) => {
    let changed = false;
    const next = litRef.current.map((on, i) => {
      const t = tips.current[i];
      if (!on && t && Math.hypot(t.x - x, t.y - y) < 48) { changed = true; return true; }
      return on;
    });
    if (changed) {
      litRef.current = next;
      setLit(next);
      if (next.every(Boolean)) chime();
    }
  };
  const handle = (e) => {
    if (e.type === "pointermove" && !(e.buttons === 1 || e.pointerType === "touch")) return;
    if (!started.current) { started.current = true; onStart?.(); }
    const r = rootRef.current.getBoundingClientRect();
    light(e.clientX - r.left, e.clientY - r.top);
  };
  const enter = () => { if (!all) return; setLeaving(true); setTimeout(() => onDone?.(), reduced() ? 200 : 900); };
  return (
    <Leave leaving={leaving} pos={pos} testid="opener-sparklers" className="mj-night">
      <div ref={rootRef} className="absolute inset-0" onPointerDown={handle} onPointerMove={handle} onClick={enter} data-testid="opener-tap">
        <div className="mj-bokeh" />
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
        <div className={`mj-spark-text ${all ? "mj-spark-on" : ""}`}>
          {greeting && <div className="mj-greet">{greeting}</div>}
          <div className="mj-small">Celebrate with</div>
          <div className="mj-write mj-write-glow">{names(w)}</div>
          <div className="mj-small">{dateCity(w)}</div>
          <div className="mj-enter mj-enter-ghost">Tap to open the invitation</div>
        </div>
        {!all && (
          <div className="mj-spark-hint">
            {greeting && <div className="mj-greet">{greeting}</div>}
            <div className="mj-hint-big">Light the sparklers</div>
            <div className="mj-small">swipe across their tips · {lit.filter(Boolean).length} / {COUNT}</div>
          </div>
        )}
      </div>
    </Leave>
  );
}

// ============================================================ opening video
// A short clip (e.g. a 3D or AI-made opening). Guests see its first frame
// with "Touch to open"; a tap plays it, then it fades into the invitation.
// With background music set, the clip plays muted so the two don't clash.
function Film({ w, pos, onStart, onDone, greeting, hasMusic }) {
  const ref = useRef(null);
  const [state, setState] = useState("ready"); // ready | playing | leaving
  const src = w.opener_video ? fileUrl(w.opener_video) : "";
  const finish = () => {
    if (state === "leaving") return;
    setState("leaving");
    setTimeout(() => onDone?.(), reduced() ? 200 : 1000);
  };
  const play = async () => {
    if (state !== "ready") return;
    onStart?.();
    const v = ref.current;
    if (!v || !src) { finish(); return; }
    v.muted = !!hasMusic;
    setState("playing");
    try { await v.play(); } catch { finish(); }
  };
  return (
    <div className={`${pos} inset-0 z-50 overflow-hidden mj-root mj-film ${state === "leaving" ? "mj-leaving" : ""}`} data-testid="opener-film">
      {src && (
        <video
          ref={ref}
          className="mj-film-video"
          src={`${src}#t=0.05`}
          poster={w.opener_poster ? fileUrl(w.opener_poster) : undefined}
          playsInline
          preload="auto"
          muted
          onEnded={finish}
          onError={() => state === "playing" && finish()}
          data-testid="opener-video"
        />
      )}
      {state === "ready" && (
        <button type="button" className="mj-film-cta" onClick={play} data-testid="opener-tap">
          {greeting && <span className="mj-greet">{greeting}</span>}
          <span className="mj-hint-big">{w.opener_caption || "Touch to open"}</span>
          <span className="mj-small">{first(w.bride)} &amp; {first(w.groom)}</span>
          {!src && <span className="mj-note">Add an opening video in the editor</span>}
        </button>
      )}
      {state === "playing" && <button type="button" className="mj-skip" onClick={finish} data-testid="opener-skip">Skip ›</button>}
    </div>
  );
}

export const MAGIC = { film: Film, blow: BlowStage, veil: Veil, bells: Bells, mandap: Mandap, sparklers: Sparklers };

export const MAGIC_CSS = `
.mj-root{ font-family:'Outfit', sans-serif; transition: opacity .8s ease; -webkit-user-select:none; user-select:none; -webkit-touch-callout:none; }
.mj-leaving{ opacity:0; pointer-events:none; }
.mj-fade{ opacity:0 !important; transition: opacity .6s ease !important; pointer-events:none; }
.mj-small{ font-size:11px; letter-spacing:.24em; text-transform:uppercase; color:var(--gl); opacity:.9; }
.mj-greet{ font-family:'Cormorant Garamond', serif; font-style:italic; font-size:19px; color:var(--gl); margin-bottom:8px; }
.mj-hint-big{ font-family:'Cormorant Garamond', serif; font-size:30px; color:#FFF4E0; text-shadow:0 2px 14px rgba(0,0,0,.6); margin:4px 0 6px; }
.mj-note{ margin:12px auto 0; font-size:11px; color:#FFF4E0; opacity:.6; max-width:260px; }
.mj-write{ font-family:'Great Vibes', cursive; font-size:clamp(40px, 12vw, 56px); line-height:1.1; color:var(--gl); text-shadow:0 2px 16px rgba(0,0,0,.45); margin:6px 0; }
.mj-enter{ margin-top:18px; padding:10px 22px; border-radius:999px; border:1px solid var(--gl); background: color-mix(in srgb, var(--pd) 70%, transparent); color:#FFF4E0;
  font-size:12px; letter-spacing:.2em; text-transform:uppercase; white-space:nowrap; animation: mj-pulse 2s ease-in-out infinite; cursor:pointer; }
.mj-enter-light{ background: color-mix(in srgb, var(--p) 85%, transparent); }
.mj-enter-ghost{ display:inline-block; background:transparent; }
@keyframes mj-pulse{ 0%,100%{ box-shadow:0 0 0 0 color-mix(in srgb, var(--gl) 40%, transparent);} 50%{ box-shadow:0 0 0 10px transparent; } }

/* blow → stage */
.mj-theatre{ position:absolute; inset:0; background: radial-gradient(ellipse at 50% 30%, color-mix(in srgb, var(--pd) 95%, #fff), color-mix(in srgb, var(--pd) 30%, #000) 75%); }
.mj-spot{ position:absolute; left:50%; top:-10%; width:120%; height:110%; transform:translateX(-50%); opacity:0; z-index:1;
  background: linear-gradient(180deg, rgba(var(--mj-light, 255,240,210),.55), rgba(var(--mj-light, 255,220,170),.18) 70%, transparent); clip-path: polygon(44% 0, 56% 0, 84% 100%, 16% 100%); filter: blur(6px); transition: opacity 1.2s ease .8s; }
.mj-floor{ position:absolute; left:50%; bottom:12%; width:78%; height:70px; transform:translateX(-50%); border-radius:50%; opacity:0;
  background: radial-gradient(ellipse, rgba(var(--mj-light, 255,236,200),.75), rgba(var(--mj-light, 255,200,140),.2) 55%, transparent 72%); transition: opacity 1.2s ease 1s; }
.mj-couple{ position:absolute; left:50%; bottom:13%; width:min(64%, 260px); transform:translateX(-50%); opacity:0; transition: opacity 1.2s ease 1.1s;
  transform-origin:50% 100%; filter: drop-shadow(0 0 1.5px rgba(255,230,170,.95)) drop-shadow(0 0 16px rgba(255,214,150,.45)); z-index:1; }
.mj-open .mj-spot, .mj-open .mj-floor, .mj-open .mj-couple{ opacity:1; }
.mj-open .mj-couple{ animation: mj-waltz 6s ease-in-out infinite 2s; }
.mj-haze{ position:absolute; inset:-10%; opacity:0; transition: opacity 2s ease .6s; filter: blur(22px); pointer-events:none;
  background: radial-gradient(40% 25% at 30% 45%, rgba(var(--mj-ring, 255,130,160),.28), transparent 70%), radial-gradient(35% 22% at 72% 60%, rgba(var(--mj-ring, 255,130,160),.22), transparent 70%), radial-gradient(50% 20% at 50% 85%, rgba(var(--mj-light, 255,220,230),.22), transparent 70%);
  animation: mj-drift 14s ease-in-out infinite alternate; }
.mj-open .mj-haze{ opacity:1; }
@keyframes mj-drift{ to{ transform: translate(4%, -3%) scale(1.06); } }
.mj-crystals{ position:absolute; left:0; right:0; top:0; height:30%; width:100%; opacity:0; transition: opacity 1.6s ease 1s; pointer-events:none; }
.mj-open .mj-crystals{ opacity:.85; }
.mj-cry-tw{ animation: mj-twinkle 1.4s ease-in-out infinite alternate; }
.mj-beam{ position:absolute; bottom:12%; width:16%; height:120%; opacity:0; transform-origin:50% 100%; filter: blur(3px); mix-blend-mode: screen; pointer-events:none;
  background: linear-gradient(0deg, rgba(var(--mj-ring, 255,130,160),.55), rgba(var(--mj-ring, 255,130,160),.12) 60%, transparent); transition: opacity 1.4s ease 1.2s; }
.mj-beam-l{ left:42%; transform: rotate(-24deg); }
.mj-beam-r{ left:42%; transform: rotate(26deg); }
.mj-open .mj-beam{ opacity:.9; animation: mj-shimmer 3.6s ease-in-out infinite alternate 2s; }
@keyframes mj-shimmer{ to{ opacity:.55; } }
.mj-couple-img{ height:auto; object-fit:contain; }
.mj-stage-photo{ position:absolute; inset:0; width:100%; height:100%; object-fit:cover; opacity:0; transform:scale(1.02); transition: opacity 1.8s ease .4s, transform 14s ease-out .4s; }
.mj-open .mj-stage-photo{ opacity:1; transform:scale(1.14); }
.mj-photo-tint{ position:absolute; inset:0; opacity:0; mix-blend-mode: soft-light; background: rgba(var(--mj-ring, 255,150,170),.55); transition: opacity 1.8s ease .6s; pointer-events:none; }
.mj-open .mj-photo-tint{ opacity:1; }
.mj-photo-shade{ position:absolute; inset:0; opacity:0; transition: opacity 1.8s ease .4s; pointer-events:none;
  background: linear-gradient(180deg, rgba(0,0,0,.62), rgba(0,0,0,.15) 34%, transparent 55%, rgba(0,0,0,.55)); }
.mj-open .mj-photo-shade{ opacity:1; }
.mj-fx{ position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:1; }
.mj-fx-front{ z-index:1; }
/* The couple's reflection on the polished floor. */
.mj-couple-ref{ transform: translateX(-50%) scaleY(-1) !important; transform-origin:50% 100%; bottom:calc(13% - 2px); opacity:0 !important; filter:blur(1.5px) !important;
  -webkit-mask: linear-gradient(to top, rgba(0,0,0,.35), transparent 30%); mask: linear-gradient(to top, rgba(0,0,0,.35), transparent 30%); animation:none !important; }
.mj-open .mj-couple-ref{ opacity:.55 !important; transition: opacity 1.4s ease 1.4s; }
@keyframes mj-waltz{ 0%,100%{ transform:translateX(-50%) rotate(-1.5deg); } 50%{ transform:translateX(-49%) rotate(1.5deg); } }
.mj-gown, .mj-tulle{ transform-origin:30% 0; transform-box: fill-box; }
.mj-open .mj-tulle{ animation: mj-tulle 2.8s ease-in-out infinite 1.6s; }
.mj-open .mj-tulle-b{ animation-duration:3.4s; animation-direction: alternate-reverse; }
@keyframes mj-tulle{ 0%,100%{ transform: skewX(-4deg) scaleX(1); } 50%{ transform: skewX(5deg) scaleX(1.08); } }
.mj-bride{ transform-origin:195px 395px; }
.mj-open .mj-bride{ animation: mj-spin 4.2s ease-in-out infinite 1.8s; }
@keyframes mj-spin{ 0%,100%{ transform: rotate(-1.5deg); } 50%{ transform: rotate(2deg); } }
.mj-gdot{ animation: mj-twinkle 1.6s ease-in-out infinite alternate; }
@keyframes mj-twinkle{ from{ opacity:.25; } to{ opacity:1; } }
.mj-couple:not(.mj-couple-ref){ filter: drop-shadow(0 0 1.5px rgba(255,230,170,.9)) drop-shadow(0 0 18px rgba(255,235,245,.55)) !important; }
.mj-open .mj-gown{ animation: mj-swirl 3.4s ease-in-out infinite 2s; }
@keyframes mj-swirl{ 0%,100%{ transform:skewX(-2deg) scaleX(1); } 50%{ transform:skewX(2.5deg) scaleX(1.04); } }
.mj-dust{ position:absolute; inset:0; opacity:0; transition: opacity 1s ease 2s; pointer-events:none; }
.mj-open .mj-dust{ opacity:1; }
.mj-dust span{ position:absolute; top:-4%; width:3px; height:3px; border-radius:50%; background:#FFF2C8; box-shadow:0 0 6px #FFE3A0; animation: mj-fall 4.5s linear infinite; }
@keyframes mj-fall{ to{ transform: translateY(110vh); opacity:.2; } }
.mj-stage-text{ position:absolute; left:6%; right:6%; top:12%; z-index:4; text-align:center; opacity:0; transition: opacity .8s ease 1.3s; }
.mj-open .mj-stage-text{ opacity:1; }
.mj-stage-text .mj-write{ clip-path: inset(0 100% 0 0); transition: clip-path 1.5s cubic-bezier(.4,0,.2,1) 1.5s; }
.mj-open .mj-stage-text .mj-write{ clip-path: inset(0 0 0 0); }
.mj-late{ opacity:0; transition: opacity .8s ease 2.9s; } .mj-open .mj-late{ opacity:.9; }
.mj-curtain{ position:absolute; top:0; bottom:0; width:52%; z-index:2;
  background: repeating-linear-gradient(90deg, color-mix(in srgb, var(--p) 75%, #000) 0 10px, var(--p) 10px 24px, color-mix(in srgb, var(--p) 70%, #fff 10%) 24px 30px, var(--p) 30px 40px, color-mix(in srgb, var(--p) 72%, #000) 40px 52px);
  box-shadow: inset 0 0 60px rgba(0,0,0,.55); transition: clip-path 2s cubic-bezier(.6,0,.3,1) .15s; }
/* Closed: two full panels. Open: each gathers into a drape tied back at the side. */
.mj-curtain-l{ left:0; clip-path: polygon(0 0, 100% 0, 100% 56%, 100% 100%, 0 100%); }
.mj-curtain-r{ right:0; clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%, 0 56%); }
.mj-open .mj-curtain-l{ clip-path: polygon(0 0, 40% 0, 13% 56%, 24% 100%, 0 100%); }
.mj-open .mj-curtain-r{ clip-path: polygon(60% 0, 100% 0, 100% 100%, 76% 100%, 87% 56%); }
.mj-tie{ position:absolute; z-index:3; top:calc(56% - 6px); width:9%; height:12px; border-radius:6px; opacity:0; transition: opacity .6s ease 1.9s;
  background: repeating-linear-gradient(45deg, #F6E27A 0 4px, #B8862E 4px 8px); box-shadow:0 3px 6px rgba(0,0,0,.5); }
.mj-tie::after{ content:""; position:absolute; left:50%; top:8px; width:8px; height:26px; transform:translateX(-50%); border-radius:2px 2px 6px 6px; background: linear-gradient(#F6E27A, #B8862E); }
.mj-tie-l{ left:2%; } .mj-tie-r{ right:2%; }
.mj-open .mj-tie{ opacity:1; }
.mj-valance{ position:absolute; left:0; right:0; top:0; height:56px; z-index:3; background: linear-gradient(180deg, color-mix(in srgb, var(--p) 60%, #000), var(--p));
  border-bottom:4px solid var(--g); box-shadow: 0 8px 18px rgba(0,0,0,.5);
  -webkit-mask: radial-gradient(28px 18px at 28px 100%, transparent 98%, #000) -28px 0/56px 100% repeat-x; mask: radial-gradient(28px 18px at 28px 100%, transparent 98%, #000) -28px 0/56px 100% repeat-x; }
.mj-theatre .mj-enter{ position:absolute; z-index:4; left:50%; bottom:4%; transform:translateX(-50%); }
.mj-glitter{ position:absolute; inset:0; width:100%; height:100%; z-index:6; touch-action:none; cursor:grab; transition: opacity .8s ease; }
.mj-glitter-gone{ opacity:0; pointer-events:none; }
.mj-hint{ position:absolute; z-index:7; left:8%; right:8%; top:38%; text-align:center; pointer-events:none; }

/* veil */
.mj-veil-root{ background: radial-gradient(circle at 50% 40%, var(--p), var(--pd)); perspective:900px; }
.mj-under{ position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; padding:0 10%; color:#FFF4E0; }
.mj-bride-name, .mj-groom-name{ font-family:'Great Vibes', cursive; font-size:clamp(40px, 12vw, 58px); line-height:1.1; color:var(--gl); transform:scale(.96); transition: transform 1.2s ease; }
.mj-under-on .mj-bride-name{ transform:scale(1); text-shadow:0 0 22px color-mix(in srgb, var(--gl) 60%, transparent); }
.mj-weds{ font-family:'Cormorant Garamond', serif; font-style:italic; font-size:22px; opacity:.85; }
.mj-veil{ position:absolute; left:-4%; right:-4%; top:-2%; bottom:0; z-index:3; touch-action:none; cursor:grab; transform-origin:50% 0;
  background:
    radial-gradient(circle, rgba(255,240,200,.55) 1.2px, transparent 1.8px) 0 0/26px 26px,
    radial-gradient(circle, rgba(255,240,200,.35) 1px, transparent 1.5px) 13px 13px/26px 26px,
    repeating-linear-gradient(90deg, rgba(255,255,255,.05) 0 2px, transparent 2px 7px),
    linear-gradient(180deg, color-mix(in srgb, var(--p) 78%, transparent), color-mix(in srgb, var(--p) 62%, transparent));
  -webkit-backdrop-filter: blur(7px); backdrop-filter: blur(7px); box-shadow: 0 18px 30px rgba(0,0,0,.35);
  transition: transform 1.3s cubic-bezier(.5,0,.2,1); }
.mj-veil-up{ transform: translateY(-112%) scaleY(.85) rotateX(14deg) !important; }
.mj-zari{ position:absolute; left:0; right:0; bottom:0; height:64px;
  background: radial-gradient(circle at 50% 0, #F6E27A 0 5px, transparent 6px) 0 8px/30px 30px repeat-x,
    repeating-linear-gradient(90deg, #C9A23F 0 2px, #F6E27A 2px 6px, #8A6114 6px 8px) 0 40px/100% 6px no-repeat,
    linear-gradient(180deg, transparent, color-mix(in srgb, var(--pd) 70%, transparent));
  -webkit-mask: radial-gradient(14px 12px at 14px 100%, transparent 98%, #000) -14px 0/28px 100% repeat-x; mask: radial-gradient(14px 12px at 14px 100%, transparent 98%, #000) -14px 0/28px 100% repeat-x; }
.mj-veil-hint{ position:absolute; left:8%; right:8%; top:40%; text-align:center; pointer-events:none; }
.mj-arrow{ font-size:34px; color:#FFF4E0; animation: mj-up 1.4s ease-in-out infinite; }
@keyframes mj-up{ 0%,100%{ transform:translateY(6px); opacity:.5; } 50%{ transform:translateY(-6px); opacity:1; } }

/* bells */
.mj-bell-row{ position:absolute; z-index:6; top:0; left:0; right:0; display:flex; justify-content:center; gap:18%; transition: opacity .6s ease; }
.mj-bell{ background:none; border:0; cursor:pointer; transform-origin:50% 0; filter: drop-shadow(0 6px 10px rgba(0,0,0,.6)); }
.mj-bell-ring{ animation: mj-ring 1.4s ease-out; }
@keyframes mj-ring{ 0%{ transform:rotate(0) } 12%{ transform:rotate(22deg) } 30%{ transform:rotate(-18deg) } 48%{ transform:rotate(12deg) } 66%{ transform:rotate(-7deg) } 84%{ transform:rotate(3deg) } 100%{ transform:rotate(0) } }
.mj-bell-card{ position:absolute; z-index:6; left:50%; top:54%; transform:translate(-50%,-50%); width:min(82%, 330px); padding:20px 16px; text-align:center; border-radius:12px;
  background: radial-gradient(ellipse at 50% 30%, rgba(58,27,10,.95), rgba(26,13,6,.95)); border:2px solid #D9A93F; transition: opacity .6s ease; }
.mj-write-static{ font-size:clamp(36px, 10vw, 46px); }
.mj-dots{ display:flex; justify-content:center; gap:8px; margin-top:10px; }
.mj-dots span{ width:10px; height:10px; border-radius:50%; border:1px solid #D9A93F; } .mj-dots span.on{ background:#F6E27A; box-shadow:0 0 8px #F6E27A; }

/* mandap */
.mj-mandap{ background:#12060A; cursor:pointer; }
.mj-sky{ position:absolute; inset:-8%; background: radial-gradient(circle at 50% 30%, color-mix(in srgb, var(--g) 45%, var(--p)), var(--pd) 62%, #0B0306); }
.mj-layer{ position:absolute; inset:-4%; width:108%; height:108%; transition: transform .12s linear; }
.mj-front{ filter: blur(1.5px); opacity:.95; }
.mj-flame{ animation: mj-flick 1.6s ease-in-out infinite alternate; transform-box: fill-box; transform-origin:50% 100%; }
@keyframes mj-flick{ from{ transform:scaleY(1); opacity:.85; } to{ transform:scaleY(1.2); opacity:1; } }
.mj-mandap-text{ position:absolute; left:14%; right:14%; top:40%; text-align:center; transition: transform .12s linear; }
.mj-mandap-hint{ position:absolute; left:8%; right:8%; bottom:17%; text-align:center; transition: opacity .6s ease; }
.mj-inside .mj-layer, .mj-inside .mj-sky, .mj-inside .mj-mandap-text{ transition: transform 1.4s cubic-bezier(.6,0,.4,1), opacity 1.4s ease; transform: scale(2.6) !important; opacity:0; }

/* sparklers */
.mj-night{ background: radial-gradient(ellipse at 50% 100%, #2A1630, #0A0610 70%); }
.mj-bokeh{ position:absolute; inset:0; opacity:.6;
  background: radial-gradient(circle at 15% 20%, rgba(255,200,120,.25) 0 14px, transparent 15px), radial-gradient(circle at 78% 12%, rgba(255,160,200,.2) 0 20px, transparent 21px),
  radial-gradient(circle at 60% 30%, rgba(255,220,150,.18) 0 9px, transparent 10px), radial-gradient(circle at 30% 42%, rgba(200,170,255,.18) 0 12px, transparent 13px); }
.mj-spark-text{ position:absolute; left:8%; right:8%; top:14%; text-align:center; opacity:0; transform:translateY(10px); transition: opacity 1.2s ease .3s, transform 1.2s ease .3s; pointer-events:none; }
.mj-spark-on{ opacity:1; transform:none; pointer-events:auto; }
.mj-write-glow{ color:#FFF1C9; text-shadow: 0 0 12px #FFB347, 0 0 28px #FF8C1A; }
.mj-spark-hint{ position:absolute; left:8%; right:8%; top:18%; text-align:center; pointer-events:none; }
/* opening video */
.mj-film{ background:#000; transition: opacity 1s ease; }
.mj-film-video{ position:absolute; inset:0; width:100%; height:100%; object-fit:cover; }
.mj-film-cta{ position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:flex-end; gap:6px; padding-bottom:14vh; text-align:center;
  background: linear-gradient(180deg, transparent 50%, rgba(0,0,0,.55)); cursor:pointer; }
.mj-film-cta .mj-hint-big{ font-family:'Playfair Display', serif; font-style:italic; animation: mj-breathe 2.4s ease-in-out infinite; }
@keyframes mj-breathe{ 50%{ opacity:.55; } }
.mj-skip{ position:absolute; right:16px; bottom:22px; padding:6px 14px; border-radius:999px; background:rgba(0,0,0,.35); color:#fff; font-size:12px; letter-spacing:.08em; }
@media (prefers-reduced-motion: reduce){ .mj-couple, .mj-gown, .mj-tulle, .mj-bride, .mj-gdot, .mj-dust span, .mj-bell-ring, .mj-flame, .mj-arrow, .mj-enter{ animation:none !important; } }
`;
