import { Link } from "react-router-dom";
import { Sparkles } from "lucide-react";

const OCCASION = {
  wedding: "wedding",
  birthday: "birthday",
  anniversary: "anniversary",
  baby_shower: "baby shower",
  housewarming: "housewarming",
  ceremony: "family ceremony",
  corporate: "event",
};

// Every invite a guest opens is a chance to win a new host. Shown on the
// guest page (never in the owner's "Preview as guest" tab).
export default function CreateYourOwn({ eventType, variant = "footer", dark = false }) {
  if (new URLSearchParams(window.location.search).get("preview")) return null;
  const to = `/templates?type=${encodeURIComponent(eventType || "wedding")}&ref=invite`;
  const occasion = OCCASION[eventType] || "celebration";

  if (variant === "after-rsvp") {
    return (
      <div className="mt-6 rounded-xl border border-[#E9CDB6] bg-[#FBEEE1] p-5 text-center" data-testid="cta-after-rsvp">
        <p className="font-display text-xl">Planning a celebration of your own?</p>
        <p className="mt-1 text-xs text-stone-600">Make an invite like this in two minutes. Free, no design skills needed.</p>
        <Link
          to={to}
          className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#1A1A1A] px-5 py-2.5 text-sm text-white hover:bg-[#D97757]"
        >
          <Sparkles className="h-4 w-4" /> Create your invite free
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-14 w-full max-w-md text-center" data-testid="cta-footer">
      <div className={`mx-auto mb-5 h-px w-16 ${dark ? "bg-white/25" : "bg-stone-300"}`} />
      <p className={`text-sm ${dark ? "text-white/70" : "text-stone-600"}`}>
        Loved this invitation? Make one for your {occasion} — free.
      </p>
      <Link
        to={to}
        className={`mt-3 inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-sm hover:border-[#D97757] hover:text-[#D97757] ${dark ? "border-white/30 bg-transparent text-white/90" : "border-stone-300 bg-white text-stone-800"}`}
      >
        <Sparkles className="h-4 w-4 text-[#D97757]" /> Create your own with InviteCraft
      </Link>
    </div>
  );
}
