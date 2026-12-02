// "Modern Minimal" premium design: editorial, magazine-like — full-bleed
// photo hero with oversized names, numbered event list, big pull-quote,
// asymmetric photo grid, plenty of white space. Italiana + Outfit.
import { useState } from "react";
import { fileUrl } from "@/lib/templates";
import { firstName, parseWhen, placeShort } from "@/components/premium/helpers";

function SectionHead({ eyebrow, title, hint }) {
  return (
    <div className="mn-head mb-8">
      <div className="mn-eyebrow">{eyebrow}</div>
      <h2 className="mn-title">{title}</h2>
      {hint && <div className="mt-2 text-sm opacity-60">{hint}</div>}
    </div>
  );
}

function Hero({ w }) {
  const when = parseWhen(w.countdown_at);
  const [imgOk, setImgOk] = useState(true);
  const big = when && !w.hidden_date
    ? when.toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "2-digit" }).replaceAll("/", ".")
    : "";
  return (
    <section className="mn-hero">
      <div className={`mn-hero-photo ${w.hero_image && imgOk ? "" : "mn-hero-plain"}`}>
        {w.hero_image && imgOk && (
          <img src={fileUrl(w.hero_image)} alt="" style={{ objectPosition: w.hero_focus || "center" }} onError={() => setImgOk(false)} />
        )}
        <div className="mn-hero-shade" />
        <div className="mn-hero-text">
          <div className="mn-eyebrow" style={{ color: "rgba(255,255,255,.85)" }}>{w.invocation || "We're getting married"}</div>
          <div className="mn-names">
            <span>{firstName(w.bride)}</span>
            <span className="mn-amp">&amp;</span>
            <span>{firstName(w.groom)}</span>
          </div>
        </div>
      </div>
      <div className="mn-hero-meta">
        <div>
          <div className="mn-eyebrow">When</div>
          <div className="mn-meta-val">{w.hidden_date ? "Scratch to reveal ↓" : (w.date_line || "").replaceAll("·", " ").replace(/\s+/g, " ")}</div>
          {w.time_line && <div className="mn-meta-sub">{w.time_line}</div>}
        </div>
        <div>
          <div className="mn-eyebrow">Where</div>
          <div className="mn-meta-val">{placeShort(w) || "—"}</div>
          {w.place_line && <div className="mn-meta-sub">{w.place_line}</div>}
        </div>
        {big && <div className="mn-bigdate" aria-hidden>{big}</div>}
      </div>
      {w.blessing_line && <p className="mn-lede">{w.blessing_line} <b>{w.bride}</b> and <b>{w.groom}</b>.</p>}
    </section>
  );
}

function Story({ w }) {
  if (!w.story_title && !w.story_text) return null;
  return (
    <section className="mt-20">
      <SectionHead eyebrow="01 — Our story" title={w.story_title || "How it began"} />
      {w.story_quote && (
        <blockquote className="mn-pull">
          <span className="mn-pull-mark">“</span>{w.story_quote}
        </blockquote>
      )}
      {w.story_text && <p className="mn-body mt-6">{w.story_text}</p>}
    </section>
  );
}

