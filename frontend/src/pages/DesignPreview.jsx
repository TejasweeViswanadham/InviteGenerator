// Live preview of a premium design (from a collection), opened like a guest
// would see it, with "I want this design" always in reach.
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import PremiumSite from "@/components/premium/PremiumSite";
import { PREMIUM_TEMPLATES } from "@/lib/premium";
import { collectionOfTemplate, designName } from "@/lib/collections";
import { DRAFT_ID, startDraft } from "@/lib/draft";

export default function DesignPreview() {
  const { tplId } = useParams();
  const navigate = useNavigate();
  const tpl = PREMIUM_TEMPLATES.find((t) => t.id === tplId);
  if (!tpl) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF9F6] px-6 text-center">
        <h1 className="font-display text-4xl">Design not found</h1>
        <Link to="/collections" className="mt-4 text-sm text-[#B85C3E] underline">See all collections</Link>
      </div>
    );
  }
  const c = collectionOfTemplate(tpl.id);
  const back = c ? `/collections/${c.id}` : "/collections";
  const order = `/order?style=${encodeURIComponent(`template:${tpl.id}`)}&label=${encodeURIComponent(designName(tpl))}&package=website`;
  const tryIt = () => { startDraft({ ...tpl.data, event_type: tpl.event_type }); navigate(`/editor/${DRAFT_ID}`); };
  return (
    <>
      <PremiumSite data={{ ...tpl.data, website: { ...tpl.data.website, blessings_wall: false } }} />
      <div className="fixed inset-x-0 bottom-4 z-[80] flex justify-center px-4" data-testid="design-preview-bar">
        <div className="flex items-center gap-1.5 rounded-full border border-stone-200 bg-white/95 p-1.5 shadow-xl backdrop-blur">
          <Link to={back} className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-xs text-stone-600 hover:bg-stone-100"><ArrowLeft className="h-3.5 w-3.5" /> {c ? c.name : "Back"}</Link>
          <button type="button" onClick={tryIt} className="rounded-full px-3 py-2 text-xs text-stone-600 hover:bg-stone-100">Try it yourself</button>
          <Link to={order} className="rounded-full bg-[#D97757] px-4 py-2 text-xs font-medium text-white hover:bg-[#B85C3E]" data-testid="design-preview-want">I want this design</Link>
        </div>
      </div>
    </>
  );
}
