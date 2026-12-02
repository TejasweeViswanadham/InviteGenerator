// "Floral Watercolour" premium design: soft painted blooms (an SVG
// watercolour filter gives them uneven edges), a floral wreath around the
// names, pastel event cards, a taped note for the story and a polaroid
// gallery. Italiana + Parisienne.
import { useId, useState } from "react";
import { MapPin } from "lucide-react";
import { fileUrl } from "@/lib/templates";
import { firstName, placeShort, shortDate } from "@/components/premium/helpers";

// One painted bloom: layered translucent petals in the bloom colour.
function Bloom({ x, y, r, c1 = "var(--p)", c2 = "var(--gl)" }) {
  const petals = Array.from({ length: 7 }, (_, i) => {
    const a = (i / 7) * Math.PI * 2;
    return <ellipse key={i} cx={x + Math.cos(a) * r * 0.42} cy={y + Math.sin(a) * r * 0.42} rx={r * 0.55} ry={r * 0.42}
      transform={`rotate(${(a * 180) / Math.PI} ${x + Math.cos(a) * r * 0.42} ${y + Math.sin(a) * r * 0.42})`} fill={c1} opacity=".38" />;
  });
  return (
    <g>
      {petals}
      <circle cx={x} cy={y} r={r * 0.5} fill={c1} opacity=".55" />
      <circle cx={x} cy={y} r={r * 0.24} fill={c2} opacity=".9" />
    </g>
  );
}

function Leaf({ x, y, len, angle, color = "var(--leaf)" }) {
  return (
    <ellipse cx={x} cy={y} rx={len} ry={len * 0.32} transform={`rotate(${angle} ${x} ${y}) translate(${len * 0.8} 0)`} fill={color} opacity=".55" />
  );
}

function Watercolour({ children, viewBox, className, style }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox={viewBox} className={className} style={style} aria-hidden>
      <defs>
        <filter id={`wc${id}`} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="7" result="t" />
          <feDisplacementMap in="SourceGraphic" in2="t" scale="7" />
          <feGaussianBlur stdDeviation="0.5" />
        </filter>
      </defs>
      <g filter={`url(#wc${id})`}>{children}</g>
    </svg>
  );
}

function Wreath() {
  const items = [];
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2 - Math.PI / 2;
    const x = 150 + Math.cos(a) * 118;
    const y = 150 + Math.sin(a) * 118;
    items.push(<Leaf key={`l${i}`} x={x} y={y} len={20} angle={(a * 180) / Math.PI + 70} />);
  }
  const blooms = [[-100, 15, "var(--p)"], [-70, 11, "var(--blush)"], [-40, 9, "var(--p)"], [190, 9, "var(--blush)"], [215, 13, "var(--p)"], [245, 10, "var(--blush)"], [20, 8, "var(--blush)"], [160, 8, "var(--p)"]];
  blooms.forEach(([deg, r, c], i) => {
    const a = (deg * Math.PI) / 180;
    items.push(<Bloom key={`b${i}`} x={150 + Math.cos(a) * 118} y={150 + Math.sin(a) * 118} r={r * 1.6} c1={c} />);
  });
  return (
    <Watercolour viewBox="0 0 300 300" className="fl-wreath">
      <circle cx="150" cy="150" r="118" fill="none" stroke="var(--leaf)" strokeWidth="1.4" opacity=".5" />
      {items}
    </Watercolour>
  );
}

function Spray({ flip, className }) {
  return (
    <Watercolour viewBox="0 0 140 90" className={className} style={flip ? { transform: "scaleX(-1)" } : undefined}>
      {[[20, 70, 30, -40], [30, 60, 26, -70], [44, 64, 24, -20], [60, 70, 22, -55], [80, 74, 20, -10]].map(([x, y, l, a], i) => <Leaf key={i} x={x} y={y} len={l} angle={a} />)}
      <Bloom x={36} y={52} r={22} c1="var(--p)" />
      <Bloom x={70} y={60} r={15} c1="var(--blush)" />
      <Bloom x={18} y={74} r={11} c1="var(--blush)" />
    </Watercolour>
  );
}

function SectionHead({ eyebrow, title, hint }) {
  return (
    <div className="mb-7 text-center">
      <Spray className="mx-auto h-9 w-16 opacity-90" />
      <div className="ps-eyebrow mt-1">{eyebrow}</div>
      <h2 className="fl-title mt-1">{title}</h2>
      {hint && <div className="mt-2 text-sm italic" style={{ color: "var(--g)" }}>{hint}</div>}
    </div>
  );
}