function Events({ w, revealAll }) {
  const events = (w.events || []).filter((e) => e.name);
  const [revealed, setRevealed] = useState({});
  if (!events.length) return null;
  const canReveal = w.reveal_events && !revealAll;
  return (
    <section className="mt-20">
      <SectionHead eyebrow="02 — The weekend" title="Schedule" hint={canReveal ? "Tap a row to see the details." : ""} />
      <ol className="mn-list">
        {events.map((e, i) => {
          const hidden = canReveal && !revealed[e.id];
          return (
            <li key={e.id}>
              <button
                className="mn-row"
                onClick={() => hidden && setRevealed((r) => ({ ...r, [e.id]: true }))}
                style={{ cursor: hidden ? "pointer" : "default" }}
                data-testid="minimal-row"
              >
                <span className="mn-num">{String(i + 1).padStart(2, "0")}</span>
                <span className="mn-row-main">
                  <span className="mn-row-name">{e.name}</span>
                  {hidden ? (
                    <span className="mn-row-sub">Tap to reveal +</span>
                  ) : (
                    <>
                      {(e.date || e.time) && <span className="mn-row-sub">{[e.date, e.time].filter(Boolean).join(" — ")}</span>}
                      {e.venue && <span className="mn-row-sub">{e.venue}</span>}
                      {e.note && <span className="mn-row-note">{e.note}</span>}
                    </>
                  )}
                </span>
              </button>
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
    <section className="mt-20">
      <SectionHead eyebrow="03 — Gallery" title="Moments" />
      <div className="mn-grid">
        {list.map((src, i) => (
          <button key={`${src}-${i}`} onClick={() => onOpen(src)} className={i % 3 === 0 ? "mn-tile mn-tile-wide" : "mn-tile"}>
            <img src={fileUrl(src)} alt="" loading="lazy" />
          </button>
        ))}
      </div>
    </section>
  );
}

function Blessings({ w }) {
  return (
    <section className="mt-20 text-center">
      <div className="mn-rule mx-auto" />
      {w.blessings_text && <p className="mn-body mx-auto mt-8 text-center">{w.blessings_text}</p>}
      <div className="mn-sign mt-6">{firstName(w.bride)} &amp; {firstName(w.groom)}</div>
      {w.family && <p className="mt-2 text-sm opacity-60">{w.family}</p>}
      {w.closing && <div className="mn-eyebrow mt-8">{w.closing}</div>}
    </section>
  );
}

const css = `
.ps-design-minimal{ font-family:'Outfit', sans-serif; }
.ps-design-minimal .ps-pattern{ display:none; }
.ps-design-minimal .ps-card{ border-radius:0; border:1px solid color-mix(in srgb, var(--ink) 14%, transparent); box-shadow:none; }
.ps-design-minimal .ps-btn{ border-radius:0; font-family:'Outfit', sans-serif; letter-spacing:.2em; background:var(--ink); border-color:var(--ink); color:#fff; }
.ps-design-minimal .ps-btn-outline{ background:transparent; color:var(--ink); }
.ps-design-minimal .ps-eyebrow{ font-family:'Outfit', sans-serif; color:var(--g); letter-spacing:.3em; }
.ps-design-minimal .ps-script{ font-family:'Italiana', serif; }
.ps-design-minimal .fc-half{ background:var(--ink); }
.ps-design-minimal .fc-top{ background: linear-gradient(#000, var(--ink)); }
.ps-design-minimal .fc-card{ color:#fff; font-weight:300; }
.mn-eyebrow{ font-size:11px; letter-spacing:.32em; text-transform:uppercase; color:var(--g); }
.mn-title{ font-family:'Italiana', serif; font-size:44px; line-height:1; color:var(--ink); margin-top:8px; }
.mn-head{ border-top:1px solid color-mix(in srgb, var(--ink) 18%, transparent); padding-top:14px; }
.mn-hero{ margin:-24px -16px 0; }
.mn-hero-photo{ position:relative; height:min(78vh, 620px); overflow:hidden; background:#222; }
.mn-hero-plain{ background: linear-gradient(160deg, var(--p), var(--pd)); }
.mn-hero-photo img{ width:100%; height:100%; object-fit:cover; }
.mn-hero-shade{ position:absolute; inset:0; background: linear-gradient(180deg, rgba(0,0,0,.15), transparent 40%, rgba(0,0,0,.55)); }
.mn-hero-text{ position:absolute; left:22px; right:22px; bottom:26px; color:#fff; }
.mn-names{ display:flex; flex-direction:column; font-family:'Italiana', serif; font-size:clamp(54px, 15vw, 88px); line-height:.92; margin-top:10px; }
.mn-amp{ font-size:.5em; line-height:1.2; opacity:.85; }
.mn-hero-meta{ position:relative; display:grid; grid-template-columns:1fr 1fr; gap:18px; padding:26px 22px 8px; border-bottom:1px solid color-mix(in srgb, var(--ink) 18%, transparent); }
.mn-meta-val{ font-family:'Italiana', serif; font-size:24px; line-height:1.15; margin-top:6px; color:var(--ink); }
.mn-meta-sub{ font-size:13px; opacity:.65; margin-top:4px; }
.mn-bigdate{ grid-column: 1 / -1; font-family:'Italiana', serif; font-size:clamp(64px, 20vw, 120px); line-height:1; color: color-mix(in srgb, var(--g) 55%, transparent); letter-spacing:.02em; }
.mn-lede{ padding:22px 22px 0; font-size:17px; line-height:1.6; color:var(--ink); }
.mn-pull{ margin-top:44px; font-family:'Italiana', serif; font-size:32px; line-height:1.2; color:var(--ink); position:relative; padding-left:6px; }
.mn-pull-mark{ position:absolute; left:-8px; top:-34px; font-size:110px; line-height:1; color: color-mix(in srgb, var(--g) 45%, transparent); }
.mn-body{ font-size:16px; line-height:1.75; color: color-mix(in srgb, var(--ink) 82%, transparent); max-width:520px; }
.mn-list{ border-top:1px solid color-mix(in srgb, var(--ink) 18%, transparent); }
.mn-row{ display:flex; gap:18px; width:100%; text-align:left; padding:18px 0; border-bottom:1px solid color-mix(in srgb, var(--ink) 18%, transparent); background:none; }
.mn-num{ font-family:'Italiana', serif; font-size:34px; line-height:1; color:var(--g); min-width:44px; }
.mn-row-main{ display:flex; flex-direction:column; gap:3px; }
.mn-row-name{ font-family:'Italiana', serif; font-size:26px; line-height:1.1; color:var(--ink); }
.mn-row-sub{ font-size:13px; letter-spacing:.04em; color: color-mix(in srgb, var(--ink) 65%, transparent); }
.mn-row-note{ font-size:14px; font-style:italic; color: color-mix(in srgb, var(--ink) 55%, transparent); }
.mn-grid{ display:grid; grid-template-columns:1fr 1fr; gap:6px; margin:0 -16px; }
.mn-tile{ overflow:hidden; aspect-ratio:1; background:#eee; }
.mn-tile-wide{ grid-column: 1 / -1; aspect-ratio:16/10; }
.mn-tile img{ width:100%; height:100%; object-fit:cover; transition: transform .6s ease; }
.mn-tile:hover img{ transform:scale(1.04); }
.mn-rule{ width:60px; height:1px; background:var(--ink); }
.mn-sign{ font-family:'Italiana', serif; font-size:40px; color:var(--ink); }
`;

const minimal = { id: "minimal", label: "Modern Minimal", Hero, Story, Events, Gallery, Blessings, SectionHead, css, defaultTheme: "ink" };
export default minimal;
