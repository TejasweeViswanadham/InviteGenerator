// "Our work": the studio's portfolio of real invitations (chosen by the studio
// account from its dashboard). Each one links to "I want one like this".
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Eye, Loader2, Sparkles } from "lucide-react";
import Nav from "@/components/Nav";
import api from "@/lib/api";
import InviteCanvas from "@/components/InviteCanvas";
import ScaledBox from "@/components/ScaledBox";
import { PremiumCardPreview } from "@/pages/Templates";
import { fileUrl } from "@/lib/templates";
import { Button } from "@/components/ui/button";

export const workLabel = (inv) => inv.portfolio?.label || inv.title || "Invitation";
export const orderLink = (inv) =>
  `/order?style=${encodeURIComponent(`work:${inv.id}`)}&label=${encodeURIComponent(workLabel(inv))}${inv.layout === "premium" ? "&package=website" : ""}`;

export function WorkThumb({ inv }) {
  if (inv.layout === "premium") {
    const w = inv.website || {};
    return <PremiumCardPreview tpl={{ theme: inv.theme, data: { ...inv, website: { ...w, hero_image: w.hero_image ? fileUrl(w.hero_image) : "" } } }} />;
  }
  return (
    <div className="relative aspect-[3/4] overflow-hidden bg-stone-100">
      <ScaledBox width={600} height={800}><InviteCanvas data={inv} /></ScaledBox>
    </div>
  );
}

export default function OurWork() {
  const [items, setItems] = useState(null);
  useEffect(() => {
    api.get("/portfolio").then(({ data }) => setItems(data || [])).catch(() => setItems([]));
  }, []);

  return (
    <div className="min-h-screen bg-[#FAF9F6]">
      <Nav variant="landing" />
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-10 sm:py-16" data-testid="our-work">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="chip-label flex items-center gap-2"><Sparkles className="h-3.5 w-3.5" /> Our work</span>
            <h1 className="font-display mt-2 text-4xl sm:text-6xl">Invitations we've designed</h1>
            <p className="mt-3 max-w-2xl text-sm text-stone-600 sm:text-base">Real invites for real families. Tap one to open it like a guest would, or ask us for one like it.</p>
          </div>
          <Link to="/order"><Button className="rounded-full bg-[#1A1A1A] px-6 py-5 text-white hover:bg-[#D97757]" data-testid="our-work-order">Get yours designed <ArrowRight className="ml-2 h-4 w-4" /></Button></Link>
        </div>

        {items === null ? (
          <div className="mt-16 flex justify-center text-stone-500"><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Loading…</div>
        ) : items.length === 0 ? (
          <div className="mt-12 rounded-3xl border border-dashed border-stone-300 bg-white/50 px-8 py-20 text-center" data-testid="our-work-empty">
            <span className="chip-label">Coming soon</span>
            <h2 className="font-display mt-3 text-3xl">Our portfolio is on its way</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-stone-600">Meanwhile, browse our designs or tell us what you have in mind.</p>
            <div className="mt-6 flex justify-center gap-3">
              <Link to="/templates"><Button variant="outline" className="rounded-full">Browse designs</Button></Link>
              <Link to="/order"><Button className="rounded-full bg-[#1A1A1A] text-white hover:bg-[#D97757]">Get yours designed</Button></Link>
            </div>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((inv) => (
              <article key={inv.id} className="overflow-hidden rounded-2xl border border-stone-200 bg-white" data-testid={`work-${inv.id}`}>
                <Link to={`/our-work/${inv.id}`} className="block"><WorkThumb inv={inv} /></Link>
                <div className="p-4">
                  <div className="font-display text-xl">{workLabel(inv)}</div>
                  <div className="text-xs text-stone-500">{inv.layout === "premium" ? "Wedding website" : "Invitation card"}</div>
                  <div className="mt-4 flex gap-2">
                    <Link to={`/our-work/${inv.id}`} className="flex-1"><Button variant="outline" className="w-full rounded-full"><Eye className="mr-1.5 h-4 w-4" /> View</Button></Link>
                    <Link to={orderLink(inv)} className="flex-1"><Button className="w-full rounded-full bg-[#D97757] text-white hover:bg-[#B85C3E]" data-testid={`work-want-${inv.id}`}>I want one like this</Button></Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
