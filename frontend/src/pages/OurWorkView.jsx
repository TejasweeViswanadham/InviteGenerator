// One piece from "Our work", opened like a guest would see it (no RSVP or
// blessings), with "I want one like this" always in reach.
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Loader2 } from "lucide-react";
import api from "@/lib/api";
import InviteCanvas from "@/components/InviteCanvas";
import ScaledBox from "@/components/ScaledBox";
import EffectsLayer from "@/components/EffectsLayer";
import Envelope from "@/components/Envelope";
import PremiumSite from "@/components/premium/PremiumSite";
import { orderLink } from "@/pages/OurWork";

export default function OurWorkView() {
  const { id } = useParams();
  const [state, setState] = useState({ loading: true, data: null });
  useEffect(() => {
    api.get(`/portfolio/${id}`).then(({ data }) => setState({ loading: false, data })).catch(() => setState({ loading: false, data: null }));
  }, [id]);

  if (state.loading) return <div className="flex min-h-screen items-center justify-center bg-[#FAF9F6] text-stone-500"><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Loading…</div>;
  if (!state.data) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF9F6] px-6 text-center">
        <h1 className="font-display text-4xl">Not available</h1>
        <Link to="/our-work" className="mt-4 text-sm text-[#B85C3E] underline">Back to Our work</Link>
      </div>
    );
  }
  const data = state.data;
  const bar = (
    <div className="fixed inset-x-0 bottom-4 z-[80] flex justify-center px-4" data-testid="work-view-bar">
      <div className="flex items-center gap-2 rounded-full border border-stone-200 bg-white/95 p-1.5 shadow-xl backdrop-blur">
        <Link to="/our-work" className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-xs text-stone-600 hover:bg-stone-100"><ArrowLeft className="h-3.5 w-3.5" /> Our work</Link>
        <Link to={orderLink(data)} className="rounded-full bg-[#D97757] px-4 py-2 text-xs font-medium text-white hover:bg-[#B85C3E]" data-testid="work-view-want">I want one like this</Link>
      </div>
    </div>
  );

  if (data.layout === "premium") {
    return (
      <>
        <PremiumSite data={data} />
        {bar}
      </>
    );
  }
  const card = <InviteCanvas data={data} />;
  return (
    <div className="min-h-screen bg-[#FAF9F6] pb-24">
      <EffectsLayer effects={data.effects || []} />
      <div className="mx-auto flex max-w-3xl flex-col items-center px-4 py-10 sm:px-6 sm:py-16">
        <span className="chip-label">Designed by InviteCraft</span>
        <div className="mt-6 w-full">
          {data.envelope_style && data.envelope_style !== "none" ? (
            <ScaledBox width={720} height={900} className="mx-auto"><Envelope style={data.envelope_style}>{card}</Envelope></ScaledBox>
          ) : (
            <ScaledBox width={600} height={800} className="mx-auto">{card}</ScaledBox>
          )}
        </div>
      </div>
      {bar}
    </div>
  );
}