function Hero({ w }) {
  return (
    <section className="fl-hero relative text-center">
      <Spray className="fl-corner fl-corner-tl" />
      <Spray className="fl-corner fl-corner-tr" flip />
      <div className="ps-eyebrow px-16 pt-20">{w.invocation}</div>
      {w.blessing_line && <p className="mx-auto mt-3 max-w-xs text-[15px] leading-snug opacity-85">{w.blessing_line}</p>}
      <div className="fl-wreath-wrap mx-auto mt-4">
        <Wreath />
        <div className="fl-wreath-names">
          <div className="fl-name">{firstName(w.bride)}</div>
          <div className="fl-amp">&amp;</div>
          <div className="fl-name">{firstName(w.groom)}</div>
        </div>
      </div>
      <div className="mt-2 text-[15px] opacity-80">{w.bride} &nbsp;·&nbsp; {w.groom}</div>
      <div className="fl-date mt-5">
        {w.date_line && <div>{w.date_line}</div>}
        {w.hidden_date && <div>✿ Scratch below to reveal the date ✿</div>}
      </div>
      {w.time_line && <div className="mt-1 italic opacity-85">{w.time_line}</div>}
      {w.place_line && <div className="mt-1 text-[15px] opacity-85">{w.place_line}</div>}
      {w.hero_image && (
        <div className="fl-oval mx-auto mt-7">
          <img src={fileUrl(w.hero_image)} alt="" style={{ objectPosition: w.hero_focus || "center top" }} onError={(e) => { e.currentTarget.parentElement.style.display = "none"; }} />
        </div>
      )}
      <div className="h-8" />
    </section>
  );
}

