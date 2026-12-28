import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import api, { errorMessage } from "@/lib/api";
import InviteCanvas from "@/components/InviteCanvas";
import ScaledBox from "@/components/ScaledBox";
import EffectsLayer from "@/components/EffectsLayer";
import Envelope from "@/components/Envelope";
import MusicPlayer from "@/components/MusicPlayer";
import ScratchReveal from "@/components/ScratchReveal";
import PremiumSite from "@/components/premium/PremiumSite";
import CreateYourOwn from "@/components/CreateYourOwn";
import { fileUrl, guestNameFromUrl } from "@/lib/templates";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { toast } from "sonner";
import { CalendarDays, Clock, MapPin, Navigation } from "lucide-react";
import { themeOf } from "@/lib/premium";

export default function PublicView() {
  const { shareId } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  // Personal links (?to=Ravi Uncle) greet the guest and pre-fill their RSVP name.
  const [guestName] = useState(() => guestNameFromUrl());
  const [rsvp, setRsvp] = useState({
    name: guestName, email: "", status: "yes", note: "", submitted: false, loading: false,
  });

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get(`/public/${shareId}`);
        setData(data);
      } catch {
        setError(true);
      }
    })();
  }, [shareId]);

  const submitRsvp = async (e) => {
    e.preventDefault();
    if (!rsvp.email) { toast.error("Please enter your email"); return; }
    setRsvp((r) => ({ ...r, loading: true }));
    try {
      await api.post(`/public/${shareId}/rsvp`, {
        email: rsvp.email, name: rsvp.name, status: rsvp.status, note: rsvp.note,
      });
      setRsvp((r) => ({ ...r, submitted: true, loading: false }));
      toast.success("Thank you for your RSVP!");
    } catch (err) {
      toast.error(errorMessage(err, "RSVP failed"));
      setRsvp((r) => ({ ...r, loading: false }));
    }
  };

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF9F6]">
        <div className="text-center">
          <span className="chip-label">Not found</span>
          <h1 className="font-display mt-3 text-4xl">This invitation isn't available.</h1>
          <Link to="/"><Button className="mt-6 rounded-full bg-[#1A1A1A] text-white hover:bg-[#D97757]">Return home</Button></Link>
        </div>
      </div>
    );
  }

  if (!data) {
    return <div className="flex min-h-screen items-center justify-center bg-[#FAF9F6] text-sm text-stone-500">Loading…</div>;
  }

  const rsvpBlock = (
    <div id="rsvp" className="mt-16 w-full max-w-md scroll-mt-6 rounded-2xl border border-stone-200 bg-white p-8" data-testid="rsvp-block">
      <div className="text-center">
        <span className="chip-label">Kindly reply</span>
        <h2 className="font-display mt-2 text-3xl">Will you join us?</h2>
      </div>
      {rsvp.submitted ? (
        <div className="mt-8 rounded-lg bg-stone-50 p-6 text-center">
          <div className="font-display text-2xl text-[#D97757]">Thank you!</div>
          <p className="mt-2 text-sm text-stone-600">Your response has been recorded.</p>
          <CreateYourOwn eventType={data.event_type} variant="after-rsvp" />
        </div>
      ) : (
        <form onSubmit={submitRsvp} className="mt-6 space-y-4" data-testid="rsvp-form">
          <div>
            <Label className="chip-label">Your name</Label>
            <Input value={rsvp.name} onChange={(e) => setRsvp((r) => ({ ...r, name: e.target.value }))} className="mt-2 rounded-lg" required data-testid="rsvp-name-input" />
          </div>
          <div>
            <Label className="chip-label">Your email</Label>
            <Input type="email" value={rsvp.email} onChange={(e) => setRsvp((r) => ({ ...r, email: e.target.value }))} className="mt-2 rounded-lg" required data-testid="rsvp-email-input" />
          </div>
          <div>
            <Label className="chip-label mb-3 block">Response</Label>
            <RadioGroup value={rsvp.status} onValueChange={(v) => setRsvp((r) => ({ ...r, status: v }))} className="grid grid-cols-3 gap-2">
              {[
                { value: "yes", label: "Joyfully accept" },
                { value: "maybe", label: "Maybe" },
                { value: "no", label: "Cannot attend" },
              ].map((opt) => (
                <label
                  key={opt.value}
                  className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border px-3 py-3 text-xs smooth ${
                    rsvp.status === opt.value
                      ? "border-[#D97757] bg-[#FBEEE1]"
                      : "border-stone-200 hover:border-stone-400"
                  }`}
                >
                  <RadioGroupItem value={opt.value} className="sr-only" data-testid={`rsvp-radio-${opt.value}`} />
                  <span className="text-center">{opt.label}</span>
                </label>
              ))}
            </RadioGroup>
          </div>
          <div>
            <Label className="chip-label">Message (optional)</Label>
            <Textarea rows={2} value={rsvp.note} onChange={(e) => setRsvp((r) => ({ ...r, note: e.target.value }))} className="mt-2 rounded-lg" data-testid="rsvp-note-input" />
          </div>
          <Button type="submit" disabled={rsvp.loading} className="w-full rounded-full bg-[#1A1A1A] py-6 text-white hover:bg-[#D97757]" data-testid="rsvp-submit-btn">
            {rsvp.loading ? "Sending…" : "Send RSVP"}
          </Button>
        </form>
      )}
    </div>
  );

  if (data.layout === "premium") {
    return (
      <>
        <PremiumSite data={data} rsvpSlot={rsvpBlock} shareLink={window.location.href.split("?")[0]} shareId={shareId} guestName={guestName} />
        {/* The strip under the invite takes the invite's own background colour. */}
        <div className="flex justify-center px-4 pb-24" style={{ background: themeOf(data.theme).paper }}>
          <CreateYourOwn eventType={data.event_type} dark={isDark(themeOf(data.theme).paper)} />
        </div>
        <BackToEditor />
      </>
    );
  }

  const invite = (
    <div data-testid="public-invite">
      {data.scratch_reveal ? (
        <ScratchReveal coverColor={data.accent_color || "#C89F59"}>
          <InviteCanvas data={data} />
        </ScratchReveal>
      ) : (
        <InviteCanvas data={data} />
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAF9F6]">
      <BackToEditor />
      <EffectsLayer effects={data.effects || []} />
      <MusicPlayer src={data.music_url ? fileUrl(data.music_url) : ""} label={data.music_label || "Music"} />

      <div className="mx-auto flex max-w-3xl flex-col items-center px-4 py-10 sm:px-6 sm:py-16">
        {guestName && (
          <div className="font-display mb-2 text-center text-3xl sm:text-4xl" data-testid="public-greeting">Dear {guestName},</div>
        )}
        <span className="chip-label" data-testid="public-view-label">You're invited</span>

        <div className="mt-6 w-full">
          {data.envelope_style && data.envelope_style !== "none" ? (
            <ScaledBox width={720} height={900} className="mx-auto">
              <Envelope style={data.envelope_style}>{invite}</Envelope>
            </ScaledBox>
          ) : (
            <ScaledBox width={600} height={800} className="mx-auto">{invite}</ScaledBox>
          )}
        </div>

        <EventDetails data={data} />

        {data.video_url && (
          <div className="mt-12 w-full max-w-md">
            <div className="chip-label mb-3 text-center">Video invitation</div>
            <video
              src={fileUrl(data.video_url)}
              controls
              autoPlay
              loop
              muted
              playsInline
              className="w-full rounded-2xl border border-stone-200"
              data-testid="public-video"
            />
          </div>
        )}

        {rsvpBlock}

        <CreateYourOwn eventType={data.event_type} />
        <p className="mt-6 pb-20 text-xs text-stone-500">Made with <Link to="/" className="underline hover:text-[#D97757]">InviteCraft</Link></p>
      </div>
      <GuestBar data={data} />
    </div>
  );
}

// True for dark colours (so text on them should be light).
const isDark = (hex) => {
  const n = parseInt((hex || "#ffffff").replace("#", ""), 16);
  return ((n >> 16) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114) < 110;
};

const mapsLink = (venue) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venue)}`;

// The when and where in plain text under the card, with directions one tap
// away (the card itself is a picture, so guests can't tap or copy from it).
function EventDetails({ data }) {
  const venue = (data.venue || "").trim();
  if (!data.date_text && !data.time_text && !venue) return null;
  const accent = data.accent_color || "#D97757";
  return (
    <section id="details" className="mt-10 w-full max-w-md scroll-mt-6 rounded-2xl border border-stone-200 bg-white p-6" data-testid="event-details">
      <div className="chip-label text-center">The details</div>
      <div className="mt-4 space-y-4">
        {(data.date_text || data.time_text) && (
          <div className="flex items-start gap-3">
            <span className="mt-0.5 rounded-full p-2" style={{ background: `${accent}1f`, color: accent }}><CalendarDays className="h-4 w-4" /></span>
            <div>
              <div className="text-xs uppercase tracking-[0.18em] text-stone-500">When</div>
              <div className="font-display text-xl leading-snug" data-testid="details-date">{data.date_text}</div>
              {data.time_text && <div className="mt-0.5 flex items-center gap-1.5 text-sm text-stone-600"><Clock className="h-3.5 w-3.5" /> {data.time_text}</div>}
            </div>
          </div>
        )}
        {venue && (
          <div className="flex items-start gap-3">
            <span className="mt-0.5 rounded-full p-2" style={{ background: `${accent}1f`, color: accent }}><MapPin className="h-4 w-4" /></span>
            <div className="min-w-0 flex-1">
              <div className="text-xs uppercase tracking-[0.18em] text-stone-500">Where</div>
              <div className="font-display text-xl leading-snug" data-testid="details-venue">{venue}</div>
              <a href={mapsLink(venue)} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm text-white" style={{ background: accent }} data-testid="details-directions">
                <Navigation className="h-4 w-4" /> Get directions
              </a>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

// Always-visible bar on the guest page: Details · Directions · RSVP.
function GuestBar({ data }) {
  const venue = (data.venue || "").trim();
  const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  return (
    <nav className="fixed bottom-3 left-1/2 z-40 flex -translate-x-1/2 gap-1 rounded-full border border-stone-200 bg-white/95 p-1.5 shadow-xl backdrop-blur" aria-label="Jump to" data-testid="guest-bar">
      <button type="button" onClick={() => go("details")} className="rounded-full px-3.5 py-2 text-sm text-stone-700 hover:bg-stone-100" data-testid="guest-bar-details">Details</button>
      {venue && <a href={mapsLink(venue)} target="_blank" rel="noreferrer" className="rounded-full px-3.5 py-2 text-sm text-stone-700 hover:bg-stone-100" data-testid="guest-bar-map">Directions</a>}
      <button type="button" onClick={() => go("rsvp")} className="rounded-full bg-[#1A1A1A] px-5 py-2 text-sm text-white" data-testid="guest-bar-rsvp">RSVP</button>
    </nav>
  );
}

// Shown only when the owner opened this page via "Preview as guest" (?preview=<id>)
// and is signed in; guests opening the shared link never see it.
function BackToEditor() {
  const navigate = useNavigate();
  const editId = new URLSearchParams(window.location.search).get("preview");
  if (!editId || !localStorage.getItem("ic_token")) return null;
  const back = () => {
    // The preview opens in a new tab: close it to land back on the editor tab.
    if (window.opener && !window.opener.closed) window.close();
    else navigate(`/editor/${editId}`);
  };
  return (
    <button
      onClick={back}
      className="fixed left-4 top-4 z-[80] flex items-center gap-1.5 rounded-full bg-[#1A1A1A] px-4 py-2 text-xs text-white shadow-lg hover:bg-[#D97757]"
      data-testid="back-to-editor-btn"
    >
      ← Back to editor
    </button>
  );
}
