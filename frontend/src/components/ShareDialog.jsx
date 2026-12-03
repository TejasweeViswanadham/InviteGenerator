import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { ChevronDown, Clapperboard, Copy, Download, Eye, Instagram, Loader2, Mail, MessageCircle, Share2, UserRound, Users } from "lucide-react";
import { storyVideoSupported } from "@/lib/storyExport";
import { Textarea } from "@/components/ui/textarea";
import { personalLink } from "@/lib/templates";
import { trackEvent } from "@/lib/analytics";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

/**
 * Everything needed to send an invitation, in one place.
 * `url` is empty while the link preview is being prepared; `imageFile` is a
 * snapshot of the card, attached when sharing through the phone's share sheet.
 */
export default function ShareDialog({ open, onOpenChange, url, imageFile, title, invitationId, onPreview, onDownload, onStory, storyBusy, onReel, reelBusy }) {
  const ready = Boolean(url);
  const text = `You're invited! ${title ? `${title} — ` : ""}${url}`;
  const [imageSrc, setImageSrc] = useState("");
  useEffect(() => {
    if (!imageFile) { setImageSrc(""); return undefined; }
    const src = URL.createObjectURL(imageFile);
    setImageSrc(src);
    return () => URL.revokeObjectURL(src);
  }, [imageFile]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      trackEvent("invitation_share", { share_method: "copy" });
      toast.success("Link copied — paste it anywhere");
    } catch {
      window.prompt("Copy this link:", url);
    }
  };
  const more = async () => {
    try {
      // With a file attached many apps drop `url`, so the link goes in the text.
      if (imageFile && navigator.canShare?.({ files: [imageFile] })) {
        await navigator.share({ files: [imageFile], title: title || "Invitation", text });
      } else {
        await navigator.share({ title: title || "Invitation", text: "You're invited!", url });
      }
      trackEvent("invitation_share", { share_method: "more_apps" });
    } catch {
      return;
    }
  };
  const disabled = ready ? "" : "pointer-events-none opacity-50";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] max-w-md overflow-y-auto rounded-2xl">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">Share your invitation</DialogTitle>
          <DialogDescription>Your latest changes are saved. Guests open this link on any phone or computer.</DialogDescription>
        </DialogHeader>

        {imageSrc && (
          <div className="flex items-center gap-3 rounded-xl border border-stone-200 p-2">
            <img src={imageSrc} alt="" className="h-16 w-12 rounded object-cover" />
            <p className="text-xs text-stone-500">This picture shows with your link in WhatsApp and other apps.</p>
          </div>
        )}

        <div className="flex gap-2">
          <Input value={ready ? url : "Preparing link preview…"} readOnly onFocus={(e) => e.target.select()} className="rounded-full text-xs" data-testid="share-dialog-url" />
          <Button onClick={copy} disabled={!ready} className="shrink-0 rounded-full bg-[#1A1A1A] text-white hover:bg-[#D97757]" data-testid="share-dialog-copy">
            {ready ? <Copy className="mr-1.5 h-4 w-4" /> : <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />} Copy
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <a href={`https://wa.me/?text=${encodeURIComponent(text)}`} onClick={() => trackEvent("invitation_share", { share_method: "whatsapp" })} target="_blank" rel="noreferrer"
            className={`flex items-center justify-center gap-2 rounded-full border border-[#25D366] py-2.5 text-sm text-[#128C7E] hover:bg-[#25D366]/10 ${disabled}`}>
            <MessageCircle className="h-4 w-4" /> WhatsApp
          </a>
          <a href={`mailto:?subject=${encodeURIComponent(title ? `Invitation: ${title}` : "You're invited")}&body=${encodeURIComponent(text)}`} onClick={() => trackEvent("invitation_share", { share_method: "email" })}
            className={`flex items-center justify-center gap-2 rounded-full border border-stone-200 py-2.5 text-sm hover:border-stone-400 ${disabled}`}>
            <Mail className="h-4 w-4" /> Email
          </a>
          <button onClick={onPreview} className="flex items-center justify-center gap-2 rounded-full border border-stone-200 py-2.5 text-sm hover:border-stone-400">
            <Eye className="h-4 w-4" /> See it as a guest
          </button>
          {typeof navigator !== "undefined" && navigator.share ? (
            <button onClick={more} disabled={!ready} className="flex disabled:opacity-50 items-center justify-center gap-2 rounded-full border border-stone-200 py-2.5 text-sm hover:border-stone-400">
              <Share2 className="h-4 w-4" /> More apps
            </button>
          ) : onDownload ? (
            <button onClick={onDownload} className="flex items-center justify-center gap-2 rounded-full border border-stone-200 py-2.5 text-sm hover:border-stone-400">
              <Download className="h-4 w-4" /> Download image
            </button>
          ) : null}
        </div>

        {(onStory || onReel) && <StoryExports onStory={onStory} busy={storyBusy} onReel={onReel} reelBusy={reelBusy} />}

        <PersonalLinks url={url} title={title} ready={ready} />

        <Link to={`/invite/${invitationId}/guests`}
          className="flex items-center gap-3 rounded-xl border border-stone-200 bg-stone-50 p-3 text-sm hover:border-[#D97757]">
          <Users className="h-5 w-5 text-[#D97757]" />
          <span>
            <span className="block font-medium">Guest list &amp; RSVPs</span>
            <span className="text-xs text-stone-500">Add guests, email invites and see who's coming</span>
          </span>
        </Link>
      </DialogContent>
    </Dialog>
  );
}