function Story({ w }) {
  if (!w.story_title && !w.story_text) return null;
  return (
    <section className="mt-16">
      <SectionHead eyebrow="A little note" title={w.story_title || "Our Story"} />
      <div className="fl-note mx-auto">
        <span className="fl-tape fl-tape-l" /><span className="fl-tape fl-tape-r" />
        {w.story_quote && <p className="fl-script text-[30px] leading-tight">{w.story_quote}</p>}
        {w.story_text && <p className="mt-4 text-[17px] leading-relaxed">{w.story_text}</p>}
        <p className="fl-script mt-4 text-right text-2xl">— {firstName(w.bride)} &amp; {firstName(w.groom)}</p>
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
      <SectionHead eyebrow="Join us for" title="The Celebrations" hint={canReveal ? "Tap a flower to see each celebration" : ""} />
      <div className="grid gap-4 sm:grid-cols-2">
        {events.map((e) => {
          const hidden = canReveal && !revealed[e.id];
          return hidden ? (
            <button key={e.id} onClick={() => setRevealed((r) => ({ ...r, [e.id]: true }))} className="fl-event fl-event-closed" data-testid="floral-reveal">
              <Watercolour viewBox="0 0 60 60" className="mx-auto h-12 w-12"><Bloom x={30} y={30} r={24} /></Watercolour>
              <span className="fl-event-name mt-2">{e.name}</span>
              <span className="mt-1 text-sm italic opacity-70">tap to bloom</span>
            </button>
          ) : (
            <div key={e.id} className="fl-event ps-pop">
              <Watercolour viewBox="0 0 60 60" className="fl-event-bloom"><Bloom x={30} y={30} r={20} c1="var(--blush)" /></Watercolour>
              <div className="fl-event-name">{e.name}</div>
              {(e.date || e.time) && <div className="fl-when mt-2">{[e.date, e.time].filter(Boolean).join(" · ")}</div>}
              {e.venue && (
                <div className="mt-2 flex items-start justify-center gap-1.5 text-[15px]">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0" style={{ color: "var(--p)" }} /> {e.venue}
                </div>
              )}
              {e.note && <div className="mt-2 text-[15px] italic opacity-75">{e.note}</div>}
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
      <SectionHead eyebrow="Little moments" title="Gallery" />
      <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3">
        {list.map((src, i) => (
          <button key={`${src}-${i}`} onClick={() => onOpen(src)} className="fl-polaroid" style={{ transform: `rotate(${[-3, 2.5, -1.5, 3, -2.5, 1.5][i % 6]}deg)` }}>
            <span className="fl-tape fl-tape-c" />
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
      <SectionHead eyebrow="With love" title="Thank you" />
      {w.blessings_text && <p className="mx-auto max-w-md text-lg italic leading-relaxed">{w.blessings_text}</p>}
      {w.family && <p className="mt-4 text-[15px] opacity-80">{w.family}</p>}
      <div className="fl-script mt-5 text-4xl">{firstName(w.bride)} &amp; {firstName(w.groom)}</div>
      <div className="fl-when mt-2">{[w.hidden_date ? "" : shortDate(w.countdown_at), placeShort(w)].filter(Boolean).join(" · ")}</div>
      {w.closing && <div className="mt-6 text-sm italic opacity-70">{w.closing}</div>}
      <Spray className="mx-auto mt-6 h-16 w-28" />
    </section>
  );
}

const css = `
.ps-design-floral{ --leaf:#7E9C76; --blush: color-mix(in srgb, var(--p) 45%, #FFE3E8); font-family:'Cormorant Garamond', serif; }
.ps-design-floral .ps-pattern{ background-image: radial-gradient(circle at 20% 10%, color-mix(in srgb, var(--p) 10%, transparent), transparent 40%), radial-gradient(circle at 85% 60%, color-mix(in srgb, var(--leaf) 12%, transparent), transparent 45%); background-size:auto; opacity:1; }
.ps-design-floral .ps-card{ border-radius:22px; border:1px solid color-mix(in srgb, var(--p) 20%, transparent); box-shadow:0 10px 30px color-mix(in srgb, var(--p) 10%, transparent); }
.ps-design-floral .ps-btn{ border-radius:999px; font-family:'Outfit', sans-serif; letter-spacing:.16em; }
.ps-design-floral .ps-eyebrow{ letter-spacing:.34em; color:var(--g); }
.ps-design-floral .ps-script{ font-family:'Parisienne', cursive; }
.fl-title{ font-family:'Italiana', serif; font-size:38px; line-height:1.1; color:var(--p); }
.fl-script{ font-family:'Parisienne', cursive; color:var(--p); }
.fl-hero{ background: linear-gradient(180deg, #fff, var(--paper)); border-radius:28px; border:1px solid color-mix(in srgb, var(--p) 18%, transparent); box-shadow:0 18px 40px color-mix(in srgb, var(--p) 12%, transparent); overflow:hidden; }
.fl-corner{ position:absolute; top:-6px; width:150px; height:96px; }
.fl-corner-tl{ left:-10px; } .fl-corner-tr{ right:-10px; }
.fl-wreath-wrap{ position:relative; width:min(84%, 300px); aspect-ratio:1; }
.fl-wreath{ position:absolute; inset:0; width:100%; height:100%; }
.fl-wreath-names{ position:absolute; inset:18%; display:flex; flex-direction:column; align-items:center; justify-content:center; }
.fl-name{ font-family:'Italiana', serif; font-size:40px; line-height:1; color:var(--ink); }
.fl-amp{ font-family:'Parisienne', cursive; font-size:42px; line-height:1; color:var(--p); margin:2px 0; }
.fl-date{ font-family:'Outfit', sans-serif; font-size:12px; letter-spacing:.32em; text-transform:uppercase; color:var(--g); }
.fl-oval{ width:56%; max-width:220px; aspect-ratio:3/4; overflow:hidden; border-radius:50%; border:6px solid #fff; box-shadow:0 0 0 1px color-mix(in srgb, var(--p) 25%, transparent), 0 14px 30px rgba(0,0,0,.12); }
.fl-oval img{ width:100%; height:100%; object-fit:cover; }
.fl-note{ position:relative; max-width:460px; padding:34px 26px 24px; text-align:center; background:
  repeating-linear-gradient(180deg, transparent 0 31px, color-mix(in srgb, var(--p) 12%, transparent) 31px 32px), #fffdfb;
  border-radius:4px; box-shadow:0 12px 28px rgba(0,0,0,.08); transform:rotate(-0.6deg); }
.fl-tape{ position:absolute; width:86px; height:24px; background: color-mix(in srgb, var(--p) 22%, rgba(255,255,255,.6)); opacity:.85; }
.fl-tape-l{ top:-10px; left:18px; transform:rotate(-8deg); } .fl-tape-r{ top:-10px; right:18px; transform:rotate(7deg); }
.fl-tape-c{ top:-10px; left:50%; width:60px; transform:translateX(-50%) rotate(-4deg); z-index:1; }
.fl-event{ position:relative; display:flex; flex-direction:column; align-items:center; text-align:center; padding:22px 18px 20px; border-radius:22px;
  background: linear-gradient(160deg, color-mix(in srgb, var(--p) 9%, #fff), #fff); border:1px solid color-mix(in srgb, var(--p) 18%, transparent); box-shadow:0 8px 22px color-mix(in srgb, var(--p) 8%, transparent); }
.fl-event-closed{ cursor:pointer; }
.fl-event-bloom{ position:absolute; top:-14px; right:-6px; width:52px; height:52px; }
.fl-event-name{ font-family:'Italiana', serif; font-size:26px; line-height:1.15; color:var(--p); }
.fl-when{ font-family:'Outfit', sans-serif; font-size:11px; letter-spacing:.24em; text-transform:uppercase; color:var(--g); }
.fl-polaroid{ position:relative; background:#fff; padding:8px 8px 26px; box-shadow:0 10px 22px rgba(0,0,0,.12); transition: transform .3s ease; }
.fl-polaroid:hover{ transform: rotate(0deg) scale(1.03) !important; }
.fl-polaroid img{ width:100%; aspect-ratio:1; object-fit:cover; }
`;

const floral = { id: "floral", label: "Floral Watercolour", Hero, Story, Events, Gallery, Blessings, SectionHead, css, defaultTheme: "blush" };
export default floral;
