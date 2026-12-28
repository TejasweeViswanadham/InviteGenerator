import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "@/lib/auth.jsx";
import { rememberLastEdit } from "@/lib/resume";
import { clearUnsaved, keepUnsaved, readUnsaved } from "@/lib/unsaved";
import Nav from "@/components/Nav";
import api, { errorMessage, uploadFile } from "@/lib/api";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import InviteCanvas from "@/components/InviteCanvas";
import ScaledBox from "@/components/ScaledBox";
import ShareDialog from "@/components/ShareDialog";
import EditorWelcome from "@/components/EditorWelcome";
import { CARD_STYLES } from "@/components/CardLayouts";
import AccountGate from "@/components/AccountGate";
import { DRAFT_ID, getDraft, saveDraft, claimDraft } from "@/lib/draft";
import EffectsLayer from "@/components/EffectsLayer";
import PremiumSite from "@/components/premium/PremiumSite";
import PremiumPanel from "@/components/premium/PremiumPanel";
import {
  BACKGROUND_LIBRARY, FONT_OPTIONS, COLOR_SWATCHES, EVENT_TYPES, LANGUAGES, OCCASIONS,
  ENVELOPE_STYLES, EFFECT_OPTIONS, MUSIC_PRESETS as FALLBACK_PRESETS, EVENT_PHOTO_QUERIES, EVENT_PHOTO_SUGGESTIONS, CURATED_PHOTO_EVENTS, photoQueryFor,
  fileUrl, shareUrl, previewLinkUrl,
} from "@/lib/templates";
import StockPhotoPicker, { CuratedLibrary } from "@/components/StockPhotoPicker";
import { toPng, toJpeg } from "html-to-image";
import { downloadBlob, storyImageBlob, storyVideoBlob, storyVideoSupported } from "@/lib/storyExport";
import { recordReel } from "@/lib/reelExport";
import { trackEvent } from "@/lib/analytics";
import jsPDF from "jspdf";
import {
  Sparkles, Download, Save, Share2, Loader2, Wand2, Trash2, Upload,
  Users, Music, Eye, RotateCcw, ArrowLeft, Image as ImageIcon, Clapperboard,
  Undo2, Redo2, CalendarDays, Clock,
} from "lucide-react";
import useUndo from "@/lib/useUndo";

const DEBOUNCE = 500;
const RETRY_SAVE = 8000;

