// Reel Studio (Instagram kit): records promo Reels for InviteCraft's own
// Instagram from our real designs, each ending "Comment INVITE and we'll send you the link".
import { useEffect, useMemo, useRef, useState } from "react";
import { toPng } from "html-to-image";
import { toast } from "sonner";
import { Check, Clapperboard, Download, Loader2, Lock, Video } from "lucide-react";
import api from "@/lib/api";
import { useAuth } from "@/lib/auth.jsx";
import { TEMPLATES } from "@/lib/templates";
import { PREMIUM_TEMPLATES, themeOf } from "@/lib/premium";
import InviteCanvas from "@/components/InviteCanvas";
import PremiumSite from "@/components/premium/PremiumSite";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { HOOKS, promoVideoSupported, recordBeforeAfter, recordShowcase, recordWalkthrough } from "@/lib/promoReels";
import { recordReel } from "@/lib/reelExport";
import { COLLECTIONS, collectionById } from "@/lib/collections";
import { downloadBlob } from "@/lib/storyExport";
import { trackEvent } from "@/lib/analytics";

const KINDS = [
  { id: "showcase", label: "Design showcase", time: "~20s", about: "Flips through our best designs — premium websites and invite cards." },
  { id: "beforeAfter", label: "Before / after", time: "16s", about: "A family's details typed as a message, then the finished invite." },
  { id: "walkthrough", label: "Website walkthrough", time: "24s", about: "Temple doors open, then a phone scrolls through a premium wedding website." },
  { id: "customer", label: "Customer invite", time: "24–30s", about: "A Reel of an invite you designed for a client (with their permission)." },
];

// {kw} is replaced with the comment keyword.
const CAPTIONS = {
  showcase: "POV: your wedding invite makes everyone cry happy tears 🥹💗 Premium wedding websites and invite cards — designed for you, in your language. Comment “{kw}” and we'll send you the link 💌",
  beforeAfter: "You send us one message, we send you an invite your family will remember 💛 Telugu · Tamil · Hindi · English. Comment “{kw}” and we'll send you the details.",
  walkthrough: "Not just an invite — your whole wedding in one link 💍 Opening animation, every function, live countdown, directions and one-tap RSVP. Comment “{kw}” and we'll send you the link.",
  customer: "Designed with love for a beautiful couple 💐 Want one like this for your celebration? Comment “{kw}” and we'll send you the link ✨",
};

// Designs that appear in the showcase, in order.
const SHOWCASE = [
  { id: "premium-midnight-emerald" },
  { id: "premium-tanjore-kalyanam" },
  { id: "st-arch-shiv-shakti" },
  { id: "premium-marigold-mela" },
  { id: "premium-royal-rajwada" },
  { id: "premium-lovestory-film" },
  { id: "st-frame-temple-red" },
  { id: "premium-floral-blush" },
];

const byId = (id) => PREMIUM_TEMPLATES.find((t) => t.id === id) || TEMPLATES.find((t) => t.id === id);
const designLabel = (tpl) => (tpl.premium ? tpl.name.split("·")[0].trim() : tpl.name);
const cardData = (tpl, patch = {}) => ({ ...tpl.data, event_type: tpl.event_type, ...patch });

// Transparent pixel used when an image inside a design can't be fetched.
const BLANK = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";

// Wait until everything inside `el` has loaded (lazy images included) and settled.
async function settle(el, extraMs = 1200) {
  el.querySelectorAll("img").forEach((img) => { img.loading = "eager"; img.decoding = "sync"; });
  const imgs = [...el.querySelectorAll("img")];
  await Promise.race([
    Promise.all(imgs.map((img) => (img.complete ? null : new Promise((r) => {
      img.addEventListener("load", r, { once: true });
      img.addEventListener("error", r, { once: true });
    })))),
    new Promise((r) => setTimeout(r, 4000)),
  ]);
  await document.fonts?.ready;
  await new Promise((r) => setTimeout(r, extraMs));
}

