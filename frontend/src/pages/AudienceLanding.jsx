import { useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import Nav from "@/components/Nav";
import InviteCanvas from "@/components/InviteCanvas";
import ScaledBox from "@/components/ScaledBox";
import { Button } from "@/components/ui/button";
import { EVENT_TYPES, LANGUAGES, TEMPLATES } from "@/lib/templates";
import { trackEvent } from "@/lib/analytics";
import { ArrowRight, Check, Sparkles } from "lucide-react";

const PAGES = {
  indian: {
    title: "Indian wedding invitations, made for your family.",
    description: "Create a beautiful multilingual wedding invitation for every ceremony, share it on WhatsApp, and collect RSVPs in one calm studio.",
    audience: "indian_wedding",
    eventType: "wedding",
    language: "en",
    eyebrow: "For Indian wedding families",
    points: ["South Indian, North Indian, devotional and Nikah styles", "Telugu, Tamil, Hindi and English wording", "One place for Haldi, Mehendi, Sangeet, Wedding and Reception"],
  },
  telugu: {
    title: "Telugu wedding invitations with the right blessings and details.",
    description: "Start with a Telugu-ready design, add your family names and Muhurtham, then send one elegant link to every guest.",
    audience: "telugu_wedding",
    eventType: "wedding",
    language: "te",
    eyebrow: "Telugu wedding invitations",
    points: ["Telugu fonts and script-friendly templates", "Muhurtham, venue and family wording", "Share to WhatsApp before the big day"],
  },
  tamil: {
    title: "Tamil wedding invitations for every function.",
    description: "Design an invitation that feels like your family: from Nichayathartham and Nalangu to Muhurtham and reception.",
    audience: "tamil_wedding",
    eventType: "wedding",
    language: "ta",
    eyebrow: "Tamil wedding invitations",
    points: ["Tamil-ready typography and wording", "Wedding-function templates", "RSVP collection for the whole family"],
  },
  hindi: {
    title: "Hindi wedding invitations that feel personal, not generic.",
    description: "Choose a beautiful design, write naturally in Hindi, and share your wedding details with family and friends in seconds.",
    audience: "hindi_wedding",
    eventType: "wedding",
    language: "hi",
    eyebrow: "Hindi wedding invitations",
    points: ["Devanagari-friendly designs", "Modern, traditional and devotional styles", "A simple RSVP link for every guest"],
  },
  nikah: {
    title: "Elegant Nikah invitations with your family’s story.",
    description: "Create a respectful Nikah invitation with Bismillah, ceremony details, Walima information and a simple RSVP link.",
    audience: "nikah",
    eventType: "wedding",
    language: "en",
    style: "nikah",
    eyebrow: "Nikah invitations",
    points: ["Emerald, ivory and floral Nikah designs", "Nikah and Walima details in one invite", "Private share links and RSVP collection"],
  },
  celebrations: {
    title: "One beautiful invitation studio for every celebration.",
    description: "Birthdays, baby showers, anniversaries, housewarmings and corporate events — start with a design that fits the moment.",
    audience: "all_celebrations",
    eventType: "birthday",
    language: "en",
    eyebrow: "For every celebration",
    points: ["Curated designs for every occasion", "Start without an account", "Download, share and collect replies"],
  },
  professionals: {
    title: "A calmer invitation workflow for wedding professionals.",
    description: "Create polished client invitations faster, keep every event organized, and hand families a shareable RSVP experience.",
    audience: "wedding_professionals",
    eventType: "wedding",
    language: "en",
    eyebrow: "For planners and designers",
    points: ["Start from a professional template", "Keep client-ready wording and visuals", "Share one polished link with every family"],
  },
};

function matchingTemplates(config) {
  const normalizedStyle = config.style?.toLowerCase();
  const exact = TEMPLATES.filter((template) => {
    if (template.event_type !== config.eventType) return false;
    if (config.language && template.language && template.language !== config.language) return false;
    if (normalizedStyle && !`${template.style || ""} ${template.name || ""}`.toLowerCase().includes(normalizedStyle)) return false;
    return true;
  });
  return (exact.length ? exact : TEMPLATES.filter((template) => template.event_type === config.eventType)).slice(0, 3);
}

export default function AudienceLanding({ page }) {
  const config = PAGES[page] || PAGES.indian;
  const examples = useMemo(() => matchingTemplates(config), [config]);
  const quickStart = `/quick-start?type=${config.eventType}&lang=${config.language || "en"}${config.style ? `&style=${config.style}` : ""}`;
  const templateLink = `/templates?type=${config.eventType}&lang=${config.language || "en"}${config.style ? `&style=${config.style}` : ""}`;

  useEffect(() => {
    document.title = `${config.title} | InviteCraft`;
    trackEvent("landing_page_view", { source: "audience_page", audience: config.audience });
    return () => { document.title = "InviteCraft"; };
  }, [config]);

  return (
    <div className="min-h-screen bg-[#FAF9F6]">
      <Nav variant="landing" />
      <main>
        <section className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-6 pb-20 pt-14 sm:px-10 lg:grid-cols-[1fr_0.9fr] lg:gap-20 lg:pt-24">
          <div className="fade-up">
            <span className="chip-label">{config.eyebrow}</span>
            <h1 className="font-display mt-4 max-w-3xl text-5xl leading-[1.04] sm:text-6xl">{config.title}</h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-stone-700">{config.description}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link to={quickStart}>
                <Button size="lg" className="rounded-full bg-[#1A1A1A] px-7 py-6 text-base text-white hover:bg-[#D97757]" data-testid="audience-quick-start-btn">Create yours free <ArrowRight className="ml-2 h-4 w-4" /></Button>
              </Link>
              <Link to={templateLink}>
                <Button variant="outline" size="lg" className="rounded-full px-6 py-6 text-base">Browse templates</Button>
              </Link>
            </div>
            <div className="mt-9 grid gap-3 sm:grid-cols-3">
              {config.points.map((point) => <div key={point} className="flex gap-2 text-sm leading-relaxed text-stone-600"><Check className="mt-0.5 h-4 w-4 shrink-0 text-[#D97757]" />{point}</div>)}
            </div>
          </div>
          <div className="fade-up stagger-2 grid grid-cols-2 gap-4 sm:gap-6">
            {examples.slice(0, 2).map((template, index) => (
              <Link key={template.id} to={`${quickStart}&template=${template.id}`} className={index === 0 ? "translate-y-8" : ""} data-testid={`audience-example-${index}`}>
                <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xl transition-transform hover:-translate-y-1">
                  <ScaledBox width={600} height={800}><InviteCanvas data={{ ...template.data, photos: template.data.photos || [] }} /></ScaledBox>
                  <div className="border-t border-stone-200 px-4 py-3"><span className="chip-label">{template.name}</span></div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section className="border-y border-stone-200 bg-white">
          <div className="mx-auto grid max-w-7xl gap-8 px-6 py-14 sm:grid-cols-3 sm:px-10">
            {["Choose a design that feels like you", "Add names, date and venue in minutes", "Share one link and collect RSVPs"].map((step, index) => (
              <div key={step} className="flex gap-4"><span className="font-display text-3xl text-[#D97757]">0{index + 1}</span><div><h2 className="font-display text-xl">{step}</h2><p className="mt-1 text-sm leading-relaxed text-stone-600">No design experience or account needed to see your first invitation.</p></div></div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-6 py-20 sm:px-10">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end"><div><span className="chip-label"><Sparkles className="mr-1 inline h-3.5 w-3.5" /> Made for your moment</span><h2 className="font-display mt-3 text-4xl">Start with a real design.</h2></div><Link to={templateLink} className="text-sm text-[#B85C3E] underline underline-offset-4">See all matching templates</Link></div>
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-3">{examples.map((template) => <Link key={template.id} to={`${quickStart}&template=${template.id}`} className="rounded-2xl border border-stone-200 bg-white p-3 transition-shadow hover:shadow-lg"><ScaledBox width={600} height={800}><InviteCanvas data={{ ...template.data, photos: template.data.photos || [] }} /></ScaledBox><div className="px-2 pb-2 pt-3"><span className="chip-label">Use {template.name}</span></div></Link>)}</div>
        </section>
      </main>
    </div>
  );
}

export { PAGES };