export default function Editor() {
  const { id } = useParams();
  const navigate = useNavigate();
  // Draft mode: a visitor without an account designing in this browser.
  const isDraft = id === DRAFT_ID;
  const [gate, setGate] = useState(null); // reason text while the sign-up prompt is open
  const needAccount = (reason) => {
    if (!isDraft) return false;
    setGate(reason);
    return true;
  };
  const canvasRef = useRef(null);
  const saveTimer = useRef(null);
  const trackedSave = useRef(false);

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveFailures, setSaveFailures] = useState(0); // in a row; 0 = everything is saved
  const saveSeq = useRef(0); // the newest save decides what the status shows
  const savedData = useRef(null); // last version the server is known to have
  const [selectedPhotoId, setSelectedPhotoId] = useState(null);
  const [musicPresets, setMusicPresets] = useState([]);
  const [aiText, setAiText] = useState({ loading: false, vibe: "elegant", details: "" });

  // Keep latest data in a ref for flush-save on unmount / share.
  const latestData = useRef(null);
  useEffect(() => { latestData.current = data; }, [data]);

  const { user } = useAuth();
  useEffect(() => {
    if (data?.id && !isDraft) rememberLastEdit(user?.id, data);
  }, [user?.id, data?.id, data?.title]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    (async () => {
      if (isDraft && user) {
        // Just signed up or in with a browser draft: save it to the account.
        try {
          const newId = await claimDraft();
          if (newId) {
            toast.success("Your design is saved to your account");
            navigate(`/editor/${newId}`, { replace: true });
          } else {
            navigate("/templates", { replace: true });
          }
        } catch (err) {
          toast.error(errorMessage(err, "Couldn't save your design. Please try again."));
          setLoading(false);
        }
        return;
      }
      try {
        const [invRes, presetsRes] = await Promise.all([
          isDraft
            ? Promise.resolve({ data: getDraft() })
            : api.get(`/invitations/${id}`),
          api.get("/music-presets").catch(() => ({ data: [] })),
        ]);
        if (!invRes.data) {
          navigate("/templates", { replace: true });
          return;
        }
        savedData.current = invRes.data;
        const kept = isDraft ? null : readUnsaved(id);
        if (kept && kept.at >= Date.parse(invRes.data.updated_at || 0)) {
          setData({ ...invRes.data, ...kept.edits });
          toast.success("Your unsaved changes are back");
        } else {
          setData(invRes.data);
          // The invitation changed after these were kept (perhaps on another
          // device), so let the owner choose.
          if (kept) {
            toast.message("This device has older changes that weren't saved", {
              duration: 20000,
              action: { label: "Use them", onClick: () => setData((prev) => ({ ...prev, ...kept.edits })) },
            });
          }
        }
        trackEvent("editor_start", { source: isDraft ? "draft" : "saved_invitation" });
        // Backend presets → convert to frontend shape with backend-served URLs.
        // Add "No music" option at the top.
        const backendPresets = (presetsRes.data || []).map((p) => ({
          id: p.id,
          label: p.label,
          category: p.category,
          url: p.storage_path,
        }));
        const presets = [{ id: "none", label: "No music", url: "" }, ...backendPresets];
        setMusicPresets(presets.length > 1 ? presets : FALLBACK_PRESETS);
      } catch {
        toast.error("Invitation not found");
        navigate(isDraft ? "/templates" : "/dashboard");
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line
  }, [id]);

  useEffect(() => {
    if (!data || loading) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => save(false), DEBOUNCE);
    return () => saveTimer.current && clearTimeout(saveTimer.current);
    // eslint-disable-next-line
  }, [data]);

  // Flush save on unmount (route change / tab close) using sendBeacon-like fallback.
  useEffect(() => {
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
      const snap = latestData.current;
      if (!snap) return;
      if (id === DRAFT_ID) {
        saveDraft(snap);
        return;
      }
      const payload = { ...snap };
      ["id", "user_id", "share_id", "created_at", "updated_at"].forEach((k) => delete payload[k]);
      // Kept in this browser until the server confirms the save below.
      const unsaved = snap !== savedData.current;
      if (unsaved) keepUnsaved(id, snap);
      const token = localStorage.getItem("ic_token");
      if (!token) return; // signed out: put back after the next login
      // Best-effort synchronous-ish save with keepalive fetch
      try {
        fetch(`${process.env.REACT_APP_BACKEND_URL}/api/invitations/${id}`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify(payload),
          keepalive: true,
        }).then((r) => { if (r.ok && unsaved) clearUnsaved(id); }).catch(() => {});
      } catch {}
    };
    // eslint-disable-next-line
  }, [id]);

  const set = (patch) => setData((prev) => ({ ...prev, ...patch }));
  // Switching language also switches to fonts that support that script
  // (and back to the default English pair when leaving an Indian language).
  const setLanguage = (langId) => {
    const lang = LANGUAGES.find((l) => l.id === langId);
    const indianFonts = LANGUAGES.filter((l) => l.heading).flatMap((l) => [l.heading, l.body]);
    const patch = { language: langId };
    if (lang?.heading) {
      patch.heading_font = lang.heading;
      patch.body_font = lang.body;
    } else if (indianFonts.includes(data.heading_font) || indianFonts.includes(data.body_font)) {
      patch.heading_font = "'Cormorant Garamond', serif";
      patch.body_font = "'Outfit', sans-serif";
    }
    set(patch);
  };
  const currentLanguage = LANGUAGES.find((l) => l.id === (data?.language || "en")) || LANGUAGES[0];
  const setWebsite = (patch) => setData((prev) => ({ ...prev, website: { ...(prev.website || {}), ...patch } }));
  // Bumping this remounts the premium preview so the sealed envelope shows again.
  const [previewKey, setPreviewKey] = useState(0);
  const [shareOpen, setShareOpen] = useState(false);
  const { undo, redo, canUndo, canRedo } = useUndo(data, setData, id);

  // Saves the latest version. Returns whether it worked.
  const save = async (announce = true) => {
    const snap = latestData.current;
    if (!snap) return false;
    if (isDraft) {
      const ok = saveDraft(snap);
      if (ok && !trackedSave.current) {
        trackedSave.current = true;
        trackEvent("invitation_save", { status: "draft" });
      }
      if (announce) ok ? toast.success("Saved in this browser") : toast.error("Your browser couldn't save the draft");
      return ok;
    }
    const seq = ++saveSeq.current;
    setSaving(true);
    try {
      const payload = { ...snap };
      ["id", "user_id", "share_id", "created_at", "updated_at"].forEach((k) => delete payload[k]);
      await api.patch(`/invitations/${id}`, payload);
      if (seq === saveSeq.current) {
        savedData.current = snap;
        clearUnsaved(id);
        setSaveFailures(0);
      }
      if (!trackedSave.current) {
        trackedSave.current = true;
        trackEvent("invitation_save", { status: "success" });
      }
      if (announce) toast.success("Saved");
      return true;
    } catch (err) {
      if (seq === saveSeq.current) {
        const kept = keepUnsaved(id, latestData.current);
        setSaveFailures((n) => n + 1);
        if (err?.response?.status === 401) {
          toast.error(kept
            ? "Please sign in again. Your changes are kept on this device."
            : "Please sign in again. Your last changes couldn't be saved.", { id: "save-failed" });
        } else if (announce || !saveFailures) {
          toast.error(`Not saved. ${errorMessage(err, "Please try again.")}`, { id: "save-failed" });
        }
      }
      return false;
    } finally {
      if (seq === saveSeq.current) setSaving(false);
    }
  };
  // Keep trying after a failed save (a new edit also tries again).
  useEffect(() => {
    if (!saveFailures) return undefined;
    const t = setTimeout(() => save(false), RETRY_SAVE);
    return () => clearTimeout(t);
    // eslint-disable-next-line
  }, [saveFailures]);

  const backgrounds = useMemo(() => BACKGROUND_LIBRARY[data?.event_type] || [], [data?.event_type]);
  const photoQuery = useMemo(() => photoQueryFor(data), [data?.event_type, data?.background_url]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---------------- Photos ----------------
  const addPhotoFromLibrary = (url) => {
    const photo = {
      id: Math.random().toString(36).slice(2, 8),
      url,
      x_pct: 50,
      y_pct: 25,
      w_pct: 26,
      shape: "circle",
      rotation: 0,
      z_index: (data.photos?.length || 0) + 1,
    };
    set({ photos: [...(data.photos || []), photo] });
    setSelectedPhotoId(photo.id);
  };

  // In draft mode the file picker is blocked at the click (see uploadGuard).
  const uploadGuard = (reason) => (e) => { if (needAccount(reason)) e.preventDefault(); };
  const uploadPhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";
    try {
      const res = await uploadFile("photo", file);
      addPhotoFromLibrary(res.path);
      toast.success("Photo uploaded");
    } catch (err) {
      toast.error(errorMessage(err, "Upload failed"));
    }
  };

  const updatePhoto = (patched) => {
    set({
      photos: (data.photos || []).map((p) => (p.id === patched.id ? patched : p)),
    });
  };
  const deletePhoto = (pid) => {
    set({ photos: (data.photos || []).filter((p) => p.id !== pid) });
    if (selectedPhotoId === pid) setSelectedPhotoId(null);
  };
  const selectedPhoto = (data?.photos || []).find((p) => p.id === selectedPhotoId);

  // ---------------- Music ----------------
  const setMusic = (label, url) => set({ music_url: url, music_label: label });
  const uploadMusic = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";
    try {
      const res = await uploadFile("audio", file);
      setMusic(file.name.replace(/\.[^.]+$/, ""), res.path);
      toast.success("Music uploaded");
    } catch (err) {
      toast.error(errorMessage(err, "Upload failed"));
    }
  };

  // ---------------- AI ----------------
  const generateText = async () => {
    if (needAccount("write your wording with AI")) return;
    setAiText((p) => ({ ...p, loading: true }));
    try {
      const { data: out } = await api.post("/ai/generate-text", {
        event_type: data.event_type, occasion: data.occasion || "", vibe: aiText.vibe, details: aiText.details, language: data.language || "en",
      });
      const patch = {};
      if (out.title) patch.title = out.title;
      if (out.subtitle) patch.subtitle = out.subtitle;
      if (out.message) patch.message = out.message;
      set(patch);
      toast.success("AI copy applied");
    } catch (e) {
      toast.error(errorMessage(e, "AI text failed"));
    } finally {
      setAiText((p) => ({ ...p, loading: false }));
    }
  };

  // ---------------- Export ----------------
  const exportPng = async () => {
    if (needAccount("download your invitation")) return;
    try {
      const url = await toPng(canvasRef.current, { pixelRatio: 2, cacheBust: true });
      downloadDataUrl(url, `${safeName(data.title)}.png`);
      trackEvent("invitation_download", { file_type: "png" });
    } catch { toast.error("PNG export failed"); }
  };
  const exportJpg = async () => {
    if (needAccount("download your invitation")) return;
    try {
      const url = await toJpeg(canvasRef.current, { pixelRatio: 2, cacheBust: true, quality: 0.95 });
      downloadDataUrl(url, `${safeName(data.title)}.jpg`);
      trackEvent("invitation_download", { file_type: "jpg" });
    } catch { toast.error("JPG export failed"); }
  };
  const exportPdf = async () => {
    if (needAccount("download your invitation")) return;
    try {
      const url = await toPng(canvasRef.current, { pixelRatio: 2, cacheBust: true });
      const pdf = new jsPDF({ orientation: "portrait", unit: "px", format: [600, 800] });
      pdf.addImage(url, "PNG", 0, 0, 600, 800);
      pdf.save(`${safeName(data.title)}.pdf`);
      trackEvent("invitation_download", { file_type: "pdf" });
    } catch { toast.error("PDF export failed"); }
  };
  // 9:16 Instagram Story / WhatsApp Status versions of the card.
  const [storyBusy, setStoryBusy] = useState("");
  const exportStory = async (kind) => {
    if (needAccount("download your invitation")) return;
    setStoryBusy(kind);
    try {
      const card = await toPng(canvasRef.current, { pixelRatio: 2, cacheBust: true });
      if (kind === "video") {
        toast.message("Recording your 6-second Story video…");
        const { blob, ext } = await storyVideoBlob(card);
        downloadBlob(blob, `${safeName(data.title)}-story.${ext}`);
      } else {
        downloadBlob(await storyImageBlob(card), `${safeName(data.title)}-story.png`);
      }
      trackEvent("invitation_download", { file_type: kind === "video" ? "story_video" : "story_image" });
    } catch { toast.error("Story export failed"); }
    finally { setStoryBusy(""); }
  };
  // 30-second Instagram Reel: opening animation, card, details and music.
  const [reelProgress, setReelProgress] = useState(null);
  const exportReel = async () => {
    if (needAccount("download your invitation")) return;
    if (reelProgress !== null) return;
    setReelProgress(0);
    try {
      const card = isPremium ? "" : await toPng(canvasRef.current, { pixelRatio: 2, cacheBust: true });
      const { blob, ext, usedOwnMusic } = await recordReel(data, card, setReelProgress);
      downloadBlob(blob, `${safeName(data.title)}-reel.${ext}`);
      if (data.music_url && !usedOwnMusic) toast.message("Your music couldn't be added from here, so the Reel uses a soft melody instead.");
      else toast.success("Reel ready — upload it to Instagram");
      trackEvent("invitation_download", { file_type: "reel" });
    } catch { toast.error("Reel export failed"); }
    finally { setReelProgress(null); }
  };
  const flushSave = async () => {
    if (saveTimer.current) { clearTimeout(saveTimer.current); saveTimer.current = null; }
    return save(false);
  };
  // A snapshot of the card becomes the picture chat apps show with the link.
  const [sharePreview, setSharePreview] = useState(null); // { url, file } once ready
  const sharePreviewKey = useRef("");
  const prepareSharePreview = async () => {
    const key = JSON.stringify(latestData.current);
    if (sharePreview && sharePreviewKey.current === key) return;
    setSharePreview(null);
    let file = null;
    try {
      if (data.layout !== "premium" && canvasRef.current) {
        const jpg = await toJpeg(canvasRef.current, { pixelRatio: 2, cacheBust: true, quality: 0.85 });
        const blob = await (await fetch(jpg)).blob();
        file = new File([blob], `${safeName(data.title)}.jpg`, { type: "image/jpeg" });
      }
    } catch {} // no snapshot: the preview falls back to the background image
    try {
      const form = new FormData();
      if (file) form.append("file", file);
      const { data: out } = await api.post(`/invitations/${id}/preview`, form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      sharePreviewKey.current = key;
      setSharePreview({ url: previewLinkUrl(out.share_id, out.preview_version), file });
    } catch {
      // The plain guest link still works, just without a picture.
      setSharePreview({ url: shareUrl(data.share_id), file });
    }
  };
  const openShare = async () => {
    if (needAccount("share your invitation on WhatsApp and collect RSVPs")) return;
    // Flush pending save first so guests see the latest content.
    if (!(await flushSave())) {
      toast.error("Your latest changes aren't saved yet, so guests would see the old version. Please try again in a moment.", { id: "save-failed" });
      return;
    }
    setShareOpen(true);
    prepareSharePreview();
  };
  // Envelope, music and scratch-reveal only play on the guest page, so let the
  // owner open it. The window is opened before the save so popup blockers allow it.
  const previewAsGuest = async () => {
    if (needAccount("preview your invitation as guests will see it")) return;
    const win = window.open("", "_blank");
    if (!(await flushSave())) {
      win?.close();
      toast.error("Your latest changes aren't saved yet. Please try again in a moment.", { id: "save-failed" });
      return;
    }
    // ?preview tells the guest page to show a "Back to editor" button (owner only).
    const url = `${shareUrl(data.share_id)}?preview=${id}`;
    if (win) win.location.href = url;
    else window.location.href = url;
  };

  if (loading || !data) {
    return (
      <div className="min-h-screen bg-[#FAF9F6]">
        <Nav />
        <div className="mx-auto max-w-7xl px-10 py-16 text-sm text-stone-500">
          {isDraft && user ? (
            loading ? "Saving your design to your account…" : (
              <button onClick={() => window.location.reload()} className="underline hover:text-[#D97757]">
                Couldn't save your design yet — tap to try again
              </button>
            )
          ) : "Loading editor…"}
        </div>
      </div>
    );
  }

  const isPremium = data.layout === "premium";
  const jump = (elId) => document.getElementById(elId)?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <div className="min-h-screen bg-[#FAF9F6]">
      <Nav />

      <div className="mx-auto grid max-w-[1500px] grid-cols-1 gap-8 px-4 py-6 pb-24 sm:px-10 sm:py-10 sm:pb-24 lg:grid-cols-[460px_1fr] lg:pb-10">
        {/* LEFT — controls */}
        <aside id="editor-controls-top" className="min-w-0 scroll-mt-4 rounded-2xl border border-stone-200 bg-white p-4 pb-20 sm:p-6 lg:pb-6" data-testid="editor-controls">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <Link to={isDraft ? "/templates" : "/dashboard"} className="mb-2 inline-flex items-center gap-1 text-xs text-stone-500 hover:text-[#D97757]" data-testid="editor-back-btn">
                <ArrowLeft className="h-3.5 w-3.5" /> {isDraft ? "Templates" : "My invitations"}
              </Link>
              <span className="chip-label block">Editor</span>
              <div className="font-display text-2xl truncate max-w-[280px]">{data.title || "Untitled"}</div>
            </div>
            <div className="flex flex-col items-end gap-2">
              <div className="flex gap-1" data-testid="editor-history">
                <Button type="button" variant="outline" size="sm" className="h-9 rounded-full px-3" onClick={undo} disabled={!canUndo} title="Undo (Ctrl+Z)" aria-label="Undo" data-testid="editor-undo">
                  <Undo2 className="h-4 w-4" /><span className="ml-1 hidden sm:inline">Undo</span>
                </Button>
                <Button type="button" variant="outline" size="sm" className="h-9 rounded-full px-3" onClick={redo} disabled={!canRedo} title="Redo (Ctrl+Y)" aria-label="Redo" data-testid="editor-redo">
                  <Redo2 className="h-4 w-4" /><span className="ml-1 hidden sm:inline">Redo</span>
                </Button>
              </div>
              <div className="text-right text-xs text-stone-500" data-testid="editor-save-status">
                {isDraft ? "Draft · saved in this browser" : saving ? "Saving…" : saveFailures ? (
                  <button type="button" onClick={() => save(true)} className="font-medium text-red-700 underline">Not saved · try again</button>
                ) : "Auto-saved"}
              </div>
            </div>
          </div>

          <EditorWelcome premium={isPremium} />

          {isPremium ? (
            <PremiumPanel data={data} set={set} setWebsite={setWebsite} musicPresets={musicPresets} needAccount={needAccount} />
          ) : (
          <Tabs defaultValue="content" className="w-full">
            <TabsList className="grid w-full grid-cols-5 rounded-full bg-stone-100">
              <TabsTrigger value="content" data-testid="tab-content">Content</TabsTrigger>
              <TabsTrigger value="design" data-testid="tab-design">Design</TabsTrigger>
              <TabsTrigger value="media" data-testid="tab-media">Media</TabsTrigger>
              <TabsTrigger value="fx" data-testid="tab-fx">Effects</TabsTrigger>
              <TabsTrigger value="ai" data-testid="tab-ai">AI</TabsTrigger>
            </TabsList>

            {/* Content */}
            <TabsContent value="content" className="mt-6 space-y-4">
              <TabHint>Type below and the card updates as you go. Leave a line empty to hide it.</TabHint>
              <div className="space-y-4 rounded-xl border border-[#F0D9C9] bg-[#FFF8F2] p-4" data-testid="editor-essentials">
                <div className="chip-label">The essentials</div>
                <Field label="Names / title"><Input value={data.title} onChange={(e) => set({ title: e.target.value })} placeholder="Priya & Rahul" data-testid="input-title" /></Field>
                <div className="grid grid-cols-[1fr_auto] gap-2">
                  <Field label="Date"><Input value={data.date_text} onChange={(e) => set({ date_text: e.target.value })} data-testid="input-date" /></Field>
                  <PickButton type="date" label="Pick a date" icon={<CalendarDays className="h-4 w-4" />} onPick={(v) => set({ date_text: niceDate(v) })} testid="pick-date" />
                </div>
                <div className="grid grid-cols-[1fr_auto] gap-2">
                  <Field label="Time"><Input value={data.time_text} onChange={(e) => set({ time_text: e.target.value })} data-testid="input-time" /></Field>
                  <PickButton type="time" label="Pick a time" icon={<Clock className="h-4 w-4" />} onPick={(v) => set({ time_text: niceTime(v) })} testid="pick-time" />
                </div>
                <Field label="Venue"><Input value={data.venue} onChange={(e) => set({ venue: e.target.value })} placeholder="Hall name, city" data-testid="input-venue" /></Field>
              </div>
              <Field label="Subtitle"><Input value={data.subtitle} onChange={(e) => set({ subtitle: e.target.value })} data-testid="input-subtitle" /></Field>
              <Field label="Top line (e.g. Together with their families)"><Input value={data.hosts} onChange={(e) => set({ hosts: e.target.value })} data-testid="input-hosts" /></Field>
              <Field label="Message"><Textarea rows={3} value={data.message} onChange={(e) => set({ message: e.target.value })} data-testid="input-message" /></Field>
              <Field label="Bottom line (RSVP / contact)"><Input value={data.rsvp} onChange={(e) => set({ rsvp: e.target.value })} data-testid="input-rsvp" /></Field>
              <div className="chip-label pt-2">Event settings</div>
              <Field label="Event type">
                <Select value={data.event_type} onValueChange={(v) => set({ event_type: v, occasion: OCCASIONS[v]?.[0]?.id || "" })}>
                  <SelectTrigger data-testid="input-event-type"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {EVENT_TYPES.map((e) => <SelectItem key={e.id} value={e.id}>{e.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </Field>
              {OCCASIONS[data.event_type] && (
                <Field label="Function">
                  <Select
                    value={data.occasion || OCCASIONS[data.event_type][0].id}
                    onValueChange={(v) => set({ occasion: v })}
                  >
                    <SelectTrigger data-testid="input-occasion"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {OCCASIONS[data.event_type].map((o) => <SelectItem key={o.id} value={o.id}>{o.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </Field>
              )}
              <Field label="Language">
                <Select value={data.language || "en"} onValueChange={setLanguage}>
                  <SelectTrigger data-testid="input-language"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {LANGUAGES.map((l) => (
                      <SelectItem key={l.id} value={l.id}>{l.native}{l.id !== "en" ? ` · ${l.label}` : ""}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="mt-1 text-xs text-stone-500">Sets fonts for that script, and the language AI writes in.</p>
              </Field>
              <div className="rounded-lg border border-stone-200 bg-stone-50 p-4">
                <div className="chip-label mb-2 flex items-center gap-2"><Users className="h-3.5 w-3.5" /> Guests & RSVP</div>
                <p className="text-xs text-stone-600 mb-3">Manage guest list, send invites and view analytics on a dedicated page.</p>
                <Link to={`/invite/${id}/guests`} onClick={(e) => { if (needAccount("manage your guest list")) e.preventDefault(); }}>
                  <Button variant="outline" className="w-full rounded-full" data-testid="editor-open-guests-btn">
                    Open guests dashboard
                  </Button>
                </Link>
              </div>
            </TabsContent>

            {/* Design */}
            <TabsContent value="design" className="mt-6 space-y-5">
              <TabHint>Layout, fonts, colours, and where the text sits on the card.</TabHint>
              <Field label="Font pairing">
                <div className="grid grid-cols-2 gap-2" data-testid="font-pairs">
                  {FONT_PAIRS.map((f) => {
                    const on = data.heading_font === f.heading && data.body_font === f.body;
                    return (
                      <button key={f.id} type="button" onClick={() => set({ heading_font: f.heading, body_font: f.body })}
                        className={`rounded-lg border-2 px-3 py-2 text-left ${on ? "border-[#1A1A1A] bg-stone-50" : "border-stone-200 hover:border-stone-400"}`} data-testid={`font-pair-${f.id}`}>
                        <div className="truncate text-xl leading-tight" style={{ fontFamily: f.heading }}>{f.sample}</div>
                        <div className="text-[11px] text-stone-500" style={{ fontFamily: f.body }}>{f.label}</div>
                      </button>
                    );
                  })}
                </div>
              </Field>
              <Field label="Colours">
                <div className="flex flex-wrap gap-2" data-testid="palettes">
                  {PALETTES.map((p) => {
                    const on = data.accent_color === p.accent && data.text_color === p.text;
                    return (
                      <button key={p.id} type="button" onClick={() => set({ accent_color: p.accent, text_color: p.text })} title={p.label} aria-label={`Colours: ${p.label}`}
                        className={`flex h-9 items-center gap-1 rounded-full border-2 px-1.5 ${on ? "border-[#1A1A1A]" : "border-stone-200 hover:border-stone-400"}`} data-testid={`palette-${p.id}`}>
                        <span className="h-5 w-5 rounded-full" style={{ background: p.accent }} />
                        <span className="h-5 w-5 rounded-full border border-stone-200" style={{ background: p.text }} />
                      </button>
                    );
                  })}
                </div>
              </Field>
              <Field label="Layout">
                <Select value={data.card_style || "classic"} onValueChange={(v) => set({ card_style: v })}>
                  <SelectTrigger data-testid="input-card-style"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {CARD_STYLES.map((c) => <SelectItem key={c.id} value={c.id}>{c.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </Field>
              {["arch", "frame"].includes(data.card_style) && (
                <>
                  <Field label="Panel colour">
                    <ColorPicker value={data.panel_color || "#FFFDF8"} onChange={(c) => set({ panel_color: c })} testid="input-panel-color" />
                  </Field>
                  <Field label="Panel text colour">
                    <ColorPicker value={data.panel_text_color || "#3A2A1E"} onChange={(c) => set({ panel_text_color: c })} testid="input-panel-text" />
                  </Field>
                  <Field label={`Panel see-through: ${Math.round((1 - (data.panel_opacity ?? 0.9)) * 100)}%`}>
                    <Slider value={[data.panel_opacity ?? 0.9]} onValueChange={(v) => set({ panel_opacity: v[0] })} min={0.4} max={1} step={0.05} data-testid="input-panel-opacity" />
                  </Field>
                </>
              )}
              <Field label="Heading font">
                <Select value={data.heading_font} onValueChange={(v) => set({ heading_font: v })}>
                  <SelectTrigger data-testid="input-heading-font"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {FONT_OPTIONS.map((f) => (
                      <SelectItem key={f.id} value={f.value} style={{ fontFamily: f.value }}>{f.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Body font">
                <Select value={data.body_font} onValueChange={(v) => set({ body_font: v })}>
                  <SelectTrigger data-testid="input-body-font"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {FONT_OPTIONS.map((f) => (
                      <SelectItem key={f.id} value={f.value} style={{ fontFamily: f.value }}>{f.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>

              <Field label="Accent color">
                <ColorPicker value={data.accent_color} onChange={(c) => set({ accent_color: c })} testid="input-accent" />
              </Field>
              <Field label="Text color">
                <ColorPicker value={data.text_color} onChange={(c) => set({ text_color: c })} testid="input-text-color" />
              </Field>

              <Field label={`Background overlay: ${Math.round(data.overlay_opacity * 100)}%`}>
                <Slider value={[data.overlay_opacity]} onValueChange={(v) => set({ overlay_opacity: v[0] })} min={0} max={0.85} step={0.05} data-testid="input-overlay" />
              </Field>

              <Field label={`Text up / down: ${posLabel(data.text_offset, "lower", "higher")}`}>
                <Slider value={[data.text_offset || 0]} onValueChange={(v) => set({ text_offset: v[0] })} min={-40} max={40} step={1} data-testid="input-text-offset" />
              </Field>
              <Field label={`Text left / right: ${posLabel(data.text_x, "right", "left")}`}>
                <Slider value={[data.text_x || 0]} onValueChange={(v) => set({ text_x: v[0] })} min={-25} max={25} step={1} data-testid="input-text-x" />
              </Field>

              <Field label="Envelope style (public view)">
                <Select value={data.envelope_style || "none"} onValueChange={(v) => set({ envelope_style: v })}>
                  <SelectTrigger data-testid="input-envelope"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {ENVELOPE_STYLES.map((e) => <SelectItem key={e.id} value={e.id}>{e.label}</SelectItem>)}
                  </SelectContent>
                </Select>
                <GuestPreviewHint onPreview={previewAsGuest} what="The envelope opens" />
              </Field>
            </TabsContent>

            {/* Media (background + photos + music) */}
            <TabsContent value="media" className="mt-6 space-y-6">
              <TabHint>Background picture, photos on the card, and music guests hear.</TabHint>
              {/* Background */}
              <section>
                <div className="chip-label mb-3 flex items-center gap-2"><ImageIcon className="h-3.5 w-3.5" /> Background</div>
                <div className="grid grid-cols-3 gap-2">
                  {backgrounds.map((url) => (
                    <button key={url}
                      onClick={() => set({ background_url: url, background_data: "" })}
                      className={`overflow-hidden rounded-lg border-2 smooth ${data.background_url === url ? "border-[#D97757]" : "border-transparent"}`}
                      data-testid="bg-preset-btn">
                      <img src={url} alt="" className="h-20 w-full object-cover" />
                    </button>
                  ))}
                </div>
                <Button variant="outline" size="sm" className="mt-3 w-full rounded-full"
                  onClick={() => set({ background_url: "", background_data: "" })} data-testid="bg-clear-btn">
                  Clear background
                </Button>
              </section>

              {/* Photos */}
              <section>
                <div className="chip-label mb-3 flex items-center gap-2"><ImageIcon className="h-3.5 w-3.5" /> Photos on canvas</div>
                {isDraft ? (
                  <>
                    <CuratedLibrary onPick={addPhotoFromLibrary} />
                    <Button variant="outline" size="sm" className="mt-3 w-full rounded-full" onClick={() => needAccount("search more free stock photos")} data-testid="draft-stock-photos-btn">
                      <ImageIcon className="mr-2 h-4 w-4" /> Search more free photos
                    </Button>
                  </>
                ) : (
                <StockPhotoPicker
                  themeQuery={photoQuery}
                  eventQuery={EVENT_PHOTO_QUERIES[data.event_type]}
                  suggestions={EVENT_PHOTO_SUGGESTIONS[data.event_type]}
                  curated={CURATED_PHOTO_EVENTS.includes(data.event_type)}
                  onPick={addPhotoFromLibrary}
                />
                )}
                <label className="mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-dashed border-stone-300 py-3 text-xs text-stone-600 hover:border-[#D97757] hover:text-[#D97757] smooth" onClick={uploadGuard("upload your own photos")} data-testid="photo-upload-label">
                  <Upload className="h-3.5 w-3.5" /> Upload your photo (jpg/png · max 6MB)
                  <input type="file" accept="image/*" className="hidden" onChange={uploadPhoto} data-testid="photo-upload-input" />
                </label>

                {selectedPhoto && (
                  <div className="mt-4 rounded-lg border border-stone-200 bg-stone-50 p-3">
                    <div className="mb-2 flex items-center justify-between">
                      <div className="chip-label">Selected photo</div>
                      <button onClick={() => deletePhoto(selectedPhoto.id)} className="text-xs text-red-600 hover:underline" data-testid="photo-delete-btn">
                        <Trash2 className="mr-1 inline h-3 w-3" /> Remove
                      </button>
                    </div>
                    <Field label={`Size: ${Math.round(selectedPhoto.w_pct)}%`}>
                      <Slider value={[selectedPhoto.w_pct]} onValueChange={(v) => updatePhoto({ ...selectedPhoto, w_pct: v[0] })} min={10} max={80} step={1} data-testid="photo-size-slider" />
                    </Field>
                    <Field label={`Rotation: ${Math.round(selectedPhoto.rotation)}°`}>
                      <Slider value={[selectedPhoto.rotation]} onValueChange={(v) => updatePhoto({ ...selectedPhoto, rotation: v[0] })} min={-45} max={45} step={1} data-testid="photo-rot-slider" />
                    </Field>
                    <Field label="Shape">
                      <Select value={selectedPhoto.shape} onValueChange={(v) => updatePhoto({ ...selectedPhoto, shape: v })}>
                        <SelectTrigger data-testid="photo-shape"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="circle">Circle</SelectItem>
                          <SelectItem value="rounded">Rounded square</SelectItem>
                          <SelectItem value="rect">Rectangle</SelectItem>
                          <SelectItem value="arch">Arch (portrait)</SelectItem>
                        </SelectContent>
                      </Select>
                    </Field>
                  </div>
                )}
              </section>

              {/* Music */}
              <section>
                <div className="chip-label mb-3 flex items-center gap-2"><Music className="h-3.5 w-3.5" /> Music (public view)</div>
                <Field label="Preset (self-hosted)">
                  <Select
                    value={musicPresets.find((m) => m.url === data.music_url)?.id || (data.music_url ? "upload" : "none")}
                    onValueChange={(id) => {
                      const preset = musicPresets.find((m) => m.id === id);
                      if (preset) setMusic(preset.label, preset.url);
                    }}
                  >
                    <SelectTrigger data-testid="music-preset"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {musicPresets.map((m) => (
                        <SelectItem key={m.id} value={m.id}>
                          {m.label}{m.category === "indian" ? " · 🕉" : ""}
                        </SelectItem>
                      ))}
                      {data.music_url && !musicPresets.find((m) => m.url === data.music_url) && (
                        <SelectItem value="upload">Uploaded: {data.music_label}</SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                </Field>
                <label className="mt-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-dashed border-stone-300 py-2.5 text-xs text-stone-600 hover:border-[#D97757] hover:text-[#D97757] smooth" onClick={uploadGuard("upload your own music")} data-testid="music-upload-label">
                  <Upload className="h-3.5 w-3.5" /> Upload mp3/wav (max 12MB)
                  <input type="file" accept="audio/*" className="hidden" onChange={uploadMusic} data-testid="music-upload-input" />
                </label>
                {data.music_url && (
                  <div className="mt-2 flex items-center justify-between rounded-lg bg-stone-50 px-3 py-2">
                    <span className="text-xs text-stone-600 truncate max-w-[220px]">{data.music_label || "Music"}</span>
                    <button onClick={() => setMusic("", "")} className="text-xs text-red-600 hover:underline" data-testid="music-clear-btn">Clear</button>
                  </div>
                )}
                {data.music_url && (
                  <audio key={data.music_url} src={fileUrl(data.music_url)} controls preload="none" className="mt-2 w-full" data-testid="music-preview" />
                )}
              </section>
            </TabsContent>

            {/* Effects */}
            <TabsContent value="fx" className="mt-6 space-y-5">
              <TabHint>Animations guests see when they open your invitation.</TabHint>
              <div>
                <div className="chip-label mb-1">Falling effects</div>
                <p className="mb-3 text-xs text-stone-500">Shown over the live preview, and across the whole page for guests.</p>
                <div className="space-y-2">
                  {EFFECT_OPTIONS.map((e) => {
                    const active = (data.effects || []).includes(e.id);
                    return (
                      <label key={e.id} className="flex cursor-pointer items-center justify-between rounded-lg border border-stone-200 px-3 py-2.5 hover:border-stone-400 smooth" data-testid={`effect-${e.id}`}>
                        <span className="text-sm">{e.label}</span>
                        <Checkbox
                          checked={active}
                          onCheckedChange={(v) => {
                            const set0 = new Set(data.effects || []);
                            if (v) set0.add(e.id); else set0.delete(e.id);
                            set({ effects: Array.from(set0) });
                          }}
                        />
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-lg border border-stone-200 bg-stone-50 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="chip-label">Scratch to reveal</div>
                    <p className="text-xs text-stone-600 mt-1">Guests scratch a golden overlay to reveal the invite.</p>
                  </div>
                  <Switch
                    checked={!!data.scratch_reveal}
                    onCheckedChange={(v) => set({ scratch_reveal: v })}
                    data-testid="scratch-toggle"
                  />
                </div>
                <GuestPreviewHint onPreview={previewAsGuest} what="Scratching" />
              </div>
            </TabsContent>

            {/* AI */}
            <TabsContent value="ai" className="mt-6 space-y-6">
              <div className="rounded-xl border border-stone-200 p-4">
                <div className="mb-3 flex items-center gap-2"><Sparkles className="h-4 w-4 text-[#D97757]" /><div className="chip-label">AI copywriter</div></div>
                <Field label="Vibe">
                  <Select value={aiText.vibe} onValueChange={(v) => setAiText((p) => ({ ...p, vibe: v }))}>
                    <SelectTrigger data-testid="ai-vibe"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {["elegant", "playful", "romantic", "formal", "modern", "whimsical"].map((v) => (
                        <SelectItem key={v} value={v}>{v}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                <Field label="Extra context">
                  <Textarea rows={2} value={aiText.details} onChange={(e) => setAiText((p) => ({ ...p, details: e.target.value }))} data-testid="ai-text-details" />
                </Field>
                <Button onClick={generateText} disabled={aiText.loading} className="w-full rounded-full bg-[#1A1A1A] text-white hover:bg-[#D97757]" data-testid="ai-generate-text-btn">
                  {aiText.loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wand2 className="mr-2 h-4 w-4" />}
                  Generate copy
                </Button>
                <p className="mt-2 text-xs text-stone-500">
                  Writes a title, subtitle and message in <span className="font-medium text-stone-700">{currentLanguage.native}</span>, replacing the current text. Change the language on the Content tab.
                </p>
              </div>

            </TabsContent>
          </Tabs>
          )}
        </aside>

        {/* RIGHT — preview */}
        <main id="editor-preview" className="flex scroll-mt-4 flex-col items-center">
          <div className="mb-6 flex w-full flex-wrap items-center justify-between gap-2">
            <span className="chip-label">{isPremium ? "Live preview · phone view" : "Live preview · click a photo to select"}</span>
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => save(true)} className="rounded-full" data-testid="editor-save-btn">
                <Save className="mr-1.5 h-4 w-4" /> Save
              </Button>
              <Button variant="ghost" size="sm" onClick={previewAsGuest} className="rounded-full" data-testid="editor-guest-preview-btn">
                <Eye className="mr-1.5 h-4 w-4" /> Preview as guest
              </Button>
              <Button size="sm" onClick={openShare} className="rounded-full bg-[#D97757] text-white hover:bg-[#B85C3E]" data-testid="editor-share-btn">
                <Share2 className="mr-1.5 h-4 w-4" /> Share
              </Button>
              {isPremium ? (
                <>
                  <Button variant="ghost" size="sm" onClick={() => setPreviewKey((k) => k + 1)} className="rounded-full">
                    <RotateCcw className="mr-1.5 h-4 w-4" /> Replay opening
                  </Button>
                  {storyVideoSupported() && (
                    <Button size="sm" onClick={exportReel} className="rounded-full bg-[#1A1A1A] text-white hover:bg-[#D97757]" data-testid="premium-reel-btn">
                      <Clapperboard className="mr-1.5 h-4 w-4" /> Reel
                    </Button>
                  )}
                </>
              ) : (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button size="sm" className="rounded-full bg-[#1A1A1A] text-white hover:bg-[#D97757]" data-testid="editor-export-btn">
                    <Download className="mr-1.5 h-4 w-4" /> Export
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={exportPng} data-testid="export-png">Download PNG</DropdownMenuItem>
                  <DropdownMenuItem onClick={exportJpg} data-testid="export-jpg">Download JPG</DropdownMenuItem>
                  <DropdownMenuItem onClick={exportPdf} data-testid="export-pdf">Download PDF</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => exportStory("image")} data-testid="export-story-image">Story / Status image (9:16)</DropdownMenuItem>
                  {storyVideoSupported() && (
                    <>
                      <DropdownMenuItem onClick={() => exportStory("video")} data-testid="export-story-video">Story / Status video (9:16)</DropdownMenuItem>
                      <DropdownMenuItem onClick={exportReel} data-testid="export-reel">Instagram Reel · 30s with music</DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
              )}
            </div>
          </div>

          {isPremium ? (
            // Phone-sized frame; the site scrolls inside it.
            <div className="max-w-full rounded-[2.5rem] border-[10px] border-[#1A1A1A] bg-[#1A1A1A] shadow-2xl">
              <div className="relative h-[70vh] max-h-[760px] w-[390px] max-w-full overflow-y-auto rounded-[1.8rem] bg-white sm:h-[760px]">
                <PremiumSite key={previewKey} data={data} embedded shareLink={shareUrl(data.share_id)} />
              </div>
            </div>
          ) : (
          <div className="relative w-full max-w-[664px] overflow-hidden rounded-3xl bg-white/50 p-3 sm:p-8">
            <EffectsLayer effects={data.effects || []} contained />
            <ScaledBox width={600} height={800} className="mx-auto">
              <InviteCanvas
                ref={canvasRef}
                data={data}
                interactivePhotos
                selectedPhotoId={selectedPhotoId}
                onPhotoSelect={setSelectedPhotoId}
                onPhotoUpdate={updatePhoto}
              />
            </ScaledBox>
          </div>
          )}
        </main>
      </div>
      {reelProgress !== null && (
        <div className="fixed bottom-6 left-1/2 z-50 w-72 -translate-x-1/2 rounded-2xl bg-[#1A1A1A] p-4 text-white shadow-2xl" data-testid="reel-progress">
          <div className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2"><Clapperboard className="h-4 w-4 text-[#E8A27C]" /> Recording your Reel…</span>
            <span>{Math.round(reelProgress * 100)}%</span>
          </div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/15">
            <div className="h-full bg-[#E8A27C] transition-[width] duration-300" style={{ width: `${reelProgress * 100}%` }} />
          </div>
          <p className="mt-2 text-[11px] text-white/60">Keep this tab open — it takes about 30 seconds.</p>
        </div>
      )}
      <AccountGate reason={gate} onClose={() => setGate(null)} />
      <ShareDialog
        open={shareOpen}
        onOpenChange={setShareOpen}
        url={sharePreview?.url}
        imageFile={sharePreview?.file}
        title={data.title}
        invitationId={id}
        onPreview={previewAsGuest}
        onDownload={isPremium ? undefined : exportPng}
        onStory={isPremium ? undefined : exportStory}
        storyBusy={storyBusy}
        onReel={storyVideoSupported() ? exportReel : undefined}
        reelBusy={reelProgress !== null}
      />
      {/* Phones: undo/redo and a jump between the controls and the card. */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-2 border-t border-stone-200 bg-white/95 px-3 py-2 backdrop-blur lg:hidden" data-testid="editor-mobile-bar">
        <div className="flex gap-1">
          <Button type="button" variant="outline" size="sm" className="h-10 rounded-full px-3" onClick={undo} disabled={!canUndo} aria-label="Undo"><Undo2 className="h-4 w-4" /></Button>
          <Button type="button" variant="outline" size="sm" className="h-10 rounded-full px-3" onClick={redo} disabled={!canRedo} aria-label="Redo"><Redo2 className="h-4 w-4" /></Button>
        </div>
        <div className="flex gap-1.5">
          <Button type="button" variant="outline" size="sm" className="h-10 rounded-full" onClick={() => jump("editor-controls-top")} data-testid="editor-jump-edit">Edit</Button>
          <Button type="button" size="sm" className="h-10 rounded-full bg-[#1A1A1A] text-white" onClick={() => jump("editor-preview")} data-testid="editor-jump-card"><Eye className="mr-1.5 h-4 w-4" /> See card</Button>
        </div>
      </div>
    </div>
  );
}

// One-tap looks for the Design tab.
const FONT_PAIRS = [
  { id: "classic", label: "Classic", sample: "Priya & Rahul", heading: "'Cormorant Garamond', serif", body: "'Outfit', sans-serif" },
  { id: "royal", label: "Royal", sample: "PRIYA & RAHUL", heading: "'Cinzel', serif", body: "'Cormorant Garamond', serif" },
  { id: "script", label: "Romantic", sample: "Priya & Rahul", heading: "'Great Vibes', cursive", body: "'Cormorant Garamond', serif" },
  { id: "modern", label: "Modern", sample: "Priya & Rahul", heading: "'Playfair Display', serif", body: "'Outfit', sans-serif" },
  { id: "couture", label: "Couture", sample: "Priya & Rahul", heading: "'Bodoni Moda', serif", body: "'Outfit', sans-serif" },
  { id: "fashion", label: "Minimal", sample: "Priya & Rahul", heading: "'Italiana', serif", body: "'Outfit', sans-serif" },
];
const PALETTES = [
  { id: "gold", label: "Gold on ivory", accent: "#B8862E", text: "#3A2A1E" },
  { id: "maroon", label: "Maroon & gold", accent: "#C9A23F", text: "#5A0F1E" },
  { id: "rose", label: "Rose", accent: "#C2185B", text: "#4A1A2C" },
  { id: "emerald", label: "Emerald", accent: "#0F766E", text: "#11302B" },
  { id: "navy", label: "Navy & gold", accent: "#C9A23F", text: "#1F2D52" },
  { id: "white", label: "White on photo", accent: "#F3DC9B", text: "#FFFFFF" },
  { id: "ink", label: "Black & white", accent: "#1A1A1A", text: "#1A1A1A" },
];

// "2027-06-12" -> "Saturday, 12 June 2027"; "16:30" -> "4:30 PM"
function niceDate(v) {
  const [y, m, d] = (v || "").split("-").map(Number);
  if (!y || !m || !d) return "";
  const dt = new Date(y, m - 1, d);
  return `${dt.toLocaleDateString("en-GB", { weekday: "long" })}, ${d} ${dt.toLocaleDateString("en-GB", { month: "long" })} ${y}`;
}
function niceTime(v) {
  const [h, min] = (v || "").split(":").map(Number);
  if (Number.isNaN(h)) return "";
  return `${((h + 11) % 12) + 1}:${String(min || 0).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}
// A calendar / clock button that opens the browser's own picker.
function PickButton({ type, label, icon, onPick, testid }) {
  const ref = useRef(null);
  return (
    <div className="flex flex-col justify-end">
      <Button type="button" variant="outline" className="h-10 rounded-lg px-3" title={label} aria-label={label}
        onClick={() => { const el = ref.current; try { el.showPicker(); } catch { el.focus(); el.click(); } }} data-testid={testid}>
        {icon}
      </Button>
      <input ref={ref} type={type} className="sr-only" tabIndex={-1} aria-hidden onChange={(e) => e.target.value && onPick(e.target.value)} data-testid={`${testid}-input`} />
    </div>
  );
}

function TabHint({ children }) {
  return <p className="-mt-2 mb-1 text-xs text-stone-500">{children}</p>;
}

function posLabel(v, plus, minus) {
  const n = Math.round(Number(v) || 0);
  return n === 0 ? "centre" : `${Math.abs(n)} ${n > 0 ? plus : minus}`;
}

function GuestPreviewHint({ onPreview, what }) {
  return (
    <p className="mt-2 text-xs text-stone-500">
      {what} on the guest page.{" "}
      <button type="button" onClick={onPreview} className="underline hover:text-[#D97757]">Preview as guest</button>
    </p>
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

function ColorPicker({ value, onChange, testid }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex flex-wrap gap-1.5">
        {COLOR_SWATCHES.map((c) => (
          <button key={c} onClick={() => onChange(c)}
            className={`h-7 w-7 rounded-full border-2 smooth ${value === c ? "border-[#1A1A1A]" : "border-stone-200"}`}
            style={{ background: c }} aria-label={c} data-testid={`${testid}-swatch`} />
        ))}
      </div>
      <Input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="h-8 w-12 cursor-pointer rounded-md border border-stone-200 p-1" data-testid={`${testid}-input`} />
    </div>
  );
}

function safeName(name) { return (name || "invitation").replace(/[^a-z0-9]+/gi, "_").toLowerCase(); }
function downloadDataUrl(dataUrl, filename) {
  const a = document.createElement("a"); a.href = dataUrl; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
}
