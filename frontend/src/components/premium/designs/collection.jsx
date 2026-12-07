// Five more premium website designs: Watercolour Garden, Palace Night,
// Editorial, Temple Jasmine & Brass and Boho Terracotta. They share small
// section builders and differ by hero layout, ornaments and CSS.
import { useState } from "react";
import { MapPin } from "lucide-react";
import { fileUrl } from "@/lib/templates";
import { firstName, placeShort, shortDate } from "@/components/premium/helpers";

const names = (w) => [firstName(w.bride), firstName(w.groom)];

function makeHead(id, Ornament) {
  return function SectionHead({ eyebrow, title, hint }) {
    return (
      <div className={`${id}-head mb-7`}>
        {Ornament && <Ornament />}
        <div className="ps-eyebrow">{eyebrow}</div>
        <h2 className={`${id}-title`}>{title}</h2>
        {hint && <div className={`${id}-hint`}>{hint}</div>}
      </div>
    );
  };
}

function makeEvents(id, Head, { title = "The Celebrations", eyebrow = "Join us for", marker } = {}) {
  return function Events({ w, revealAll }) {
    const events = (w.events || []).filter((e) => e.name);
    const [revealed, setRevealed] = useState({});
    if (!events.length) return null;
    const canReveal = w.reveal_events && !revealAll;
    return (
      <section className="mt-16">
        <Head eyebrow={eyebrow} title={title} hint={canReveal ? "Tap a card to reveal it" : ""} />
        <div className={`${id}-events`}>
          {events.map((e, i) => (canReveal && !revealed[e.id] ? (
            <button key={e.id} className={`${id}-event ${id}-event-closed`} onClick={() => setRevealed((r) => ({ ...r, [e.id]: true }))} data-testid={`${id}-reveal`}>
              <span className={`${id}-event-name`}>{e.name}</span>
              <span className="mt-2 text-sm italic opacity-70">tap to reveal</span>
            </button>
          ) : (
            <div key={e.id} className={`${id}-event ps-pop`}>
              {marker && <span className={`${id}-marker`}>{marker(i)}</span>}
              <div className={`${id}-event-name`}>{e.name}</div>
              {(e.date || e.time) && <div className={`${id}-when`}>{[e.date, e.time].filter(Boolean).join(" · ")}</div>}
              {e.venue && <div className={`${id}-venue`}><MapPin className="mt-0.5 h-4 w-4 shrink-0" /> {e.venue}</div>}
              {e.note && <div className={`${id}-note`}>{e.note}</div>}
            </div>
          )))}
        </div>
      </section>
    );
  };
}

function makeStory(id, Head, eyebrow = "Our story") {
  return function Story({ w }) {
    if (!w.story_title && !w.story_text) return null;
    return (
      <section className="mt-16">
        <Head eyebrow={eyebrow} title={w.story_title || "Our Story"} />
        <div className={`${id}-story`}>
          {w.story_quote && <p className={`${id}-quote`}>{w.story_quote}</p>}
          {w.story_text && <p className={`${id}-story-text`}>{w.story_text}</p>}
        </div>
      </section>
    );
  };
}