export default function ReelStudio() {
  const { user } = useAuth();
  const [kind, setKind] = useState("showcase");
  const [hookIdx, setHookIdx] = useState(0);
  const [customHook, setCustomHook] = useState("");
  const [walkId, setWalkId] = useState("premium-royal-rajwada");
  const [ba, setBa] = useState({ names: "Priya & Rahul", date: "Saturday, 14 February 2027 · 7:30 PM", venue: "Sri Venkateswara Kalyana Mandapam, Hyderabad" });
  const [mine, setMine] = useState([]);
  const [mineId, setMineId] = useState("");
  const [consent, setConsent] = useState(false);
  const [keyword, setKeyword] = useState("INVITE");
  const [collection, setCollection] = useState(""); // "" = best of everything
  const [busy, setBusy] = useState("");
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState(null);
  const [stage, setStage] = useState(null);
  const stageRef = useRef(null);
  const supported = useMemo(() => promoVideoSupported(), []);

  useEffect(() => { setHookIdx(0); setCustomHook(""); }, [kind, collection]);
  useEffect(() => () => result && URL.revokeObjectURL(result.url), [result]);
  useEffect(() => {
    if (!user || kind !== "customer" || mine.length) return;
    api.get("/invitations").then(({ data }) => setMine(data || [])).catch(() => {});
  }, [user, kind, mine.length]);

  // Renders `element` off screen, waits for it to load and returns a PNG data URL.
  const snap = (element, width, height) =>
    new Promise((resolve, reject) => setStage({ element, width, height, resolve, reject }));
  useEffect(() => {
    if (!stage) return;
    (async () => {
      try {
        const el = stageRef.current?.firstElementChild;
        await settle(el, stage.wait ?? 900);
        const h = stage.height || el.scrollHeight;
        // No cache-busting, so fonts and images fetched for one design are reused by the next.
        const url = await toPng(el, { pixelRatio: 2, width: stage.width, height: h, style: { margin: "0" }, imagePlaceholder: BLANK });
        stage.resolve(url);
      } catch (e) {
        console.warn("Reel snapshot failed", e?.message || e?.type || e, e?.target?.src || "");
        stage.reject(e instanceof Error ? e : new Error("A design could not be captured"));
      } finally {
        setStage(null);
      }
    })();
  }, [stage]);

  const snapCard = (data) => snap(<div style={{ width: 600, height: 800 }}><InviteCanvas data={data} /></div>, 600, 800);
  const snapSite = (data, height) =>
    snap(<div style={{ width: 390, minHeight: height || 844 }}><PremiumSite data={data} embedded skipIntro /></div>, 390, height);

  const coll = kind === "showcase" ? collectionById(collection) : null;
  // A collection Reel is a launch: lead with its name.
  const hooks = coll ? [`Introducing ${coll.name.toUpperCase()} — ${coll.tagline.toLowerCase()}`, `Meet ${coll.name}: our new ${coll.meaning} collection`, ...(HOOKS.showcase || [])] : (HOOKS[kind] || []);
  const showcaseList = coll ? coll.templates.map((id) => ({ id })) : SHOWCASE;
  const hookText = customHook.trim() || hooks[hookIdx] || "";
  const premiumChoices = PREMIUM_TEMPLATES;
  const chosenMine = mine.find((m) => m.id === mineId);

  const run = async () => {
    if (!supported) { toast.error("This browser can't record video. Please use Chrome or Edge on a computer."); return; }
    if (kind === "customer" && (!chosenMine || !consent)) return;
    setResult(null);
    setProgress(0);
    const kw = (keyword.trim() || "INVITE").toUpperCase();
    try {
      let out;
      if (kind === "showcase") {
        const slides = [];
        for (const [i, s] of showcaseList.entries()) {
          const tpl = byId(s.id);
          if (!tpl) continue;
          setBusy(`Preparing designs ${i + 1} / ${showcaseList.length}…`);
          // A design that fails to capture is skipped rather than stopping the Reel.
          const src = await (tpl.premium ? snapSite(tpl.data, 844) : snapCard(cardData(tpl))).catch(() => null);
          if (!src) continue;
          slides.push({ src, label: designLabel(tpl), sub: tpl.premium ? "Wedding website" : "Invitation card", kind: tpl.premium ? "phone" : "card" });
        }
        setBusy("Recording your Reel…");
        out = await recordShowcase({ slides, hookText, keyword: kw }, setProgress);
      } else if (kind === "beforeAfter") {
        setBusy("Preparing the invite…");
        const tpl = byId("st-arch-gaja-lakshmi");
        const [d, ...rest] = ba.date.split("·");
        const src = await snapCard(cardData(tpl, { title: ba.names, date_text: d.trim(), time_text: rest.join("·").trim() || tpl.data.time_text, venue: ba.venue }));
        setBusy("Recording your Reel…");
        out = await recordBeforeAfter({ src, hookText, keyword: kw, details: ["Hi! We'd love a wedding invite", ba.names, ba.date, ba.venue] }, setProgress);
      } else if (kind === "walkthrough") {
        setBusy("Preparing the website…");
        const tpl = byId(walkId);
        const src = await snapSite(tpl.data);
        setBusy("Recording your Reel…");
        out = await recordWalkthrough({ src, hookText, keyword: kw, color: themeOf(tpl.data.theme).primary }, setProgress);
      } else {
        setBusy("Preparing the invite…");
        const { data } = await api.get(`/invitations/${chosenMine.id}`);
        if (data.layout === "premium") {
          const src = await snapSite(data);
          setBusy("Recording your Reel…");
          out = await recordWalkthrough({ src, hookText: hookText || "Designed for a beautiful couple", keyword: kw, color: themeOf(data.theme).primary }, setProgress);
        } else {
          const src = await snapCard(data);
          setBusy("Recording your Reel…");
          out = await recordReel(data, src, setProgress, { promo: true, keyword: kw });
        }
      }
      setResult({ ...out, url: URL.createObjectURL(out.blob), kind });
      trackEvent("invitation_download", { file_type: "promo_reel", source: kind });
      if (out.choppy) toast.warning("Your Reel is ready, but it may stutter: the tab was hidden or the computer was busy while recording. For the smoothest video, keep this tab in front and make it again.");
      else toast.success("Your Reel is ready");
    } catch (e) {
      toast.error(e?.message || "Could not make the Reel. Please try again.");
    } finally {
      setBusy("");
    }
  };

  const save = () => result && downloadBlob(result.blob, `invitecraft-${result.kind}-reel.${result.ext}`);
  const caption = (coll
    ? `Introducing ${coll.name.toUpperCase()} ✨ ${coll.about} Comment “{kw}” and we'll send you the full collection 💌`
    : CAPTIONS[kind]).replaceAll("{kw}", (keyword.trim() || "INVITE").toUpperCase());
  const copyCaption = async () => {
    try { await navigator.clipboard.writeText(caption); toast.success("Caption copied"); } catch { window.prompt("Copy this caption:", caption); }
  };

  return (
    <section className="mt-14 rounded-3xl border border-stone-200 bg-white p-5 sm:p-8" data-testid="reel-studio">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <span className="chip-label flex items-center gap-2"><Clapperboard className="h-3.5 w-3.5" /> Reel Studio</span>
          <h2 className="font-display mt-1 text-3xl sm:text-4xl">Promo Reels that bring orders</h2>
          <p className="mt-2 max-w-2xl text-sm text-stone-600">Made from our real designs, 9:16 with music, ending with <b>“Comment {(keyword.trim() || "INVITE").toUpperCase()} and we'll send you the link”</b>. Comments push your Reel to more people — reply to each one with the link. Keep this tab in front (don't switch tabs or minimise) while it records, so the video stays smooth.</p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-2 lg:grid-cols-4">
        {KINDS.map((k) => (
          <button key={k.id} type="button" onClick={() => setKind(k.id)} data-testid={`reel-kind-${k.id}`}
            className={`rounded-2xl border p-4 text-left transition ${kind === k.id ? "border-[#D97757] bg-[#FBEEE1]" : "border-stone-200 hover:border-stone-400"}`}>
            <div className="flex items-center justify-between text-sm font-medium">{k.label}<span className="text-xs font-normal text-stone-500">{k.time}</span></div>
            <div className="mt-1 text-xs leading-relaxed text-stone-600">{k.about}</div>
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-5">
          {hooks.length > 0 && (
            <div>
              <div className="chip-label">Opening line</div>
              <div className="mt-2 flex flex-wrap gap-2">
                {hooks.map((h, i) => (
                  <button key={h} type="button" onClick={() => { setHookIdx(i); setCustomHook(""); }}
                    className={`rounded-full border px-3 py-1.5 text-xs ${!customHook && hookIdx === i ? "border-[#D97757] bg-[#FBEEE1] text-[#B85C3E]" : "border-stone-200 text-stone-600"}`}>{h}</button>
                ))}
              </div>
              <Input className="mt-2 rounded-xl" value={customHook} onChange={(e) => setCustomHook(e.target.value)} maxLength={80} placeholder="…or write your own opening line" data-testid="reel-hook-input" />
            </div>
          )}

          <label className="block max-w-xs">
            <span className="chip-label">Comment keyword</span>
            <Input className="mt-2 rounded-xl uppercase" value={keyword} maxLength={12} onChange={(e) => setKeyword(e.target.value.replace(/[^\p{L}\p{N}]/gu, ""))} data-testid="reel-keyword" />
          </label>

          {kind === "showcase" && (
            <div className="space-y-2">
              <label className="block max-w-sm"><span className="chip-label">Designs</span>
                <select className="mt-2 w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm" value={collection} onChange={(e) => setCollection(e.target.value)} data-testid="reel-collection">
                  <option value="">Best of InviteCraft (mixed)</option>
                  {COLLECTIONS.map((c) => <option key={c.id} value={c.id}>{c.name} collection — launch Reel</option>)}
                </select>
              </label>
              <p className="text-sm text-stone-600">Includes: {showcaseList.map((s) => byId(s.id)).filter(Boolean).map(designLabel).join(" · ")}</p>
            </div>
          )}

          {kind === "beforeAfter" && (
            <div className="grid gap-3 sm:grid-cols-3">
              {[["names", "Names"], ["date", "Date · time"], ["venue", "Venue"]].map(([k, label]) => (
                <label key={k} className="block"><span className="chip-label">{label}</span>
                  <Input className="mt-2 rounded-xl" value={ba[k]} maxLength={70} onChange={(e) => setBa({ ...ba, [k]: e.target.value })} data-testid={`reel-ba-${k}`} />
                </label>
              ))}
            </div>
          )}

          {kind === "walkthrough" && (
            <label className="block max-w-sm"><span className="chip-label">Website design</span>
              <select className="mt-2 w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm" value={walkId} onChange={(e) => setWalkId(e.target.value)} data-testid="reel-walk-design">
                {premiumChoices.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </label>
          )}

          {kind === "customer" && (
            !user ? (
              <div className="flex items-center gap-2 rounded-2xl border border-dashed border-stone-300 p-4 text-sm text-stone-600"><Lock className="h-4 w-4" /> Sign in to make a Reel from one of your invitations.</div>
            ) : (
              <div className="space-y-3">
                <label className="block max-w-sm"><span className="chip-label">Invitation</span>
                  <select className="mt-2 w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm" value={mineId} onChange={(e) => setMineId(e.target.value)} data-testid="reel-mine">
                    <option value="">Choose an invitation…</option>
                    {mine.map((m) => <option key={m.id} value={m.id}>{m.title || "Untitled invitation"}{m.layout === "premium" ? " · website" : ""}</option>)}
                  </select>
                </label>
                <label className="flex items-start gap-2 text-sm text-stone-700">
                  <input type="checkbox" className="mt-1" checked={consent} onChange={(e) => setConsent(e.target.checked)} data-testid="reel-consent" />
                  The family has agreed to this invite being posted. (Guest names and RSVPs are never included.)
                </label>
              </div>
            )
          )}

          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={run} disabled={!!busy || (kind === "customer" && (!user || !chosenMine || !consent))}
              className="rounded-full bg-[#1A1A1A] px-6 text-white hover:bg-[#D97757]" data-testid="reel-record">
              {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Video className="mr-2 h-4 w-4" />}
              {busy ? "Working…" : "Make Reel"}
            </Button>
            {busy && (
              <div className="min-w-[200px] flex-1">
                <div className="text-xs text-stone-500" data-testid="reel-status">{busy}</div>
                {busy.startsWith("Recording") && (
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-stone-200"><div className="h-full bg-[#D97757]" style={{ width: `${Math.round(progress * 100)}%` }} /></div>
                )}
              </div>
            )}
          </div>
          {!supported && <p className="text-xs text-amber-700">Video recording needs Chrome or Edge on a computer.</p>}
        </div>

        <div className="rounded-2xl bg-stone-50 p-4">
          {result ? (
            <div data-testid="reel-result">
              <video src={result.url} controls playsInline className="mx-auto aspect-[9/16] w-full max-w-[260px] rounded-xl bg-black" />
              <Button onClick={save} className="mt-3 w-full rounded-full bg-[#D97757] text-white hover:bg-[#B85C3E]" data-testid="reel-download"><Download className="mr-2 h-4 w-4" /> Download .{result.ext}</Button>
            </div>
          ) : (
            <div className="flex aspect-[9/16] w-full max-w-[260px] mx-auto items-center justify-center rounded-xl border border-dashed border-stone-300 text-center text-xs text-stone-400">Your Reel appears here</div>
          )}
          <div className="mt-4">
            <div className="chip-label">Caption</div>
            <p className="mt-1 text-xs leading-relaxed text-stone-700">{caption}</p>
            <button type="button" onClick={copyCaption} className="mt-2 inline-flex items-center gap-1 text-xs text-[#B85C3E] hover:underline"><Check className="h-3 w-3" /> Copy caption</button>
          </div>
        </div>
      </div>

      {/* Off-screen stage used to snapshot real designs. */}
      <div ref={stageRef} aria-hidden style={{ position: "fixed", left: -12000, top: 0, pointerEvents: "none" }}>
        {stage?.element}
      </div>
    </section>
  );
}
