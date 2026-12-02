import { useNavigate } from "react-router-dom";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";
import { DRAFT_ID } from "@/lib/draft";

// Shown when a visitor designing a draft tries something that needs an
// account (share, download, uploads, AI…). Their design is already saved in
// the browser and moves to their account as soon as they sign up.
export default function AccountGate({ reason, onClose }) {
  const navigate = useNavigate();
  const go = (path) => {
    onClose();
    navigate(path, { state: { from: `/editor/${DRAFT_ID}` } });
  };
  return (
    <Dialog open={!!reason} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md rounded-2xl" data-testid="account-gate">
        <DialogHeader>
          <DialogTitle className="font-display text-3xl font-normal">Love it? Save it free.</DialogTitle>
          <DialogDescription className="text-sm text-stone-600">
            Create a free account to {reason}. Your design is kept exactly as it is.
          </DialogDescription>
        </DialogHeader>
        <ul className="my-2 space-y-2 text-sm text-stone-700">
          {[
            "Share on WhatsApp and collect RSVPs",
            "Download PNG, JPG or print-ready PDF",
            "Add your own photos, music and AI wording",
          ].map((t) => (
            <li key={t} className="flex items-start gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#D97757]" /> {t}
            </li>
          ))}
        </ul>
        <Button onClick={() => go("/register")} className="w-full rounded-full bg-[#1A1A1A] py-6 text-white hover:bg-[#D97757]" data-testid="account-gate-register">
          Create free account
        </Button>
        <button onClick={() => go("/login")} className="text-center text-sm text-stone-600 underline hover:text-[#D97757]" data-testid="account-gate-login">
          I already have an account
        </button>
      </DialogContent>
    </Dialog>
  );
}
