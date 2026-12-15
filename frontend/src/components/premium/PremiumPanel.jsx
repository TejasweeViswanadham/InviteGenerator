import { useState } from "react";
import { toast } from "sonner";
import { ArrowDown, ArrowUp, Plus, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { errorMessage, uploadFile } from "@/lib/api";
import { EFFECT_OPTIONS, fileUrl } from "@/lib/templates";
import { ARTWORK, THEMES, WEDDING_WEEKEND_EVENTS, eventSlug, newEvent } from "@/lib/premium";
import { OPENERS } from "@/components/premium/Openers";
import { PREMIUM_DESIGNS } from "@/components/premium/designs";
import { firstName } from "@/components/premium/helpers";
import { DRESS_COLORS, suggestHashtag } from "@/components/premium/Extras";
import { GLITTER_PALETTES, MAGIC_ICONS } from "@/components/premium/Magic";
import { SIGNATURE_OPTIONS } from "@/components/premium/Signatures";

const SEALS = [
  { v: "ॐ", label: "ॐ Om" },
  { v: "☪", label: "☪ Crescent" },
  { v: "✝", label: "✝ Cross" },
  { v: "☬", label: "☬ Khanda" },
  { v: "♥", label: "♥ Heart" },
  { v: "❁", label: "❁ Flower" },
  { v: "✦", label: "✦ Star" },
];

// Built-in symbols plus the couple's initials and any custom seal already set.
function sealOptions(w) {
  const ini = [firstName(w.bride)[0], firstName(w.groom)[0]].filter(Boolean);
  const extra = [ini.length === 2 && `${ini[0]}&${ini[1]}`, w.seal_symbol].filter(Boolean);
  const list = [...SEALS];
  for (const v of extra) if (!list.some((s) => s.v === v)) list.push({ v, label: `${v} Monogram` });
  return list;
}

/** Left-hand controls for `layout: "premium"` invitations. */
export default function PremiumPanel({ data, set, setWebsite, musicPresets, needAccount }) {
  // Draft mode (no account): stop file pickers from opening and show the sign-up prompt.
  const guardUploads = (e) => {
    const label = e.target.closest?.("label");
    if (label?.querySelector('input[type="file"]') && needAccount?.("upload your own photos and music")) {
      e.preventDefault();
    }
  };
  const w = data.website || {};
  const venue = w.venue || {};
  const events = w.events || [];
  const gallery = w.gallery || [];
  const [uploading, setUploading] = useState(false);
  const [galleryUrl, setGalleryUrl] = useState("");

  const setVenue = (patch) => setWebsite({ venue: { ...venue, ...patch } });
  const setEvents = (list) => setWebsite({ events: list });
  const updateEvent = (id, patch) => setEvents(events.map((e) => (e.id === id ? { ...e, ...patch } : e)));
  const moveEvent = (i, d) => {
    const j = i + d;
    if (j < 0 || j >= events.length) return;
    const list = [...events];
    [list[i], list[j]] = [list[j], list[i]];
    setEvents(list);
  };
  const addWeddingWeekend = () => {
    const existing = new Set(events.map((event) => event.slug || eventSlug(event.name)));
    const additions = WEDDING_WEEKEND_EVENTS
      .filter((event) => !existing.has(event.slug))
      .map((event) => newEvent(event));
    if (additions.length) setEvents([...events, ...additions]);
  };

  const setNames = (patch) => {
    const next = { ...w, ...patch };
    const first = (n) => (n || "").trim().split(/\s+/)[0] || "";
    setWebsite(patch);
    // Keep the dashboard title in step with the couple's names.
    set({ title: [first(next.bride), first(next.groom)].filter(Boolean).join(" & ") || "Our Wedding" });
  };

  const upload = async (file, onDone) => {
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadFile("photo", file);
      onDone(res.path);
    } catch (err) {
      toast.error(errorMessage(err, "Upload failed"));
    } finally {
      setUploading(false);
    }
  };
  const uploadVideo = async (file) => {
    if (!file) return;
    if (file.size > 40 * 1024 * 1024) { toast.error("Please keep the video under 40 MB (about 10–15 seconds)."); return; }
    setUploading(true);
    try {
      const res = await uploadFile("video", file);
      setWebsite({ opener_video: res.path });
      toast.success("Opening video added");
    } catch (err) {
      toast.error(errorMessage(err, "Upload failed"));
    } finally {
      setUploading(false);
    }
  };
  const uploadMany = async (files) => {
    const added = [];
    for (const f of Array.from(files || [])) {
      await upload(f, (path) => added.push(path));
    }
    if (added.length) setWebsite({ gallery: [...gallery, ...added] });
  };

  const uploadMusic = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const res = await uploadFile("audio", file);
      set({ music_url: res.path, music_label: file.name.replace(/\.[^.]+$/, "") });
      toast.success("Music uploaded");
    } catch (err) {
      toast.error(errorMessage(err, "Upload failed"));
    }
  };

  return (
    <Tabs defaultValue="couple" className="w-full" onClickCapture={guardUploads}>
      <TabsList className="grid w-full grid-cols-5 rounded-full bg-stone-100">
        <TabsTrigger value="couple">Couple</TabsTrigger>
        <TabsTrigger value="events">Events</TabsTrigger>
        <TabsTrigger value="venue">Venue</TabsTrigger>
        <TabsTrigger value="gallery">Gallery</TabsTrigger>
        <TabsTrigger value="style">Style</TabsTrigger>
      </TabsList>

      {/* Couple & wording */}
      <TabsContent value="couple" className="mt-6 space-y-1">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Bride"><Input value={w.bride || ""} onChange={(e) => setNames({ bride: e.target.value })} /></Field>
          <Field label="Groom"><Input value={w.groom || ""} onChange={(e) => setNames({ groom: e.target.value })} /></Field>
        </div>
        <div className="grid grid-cols-[1fr_130px] gap-3">
          <Field label="Opening line"><Input value={w.invocation || ""} onChange={(e) => setWebsite({ invocation: e.target.value })} /></Field>
          <Field label="Seal">
            <Select value={w.seal_symbol || "♥"} onValueChange={(v) => setWebsite({ seal_symbol: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{sealOptions(w).map((s) => <SelectItem key={s.v} value={s.v}>{s.label}</SelectItem>)}</SelectContent>
            </Select>
          </Field>
        </div>
        <Field label="Blessing line"><Textarea rows={2} value={w.blessing_line || ""} onChange={(e) => setWebsite({ blessing_line: e.target.value })} /></Field>
        <Field label="Date line"><Input value={w.date_line || ""} onChange={(e) => setWebsite({ date_line: e.target.value })} placeholder="Sunday · 14 · February · 2027" /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Time line"><Input value={w.time_line || ""} onChange={(e) => setWebsite({ time_line: e.target.value })} /></Field>
          <Field label="Extra line"><Input value={w.extra_line || ""} onChange={(e) => setWebsite({ extra_line: e.target.value })} placeholder="e.g. Lagnam" /></Field>
        </div>
        <Field label="Place line"><Input value={w.place_line || ""} onChange={(e) => setWebsite({ place_line: e.target.value })} /></Field>

        <Field label="Main image">
          <div className="grid grid-cols-4 gap-2">
            <button
              onClick={() => setWebsite({ hero_image: "" })}
              className={`flex h-20 items-center justify-center rounded-lg border-2 text-xs ${!w.hero_image ? "border-[#D97757]" : "border-stone-200"}`}
            >
              Initials
            </button>
            {ARTWORK.map((a) => (
              <button key={a.url} title={a.label} onClick={() => setWebsite({ hero_image: a.url, hero_focus: a.focus })}
                className={`overflow-hidden rounded-lg border-2 ${w.hero_image === a.url ? "border-[#D97757]" : "border-stone-200"}`}>
                <img src={a.url} alt={a.label} className="h-20 w-full object-cover" style={{ objectPosition: a.focus }} />
              </button>
            ))}
          </div>
          <UploadButton label="Upload your own image" disabled={uploading} onFile={(f) => upload(f, (path) => setWebsite({ hero_image: path, hero_focus: "center center" }))} />
          {w.hero_image && (
            <div className="mt-2 flex items-center gap-2 text-xs">
              <span className="text-stone-500">Show which part:</span>
              {[["Top", "center top"], ["Middle", "center center"], ["Bottom", "center 85%"]].map(([label, pos]) => (
                <button key={label} onClick={() => setWebsite({ hero_focus: pos })}
                  className={`rounded-full border px-2.5 py-1 ${(w.hero_focus || "center top") === pos ? "border-[#1A1A1A] bg-[#1A1A1A] text-white" : "border-stone-200"}`}>
                  {label}
                </button>
              ))}
            </div>
          )}
        </Field>

        <div className="mt-4 rounded-lg border border-stone-200 bg-stone-50 p-3">
          <div className="chip-label mb-2">Story section</div>
          <Field label="Heading"><Input value={w.story_title || ""} onChange={(e) => setWebsite({ story_title: e.target.value })} /></Field>
          <Field label="Quote"><Input value={w.story_quote || ""} onChange={(e) => setWebsite({ story_quote: e.target.value })} /></Field>
          <Field label="Text"><Textarea rows={3} value={w.story_text || ""} onChange={(e) => setWebsite({ story_text: e.target.value })} /></Field>
        </div>
        <div className="mt-4 rounded-lg border border-stone-200 bg-stone-50 p-3">
          <div className="chip-label mb-2">Closing blessings</div>
          <Field label="Message"><Textarea rows={2} value={w.blessings_text || ""} onChange={(e) => setWebsite({ blessings_text: e.target.value })} /></Field>
          <Field label="Family line"><Input value={w.family || ""} onChange={(e) => setWebsite({ family: e.target.value })} /></Field>
          <Field label="Last line"><Input value={w.closing || ""} onChange={(e) => setWebsite({ closing: e.target.value })} /></Field>
        </div>
      </TabsContent>

      {/* Events */}
      <TabsContent value="events" className="mt-6 space-y-3">
        <label className="flex items-center justify-between rounded-lg border border-stone-200 bg-stone-50 px-3 py-2.5">
          <span className="text-sm">Guests tap to reveal each event</span>
          <Switch checked={!!w.reveal_events} onCheckedChange={(v) => setWebsite({ reveal_events: v })} />
        </label>
        {events.map((e, i) => (
          <div key={e.id} className="rounded-lg border border-stone-200 p-3">
            <div className="mb-2 flex items-center gap-2">
              <Input value={e.name} onChange={(ev) => updateEvent(e.id, { name: ev.target.value })} className="font-medium" />
              <button onClick={() => moveEvent(i, -1)} className="rounded p-1.5 hover:bg-stone-100" aria-label="Move up"><ArrowUp className="h-4 w-4" /></button>
              <button onClick={() => moveEvent(i, 1)} className="rounded p-1.5 hover:bg-stone-100" aria-label="Move down"><ArrowDown className="h-4 w-4" /></button>
              <button onClick={() => setEvents(events.filter((x) => x.id !== e.id))} className="rounded p-1.5 text-red-600 hover:bg-red-50" aria-label="Remove event"><Trash2 className="h-4 w-4" /></button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Input value={e.date} onChange={(ev) => updateEvent(e.id, { date: ev.target.value })} placeholder="Date" />
              <Input value={e.time} onChange={(ev) => updateEvent(e.id, { time: ev.target.value })} placeholder="Time" />
            </div>
            <Input className="mt-2" value={e.venue} onChange={(ev) => updateEvent(e.id, { venue: ev.target.value })} placeholder="Venue" />
            <Input className="mt-2" value={e.note} onChange={(ev) => updateEvent(e.id, { note: ev.target.value })} placeholder="Note (meals, parking…)" />
            {/* Wardrobe planner: shown to guests as "What to wear". */}
            <Input className="mt-2" value={e.dress_code || ""} onChange={(ev) => updateEvent(e.id, { dress_code: ev.target.value })} placeholder="What to wear (e.g. Yellows & whites, traditional)" data-testid="event-dress-code" />
            <div className="mt-2 flex flex-wrap gap-1.5" aria-label="Dress colours">
              {DRESS_COLORS.map((c) => {
                const on = (e.dress_colors || []).includes(c.hex);
                return (
                  <button key={c.hex} type="button" title={c.name}
                    onClick={() => updateEvent(e.id, { dress_colors: on ? e.dress_colors.filter((x) => x !== c.hex) : [...(e.dress_colors || []), c.hex].slice(-4) })}
                    className={`h-6 w-6 rounded-full border ${on ? "ring-2 ring-[#1A1A1A] ring-offset-1" : "border-stone-300"}`} style={{ background: c.hex }} />
                );
              })}
            </div>
          </div>
        ))}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <Button variant="outline" className="w-full rounded-full" onClick={addWeddingWeekend}>
            Add wedding weekend
          </Button>
          <Button variant="outline" className="w-full rounded-full" onClick={() => setEvents([...events, newEvent()])}>
            <Plus className="mr-1.5 h-4 w-4" /> Add event
          </Button>
        </div>
      </TabsContent>

      {/* Venue & countdown */}
      <TabsContent value="venue" className="mt-6 space-y-1">
        <Field label="Main ceremony date & time (for countdown and calendar)">
          <Input type="datetime-local" value={w.countdown_at || ""} onChange={(e) => setWebsite({ countdown_at: e.target.value })} />
        </Field>
        <Field label="Section heading"><Input value={venue.title || ""} onChange={(e) => setVenue({ title: e.target.value })} /></Field>
        <Field label="Venue name"><Input value={venue.name || ""} onChange={(e) => setVenue({ name: e.target.value })} /></Field>
        <Field label="Address"><Textarea rows={2} value={venue.address || ""} onChange={(e) => setVenue({ address: e.target.value })} /></Field>
        <Field label="Map search (what to look up on Google Maps)">
          <Input value={venue.map_query || ""} onChange={(e) => setVenue({ map_query: e.target.value })} placeholder="Defaults to name + address" />
        </Field>
        <Field label="Venue photo">
          {venue.photo && <img src={fileUrl(venue.photo)} alt="" className="mb-2 h-28 w-full rounded-lg object-cover" />}
          <div className="flex gap-2">
            <UploadButton label="Upload photo" disabled={uploading} onFile={(f) => upload(f, (path) => setVenue({ photo: path }))} />
            {venue.photo && <Button variant="outline" size="sm" className="mt-2 rounded-full" onClick={() => setVenue({ photo: "" })}>Remove</Button>}
          </div>
        </Field>
      </TabsContent>

      {/* Gallery */}
      <TabsContent value="gallery" className="mt-6 space-y-3">
        <div className="grid grid-cols-3 gap-2">
          {gallery.map((src, i) => (
            <div key={`${src}-${i}`} className="group relative overflow-hidden rounded-lg">
              <img src={fileUrl(src)} alt="" className="aspect-square w-full object-cover" />
              <button
                onClick={() => setWebsite({ gallery: gallery.filter((_, j) => j !== i) })}
                className="absolute right-1 top-1 rounded-full bg-white/90 p-1 text-red-600 shadow"
                aria-label="Remove photo"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
        <UploadButton label={uploading ? "Uploading…" : "Upload photos"} multiple disabled={uploading} onFiles={uploadMany} />
        <div className="flex gap-2">
          <Input value={galleryUrl} onChange={(e) => setGalleryUrl(e.target.value)} placeholder="…or paste an image link" />
          <Button variant="outline" onClick={() => { if (galleryUrl.trim()) { setWebsite({ gallery: [...gallery, galleryUrl.trim()] }); setGalleryUrl(""); } }}>Add</Button>
        </div>
      </TabsContent>

      {/* Style: theme, music, effects */}
      <TabsContent value="style" className="mt-6 space-y-5">
        <Field label="Website design">
          <div className="grid grid-cols-2 gap-2" data-testid="premium-design-picker">
            {PREMIUM_DESIGNS.map((d) => (
              <button
                key={d.id}
                onClick={() => {
                  setWebsite({ design: d.id === "sacred" ? "" : d.id });
                  set({ theme: d.defaultTheme });
                }}
                className={`rounded-lg border-2 px-3 py-2.5 text-left text-sm ${(w.design || "sacred") === d.id ? "border-[#1A1A1A] bg-stone-50" : "border-stone-200"}`}
                data-testid={`premium-design-${d.id}`}
              >
                {d.label}
              </button>
            ))}
          </div>
          <p className="mt-1.5 text-xs text-stone-500">Changes the layout of every section; your words and photos stay.</p>
        </Field>
        <Field label="Opening animation (what guests see first)">
          <div className="grid grid-cols-3 gap-2" data-testid="premium-opener-picker">
            {OPENERS.map((o) => (
              <button
                key={o.id}
                onClick={() => setWebsite({ opener: o.id })}
                className={`rounded-lg border-2 px-2 py-2.5 text-xs ${(w.opener || "envelope") === o.id ? "border-[#1A1A1A] bg-stone-50" : "border-stone-200"}`}
                data-testid={`premium-opener-${o.id}`}
              >
                <div className="mb-1 text-lg">{OPENER_ICONS[o.id]}</div>
                {o.label}
              </button>
            ))}
          </div>
          <p className="mt-1.5 text-xs text-stone-500">Use “Replay” above the preview to watch it again.</p>
          {w.opener === "blow" && (
            <div className="mt-3 rounded-lg border border-stone-200 bg-stone-50 p-3" data-testid="premium-glitter-settings">
              <div className="mb-2 text-xs text-stone-600">Glitter colours</div>
              <div className="grid grid-cols-3 gap-2">
                {[{ id: "", label: "Match theme", glitter: [] }, ...GLITTER_PALETTES].map((g) => (
                  <button key={g.id || "theme"} type="button" onClick={() => setWebsite({ glitter_palette: g.id })}
                    className={`rounded-lg border-2 px-2 py-2 text-left text-[11px] ${(w.glitter_palette || "") === g.id ? "border-[#1A1A1A] bg-white" : "border-stone-200"}`} data-testid={`premium-glitter-${g.id || "theme"}`}>
                    <div className="mb-1 flex h-4 items-center gap-0.5">
                      {g.id ? <><span className="h-4 w-4 rounded-full" style={{ background: g.curtain }} />{g.glitter.slice(0, 3).map((c) => <span key={c} className="h-2.5 w-2.5 rounded-full border border-stone-200" style={{ background: c }} />)}</> : <span className="text-stone-400">theme</span>}
                    </div>
                    {g.label}
                  </button>
                ))}
              </div>
              <div className="mt-3 border-t border-stone-200 pt-3" data-testid="premium-stage-photo">
                <div className="text-xs text-stone-600">Stage photo: the scene revealed when the curtain opens (e.g. the couple dancing under lights). Glitter falls over it in your colours.</div>
                {w.stage_photo && (
                  <div className="mt-2 flex items-center justify-between gap-2 text-xs">
                    <img src={fileUrl(w.stage_photo)} alt="" className="h-14 w-14 rounded object-cover" />
                    <Button type="button" variant="outline" size="sm" onClick={() => setWebsite({ stage_photo: "" })}>Remove photo</Button>
                  </div>
                )}
                <UploadButton label={w.stage_photo ? "Replace stage photo" : "Upload stage photo"} disabled={uploading} onFile={(f) => upload(f, (path) => setWebsite({ stage_photo: path }))} />
              </div>
              {!w.stage_photo && (
              <div className="mt-3 border-t border-stone-200 pt-3" data-testid="premium-stage-couple">
                <div className="text-xs text-stone-600">Couple on stage: a picture of a dancing couple with a transparent background (PNG), e.g. made with an AI image tool. Without one, the drawn couple dances.</div>
                {w.stage_couple && (
                  <div className="mt-2 flex items-center justify-between gap-2 text-xs">
                    <img src={fileUrl(w.stage_couple)} alt="" className="h-14 w-auto rounded bg-stone-800 p-1" />
                    <Button type="button" variant="outline" size="sm" onClick={() => setWebsite({ stage_couple: "" })}>Use the drawing</Button>
                  </div>
                )}
                <UploadButton label={w.stage_couple ? "Replace couple picture" : "Upload couple picture"} accept="image/png,image/webp" disabled={uploading} onFile={(f) => upload(f, (path) => setWebsite({ stage_couple: path }))} />
              </div>
              )}
            </div>
          )}
          {(w.opener || "envelope") === "film" && (
            <div className="mt-3 space-y-2 rounded-lg border border-stone-200 bg-stone-50 p-3" data-testid="premium-film-settings">
              <div className="text-xs text-stone-600">A short vertical clip (9:16, 5–15 seconds, MP4). Guests see its first frame, tap, and it plays before the invitation opens.</div>
              {w.opener_video ? (
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="truncate text-stone-700">Video added ✓</span>
                  <Button type="button" variant="outline" size="sm" onClick={() => setWebsite({ opener_video: "" })}>Remove</Button>
                </div>
              ) : null}
              <UploadButton label={w.opener_video ? "Replace video" : "Upload opening video"} accept="video/mp4,video/webm,video/quicktime" disabled={uploading} onFile={uploadVideo} />
              <Input value={w.opener_caption || ""} onChange={(e) => setWebsite({ opener_caption: e.target.value })} placeholder="Touch to open" maxLength={40} data-testid="premium-film-caption" />
            </div>
          )}
        </Field>
        <Field label="Signature experience (something only this invite has)">
          <div className="grid grid-cols-3 gap-2" data-testid="premium-signature-picker">
            {SIGNATURE_OPTIONS.map((o) => (
              <button
                key={o.id || "none"}
                onClick={() => setWebsite({ signature: o.id })}
                className={`rounded-lg border-2 px-2 py-2.5 text-xs ${(w.signature || "") === o.id ? "border-[#1A1A1A] bg-stone-50" : "border-stone-200"}`}
                data-testid={`premium-signature-${o.id || "none"}`}
              >
                <div className="mb-1 text-lg">{o.icon}</div>
                {o.label}
              </button>
            ))}
          </div>
          <p className="mt-1.5 text-xs text-stone-500">Replaces the events, reply or blessings sections with a themed experience.</p>
        </Field>
        <div className="space-y-2" data-testid="premium-surprises">
          <div className="chip-label">Surprises for guests</div>
          <label className="flex items-center justify-between gap-3 rounded-lg border border-stone-200 bg-stone-50 px-3 py-2.5">
            <span className="text-sm">
              <span className="block">Scratch to reveal the date</span>
              <span className="text-xs text-stone-500">The date stays hidden behind gold coins until guests scratch them.</span>
            </span>
            <Switch checked={!!w.scratch_date} onCheckedChange={(v) => setWebsite({ scratch_date: v })} data-testid="premium-scratch-toggle" />
          </label>
          {w.scratch_date && (
            <div className="flex gap-2 pl-1" data-testid="premium-scratch-style">
              {[["coins", "🪙 Gold coins"], ["hearts", "❤️ Hearts"]].map(([v, l]) => (
                <button key={v} type="button" onClick={() => setWebsite({ scratch_style: v })}
                  className={`rounded-full border px-3 py-1 text-xs ${(w.scratch_style || "coins") === v ? "border-[#1A1A1A] bg-stone-100" : "border-stone-200"}`}>{l}</button>
              ))}
            </div>
          )}
          <label className="flex items-center justify-between gap-3 rounded-lg border border-stone-200 bg-stone-50 px-3 py-2.5">
            <span className="text-sm">
              <span className="block">Blessings wall</span>
              <span className="text-xs text-stone-500">Guests leave wishes on your invite. You can remove any on the guest list page.</span>
            </span>
            <Switch checked={w.blessings_wall !== false} onCheckedChange={(v) => setWebsite({ blessings_wall: v })} data-testid="premium-blessings-toggle" />
          </label>
          <label className="flex items-center justify-between gap-3 rounded-lg border border-stone-200 bg-stone-50 px-3 py-2.5">
            <span className="text-sm">
              <span className="block">Day &amp; night</span>
              <span className="text-xs text-stone-500">After 6 PM the site turns to a dark night look on guests' phones.</span>
            </span>
            <Switch checked={!!w.auto_night} onCheckedChange={(v) => setWebsite({ auto_night: v, preview_night: v ? w.preview_night : false })} data-testid="premium-night-toggle" />
          </label>
          {w.auto_night && (
            <label className="flex items-center justify-between gap-3 px-3 text-xs text-stone-600">
              Preview the night look here
              <Switch checked={!!w.preview_night} onCheckedChange={(v) => setWebsite({ preview_night: v })} data-testid="premium-night-preview" />
            </label>
          )}
          <div className="rounded-lg border border-stone-200 bg-stone-50 px-3 py-2.5">
            <span className="block text-sm">Couple hashtag</span>
            <div className="mt-2 flex gap-2">
              <Input value={w.hashtag || ""} onChange={(e) => setWebsite({ hashtag: e.target.value.replace(/\s+/g, "") })} placeholder="#PriyaWedsRahul" data-testid="premium-hashtag" />
              {!w.hashtag && suggestHashtag(w) && (
                <Button type="button" variant="outline" size="sm" onClick={() => setWebsite({ hashtag: suggestHashtag(w) })}>Use {suggestHashtag(w)}</Button>
              )}
            </div>
          </div>
        </div>
        <Field label="Colour theme">
          <div className="grid grid-cols-3 gap-2">
            {Object.entries(THEMES).map(([key, t]) => (
              <button key={key} onClick={() => set({ theme: key })}
                className={`rounded-lg border-2 p-2 text-left text-xs ${data.theme === key ? "border-[#1A1A1A]" : "border-stone-200"}`}>
                <div className="mb-1.5 flex gap-1">
                  {[t.primary, t.gold, t.paper].map((c) => <span key={c} className="h-5 w-5 rounded-full border border-stone-200" style={{ background: c }} />)}
                </div>
                {t.label}
              </button>
            ))}
          </div>
        </Field>
        <Field label="Music (starts when guests open the seal)">
          <Select
            value={musicPresets.find((m) => m.url === data.music_url)?.id || (data.music_url ? "upload" : "none")}
            onValueChange={(id) => {
              const p = musicPresets.find((m) => m.id === id);
              if (p) set({ music_url: p.url, music_label: p.label });
            }}
          >
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {musicPresets.map((m) => <SelectItem key={m.id} value={m.id}>{m.label}</SelectItem>)}
              {data.music_url && !musicPresets.find((m) => m.url === data.music_url) && (
                <SelectItem value="upload">Uploaded: {data.music_label}</SelectItem>
              )}
            </SelectContent>
          </Select>
          <label className="mt-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-dashed border-stone-300 py-2.5 text-xs text-stone-600 hover:border-[#D97757] hover:text-[#D97757]">
            <Upload className="h-3.5 w-3.5" /> Upload mp3/wav (max 12MB)
            <input type="file" accept="audio/*" className="hidden" onChange={uploadMusic} />
          </label>
          {data.music_url && <audio key={data.music_url} src={fileUrl(data.music_url)} controls preload="none" className="mt-2 w-full" />}
        </Field>
        <Field label="Falling effects">
          <div className="space-y-2">
            {EFFECT_OPTIONS.map((e) => (
              <label key={e.id} className="flex cursor-pointer items-center justify-between rounded-lg border border-stone-200 px-3 py-2">
                <span className="text-sm">{e.label}</span>
                <Checkbox
                  checked={(data.effects || []).includes(e.id)}
                  onCheckedChange={(v) => {
                    const s = new Set(data.effects || []);
                    if (v) s.add(e.id); else s.delete(e.id);
                    set({ effects: Array.from(s) });
                  }}
                />
              </label>
            ))}
          </div>
        </Field>
      </TabsContent>
    </Tabs>
  );
}

function Field({ label, children }) {
  return (
    <div className="mb-3">
      <Label className="chip-label">{label}</Label>
      <div className="mt-2">{children}</div>
    </div>
  );
}

function UploadButton({ label, onFile, onFiles, multiple = false, disabled, accept = "image/*" }) {
  return (
    <label className={`mt-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-dashed border-stone-300 py-2.5 text-xs text-stone-600 hover:border-[#D97757] hover:text-[#D97757] ${disabled ? "pointer-events-none opacity-50" : ""}`}>
      <Upload className="h-3.5 w-3.5" /> {label}
      <input
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(e) => {
          // Copy before clearing the input: some browsers empty the live FileList.
          const files = Array.from(e.target.files || []);
          if (onFiles) onFiles(files);
          else onFile?.(files?.[0]);
          e.target.value = "";
        }}
      />
    </label>
  );
}

const OPENER_ICONS = { envelope: "✉️", doors: "🛕", diya: "🪔", curtain: "🎭", scroll: "📜", carved: "🚪", ribbon: "🎀", ...MAGIC_ICONS };
