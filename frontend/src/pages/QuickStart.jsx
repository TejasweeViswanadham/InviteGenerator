import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import Nav from "@/components/Nav";
import InviteCanvas from "@/components/InviteCanvas";
import ScaledBox from "@/components/ScaledBox";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EVENT_TYPES, LANGUAGES, OCCASIONS, TEMPLATES, occasionOf } from "@/lib/templates";
import { startDraft } from "@/lib/draft";
import { trackEvent } from "@/lib/analytics";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";

function displayDate(value) {
  if (!value) return "Saturday, 12 June 2027";
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

function findTemplate(type, language, id, style = "") {
  if (id) {
    const byId = TEMPLATES.find((template) => template.id === id);
    if (byId) return byId;
  }
  const matchesStyle = (template) => !style || `${template.style || ""} ${template.name || ""}`.toLowerCase().includes(style.toLowerCase());
  return TEMPLATES.find((template) => template.event_type === type && matchesStyle(template) && (!language || !template.language || template.language === language))
    || TEMPLATES.find((template) => template.event_type === type && matchesStyle(template))
    || TEMPLATES.find((template) => template.event_type === type)
    || TEMPLATES[0];
}

export default function QuickStart() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const initialType = EVENT_TYPES.some((event) => event.id === params.get("type")) ? params.get("type") : "wedding";
  const initialLanguage = LANGUAGES.some((language) => language.id === params.get("lang")) ? params.get("lang") : "en";
  const initialStyle = params.get("style") || "";
  const [eventType, setEventType] = useState(initialType);
  const [language, setLanguage] = useState(initialLanguage);
  const [occasion, setOccasion] = useState(params.get("occasion") || OCCASIONS[initialType]?.[0]?.id || "");
  const [template, setTemplate] = useState(() => findTemplate(initialType, initialLanguage, params.get("template"), initialStyle));
  const [form, setForm] = useState({
    names: template?.data?.title || "Your names",
    date: "",
    venue: template?.data?.venue || "Venue · City",
  });

  useEffect(() => {
    document.title = "Create your invitation | InviteCraft";
    return () => { document.title = "InviteCraft"; };
  }, []);

  const availableTemplates = useMemo(() => {
    const matchesStyle = (item) => !initialStyle || `${item.style || ""} ${item.name || ""}`.toLowerCase().includes(initialStyle.toLowerCase());
    const exact = TEMPLATES.filter((item) => item.event_type === eventType && matchesStyle(item) && (!item.language || item.language === language));
    return (exact.length ? exact : TEMPLATES.filter((item) => item.event_type === eventType && matchesStyle(item))).slice(0, 8);
  }, [eventType, language, initialStyle]);

  const previewData = useMemo(() => ({
    ...template.data,
    title: form.names || template.data.title,
    date_text: displayDate(form.date),
    venue: form.venue || template.data.venue,
    language,
    occasion,
    event_type: eventType,
    photos: template.data.photos || [],
  }), [eventType, form, language, occasion, template]);

  const updateType = (value) => {
    const nextTemplate = findTemplate(value, language, "", initialStyle);
    setEventType(value);
    setOccasion(OCCASIONS[value]?.[0]?.id || "");
    setTemplate(nextTemplate);
    setForm((previous) => ({ ...previous, names: nextTemplate.data.title || previous.names, venue: nextTemplate.data.venue || previous.venue }));
  };

  const updateLanguage = (value) => {
    setLanguage(value);
    const nextTemplate = findTemplate(eventType, value, "", initialStyle);
    setTemplate(nextTemplate);
  };

  const createDraft = (event) => {
    event.preventDefault();
    startDraft(previewData);
    trackEvent("template_view", { template_category: eventType, language });
    navigate("/editor/draft");
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6]">
      <Nav />
      <main className="mx-auto max-w-7xl px-6 py-10 sm:px-10 sm:py-16">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-stone-500 hover:text-[#D97757]"><ArrowLeft className="h-4 w-4" /> Back to InviteCraft</Link>
        <div className="mt-8 grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start">
          <section>
            <span className="chip-label">Your first invitation</span>
            <h1 className="font-display mt-3 text-5xl leading-tight">Make it yours in two minutes.</h1>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-stone-600">Add only the essentials now. You can change every word, color, photo and detail inside the editor.</p>
            <form onSubmit={createDraft} className="mt-8 space-y-5 rounded-3xl border border-stone-200 bg-white p-6 sm:p-8" data-testid="quick-start-form">
              <div><Label className="chip-label">What are you celebrating?</Label><Select value={eventType} onValueChange={updateType}><SelectTrigger className="mt-2 rounded-xl"><SelectValue /></SelectTrigger><SelectContent>{EVENT_TYPES.map((event) => <SelectItem key={event.id} value={event.id}>{event.label}</SelectItem>)}</SelectContent></Select></div>
              <div><Label className="chip-label">Language</Label><Select value={language} onValueChange={updateLanguage}><SelectTrigger className="mt-2 rounded-xl"><SelectValue /></SelectTrigger><SelectContent>{LANGUAGES.map((item) => <SelectItem key={item.id} value={item.id}>{item.label} · {item.native}</SelectItem>)}</SelectContent></Select></div>
              {OCCASIONS[eventType]?.length > 0 && <div><Label className="chip-label">Function</Label><Select value={occasion} onValueChange={setOccasion}><SelectTrigger className="mt-2 rounded-xl"><SelectValue /></SelectTrigger><SelectContent>{OCCASIONS[eventType].map((item) => <SelectItem key={item.id} value={item.id}>{item.label}</SelectItem>)}</SelectContent></Select></div>}
              <div><Label htmlFor="quick-names" className="chip-label">Names or title</Label><Input id="quick-names" value={form.names} onChange={(event) => setForm((previous) => ({ ...previous, names: event.target.value }))} className="mt-2 rounded-xl" placeholder="Meera & Arvind" required data-testid="quick-start-names" /></div>
              <div><Label htmlFor="quick-date" className="chip-label">Date</Label><Input id="quick-date" type="date" value={form.date} onChange={(event) => setForm((previous) => ({ ...previous, date: event.target.value }))} className="mt-2 rounded-xl" data-testid="quick-start-date" /></div>
              <div><Label htmlFor="quick-venue" className="chip-label">Venue</Label><Input id="quick-venue" value={form.venue} onChange={(event) => setForm((previous) => ({ ...previous, venue: event.target.value }))} className="mt-2 rounded-xl" placeholder="Venue · City" data-testid="quick-start-venue" /></div>
              <Button type="submit" size="lg" className="w-full rounded-full bg-[#1A1A1A] py-6 text-base text-white hover:bg-[#D97757]" data-testid="quick-start-submit">Open my invitation <ArrowRight className="ml-2 h-4 w-4" /></Button>
              <p className="text-center text-xs text-stone-500">No account needed to preview. We ask you to sign in when you save or share.</p>
            </form>
          </section>

          <section className="lg:sticky lg:top-24">
            <div className="mb-4 flex items-center justify-between"><div><span className="chip-label">Live preview</span><h2 className="font-display mt-1 text-2xl">{template.name}</h2></div><span className="inline-flex items-center gap-1.5 rounded-full bg-[#FBEEE1] px-3 py-1.5 text-xs text-[#B85C3E]"><Check className="h-3.5 w-3.5" /> Editable</span></div>
            <div className="mx-auto max-w-[520px] overflow-hidden rounded-3xl border border-stone-200 bg-white p-3 shadow-xl"><ScaledBox width={600} height={800}><InviteCanvas data={previewData} /></ScaledBox></div>
            {availableTemplates.length > 1 && <div className="mt-6"><p className="chip-label">Try another design</p><div className="mt-3 flex gap-3 overflow-x-auto pb-2">{availableTemplates.map((item) => <button type="button" key={item.id} onClick={() => { setTemplate(item); setForm((previous) => ({ ...previous, names: previous.names === template.data.title ? item.data.title : previous.names })); }} className={`w-20 shrink-0 overflow-hidden rounded-xl border-2 bg-white ${template.id === item.id ? "border-[#D97757]" : "border-transparent"}`} aria-label={`Use ${item.name}`}><ScaledBox width={600} height={800}><InviteCanvas data={{ ...item.data, photos: item.data.photos || [] }} /></ScaledBox></button>)}</div></div>}
          </section>
        </div>
      </main>
    </div>
  );
}
