import { useRef, useState } from "react";
import { toPng } from "html-to-image";
import { toast } from "sonner";
import { Check, Copy, Download, Instagram, Loader2 } from "lucide-react";
import Nav from "@/components/Nav";
import ScaledBox from "@/components/ScaledBox";
import { Button } from "@/components/ui/button";
import { appAssetPath, appBasePath } from "@/lib/appPath";
import { trackEvent } from "@/lib/analytics";
import ReelStudio from "@/components/ReelStudio";

// Artwork that ships with the site (public/backgrounds/<path>.jpg).
const art = (path) => appAssetPath(`/backgrounds/${path}.jpg`);
const SITE = () => `${window.location.origin}${appBasePath()}`;
// Bio link opens "Our work", where families can see real invites and order one.
const bioLink = () => `${SITE()}/our-work?utm_source=instagram&utm_medium=social&utm_campaign=launch_kit`;

const CAPTIONS = [
  { tag: "Order", text: "Your wedding invite, designed for you 💌 Tell us your names, Muhurtham and venue — we design a beautiful invite card or a full wedding website, in your language. Comment “INVITE” and we'll send you the link." },
  { tag: "Website", text: "Not a PDF — a whole wedding website 💍 Temple-door opening, every function, live countdown, directions and one-tap RSVP. Comment “INVITE” and we'll send you the link. and we'll design yours." },
  { tag: "Languages", text: "Invitations in తెలుగు, தமிழ், हिन्दी and English — with the right blessings, fonts and family wording. Because Ammamma should be able to read it too. Comment “INVITE” and we'll send you the link." },
  { tag: "RSVP", text: "No more “who's coming?” spreadsheets. Guests tap your invite, RSVP in seconds and you see every reply in one place. Comment “INVITE” and we'll send you the link." },
  { tag: "Personal", text: "Every guest gets their own link: “Dear Lakshmi Aunty, you're invited.” A small touch your family will remember. Comment “INVITE” and we'll send you the link. ✨" },
  { tag: "Celebrations", text: "Not just weddings: engagements, Haldi, Sangeet, birthdays, baby showers, Griha Pravesh and anniversaries. Beautiful invites for every celebration — Comment “INVITE” and we'll send you the link." },
];

const HASHTAGS = {
  Weddings: "#weddinginvitation #indianwedding #digitalinvite #shaadi #weddingseason #evite #savethedate #bigfatindianwedding",
  Regional: "#teluguwedding #tamilwedding #bengaliwedding #marathiwedding #punjabiwedding #gujaratiwedding #keralawedding #kannadawedding",
  Celebrations: "#diwaliparty #birthdayinvite #babyshower #grihapravesh #graduation #anniversary #partyinvite",
  Professionals: "#weddingplanner #weddingphotographer #invitationdesigner #weddingvendors #weddingbusiness",
};

const PLAN = [
  ["Day 1", "Reel: Design showcase. Pin it to your profile. Add the bio link."],
  ["Day 2", "Story: the Launch Story with a link sticker."],
  ["Day 3", "Reel: Website walkthrough (Royal Palace or Temple Heritage)."],
  ["Day 5", "Reel: Before / after with a sample couple."],
  ["Day 6", "Story poll: “Card or wedding website?”"],
  ["Day 8", "Post: RSVP feed post. Reply to every DM within the hour."],
  ["Day 10", "Reel: Website walkthrough in a different design."],
  ["Day 12", "Reel: Customer invite (with the family's permission)."],
  ["Day 14", "Reel: Design showcase with a new opening line. Repeat what got the most DMs."],
];

function StoryLaunch() {
  return (
    <div className="relative flex h-full w-full flex-col items-center overflow-hidden bg-[#1C1410] px-[90px] pt-[170px] text-center text-[#FFF4E4]">
      <div style={{ fontFamily: "'Outfit', sans-serif", letterSpacing: "0.4em", fontSize: 30 }}>INVITECRAFT</div>
      <h2 className="mt-10" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 118, lineHeight: 1 }}>
        Your wedding invite, <em className="text-[#E8A27C]">in 5 minutes.</em>
      </h2>
      <div className="relative mt-24 h-[820px] w-full">
        {["samples/vishnu-lakshmi-2", "samples/kalyanam", "collections/mysore-silk"].map((n, i) => (
          <img key={n} src={art(n)} alt="" className="absolute top-0 w-[440px] rounded-[28px] shadow-2xl"
            style={{ left: 50 + i * 230, transform: `rotate(${(i - 1) * 8}deg) translateY(${i === 1 ? 0 : 60}px)`, zIndex: i === 1 ? 2 : 1 }} />
        ))}
      </div>
      <div className="mt-auto mb-[150px] rounded-full bg-[#E8A27C] px-14 py-6 text-[#1C1410]" style={{ fontFamily: "'Outfit', sans-serif", fontSize: 36 }}>
        DM us “INVITE” to order
      </div>
    </div>
  );
}

