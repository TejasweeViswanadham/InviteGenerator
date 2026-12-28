// "Get it designed for you": families choose a package and send their details;
// each request arrives on the studio's Clients page as a new order.
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { Check, CheckCircle2, Loader2, Sparkles, X } from "lucide-react";
import Nav from "@/components/Nav";
import api, { errorMessage } from "@/lib/api";
import { trackEvent } from "@/lib/analytics";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ORDER_FUNCTIONS, ORDER_LANGUAGES, PACKAGES } from "@/lib/studio";

export default function OrderPage() {
  const [params] = useSearchParams();
  const [pkg, setPkg] = useState(PACKAGES.some((p) => p.id === params.get("package")) ? params.get("package") : "website");
  const [style, setStyle] = useState({ id: params.get("style") || "", label: params.get("label") || "" });
  const [form, setForm] = useState({ names: "", date: "", city: "", language: "English", whatsapp: "", email: "", notes: "", website: "" });
  const [functions, setFunctions] = useState(["Wedding"]);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(null);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const toggleFn = (f) => setFunctions((list) => (list.includes(f) ? list.filter((x) => x !== f) : [...list, f]));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.names.trim()) { toast.error("Please add the couple's names."); return; }
    if (form.whatsapp.replace(/\D/g, "").length < 8) { toast.error("Please add a WhatsApp number we can reach you on."); return; }
    setSending(true);
    try {
      const { data } = await api.post("/orders", {
        package: pkg, ...form, functions, style: style.id, style_label: style.label,
      });
      setDone(data.reference);
      trackEvent("invitation_share", { source: "order", status: pkg });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      toast.error(errorMessage(err, "Could not send your request. Please try again."));
    } finally {
      setSending(false);
    }
  };

  if (done) {
    return (
      <div className="min-h-screen bg-[#FAF9F6]">
        <Nav variant="landing" />
        <main className="mx-auto flex max-w-xl flex-col items-center px-6 py-20 text-center" data-testid="order-done">
          <CheckCircle2 className="h-14 w-14 text-emerald-600" />
          <h1 className="font-display mt-6 text-4xl sm:text-5xl">Thank you!</h1>
          <p className="mt-4 text-stone-600">We've got your request and will message you on WhatsApp within a day to talk about your invite.</p>
          <div className="mt-6 rounded-2xl border border-stone-200 bg-white px-6 py-4">
            <div className="chip-label">Your reference</div>
            <div className="font-display mt-1 text-3xl tracking-widest" data-testid="order-reference">{done}</div>
          </div>
          <Link to="/our-work" className="mt-8 text-sm text-[#B85C3E] underline">See more of our work</Link>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6]">
      <Nav variant="landing" />
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-10 sm:py-16" data-testid="order-page">
        <span className="chip-label flex items-center gap-2"><Sparkles className="h-3.5 w-3.5" /> Designed for you</span>
        <h1 className="font-display mt-2 text-4xl sm:text-6xl">Get your invite designed</h1>
        <p className="mt-3 max-w-2xl text-sm text-stone-600 sm:text-base">
          Tell us about your celebration. We'll design it, send it for your approval, and make changes until you love it.
        </p>

        <form onSubmit={submit} className="mt-10 space-y-10">
          {/* 1. Package */}
          <section>
            <h2 className="text-base font-medium md:text-lg">1. Choose a package</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-3">
              {PACKAGES.map((p) => (
                <button type="button" key={p.id} onClick={() => setPkg(p.id)} data-testid={`order-package-${p.id}`}
                  className={`relative rounded-2xl border bg-white p-5 text-left transition ${pkg === p.id ? "border-[#D97757] ring-2 ring-[#D97757]/30" : "border-stone-200 hover:border-stone-400"}`}>
                  {p.popular && <span className="absolute right-4 top-4 rounded-full bg-[#FBEEE1] px-2 py-0.5 text-[10px] uppercase tracking-wider text-[#B85C3E]">Popular</span>}
                  <div className="font-display text-2xl">{p.name}</div>
                  <div className="mt-1 text-sm font-medium text-[#B85C3E]">{p.price || "Price on WhatsApp"}</div>
                  <p className="mt-2 text-sm text-stone-600">{p.blurb}</p>
                  <ul className="mt-4 space-y-1.5 text-sm text-stone-700">
                    {p.features.map((f) => <li key={f} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />{f}</li>)}
                  </ul>
                </button>
              ))}
            </div>
          </section>

          {/* 2. Style */}
          <section>
            <h2 className="text-base font-medium md:text-lg">2. Style you like</h2>
            {style.id || style.label ? (
              <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-[#D97757] bg-[#FBEEE1] px-4 py-2 text-sm text-[#8A3E26]" data-testid="order-style">
                {style.label || "Chosen design"}
                <button type="button" onClick={() => setStyle({ id: "", label: "" })} aria-label="Remove style"><X className="h-4 w-4" /></button>
              </div>
            ) : (
              <p className="mt-2 text-sm text-stone-600">
                Optional. Pick one from <Link to="/our-work" className="text-[#B85C3E] underline">Our work</Link> or <Link to="/templates" className="text-[#B85C3E] underline">Templates</Link>, or just describe it below.
              </p>
            )}
          </section>

          {/* 3. Details */}
          <section className="grid gap-5 md:grid-cols-2">
            <h2 className="text-base font-medium md:col-span-2 md:text-lg">3. Your celebration</h2>
            <Field label="Couple's names *"><Input value={form.names} onChange={set("names")} maxLength={120} placeholder="Priya & Rahul" className="rounded-xl" data-testid="order-names" /></Field>
            <Field label="Wedding date"><Input value={form.date} onChange={set("date")} maxLength={80} placeholder="14 February 2027 (or month)" className="rounded-xl" data-testid="order-date" /></Field>
            <Field label="City"><Input value={form.city} onChange={set("city")} maxLength={80} placeholder="Hyderabad" className="rounded-xl" /></Field>
            <Field label="Language">
              <select value={form.language} onChange={set("language")} className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm" data-testid="order-language">
                {ORDER_LANGUAGES.map((l) => <option key={l}>{l}</option>)}
              </select>
            </Field>
            <div className="md:col-span-2">
              <span className="chip-label">Functions</span>
              <div className="mt-2 flex flex-wrap gap-2">
                {ORDER_FUNCTIONS.map((f) => (
                  <button type="button" key={f} onClick={() => toggleFn(f)} data-testid={`order-fn-${f.toLowerCase()}`}
                    className={`rounded-full border px-3 py-1.5 text-sm ${functions.includes(f) ? "border-[#D97757] bg-[#FBEEE1] text-[#8A3E26]" : "border-stone-200 bg-white text-stone-600"}`}>{f}</button>
                ))}
              </div>
            </div>
            <Field label="Anything else?" className="md:col-span-2">
              <Textarea rows={4} value={form.notes} onChange={set("notes")} maxLength={1500} className="rounded-xl"
                placeholder="Colours you love, deity or family details, photos you'd like to use, deadline…" data-testid="order-notes" />
            </Field>
          </section>

          {/* 4. Contact */}
          <section className="grid gap-5 md:grid-cols-2">
            <h2 className="text-base font-medium md:col-span-2 md:text-lg">4. How do we reach you?</h2>
            <Field label="WhatsApp number *"><Input type="tel" value={form.whatsapp} onChange={set("whatsapp")} maxLength={24} placeholder="+91 98765 43210" className="rounded-xl" data-testid="order-whatsapp" /></Field>
            <Field label="Email (optional)"><Input type="email" value={form.email} onChange={set("email")} maxLength={200} placeholder="you@example.com" className="rounded-xl" /></Field>
            {/* Hidden from people; bots that fill every field are ignored. */}
            <input type="text" name="website" value={form.website} onChange={set("website")} tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
          </section>

          <div className="flex flex-col items-start gap-3 border-t border-stone-200 pt-6">
            <Button type="submit" disabled={sending} className="rounded-full bg-[#1A1A1A] px-8 py-6 text-base text-white hover:bg-[#D97757]" data-testid="order-submit">
              {sending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Send my request
            </Button>
            <p className="text-xs text-stone-500">No payment now. We'll WhatsApp you to confirm the details and price first.</p>
          </div>
        </form>
      </main>
    </div>
  );
}

function Field({ label, children, className = "" }) {
  return (
    <label className={`block ${className}`}>
      <span className="chip-label">{label}</span>
      <div className="mt-2">{children}</div>
    </label>
  );
}
