// Named design collections: /collections (all) and /collections/:id (one).
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Eye, Sparkles } from "lucide-react";
import Nav from "@/components/Nav";
import { Button } from "@/components/ui/button";
import { PremiumCardPreview } from "@/pages/Templates";
import { COLLECTIONS, collectionById, collectionTemplates, designName } from "@/lib/collections";

const banner = (c) => ({ background: `linear-gradient(135deg, ${c.colors[0]}, ${c.colors[1]})` });
const orderFor = (label, style, pkg = "website") =>
  `/order?style=${encodeURIComponent(style)}&label=${encodeURIComponent(label)}&package=${pkg}`;

export default function Collections() {
  return (
    <div className="min-h-screen bg-[#FAF9F6]">
      <Nav variant="landing" />
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-10 sm:py-16" data-testid="collections">
        <span className="chip-label flex items-center gap-2"><Sparkles className="h-3.5 w-3.5" /> Collections</span>
        <h1 className="font-display mt-2 text-4xl sm:text-6xl">Our design collections</h1>
        <p className="mt-3 max-w-2xl text-sm text-stone-600 sm:text-base">Each collection is a family of wedding websites with its own mood. Pick one you love — we'll make it yours.</p>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {COLLECTIONS.map((c) => {
            const tpls = collectionTemplates(c).slice(0, 3);
            return (
              <Link key={c.id} to={`/collections/${c.id}`} className="group overflow-hidden rounded-3xl border border-stone-200 bg-white" data-testid={`collection-${c.id}`}>
                {/* Miniatures of the real design cards, fanned like a hand of cards. */}
                <div className="relative flex h-[230px] items-start justify-center overflow-hidden pt-7" style={banner(c)}>
                  {tpls.map((t, i) => (
                    <div key={t.id} className="pointer-events-none shrink-0 overflow-hidden rounded-lg shadow-2xl transition duration-300 group-hover:-translate-y-1"
                      style={{ width: 300, zoom: 0.42, marginInline: -40, transform: `rotate(${(i - (tpls.length - 1) / 2) * 7}deg) translateY(${i === Math.floor(tpls.length / 2) ? 0 : 40}px)`, zIndex: i === Math.floor(tpls.length / 2) ? 2 : 1 }}>
                      <PremiumCardPreview tpl={t} />
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between gap-4 p-5">
                  <div>
                    <div className="font-display text-3xl tracking-wide">{c.name}</div>
                    <div className="text-sm text-stone-600">{c.tagline}</div>
                  </div>
                  <ArrowRight className="h-5 w-5 shrink-0 text-stone-400 transition group-hover:translate-x-1 group-hover:text-[#D97757]" />
                </div>
              </Link>
            );
          })}
        </div>
      </main>
    </div>
  );
}

export function CollectionPage() {
  const { id } = useParams();
  const c = collectionById(id);
  if (!c) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF9F6] px-6 text-center">
        <h1 className="font-display text-4xl">Collection not found</h1>
        <Link to="/collections" className="mt-4 text-sm text-[#B85C3E] underline">See all collections</Link>
      </div>
    );
  }
  const tpls = collectionTemplates(c);
  return (
    <div className="min-h-screen bg-[#FAF9F6]">
      <Nav variant="landing" />
      <header className="px-4 py-14 text-center text-white sm:py-20" style={banner(c)} data-testid="collection-page">
        <Link to="/collections" className="inline-flex items-center gap-1 text-xs uppercase tracking-[0.25em] text-white/80 hover:text-white"><ArrowLeft className="h-3.5 w-3.5" /> Collections</Link>
        <div className="mt-6 text-xs uppercase tracking-[0.4em] text-white/80">The collection</div>
        <h1 className="mt-2 text-6xl tracking-[0.12em] sm:text-7xl" style={{ fontFamily: "'Cinzel', serif" }}>{c.name.toUpperCase()}</h1>
        <div className="mt-2 italic text-white/85" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 20 }}>“{c.meaning}” · {c.tagline}</div>
        <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-white/90 sm:text-base">{c.about}</p>
        <Link to={orderFor(`${c.name} collection`, `collection:${c.id}`)}>
          <Button className="mt-7 rounded-full bg-white px-7 py-5 text-[#1A1A1A] hover:bg-[#FBEEE1]" data-testid="collection-order">Get a {c.name} invite designed</Button>
        </Link>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-10">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {tpls.map((t) => (
            <article key={t.id} className="overflow-hidden rounded-2xl border border-stone-200 bg-white" data-testid={`collection-design-${t.id}`}>
              <Link to={`/designs/${t.id}`}><PremiumCardPreview tpl={t} /></Link>
              <div className="p-4">
                <div className="font-display text-xl">{designName(t)}</div>
                <div className="text-xs text-stone-500">{(t.name.split("·")[1] || "").trim()}</div>
                <div className="mt-4 flex gap-2">
                  <Link to={`/designs/${t.id}`} className="flex-1"><Button variant="outline" className="w-full rounded-full"><Eye className="mr-1.5 h-4 w-4" /> Live preview</Button></Link>
                  <Link to={orderFor(designName(t), `template:${t.id}`)} className="flex-1"><Button className="w-full rounded-full bg-[#D97757] text-white hover:bg-[#B85C3E]">I want this</Button></Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}
