import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { getAnalyticsConsent, hasAnalyticsConfigured, setAnalyticsConsent } from "@/lib/analytics";

// Guests opening an invitation (and clients reviewing one) should only see the
// invite, so the banner stays off those pages.
const GUEST_PAGES = /^\/(i|client-review)\//;

export default function AnalyticsConsentBanner() {
  const { pathname } = useLocation();
  const [consent, setConsent] = useState("unknown");

  useEffect(() => {
    setConsent(getAnalyticsConsent());
  }, []);

  if (!hasAnalyticsConfigured() || consent !== "unknown" || GUEST_PAGES.test(pathname)) return null;

  return (
    <div className="fixed inset-x-4 bottom-4 z-[100] mx-auto flex max-w-2xl flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-2xl sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-sm font-medium text-stone-900">Help us improve InviteCraft</p>
        <p className="mt-1 text-xs leading-relaxed text-stone-500">Allow anonymous usage analytics so we can improve templates and the invitation flow. We never send invitation or guest details.</p>
      </div>
      <div className="flex shrink-0 gap-2">
        <button type="button" onClick={() => { setAnalyticsConsent("denied"); setConsent("denied"); }} className="rounded-full border border-stone-200 px-4 py-2 text-xs text-stone-600 hover:border-stone-400">Not now</button>
        <button type="button" onClick={() => { setAnalyticsConsent("granted"); setConsent("granted"); }} className="rounded-full bg-[#1A1A1A] px-4 py-2 text-xs text-white hover:bg-[#D97757]">Allow analytics</button>
      </div>
    </div>
  );
}