// One link per guest: the invite opens with "Dear <name>". Hosts paste names
// (one per line) and send each guest their own link.
function PersonalLinks({ url, title, ready }) {
  const [open, setOpen] = useState(false);
  const [names, setNames] = useState("");
  const list = [...new Set(names.split("\n").map((n) => n.split(/\s+/).filter(Boolean).join(" ")).filter(Boolean))].slice(0, 300);
  const message = (name) => `Dear ${name}, you're invited! ${title ? `${title} — ` : ""}${personalLink(url, name)}`;
  const copy = async (text, note) => {
    try { await navigator.clipboard.writeText(text); toast.success(note); } catch { window.prompt("Copy:", text); }
  };
  return (
    <div className="rounded-xl border border-stone-200" data-testid="personal-links">
      <button onClick={() => setOpen((o) => !o)} className="flex w-full items-center gap-3 p-3 text-left text-sm">
        <UserRound className="h-5 w-5 text-[#D97757]" />
        <span className="flex-1">
          <span className="block font-medium">Personal links for each guest</span>
          <span className="text-xs text-stone-500">The invite opens with “Dear Ravi Uncle &amp; family”</span>
        </span>
        <ChevronDown className={`h-4 w-4 text-stone-400 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="space-y-3 border-t border-stone-200 p-3">
          <Textarea
            rows={4}
            value={names}
            onChange={(e) => setNames(e.target.value)}
            placeholder={"One name per line, e.g.\nRavi Uncle & family\nPriya Akka\nThe Sharma family"}
            className="text-sm"
            data-testid="personal-links-names"
          />
          {list.length > 0 && (
            <>
              <div className="max-h-56 space-y-1.5 overflow-y-auto pr-1">
                {list.map((name) => (
                  <div key={name} className="flex items-center gap-2 rounded-lg bg-stone-50 px-2.5 py-1.5" data-testid="personal-link-row">
                    <span className="min-w-0 flex-1 truncate text-sm">{name}</span>
                    <button disabled={!ready} onClick={() => copy(personalLink(url, name), `Link for ${name} copied`)}
                      className="rounded-full p-1.5 text-stone-500 hover:bg-white hover:text-[#D97757] disabled:opacity-40" aria-label={`Copy link for ${name}`}>
                      <Copy className="h-4 w-4" />
                    </button>
                    <a href={`https://wa.me/?text=${encodeURIComponent(message(name))}`} target="_blank" rel="noreferrer"
                      className={`rounded-full p-1.5 text-[#128C7E] hover:bg-white ${ready ? "" : "pointer-events-none opacity-40"}`} aria-label={`Send to ${name} on WhatsApp`}>
                      <MessageCircle className="h-4 w-4" />
                    </a>
                  </div>
                ))}
              </div>
              <Button variant="outline" disabled={!ready} className="w-full rounded-full text-xs"
                onClick={() => copy(list.map((n) => `${n}: ${personalLink(url, n)}`).join("\n"), `${list.length} links copied`)}>
                <Copy className="mr-1.5 h-3.5 w-3.5" /> Copy all {list.length} links
              </Button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

// Vertical 9:16 versions for Instagram Stories and WhatsApp Status.
function StoryExports({ onStory, busy, onReel, reelBusy }) {
  const btn = "flex items-center justify-center gap-2 rounded-full border border-stone-200 bg-white py-2 text-xs hover:border-[#D97757] disabled:opacity-50";
  return (
    <div className="rounded-xl border border-stone-200 bg-gradient-to-br from-[#FDF2EC] to-white p-3" data-testid="story-exports">
      <div className="flex items-center gap-2 text-sm font-medium">
        <Instagram className="h-4 w-4 text-[#D97757]" /> Instagram Story &amp; WhatsApp Status
      </div>
      <p className="mt-0.5 text-xs text-stone-500">Download a 9:16 Story, Status or 30-second Reel, post it, then add your link with the link sticker.</p>
      <div className="mt-2.5 grid grid-cols-2 gap-2">
        {onStory && (
          <button onClick={() => onStory("image")} disabled={!!busy} className={btn} data-testid="share-story-image">
            {busy === "image" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />} Story image
          </button>
        )}
        {onStory && storyVideoSupported() && (
          <button onClick={() => onStory("video")} disabled={!!busy} className={btn} data-testid="share-story-video">
            {busy === "video" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Clapperboard className="h-3.5 w-3.5" />} Story video
          </button>
        )}
        {onReel && (
          <button onClick={onReel} disabled={reelBusy} className={`${btn} col-span-2 border-[#D97757] text-[#B85C3E]`} data-testid="share-reel">
            {reelBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Instagram className="h-3.5 w-3.5" />} Instagram Reel · 30s with music
          </button>
        )}
      </div>
    </div>
  );
}