function makeGallery(id, Head) {
  return function Gallery({ images, onOpen }) {
    const list = images.filter(Boolean);
    if (!list.length) return null;
    return (
      <section className="mt-16">
        <Head eyebrow="Moments" title="Gallery" />
        <div className={`${id}-gallery`}>
          {list.map((src, i) => (
            <button key={`${src}-${i}`} onClick={() => onOpen(src)} className={`${id}-photo`}>
              <img src={fileUrl(src)} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      </section>
    );
  };
}

function makeBlessings(id, Head, sign) {
  return function Blessings({ w }) {
    const [a, b] = names(w);
    return (
      <section className={`${id}-bless mt-16`}>
        <Head eyebrow="With love" title="Thank you" />
        {w.blessings_text && <p className="mx-auto max-w-md text-lg italic leading-relaxed">{w.blessings_text}</p>}
        {w.family && <p className="mt-4 text-[15px] opacity-80">{w.family}</p>}
        <div className={`${id}-sign`}>{sign ? sign(a, b) : `${a} & ${b}`}</div>
        <div className="ps-eyebrow mt-2">{[w.hidden_date ? "" : shortDate(w.countdown_at), placeShort(w)].filter(Boolean).join(" · ")}</div>
        {w.closing && <div className="mt-6 text-sm italic opacity-70">{w.closing}</div>}
      </section>
    );
  };
}

const HeroImg = ({ w, className }) => w.hero_image ? (
  <div className={className}>
    <img src={fileUrl(w.hero_image)} alt="" style={{ objectPosition: w.hero_focus || "center" }} onError={(e) => { e.currentTarget.parentElement.style.display = "none"; }} />
  </div>
) : null;

const When = ({ w, className }) => (
  <div className={className}>
    {w.date_line && <div>{w.date_line}</div>}
    {w.hidden_date && <div>Scratch below to reveal the date</div>}
    {w.time_line && <div className="opacity-80">{w.time_line}</div>}
    {w.place_line && <div className="opacity-80">{w.place_line}</div>}
  </div>
);

function build(id, label, defaultTheme, Hero, Ornament, css, opts = {}) {
  const Head = makeHead(id, Ornament);
  return {
    id, label, defaultTheme, Hero, SectionHead: Head, css,
    Story: makeStory(id, Head, opts.storyEyebrow),
    Events: makeEvents(id, Head, opts.events),
    Gallery: makeGallery(id, Head),
    Blessings: makeBlessings(id, Head, opts.sign),
    dark: !!opts.dark,
  };
}

// ---- Watercolour Garden ------------------------------------------------------
const Sprig = () => (
  <svg viewBox="0 0 120 30" className="mx-auto mb-1 h-6 w-24" aria-hidden>
    <path d="M5 15 Q60 2 115 15" stroke="var(--leaf)" strokeWidth="1.2" fill="none" />
    {[20, 40, 60, 80, 100].map((x, i) => <ellipse key={x} cx={x} cy={i % 2 ? 9 : 19} rx="7" ry="3" fill="var(--leaf)" opacity=".5" transform={`rotate(${i % 2 ? -25 : 25} ${x} ${i % 2 ? 9 : 19})`} />)}
    <circle cx="60" cy="9" r="5" fill="var(--p)" opacity=".55" />
  </svg>
);
function GardenHero({ w }) {
  const [a, b] = names(w);
  return (
    <section className="gd-hero relative text-center">
      <HeroImg w={w} className="gd-art" />
      <div className="relative -mt-24 px-6 pb-10">
        <div className="ps-eyebrow">{w.invocation}</div>
        {w.blessing_line && <p className="mx-auto mt-3 max-w-xs text-[15px] italic leading-snug opacity-80">{w.blessing_line}</p>}
        <div className="gd-names mt-3">{a}<span className="gd-amp">&amp;</span>{b}</div>
        <Sprig />
        <When w={w} className="gd-when mt-3" />
      </div>
    </section>
  );
}
const gardenCss = `
.ps-design-garden{ --leaf:#8FAF8A; font-family:'Cormorant Garamond', serif; }
.ps-design-garden .ps-pattern{ background-image: radial-gradient(circle at 12% 8%, color-mix(in srgb, var(--p) 16%, transparent), transparent 32%), radial-gradient(circle at 92% 30%, color-mix(in srgb, var(--g) 22%, transparent), transparent 30%), radial-gradient(circle at 10% 70%, color-mix(in srgb, var(--leaf) 18%, transparent), transparent 30%), radial-gradient(circle at 88% 92%, color-mix(in srgb, var(--p) 14%, transparent), transparent 30%); background-size:auto; opacity:1; }
.ps-design-garden .ps-card{ border-radius:26px; border:none; box-shadow:0 14px 34px color-mix(in srgb, var(--p) 12%, transparent); }
.ps-design-garden .ps-btn{ border-radius:999px; }
.gd-hero{ background:#fff; border-radius:200px 200px 28px 28px; overflow:hidden; box-shadow:0 22px 50px color-mix(in srgb, var(--p) 16%, transparent); }
.gd-art{ aspect-ratio:4/5; overflow:hidden; -webkit-mask-image:linear-gradient(#000 70%, transparent); mask-image:linear-gradient(#000 70%, transparent); }
.gd-art img{ width:100%; height:100%; object-fit:cover; animation: gd-sway 14s ease-in-out infinite alternate; }
@keyframes gd-sway{ from{ transform:scale(1.04);} to{ transform:scale(1.1) translateY(-8px);} }
.gd-hero .ps-eyebrow{ color:var(--pd); text-shadow:0 0 12px #fff, 0 0 4px #fff; }
.gd-names{ font-family:'Parisienne', cursive; font-size:58px; line-height:1.05; color:var(--pd); display:flex; flex-direction:column; align-items:center; }
.gd-amp{ font-size:34px; color:var(--g); }
.gd-when{ font-family:'Outfit', sans-serif; font-size:12px; letter-spacing:.26em; text-transform:uppercase; color:var(--pd); display:grid; gap:6px; }
.garden-head{ text-align:center; } .garden-title{ font-family:'Parisienne', cursive; font-size:46px; color:var(--pd); line-height:1.1; } .garden-hint{ font-size:14px; font-style:italic; color:var(--g); }
.garden-events{ display:grid; gap:16px; } @media (min-width:520px){ .garden-events{ grid-template-columns:1fr 1fr; } }
.garden-event{ display:flex; flex-direction:column; align-items:center; text-align:center; padding:28px 18px 22px; border-radius:120px 120px 24px 24px; background:#fff; box-shadow:0 10px 26px color-mix(in srgb, var(--p) 10%, transparent); }
.garden-event:nth-child(3n+1){ background:linear-gradient(180deg, color-mix(in srgb, var(--p) 14%, #fff), #fff); }
.garden-event:nth-child(3n+2){ background:linear-gradient(180deg, color-mix(in srgb, var(--g) 22%, #fff), #fff); }
.garden-event:nth-child(3n){ background:linear-gradient(180deg, color-mix(in srgb, var(--leaf) 22%, #fff), #fff); }
.garden-event-name{ font-family:'Parisienne', cursive; font-size:32px; color:var(--pd); }
.garden-when{ margin-top:6px; font-family:'Outfit', sans-serif; font-size:11px; letter-spacing:.2em; text-transform:uppercase; color:var(--g); }
.garden-venue{ margin-top:8px; display:flex; gap:6px; justify-content:center; font-size:15px; } .garden-note{ margin-top:6px; font-style:italic; opacity:.75; }
.garden-story{ max-width:460px; margin:0 auto; text-align:center; padding:30px 24px; border-radius:30px; background:#fff; box-shadow:0 12px 30px color-mix(in srgb, var(--p) 10%, transparent); }
.garden-quote{ font-family:'Parisienne', cursive; font-size:30px; color:var(--pd); line-height:1.2; } .garden-story-text{ margin-top:12px; font-size:17px; line-height:1.7; }
.garden-gallery{ display:grid; grid-template-columns:1fr 1fr; gap:14px; } .garden-photo{ overflow:hidden; border-radius:999px 999px 18px 18px; aspect-ratio:3/4; } .garden-photo img{ width:100%; height:100%; object-fit:cover; }
.garden-bless{ text-align:center; } .garden-sign{ margin-top:18px; font-family:'Parisienne', cursive; font-size:44px; color:var(--pd); }
`;

// ---- Palace Night ------------------------------------------------------------
const Star = () => <div className="pn-star mx-auto mb-2">✦</div>;
function PalaceHero({ w }) {
  const [a, b] = names(w);
  return (
    <section className="pn-hero relative text-center">
      <div className="pn-stars" aria-hidden />
      <div className="ps-eyebrow pt-10">{w.invocation}</div>
      <HeroImg w={w} className="pn-arch mx-auto mt-6" />
      {w.blessing_line && <p className="mx-auto mt-6 max-w-xs text-[15px] leading-snug opacity-80">{w.blessing_line}</p>}
      <div className="pn-names mt-3">{a}</div>
      <div className="pn-amp">&amp;</div>
      <div className="pn-names">{b}</div>
      <When w={w} className="pn-when mt-5 pb-10" />
    </section>
  );
}
const palaceCss = `
.ps-design-palace{ font-family:'Cormorant Garamond', serif; }
.ps-design-palace .ps-pattern{ background-image: radial-gradient(1.5px 1.5px at 20% 30%, var(--gl), transparent), radial-gradient(1px 1px at 70% 10%, #fff, transparent), radial-gradient(1.2px 1.2px at 40% 70%, var(--gl), transparent), radial-gradient(1px 1px at 85% 55%, #fff, transparent); background-size:220px 220px; opacity:.55; animation: pn-twinkle 6s ease-in-out infinite alternate; }
@keyframes pn-twinkle{ from{ opacity:.3;} to{ opacity:.7;} }
.ps-design-palace .ps-card{ background:#FBF6EA; color:#1B2140; border-color:var(--g); --p:#16224A; }
.ps-design-palace .ps-btn{ background:linear-gradient(135deg, var(--gl), var(--g)); color:#0B1230; border:none; }
.ps-design-palace .ps-btn-outline{ background:transparent; color:var(--gl); border:1px solid var(--g); }
.pn-hero{ border:1px solid color-mix(in srgb, var(--g) 60%, transparent); border-radius:220px 220px 20px 20px; background: radial-gradient(circle at 50% 0%, color-mix(in srgb, var(--gl) 14%, transparent), transparent 60%), color-mix(in srgb, #fff 3%, transparent); overflow:hidden; }
.pn-arch{ width:74%; aspect-ratio:3/4; overflow:hidden; border-radius:999px 999px 10px 10px; border:2px solid var(--g); box-shadow:0 0 0 8px color-mix(in srgb, var(--g) 14%, transparent), 0 0 60px color-mix(in srgb, var(--gl) 25%, transparent); }
.pn-arch img{ width:100%; height:100%; object-fit:cover; }
.pn-names{ font-family:'Cinzel', serif; font-size:40px; letter-spacing:.08em; color:var(--gl); line-height:1.1; }
.pn-amp{ font-family:'Great Vibes', cursive; font-size:40px; color:var(--g); }
.pn-when{ font-family:'Outfit', sans-serif; font-size:12px; letter-spacing:.3em; text-transform:uppercase; color:var(--g); display:grid; gap:6px; }
.pn-star{ color:var(--g); font-size:16px; animation: pn-twinkle 2.5s ease-in-out infinite alternate; }
.palace-head{ text-align:center; } .palace-title{ font-family:'Cinzel', serif; font-size:32px; letter-spacing:.08em; color:var(--gl); margin-top:6px; } .palace-hint{ font-style:italic; color:var(--g); font-size:14px; }
.palace-events{ display:grid; gap:16px; }
.palace-event{ position:relative; display:flex; flex-direction:column; align-items:center; text-align:center; padding:26px 20px; border:1px solid color-mix(in srgb, var(--g) 55%, transparent); border-radius:999px 999px 14px 14px; background: linear-gradient(180deg, color-mix(in srgb, var(--gl) 10%, transparent), transparent); }
.palace-marker{ width:14px; height:22px; border-radius:50% 50% 40% 40%; background: radial-gradient(circle at 50% 40%, #FFF3C4, var(--g)); box-shadow:0 0 18px var(--gl); margin-bottom:10px; animation: pn-flicker 1.8s ease-in-out infinite alternate; }
@keyframes pn-flicker{ from{ transform:scaleY(1); opacity:.85;} to{ transform:scaleY(1.12); opacity:1;} }
.palace-event-name{ font-family:'Cinzel', serif; font-size:24px; color:var(--gl); }
.palace-when{ margin-top:6px; font-family:'Outfit', sans-serif; font-size:11px; letter-spacing:.22em; text-transform:uppercase; color:var(--g); }
.palace-venue{ margin-top:8px; display:flex; gap:6px; justify-content:center; font-size:15px; opacity:.9; } .palace-note{ margin-top:6px; font-style:italic; opacity:.7; }
.palace-story{ max-width:460px; margin:0 auto; text-align:center; } .palace-quote{ font-family:'Great Vibes', cursive; font-size:34px; color:var(--gl); line-height:1.2; } .palace-story-text{ margin-top:12px; font-size:17px; line-height:1.7; opacity:.9; }
.palace-gallery{ display:grid; grid-template-columns:1fr 1fr 1fr; gap:10px; } .palace-photo{ overflow:hidden; border-radius:999px 999px 8px 8px; border:1px solid var(--g); aspect-ratio:2/3; } .palace-photo img{ width:100%; height:100%; object-fit:cover; }
.palace-bless{ text-align:center; }
.ps-design-palace .bw-note{ color:#1B2140; background:#FBF6EA; }
.ps-design-palace .ps-script{ color:var(--gl) !important; }
.ps-design-palace h2[style*="var(--p)"]{ color:var(--gl) !important; } .palace-sign{ margin-top:18px; font-family:'Cinzel', serif; font-size:30px; letter-spacing:.1em; color:var(--gl); }
`;

// ---- Editorial ---------------------------------------------------------------
function EditorialHero({ w }) {
  const [a, b] = names(w);
  return (
    <section className="ed-hero">
      <div className="ed-masthead"><span>Vol. 01</span><span>The Wedding Issue</span><span>{shortDate(w.countdown_at) || "Save the date"}</span></div>
      <div className="ed-names"><span>{a}</span><em>&amp;</em><span>{b}</span></div>
      <div className="ed-grid">
        <HeroImg w={w} className="ed-photo" />
        <div className="ed-side">
          <div className="ps-eyebrow">{w.invocation}</div>
          {w.blessing_line && <p className="ed-lede">{w.blessing_line}</p>}
          <When w={w} className="ed-when" />
        </div>
      </div>
    </section>
  );
}
const editorialCss = `
.ps-design-editorial{ font-family:'Cormorant Garamond', serif; }
.ps-design-editorial .ps-pattern{ display:none; }
.ps-design-editorial .ps-card{ border-radius:0; border:1px solid var(--ink); box-shadow:none; }
.ps-design-editorial .ps-btn{ border-radius:0; background:var(--ink); border-color:var(--ink); color:var(--paper); }
.ps-design-editorial .ps-eyebrow{ color:var(--p); letter-spacing:.28em; }
.ed-masthead{ display:flex; justify-content:space-between; gap:8px; border-top:2px solid var(--ink); border-bottom:1px solid var(--ink); padding:8px 0; font-family:'Outfit', sans-serif; font-size:10px; letter-spacing:.26em; text-transform:uppercase; }
.ed-names{ font-family:'Bodoni Moda', serif; font-size:clamp(58px, 17vw, 96px); line-height:.9; letter-spacing:-.02em; margin:26px 0 22px; display:flex; flex-direction:column; }
.ed-names em{ font-family:'Italiana', serif; font-style:normal; font-size:.45em; color:var(--p); padding-left:12%; }
.ed-names span:last-child{ align-self:flex-end; }
.ed-grid{ display:grid; grid-template-columns:1.15fr 1fr; gap:18px; align-items:end; }
.ed-photo{ aspect-ratio:3/4; overflow:hidden; } .ed-photo img{ width:100%; height:100%; object-fit:cover; filter:grayscale(1) contrast(1.05); transition:filter .8s ease; } .ed-photo:hover img{ filter:none; }
.ed-lede{ margin-top:10px; font-size:17px; line-height:1.45; font-style:italic; }
.ed-lede::first-letter{ font-family:'Bodoni Moda', serif; font-size:44px; float:left; line-height:.85; padding:4px 6px 0 0; color:var(--p); font-style:normal; }
.ed-when{ margin-top:16px; border-top:1px solid var(--ink); padding-top:10px; font-family:'Outfit', sans-serif; font-size:11px; letter-spacing:.2em; text-transform:uppercase; display:grid; gap:6px; }
.editorial-head{ border-top:2px solid var(--ink); padding-top:10px; } .editorial-title{ font-family:'Bodoni Moda', serif; font-size:40px; line-height:1; margin-top:6px; } .editorial-hint{ font-style:italic; font-size:14px; color:var(--p); }
.editorial-events{ display:grid; }
.editorial-event{ display:grid; grid-template-columns:56px 1fr; column-gap:14px; padding:18px 0; border-bottom:1px solid color-mix(in srgb, var(--ink) 30%, transparent); text-align:left; }
.editorial-event > *:not(.editorial-marker){ grid-column:2; }
.editorial-marker{ grid-row:1 / span 4; font-family:'Bodoni Moda', serif; font-size:34px; color:var(--p); line-height:1; }
.editorial-event-name{ font-family:'Bodoni Moda', serif; font-size:26px; line-height:1.1; }
.editorial-when{ margin-top:6px; font-family:'Outfit', sans-serif; font-size:11px; letter-spacing:.2em; text-transform:uppercase; }
.editorial-venue{ margin-top:6px; display:flex; gap:6px; font-size:15px; } .editorial-note{ margin-top:4px; font-style:italic; opacity:.7; }
.editorial-story{ columns:2 220px; column-gap:22px; } .editorial-quote{ font-family:'Bodoni Moda', serif; font-size:28px; line-height:1.15; color:var(--p); break-inside:avoid; margin-bottom:12px; } .editorial-story-text{ font-size:17px; line-height:1.7; }
.editorial-gallery{ display:grid; grid-template-columns:2fr 1fr; gap:8px; } .editorial-photo{ overflow:hidden; aspect-ratio:1; } .editorial-photo:first-child{ grid-row:span 2; aspect-ratio:auto; } .editorial-photo img{ width:100%; height:100%; object-fit:cover; filter:grayscale(1); }
.editorial-bless{ text-align:left; } .editorial-sign{ margin-top:18px; font-family:'Bodoni Moda', serif; font-size:40px; }
`;

// ---- Temple Jasmine & Brass --------------------------------------------------
const Lamp = () => (
  <svg viewBox="0 0 40 50" className="mx-auto mb-1 h-10 w-8" aria-hidden>
    <path d="M20 4 C24 12 24 16 20 19 C16 16 16 12 20 4Z" fill="#F7C548" className="jb-flame" />
    <path d="M8 22 H32 L28 28 H12Z M18 28 H22 V40 H18Z M10 44 H30 V47 H10Z" fill="var(--g)" />
  </svg>
);
function JasmineHero({ w }) {
  const [a, b] = names(w);
  return (
    <section className="jb-hero relative text-center">
      <div className="jb-garland" aria-hidden />
      <HeroImg w={w} className="jb-frame mx-auto" />
      <div className="px-6 pb-10 pt-6">
        <Lamp />
        <div className="ps-invocation">{w.invocation}</div>
        {w.blessing_line && <p className="mx-auto mt-3 max-w-xs text-[15px] leading-snug opacity-85">{w.blessing_line}</p>}
        <div className="jb-names mt-3">{a} <span>&amp;</span> {b}</div>
        <When w={w} className="jb-when mt-4" />
      </div>
    </section>
  );
}
const jasmineCss = `
.ps-design-jasmine{ --leaf:#3F6B35; font-family:'Cormorant Garamond', serif; }
.ps-design-jasmine .ps-pattern{ background-image: radial-gradient(circle, #fff 2.4px, transparent 3px), radial-gradient(circle, color-mix(in srgb, var(--g) 30%, transparent) 1px, transparent 1.5px); background-size:34px 34px, 17px 17px; opacity:.6; }
.ps-design-jasmine .ps-card{ border:2px solid var(--g); border-radius:6px; box-shadow:0 0 0 5px var(--paper), 0 0 0 6px color-mix(in srgb, var(--g) 50%, transparent); }
.ps-design-jasmine .ps-btn{ background:var(--leaf); border-color:var(--leaf); color:#FFF6DA; }
.jb-hero{ background: linear-gradient(180deg, #fff, var(--paper)); border:2px solid var(--g); border-radius:8px; box-shadow:0 0 0 6px var(--paper), 0 0 0 8px color-mix(in srgb, var(--g) 55%, transparent), 0 20px 40px rgba(60,40,10,.15); overflow:hidden; }
.jb-garland{ height:46px; background: radial-gradient(circle at 50% 0, transparent 22px, transparent 23px), repeating-radial-gradient(circle at 12px 10px, #fff 0 5px, #F3EBD0 5px 6px, transparent 6px 24px); background-size:auto, 24px 24px; border-bottom:3px solid var(--leaf); box-shadow: inset 0 -10px 0 -6px #E89B2E; }
.jb-frame{ width:86%; aspect-ratio:4/5; margin-top:18px; overflow:hidden; border-radius:999px 999px 6px 6px; border:3px solid var(--g); outline:1px solid var(--g); outline-offset:5px; }
.jb-frame img{ width:100%; height:100%; object-fit:cover; }
.jb-flame{ transform-origin:20px 19px; animation: jb-flicker 1.4s ease-in-out infinite alternate; }
@keyframes jb-flicker{ from{ transform:scale(1) rotate(-2deg);} to{ transform:scale(1.12) rotate(2deg);} }
.jb-names{ font-family:'Marcellus', serif; font-size:40px; line-height:1.15; color:var(--p); } .jb-names span{ font-family:'Great Vibes', cursive; color:var(--g); }
.jb-when{ font-family:'Outfit', sans-serif; font-size:12px; letter-spacing:.24em; text-transform:uppercase; color:var(--leaf); display:grid; gap:6px; }
.jasmine-head{ text-align:center; } .jasmine-title{ font-family:'Marcellus', serif; font-size:32px; color:var(--p); margin-top:4px; } .jasmine-hint{ font-style:italic; font-size:14px; color:var(--g); }
.jasmine-events{ position:relative; display:grid; gap:18px; padding-left:34px; }
.jasmine-events::before{ content:""; position:absolute; left:12px; top:8px; bottom:8px; width:2px; background: repeating-linear-gradient(180deg, var(--g) 0 8px, transparent 8px 14px); }
.jasmine-event{ position:relative; padding:18px 18px 16px; background:#fff; border:1px solid color-mix(in srgb, var(--g) 60%, transparent); border-left:4px solid var(--leaf); border-radius:4px; text-align:left; }
.jasmine-marker{ position:absolute; left:-31px; top:18px; width:20px; height:20px; border-radius:50%; background: radial-gradient(circle at 50% 35%, #FFE28A, var(--g)); box-shadow:0 0 12px #F7C548; }
.jasmine-event-name{ font-family:'Marcellus', serif; font-size:24px; color:var(--p); }
.jasmine-when{ margin-top:4px; font-family:'Outfit', sans-serif; font-size:11px; letter-spacing:.2em; text-transform:uppercase; color:var(--leaf); }
.jasmine-venue{ margin-top:6px; display:flex; gap:6px; font-size:15px; } .jasmine-note{ margin-top:4px; font-style:italic; opacity:.75; }
.jasmine-story{ max-width:460px; margin:0 auto; text-align:center; padding:26px 22px; background:#fff; border:1px solid var(--g); border-radius:4px; }
.jasmine-quote{ font-family:'Great Vibes', cursive; font-size:32px; color:var(--p); line-height:1.2; } .jasmine-story-text{ margin-top:10px; font-size:17px; line-height:1.7; }
.jasmine-gallery{ display:grid; grid-template-columns:1fr 1fr; gap:12px; } .jasmine-photo{ overflow:hidden; border:2px solid var(--g); border-radius:999px 999px 4px 4px; aspect-ratio:3/4; } .jasmine-photo img{ width:100%; height:100%; object-fit:cover; }
.jasmine-bless{ text-align:center; } .jasmine-sign{ margin-top:18px; font-family:'Marcellus', serif; font-size:32px; color:var(--p); }
`;

// ---- Boho Terracotta ---------------------------------------------------------
const Sun = () => <div className="bh-sun mx-auto mb-3" aria-hidden />;
function BohoHero({ w }) {
  const [a, b] = names(w);
  return (
    <section className="bh-hero relative">
      <HeroImg w={w} className="bh-arch" />
      <div className="bh-card">
        <div className="ps-eyebrow">{w.invocation}</div>
        <div className="bh-names">{a}<span>&amp;</span>{b}</div>
        {w.blessing_line && <p className="mt-3 text-[15px] leading-snug opacity-80">{w.blessing_line}</p>}
        <When w={w} className="bh-when mt-4" />
      </div>
    </section>
  );
}
const bohoCss = `
.ps-design-boho{ font-family:'Cormorant Garamond', serif; }
.ps-design-boho .ps-pattern{ background-image: radial-gradient(color-mix(in srgb, var(--p) 12%, transparent) 1px, transparent 1.2px); background-size:9px 9px; opacity:.6; }
.ps-design-boho .ps-card{ border-radius:18px; border:1px solid color-mix(in srgb, var(--p) 35%, transparent); background:#FFFBF5; }
.ps-design-boho .ps-btn{ border-radius:999px; }
.ps-design-boho .ps-eyebrow{ color:var(--p); }
.bh-arch{ width:84%; margin:0 auto; aspect-ratio:3/4; overflow:hidden; border-radius:999px 999px 0 0; }
.bh-arch img{ width:100%; height:100%; object-fit:cover; animation: bh-drift 18s ease-in-out infinite alternate; }
@keyframes bh-drift{ from{ transform:scale(1.03);} to{ transform:scale(1.1) translateX(-10px);} }
.bh-card{ position:relative; margin:-70px 18px 0; padding:26px 22px 26px; text-align:center; background:#FFFBF5; border-radius:20px; box-shadow:0 18px 40px rgba(122,60,42,.18); }
.bh-names{ margin-top:10px; font-family:'Italiana', serif; font-size:48px; line-height:1; letter-spacing:.04em; color:var(--pd); display:flex; flex-direction:column; align-items:center; }
.bh-names span{ font-family:'Parisienne', cursive; font-size:32px; color:var(--p); margin:4px 0; }
.bh-when{ font-family:'Outfit', sans-serif; font-size:11px; letter-spacing:.28em; text-transform:uppercase; color:var(--p); display:grid; gap:6px; }
.bh-sun{ width:34px; height:17px; border-radius:34px 34px 0 0; background:var(--p); opacity:.85; box-shadow:0 6px 0 -3px var(--g); }
.boho-head{ text-align:center; } .boho-title{ font-family:'Italiana', serif; font-size:38px; letter-spacing:.04em; color:var(--pd); margin-top:4px; } .boho-hint{ font-style:italic; font-size:14px; color:var(--p); }
.boho-events{ display:grid; grid-template-columns:1fr 1fr; gap:12px; }
.boho-event{ display:flex; flex-direction:column; align-items:center; text-align:center; padding:34px 14px 20px; border-radius:999px 999px 16px 16px; background: linear-gradient(180deg, color-mix(in srgb, var(--p) 18%, #FFFBF5), #FFFBF5 70%); border:1px solid color-mix(in srgb, var(--p) 30%, transparent); }
.boho-event-name{ font-family:'Italiana', serif; font-size:24px; color:var(--pd); line-height:1.1; }
.boho-when{ margin-top:6px; font-family:'Outfit', sans-serif; font-size:10px; letter-spacing:.2em; text-transform:uppercase; color:var(--p); }
.boho-venue{ margin-top:8px; display:flex; gap:4px; justify-content:center; font-size:14px; } .boho-note{ margin-top:4px; font-style:italic; font-size:14px; opacity:.75; }
.boho-story{ max-width:460px; margin:0 auto; text-align:center; } .boho-quote{ font-family:'Parisienne', cursive; font-size:32px; color:var(--p); line-height:1.2; } .boho-story-text{ margin-top:10px; font-size:17px; line-height:1.7; }
.boho-gallery{ display:grid; grid-template-columns:1fr 1fr 1fr; gap:8px; } .boho-photo{ overflow:hidden; border-radius:999px 999px 10px 10px; aspect-ratio:2/3; } .boho-photo:nth-child(3n+2){ margin-top:22px; } .boho-photo img{ width:100%; height:100%; object-fit:cover; }
.boho-bless{ text-align:center; } .boho-sign{ margin-top:18px; font-family:'Italiana', serif; font-size:36px; color:var(--pd); }
`;

const pad2 = (i) => String(i + 1).padStart(2, "0");

export const garden = build("garden", "Watercolour Garden", "garden", GardenHero, Sprig, gardenCss, { storyEyebrow: "A little note" });
export const palace = build("palace", "Palace Night", "palacenight", PalaceHero, Star, palaceCss, { dark: true, events: { title: "Royal Celebrations", marker: () => "" } });
export const editorial = build("editorial", "Editorial", "editorial", EditorialHero, null, editorialCss, { storyEyebrow: "The feature", events: { title: "The Programme", eyebrow: "In this issue", marker: pad2 } });
export const jasmine = build("jasmine", "Temple Jasmine & Brass", "jasmine", JasmineHero, Lamp, jasmineCss, { events: { title: "Auspicious Ceremonies", eyebrow: "With blessings", marker: () => "" } });
export const boho = build("boho", "Boho Terracotta", "terracotta", BohoHero, Sun, bohoCss, { storyEyebrow: "How it began" });