function StoryRegional() {
  const names = [["samples/kalyanam", "Telugu Kalyanam"], ["samples/shiv-parvati-2", "Tamil Thirumanam"], ["collections/mysore-silk", "Mysore Silk"], ["premium/palace-night-hero", "Palace Night"], ["premium/jasmine-brass-hero", "Temple Jasmine"], ["premium/garden-hero", "Watercolour Garden"]];
  return (
    <div className="flex h-full w-full flex-col bg-[#F6EFE4] px-[80px] pt-[150px] text-[#2A1C14]">
      <div style={{ fontFamily: "'Outfit', sans-serif", letterSpacing: "0.35em", fontSize: 28, color: "#B85C3E" }}>OUR DESIGNS</div>
      <h2 className="mt-6" style={{ fontFamily: "'Italiana', serif", fontSize: 110, lineHeight: 1.02 }}>Every family says “shubh vivah” differently.</h2>
      <div className="mt-14 grid grid-cols-3 gap-6">
        {names.map(([n, label]) => (
          <div key={n}>
            <img src={art(n)} alt="" className="h-[400px] w-full rounded-2xl object-cover" />
            <div className="mt-3 text-center" style={{ fontFamily: "'Outfit', sans-serif", fontSize: 30 }}>{label}</div>
          </div>
        ))}
      </div>
      <div className="mt-auto mb-[130px] text-center" style={{ fontFamily: "'Outfit', sans-serif", fontSize: 34 }}>DM us “INVITE” · link in bio</div>
    </div>
  );
}

function PostRsvp() {
  const rows = ["Guests RSVP from WhatsApp in one tap", "See who's coming, live", "Personal links: “Dear Ravi Uncle”", "Telugu · Tamil · Hindi · English"];
  return (
    <div className="flex h-full w-full bg-[#FAF9F6] text-[#1A1A1A]">
      <img src={art("samples/vishnu-lakshmi-1")} alt="" className="h-full w-[430px] object-cover" />
      <div className="flex flex-1 flex-col justify-center px-[70px]">
        <div style={{ fontFamily: "'Outfit', sans-serif", letterSpacing: "0.35em", fontSize: 24, color: "#D97757" }}>INVITECRAFT</div>
        <h2 className="mt-6" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 92, lineHeight: 1 }}>RSVPs, <em>sorted.</em></h2>
        <ul className="mt-12 space-y-7" style={{ fontFamily: "'Outfit', sans-serif", fontSize: 32 }}>
          {rows.map((r) => (
            <li key={r} className="flex items-start gap-4"><span className="mt-2 h-4 w-4 shrink-0 rounded-full bg-[#D97757]" />{r}</li>
          ))}
        </ul>
        <div className="mt-14" style={{ fontFamily: "'Outfit', sans-serif", fontSize: 28, color: "#6B6B6B" }}>Comment “INVITE” for the link</div>
      </div>
    </div>
  );
}

function PostCelebrations() {
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#141A2E] text-[#FFF4DD]">
      <img src={art("samples/anniv-lanterns")} alt="" className="absolute inset-0 h-full w-full object-cover opacity-80" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F1E] via-transparent to-[#0B0F1E]/60" />
      <div className="relative flex h-full flex-col justify-between p-[90px]">
        <div style={{ fontFamily: "'Outfit', sans-serif", letterSpacing: "0.35em", fontSize: 26, color: "#F3C25B" }}>MORE REASONS TO CELEBRATE</div>
        <div>
          <h2 style={{ fontFamily: "'Cinzel', serif", fontSize: 96, lineHeight: 1.05 }}>Weddings. Birthdays. Griha Pravesh. Anniversaries.</h2>
          <div className="mt-8" style={{ fontFamily: "'Outfit', sans-serif", fontSize: 34 }}>Beautiful invites for every occasion · Comment “INVITE”</div>
        </div>
      </div>
    </div>
  );
}

const ASSETS = [
  { id: "story-launch", label: "Launch Story", w: 1080, h: 1920, C: StoryLaunch },
  { id: "story-regional", label: "Our designs Story", w: 1080, h: 1920, C: StoryRegional },
  { id: "post-rsvp", label: "RSVP feed post", w: 1080, h: 1350, C: PostRsvp },
  { id: "post-celebrations", label: "Celebrations feed post", w: 1080, h: 1350, C: PostCelebrations },
];

