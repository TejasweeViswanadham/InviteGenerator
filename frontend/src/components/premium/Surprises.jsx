// Interactive pieces of the premium invitation: flip-clock countdown,
// scratch-to-reveal date coins and the guests' blessings wall.
import { useEffect, useMemo, useRef, useState } from "react";
import { CalendarPlus, Heart, MapPin, Send, Share2 } from "lucide-react";
import api, { errorMessage } from "@/lib/api";

// ------------------------------------------------------------ flip clock
function FlipDigit({ value }) {
  const [shown, setShown] = useState(value);
  const [prev, setPrev] = useState(value);
  const [flipping, setFlipping] = useState(false);
  useEffect(() => {
    if (value === shown) return undefined;
    setPrev(shown);
    setShown(value);
    setFlipping(true);
    const t = setTimeout(() => setFlipping(false), 600);
    return () => clearTimeout(t);
  }, [value]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="fc-card">
      <div className="fc-half fc-top"><span>{shown}</span></div>
      <div className="fc-half fc-bottom"><span>{flipping ? prev : shown}</span></div>
      {flipping && (
        <>
          <div className="fc-half fc-top fc-flap-top" key={`t${prev}`}><span>{prev}</span></div>
          <div className="fc-half fc-bottom fc-flap-bottom" key={`b${shown}`}><span>{shown}</span></div>
        </>
      )}
    </div>
  );
}

export function FlipClock({ target, onCalendar, onShare, directionsUrl }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  if (!target) return null;
  const left = Math.max(0, target.getTime() - now);
  const units = [
    ["Days", Math.floor(left / 864e5)],
    ["Hours", Math.floor(left / 36e5) % 24],
    ["Minutes", Math.floor(left / 6e4) % 60],
    ["Seconds", Math.floor(left / 1e3) % 60],
  ];
  return (
    <section className="mt-16 text-center" data-testid="flip-clock">
      <div className="ps-eyebrow">Counting down to forever</div>
      {left === 0 ? (
        <div className="ps-script mt-4 text-5xl" style={{ color: "var(--p)" }}>Today is the day!</div>
      ) : (
        <div className="fc-row mt-5" style={{ gridTemplateColumns: units.map(([, n]) => `${Math.max(2, String(n).length)}fr`).join(" ") }}>
          {units.map(([label, n]) => {
            const digits = String(n).padStart(2, "0").split("");
            return (
              <div key={label} className="fc-unit" style={{ "--n": digits.length }}>
                <div className="fc-digits">
                  {digits.map((d, k) => <FlipDigit key={k} value={d} />)}
                </div>
                <div className="ps-eyebrow mt-2 !text-[9px] !tracking-[.18em]">{label}</div>
              </div>
            );
          })}
        </div>
      )}
      <div className="mx-auto mt-8 grid max-w-sm grid-cols-1 gap-3">
        <button className="ps-btn justify-center" onClick={onCalendar} data-testid="premium-calendar-btn">
          <CalendarPlus className="h-4 w-4" /> Add to calendar
        </button>
        <div className="grid grid-cols-2 gap-3">
          {directionsUrl && (
            <a className="ps-btn ps-btn-outline justify-center" href={directionsUrl} target="_blank" rel="noreferrer" data-testid="premium-directions-btn">
              <MapPin className="h-4 w-4" /> Directions
            </a>
          )}
          <button className={`ps-btn ps-btn-outline justify-center ${directionsUrl ? "" : "col-span-2"}`} onClick={onShare} data-testid="premium-share-btn">
            <Share2 className="h-4 w-4" /> Share
          </button>
        </div>
      </div>
    </section>
  );
}

// ------------------------------------------------------------ scratch coins
// Heart outline in a 104×104 box (used for the "hearts" scratch style).
const HEART = "M52 98 C22 76 3 57 3 33 C3 15 16 4 31 4 C41 4 48 10 52 19 C56 10 63 4 73 4 C88 4 101 15 101 33 C101 57 82 76 52 98 Z";

