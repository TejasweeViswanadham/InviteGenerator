import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api, { errorMessage } from "@/lib/api";
import InviteCanvas from "@/components/InviteCanvas";
import ScaledBox from "@/components/ScaledBox";
import PremiumSite from "@/components/premium/PremiumSite";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { CheckCircle2, Loader2, MessageSquareText } from "lucide-react";

// Public page a planner sends to their client: every invitation in the
// workspace, each with "Approve" / "Request changes".
export default function ClientReview() {
  const { token } = useParams();
  const [state, setState] = useState({ loading: true, error: "", data: null });
  const [name, setName] = useState("");

  useEffect(() => {
    let alive = true;
    api.get(`/client-review/${token}`)
      .then(({ data }) => alive && setState({ loading: false, error: "", data }))
      .catch((err) => alive && setState({
        loading: false,
        error: err?.response?.status === 404 ? "This review link is no longer active." : "Could not load the review. Please try again.",
        data: null,
      }));
    return () => { alive = false; };
  }, [token]);

  if (state.loading) {
    return <div className="flex min-h-screen items-center justify-center bg-[#FAF9F6] text-stone-500"><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Loading your review…</div>;
  }
  if (state.error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF9F6] px-6 text-center" data-testid="client-review-error">
        <h1 className="font-display text-4xl">Review unavailable</h1>
        <p className="mt-3 text-sm text-stone-600">{state.error}</p>
        <Link to="/" className="mt-6 text-sm text-[#D97757] underline">Go to InviteCraft</Link>
      </div>
    );
  }

  const { workspace, invitations, feedback } = state.data;
  return (
    <div className="min-h-screen bg-[#FAF9F6]" data-testid="client-review">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto max-w-5xl px-6 py-8 sm:px-10">
          <span className="chip-label">For review · {workspace.client_name}</span>
          <h1 className="font-display mt-2 text-4xl sm:text-5xl">{workspace.name}</h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-stone-600">
            Please look through each invitation below. Approve it if it's ready, or tell us what you'd like changed.
          </p>
          <div className="mt-5 max-w-xs">
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name (optional)" className="rounded-xl" data-testid="client-review-name" />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-12 px-6 py-10 sm:px-10">
        {invitations.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-stone-300 bg-white/50 p-12 text-center text-sm text-stone-600">Nothing to review yet — your designer will add invitations here soon.</p>
        ) : invitations.map((inv, i) => (
          <ReviewItem key={inv.id} index={i} inv={inv} token={token} reviewer={name} initial={feedback?.[inv.id]} />
        ))}
      </main>
      <footer className="pb-10 text-center text-xs text-stone-400">Made with InviteCraft</footer>
    </div>
  );
}

function ReviewItem({ inv, index, token, reviewer, initial }) {
  const [status, setStatus] = useState(initial || null);
  const [asking, setAsking] = useState(false);
  const [comment, setComment] = useState("");
  const [sending, setSending] = useState(false);

  const send = async (kind) => {
    if (kind === "changes" && !comment.trim()) { toast.error("Please describe the changes you'd like."); return; }
    setSending(true);
    try {
      const { data } = await api.post(`/client-review/${token}/feedback`, { invitation_id: inv.id, status: kind, comment: kind === "changes" ? comment : "", name: reviewer });
      setStatus(data);
      setAsking(false);
      setComment("");
      toast.success(kind === "approved" ? "Approved — thank you!" : "Thanks! Your notes were sent.");
    } catch (err) {
      toast.error(errorMessage(err, "Could not send. Please try again."));
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start" data-testid={`review-item-${inv.id}`}>
      <div className="flex min-w-0 justify-center">
        {inv.layout === "premium" ? (
          <div className="relative h-[720px] w-full max-w-[400px] overflow-y-auto overflow-x-hidden rounded-[28px] border border-stone-200 bg-white shadow-sm">
            <PremiumSite data={inv} embedded />
          </div>
        ) : (
          <div className="w-full max-w-[480px]">
            <ScaledBox width={600} height={800} className="mx-auto"><InviteCanvas data={inv} /></ScaledBox>
          </div>
        )}
      </div>
      <aside className="rounded-2xl border border-stone-200 bg-white p-6 lg:sticky lg:top-6">
        <span className="chip-label">Invitation {index + 1}</span>
        <h2 className="font-display mt-1 text-2xl">{inv.title || "Untitled invitation"}</h2>
        {status && (
          <div className={`mt-4 rounded-xl px-4 py-3 text-sm ${status.status === "approved" ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-900"}`} data-testid="review-status">
            {status.status === "approved" ? "✓ Approved" : "Changes requested"}
            {status.comment && <p className="mt-1 text-xs opacity-80">“{status.comment}”</p>}
          </div>
        )}
        {asking ? (
          <div className="mt-4 space-y-3">
            <Textarea rows={4} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="e.g. Please change the venue time to 7 PM and use a lighter pink." className="rounded-xl" data-testid="review-comment" />
            <div className="flex gap-2">
              <Button onClick={() => send("changes")} disabled={sending} className="flex-1 rounded-full bg-[#1A1A1A] text-white hover:bg-[#D97757]" data-testid="review-send-changes">Send notes</Button>
              <Button variant="outline" onClick={() => setAsking(false)} className="rounded-full">Cancel</Button>
            </div>
          </div>
        ) : (
          <div className="mt-5 grid gap-2">
            <Button onClick={() => send("approved")} disabled={sending} className="rounded-full bg-emerald-700 text-white hover:bg-emerald-800" data-testid="review-approve">
              <CheckCircle2 className="mr-2 h-4 w-4" /> Approve
            </Button>
            <Button variant="outline" onClick={() => setAsking(true)} disabled={sending} className="rounded-full" data-testid="review-request-changes">
              <MessageSquareText className="mr-2 h-4 w-4" /> Request changes
            </Button>
          </div>
        )}
      </aside>
    </section>
  );
}