function AssetCard({ asset }) {
  const ref = useRef(null);
  const [busy, setBusy] = useState(false);
  const download = async () => {
    setBusy(true);
    try {
      const url = await toPng(ref.current, { pixelRatio: 1, cacheBust: true, width: asset.w, height: asset.h });
      const a = document.createElement("a");
      a.href = url;
      a.download = `invitecraft-${asset.id}.png`;
      a.click();
      trackEvent("launch_kit_download", { asset: asset.id });
    } catch { toast.error("Download failed"); }
    finally { setBusy(false); }
  };
  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-4" data-testid={`kit-asset-${asset.id}`}>
      <div className="overflow-hidden rounded-xl bg-stone-100">
        <ScaledBox width={asset.w} height={asset.h}>
          <div ref={ref} style={{ width: asset.w, height: asset.h }}><asset.C /></div>
        </ScaledBox>
      </div>
      <div className="mt-4 flex items-center justify-between gap-2">
        <div>
          <div className="text-sm font-medium">{asset.label}</div>
          <div className="text-xs text-stone-500">{asset.w} × {asset.h}</div>
        </div>
        <Button size="sm" onClick={download} disabled={busy} className="rounded-full bg-[#1A1A1A] text-white hover:bg-[#D97757]" data-testid={`kit-download-${asset.id}`}>
          {busy ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Download className="mr-1.5 h-4 w-4" />} PNG
        </Button>
      </div>
    </div>
  );
}

function CopyButton({ text, testid }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); } catch { window.prompt("Copy:", text); }
    setDone(true);
    setTimeout(() => setDone(false), 1500);
  };
  return (
    <button onClick={copy} className="shrink-0 rounded-full border border-stone-200 p-2 text-stone-500 hover:border-[#D97757] hover:text-[#D97757]" aria-label="Copy" data-testid={testid}>
      {done ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
    </button>
  );
}

export default function InstagramKit() {
  return (
    <div className="min-h-screen bg-[#FAF9F6]">
      <Nav />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-10 sm:py-16">
        <span className="chip-label flex items-center gap-2"><Instagram className="h-3.5 w-3.5" /> Instagram launch kit</span>
        <h1 className="font-display mt-2 text-4xl sm:text-5xl lg:text-6xl" data-testid="kit-title">Promote InviteCraft on Instagram</h1>
        <p className="mt-3 max-w-2xl text-sm text-stone-600 sm:text-base">
          Promo Reels made from our real designs, ready-to-post Stories and feed posts, captions, hashtags and a two-week plan. Reels end with “Comment INVITE”, so families come to you to order.
        </p>

        <div className="mt-8 flex max-w-2xl items-center gap-2 rounded-2xl border border-stone-200 bg-white p-3" data-testid="kit-bio-link">
          <div className="min-w-0 flex-1">
            <div className="text-xs text-stone-500">Link in bio (tracked as Instagram traffic)</div>
            <div className="truncate text-sm">{bioLink()}</div>
          </div>
          <CopyButton text={bioLink()} testid="kit-copy-bio-link" />
        </div>

        <ReelStudio />

        <h2 className="mt-14 text-base font-medium md:text-lg">Graphics</h2>
        <div className="mt-4 grid grid-cols-1 items-start gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {ASSETS.map((a) => <AssetCard key={a.id} asset={a} />)}
        </div>

        <div className="mt-14 grid gap-10 lg:grid-cols-2">
          <section>
            <h2 className="text-base font-medium md:text-lg">Captions</h2>
            <div className="mt-4 space-y-3">
              {CAPTIONS.map((c, i) => (
                <div key={c.tag} className="flex gap-3 rounded-2xl border border-stone-200 bg-white p-4" data-testid={`kit-caption-${i}`}>
                  <div className="min-w-0 flex-1">
                    <div className="chip-label">{c.tag}</div>
                    <p className="mt-1 text-sm text-stone-700">{c.text}</p>
                  </div>
                  <CopyButton text={c.text} testid={`kit-copy-caption-${i}`} />
                </div>
              ))}
            </div>
          </section>
          <section>
            <h2 className="text-base font-medium md:text-lg">Hashtag sets</h2>
            <div className="mt-4 space-y-3">
              {Object.entries(HASHTAGS).map(([k, v]) => (
                <div key={k} className="flex gap-3 rounded-2xl border border-stone-200 bg-white p-4" data-testid={`kit-hashtags-${k.toLowerCase()}`}>
                  <div className="min-w-0 flex-1">
                    <div className="chip-label">{k}</div>
                    <p className="mt-1 text-sm text-[#B85C3E]">{v}</p>
                  </div>
                  <CopyButton text={v} testid={`kit-copy-hashtags-${k.toLowerCase()}`} />
                </div>
              ))}
            </div>
            <h2 className="mt-10 text-base font-medium md:text-lg">Two-week launch plan</h2>
            <ol className="mt-4 divide-y divide-stone-200 rounded-2xl border border-stone-200 bg-white" data-testid="kit-plan">
              {PLAN.map(([d, t]) => (
                <li key={d} className="flex gap-4 p-4 text-sm"><span className="w-14 shrink-0 font-medium text-[#D97757]">{d}</span><span className="text-stone-700">{t}</span></li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </div>
  );
}