function ScratchCoin({ children, onReveal, label, shape = "coin" }) {
  const canvasRef = useRef(null);
  const [done, setDone] = useState(false);
  const drawing = useRef(false);
  const moves = useRef(0);
  const doneRef = useRef(false); // guards against counting one coin twice
  const covered = useRef(0); // cover pixels drawn at the start (only these count)
  const size = 104;

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const dpr = window.devicePixelRatio || 1;
    c.width = size * dpr;
    c.height = size * dpr;
    const ctx = c.getContext("2d");
    ctx.scale(dpr, dpr);
    const heart = shape === "heart";
    const g = ctx.createRadialGradient(size * 0.35, size * 0.3, 4, size / 2, size / 2, size / 2);
    if (heart) {
      g.addColorStop(0, "#FFD1DC");
      g.addColorStop(0.45, "#E5486B");
      g.addColorStop(1, "#9E1838");
    } else {
      g.addColorStop(0, "#FFF1B8");
      g.addColorStop(0.45, "#E2BC5C");
      g.addColorStop(1, "#9C6B1E");
    }
    ctx.fillStyle = g;
    const outline = heart ? new Path2D(HEART) : null;
    if (heart) ctx.fill(outline);
    else {
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
      ctx.fill();
    }
    // engraved edge and sparkle texture
    ctx.strokeStyle = "rgba(255,255,255,.55)";
    ctx.lineWidth = 2;
    if (heart) {
      ctx.save();
      ctx.translate(size * 0.07, size * 0.08);
      ctx.scale(0.86, 0.84);
      ctx.stroke(outline);
      ctx.restore();
    } else {
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, size / 2 - 7, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (let i = 0; i < 60; i++) {
      ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.35})`;
      ctx.fillRect(Math.random() * size, Math.random() * size, 1.5, 1.5);
    }
    ctx.fillStyle = heart ? "#FFF1F4" : "#6E4A12";
    ctx.font = "600 11px Outfit, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(label, size / 2, size / 2 + (heart ? 0 : 4));
    const px = ctx.getImageData(0, 0, c.width, c.height).data;
    let n = 0;
    for (let i = 3; i < px.length; i += 16) if (px[i] > 0) n++;
    covered.current = n;
  }, [label, shape]);

  const scratch = (e) => {
    // Also scratch when a pressed mouse/finger slides in from outside the coin.
    if (doneRef.current || !(drawing.current || e.buttons === 1)) return;
    drawing.current = true;
    const c = canvasRef.current;
    const r = c.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * size;
    const y = ((e.clientY - r.top) / r.height) * size;
    const ctx = c.getContext("2d");
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 13, 0, Math.PI * 2);
    ctx.fill();
    // Check now and then while scratching, not only when the finger lifts.
    if (++moves.current % 8 === 0) measure();
  };
  const check = () => {
    drawing.current = false;
    measure();
  };
  const measure = () => {
    if (doneRef.current) return;
    const c = canvasRef.current;
    const data = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
    let left = 0;
    for (let i = 3; i < data.length; i += 16) if (data[i] > 0) left++;
    // Revealed once about 55% of the cover itself has been scratched away.
    if (covered.current && 1 - left / covered.current > 0.55) {
      doneRef.current = true;
      setDone(true);
      onReveal?.();
    }
  };
  return (
    <div className={`sc-coin ${shape === "heart" ? "sc-heart" : ""}`} style={{ width: size, height: size }}>
      <div className="sc-value">{children}</div>
      <canvas
        ref={canvasRef}
        className={`sc-cover ${done ? "sc-gone" : ""}`}
        style={{ width: size, height: size }}
        onPointerDown={(e) => { drawing.current = true; e.currentTarget.setPointerCapture?.(e.pointerId); scratch(e); }}
        onPointerMove={scratch}
        onPointerUp={check}
        onPointerCancel={check}
        onPointerLeave={check}
        data-testid="scratch-coin"
      />
    </div>
  );
}

function Confetti() {
  const bits = useMemo(() => Array.from({ length: 70 }, (_, i) => ({
    left: 50 + (Math.random() - 0.5) * 30, dx: (Math.random() - 0.5) * 520, dy: -120 - Math.random() * 260,
    rot: Math.random() * 720, delay: Math.random() * 0.15, color: ["#E2BC5C", "#F4A6B8", "#8E1B2C", "#FFFFFF", "#F39A1E"][i % 5],
  })), []);
  return (
    <div className="sc-confetti" aria-hidden>
      {bits.map((b, i) => (
        <span key={i} style={{ left: `${b.left}%`, background: b.color, animationDelay: `${b.delay}s`,
          "--dx": `${b.dx}px`, "--dy": `${b.dy}px`, "--rot": `${b.rot}deg` }} />
      ))}
    </div>
  );
}

export function ScratchDate({ target, title = "Scratch to reveal the big day", shape = "coin" }) {
  const [revealed, setRevealed] = useState(0);
  if (!target) return null;
  const parts = [
    ["Day", target.toLocaleDateString("en-GB", { day: "numeric" }), target.toLocaleDateString("en-GB", { weekday: "short" })],
    ["Month", target.toLocaleDateString("en-GB", { month: "short" }), ""],
    ["Year", String(target.getFullYear()), ""],
  ];
  const all = revealed >= parts.length;
  return (
    <section className="relative mt-16 text-center" data-testid="scratch-date">
      <div className="ps-eyebrow">A little surprise</div>
      <h2 className="ps-script mt-2 text-4xl" style={{ color: "var(--p)" }}>{all ? "Save the date!" : title}</h2>
      <div className="mt-6 flex justify-center gap-3 sm:gap-5">
        {parts.map(([label, big, small]) => (
          <ScratchCoin key={label} label={`SCRATCH`} shape={shape} onReveal={() => setRevealed((n) => n + 1)}>
            <div className="text-[30px] font-semibold leading-none" style={{ color: "var(--p)" }}>{big}</div>
            <div className="ps-eyebrow mt-1 !text-[9px]">{small || label}</div>
          </ScratchCoin>
        ))}
      </div>
      <p className="mt-3 text-sm italic opacity-70">{all ? "We can't wait to celebrate with you." : `Use your finger to scratch the ${shape === "heart" ? "hearts" : "gold coins"}`}</p>
      {all && <Confetti />}
    </section>
  );
}

// ------------------------------------------------------------ blessings wall
export const SAMPLE_BLESSINGS = [
  { id: "s1", name: "Lakshmi Aunty", message: "May your life together be filled with love, laughter and endless blessings!" },
  { id: "s2", name: "Ravi & family", message: "Wishing you both a lifetime of happiness. Can't wait to dance at the sangeet!" },
  { id: "s3", name: "Priya", message: "So happy for you two! Here's to forever ❤️" },
];

// Loading and sending blessings, shared by the wall below and the themed
// walls in Signatures.jsx. send() resolves to the new blessing (or null).
export function useBlessings(shareId, embedded, guestName = "") {
  const [items, setItems] = useState(embedded ? SAMPLE_BLESSINGS : []);
  const [name, setName] = useState(guestName);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const live = Boolean(shareId) && !embedded;

  useEffect(() => {
    if (!live) return;
    api.get(`/public/${shareId}/blessings`).then((r) => setItems(r.data)).catch(() => {});
  }, [shareId, live]);

  const send = async (e) => {
    e?.preventDefault();
    setError("");
    if (!name.trim() || !message.trim()) { setError("Please add your name and a few words."); return null; }
    if (!live) {
      const item = { id: `${Date.now()}`, name, message };
      setItems((l) => [item, ...l]);
      setMessage("");
      return item;
    }
    setSending(true);
    try {
      const { data } = await api.post(`/public/${shareId}/blessings`, { name, message });
      setItems((l) => [data, ...l]);
      setMessage("");
      return data;
    } catch (err) {
      setError(errorMessage(err, "Couldn't send your blessing. Please try again."));
      return null;
    } finally {
      setSending(false);
    }
  };
  return { items, name, setName, message, setMessage, sending, error, send };
}

export function BlessingsWall({ shareId, embedded, guestName = "" }) {
  const { items, name, setName, message, setMessage, sending, error, send } = useBlessings(shareId, embedded, guestName);

  return (
    <section className="mt-16" data-testid="blessings-wall">
      <div className="text-center">
        <div className="ps-eyebrow">Blessings wall</div>
        <h2 className="ps-script mt-2 text-4xl" style={{ color: "var(--p)" }}>Leave your wishes</h2>
        <p className="mt-1 text-sm italic opacity-70">Your words will be treasured forever.</p>
      </div>
      <form onSubmit={send} className="ps-card mx-auto mt-6 max-w-md space-y-3 p-5" style={{ fontFamily: "'Outfit', sans-serif" }}>
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} placeholder="Your name"
          className="w-full rounded-lg border px-3 py-2 text-sm outline-none" style={{ borderColor: "color-mix(in srgb, var(--g) 50%, transparent)" }} data-testid="blessing-name" />
        <textarea value={message} onChange={(e) => setMessage(e.target.value)} maxLength={300} rows={3} placeholder="Write a blessing for the couple…"
          className="w-full resize-none rounded-lg border px-3 py-2 text-sm outline-none" style={{ borderColor: "color-mix(in srgb, var(--g) 50%, transparent)" }} data-testid="blessing-message" />
        {error && <div className="text-xs text-red-600">{error}</div>}
        <button type="submit" disabled={sending} className="ps-btn w-full justify-center disabled:opacity-60" data-testid="blessing-send">
          <Send className="h-4 w-4" /> {sending ? "Sending…" : "Send blessing"}
        </button>
      </form>
      {items.length > 0 && (
        <div className="bw-grid mt-6" data-testid="blessings-list">
          {items.map((b, i) => (
            <figure key={b.id} className="bw-note" style={{ transform: `rotate(${[-1.6, 1.2, -0.6, 1.8, -1.1][i % 5]}deg)` }}>
              <Heart className="mb-1 h-4 w-4" style={{ color: "var(--p)" }} />
              <blockquote className="text-[17px] leading-snug">“{b.message}”</blockquote>
              <figcaption className="ps-eyebrow mt-2 !tracking-[0.18em]">— {b.name}</figcaption>
            </figure>
          ))}
        </div>
      )}
    </section>
  );
}

export const SURPRISES_CSS = `
.fc-row{ display:grid; grid-template-columns:repeat(4, minmax(0, 1fr)); gap:clamp(6px, 2.5vw, 14px); max-width:400px; margin-left:auto; margin-right:auto; }
.fc-unit{ container-type:inline-size; min-width:0; display:flex; flex-direction:column; justify-content:flex-end; }
.fc-digits{ display:flex; justify-content:center; gap:3px; }
.fc-card{ --w: min(38px, calc((100cqw - (var(--n, 2) - 1) * 3px) / var(--n, 2))); position:relative; width:var(--w); height:calc(var(--w) * 1.42); perspective:300px; font-family:'Outfit',sans-serif; font-weight:600; font-size:calc(var(--w) * .82); line-height:1; color:var(--gl); flex:none; }
.fc-half{ position:absolute; left:0; right:0; height:50%; overflow:hidden; background:var(--p); }
.fc-half span{ position:absolute; left:0; right:0; height:200%; display:flex; align-items:center; justify-content:center; }
.fc-top{ top:0; border-radius:5px 5px 0 0; background: linear-gradient(var(--pd), var(--p)); border-bottom:1px solid rgba(0,0,0,.35); }
.fc-top span{ top:0; }
.fc-bottom{ bottom:0; border-radius:0 0 5px 5px; }
.fc-bottom span{ bottom:0; }
.fc-flap-top{ transform-origin: bottom; animation: fc-down-top .3s ease-in forwards; z-index:2; }
.fc-flap-bottom{ transform-origin: top; transform: rotateX(90deg); animation: fc-down-bottom .3s ease-out .3s forwards; z-index:2; }
@keyframes fc-down-top{ to{ transform: rotateX(-90deg); } }
@keyframes fc-down-bottom{ to{ transform: rotateX(0deg); } }
.fc-card::after{ content:""; position:absolute; left:0; right:0; top:50%; height:1px; background:rgba(0,0,0,.25); z-index:3; }
.sc-coin{ position:relative; border-radius:50%; background:#fff; box-shadow: 0 0 0 3px color-mix(in srgb, var(--g) 50%, transparent), 0 8px 18px rgba(0,0,0,.18); touch-action:none; }
.sc-value{ position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; border-radius:50%; background: radial-gradient(circle, #fff, var(--paper)); }
.sc-heart, .sc-heart .sc-value{ border-radius:0; background:none; box-shadow:none; }
.sc-heart .sc-value{ clip-path: path("M52 98 C22 76 3 57 3 33 C3 15 16 4 31 4 C41 4 48 10 52 19 C56 10 63 4 73 4 C88 4 101 15 101 33 C101 57 82 76 52 98 Z"); background: radial-gradient(circle, #fff, #FDECEF); padding-bottom:10px; }
.sc-heart{ filter: drop-shadow(0 6px 10px rgba(158,24,56,.25)); }
.sc-cover{ position:absolute; inset:0; border-radius:50%; cursor:grab; transition: opacity .5s ease, transform .5s ease; }
.sc-heart .sc-cover{ border-radius:0; }
.sc-gone{ opacity:0; transform:scale(1.15); pointer-events:none; }
.sc-confetti{ position:absolute; left:0; right:0; top:40%; height:0; pointer-events:none; }
.sc-confetti span{ position:absolute; top:0; width:7px; height:11px; border-radius:2px; animation: sc-burst 1.6s cubic-bezier(.2,.7,.3,1) forwards; }
@keyframes sc-burst{ 0%{ transform: translate(0,0) rotate(0); opacity:1 } 70%{ opacity:1 } 100%{ transform: translate(var(--dx), calc(var(--dy) + 340px)) rotate(var(--rot)); opacity:0 } }
.bw-grid{ columns: 2 200px; column-gap:14px; }
.bw-note{ break-inside:avoid; margin:0 0 14px; padding:16px 14px 12px; background:#fff; border-radius:10px;
  border:1px solid color-mix(in srgb, var(--g) 40%, transparent); box-shadow:0 6px 16px rgba(0,0,0,.06); animation: ps-pop .5s ease; }
@media (prefers-reduced-motion: reduce){ .fc-flap-top,.fc-flap-bottom,.sc-confetti span{ animation:none !important; } }
`;
