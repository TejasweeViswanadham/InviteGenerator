import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Nav from "@/components/Nav";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { appBasePath } from "@/lib/appPath";
import { ORDER_STATUSES, packageName } from "@/lib/studio";
import { ArrowLeft, Archive, Briefcase, Copy, ExternalLink, MessageCircle, Plus, Users, X } from "lucide-react";

export default function Workspaces() {
  const [workspaces, setWorkspaces] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ name: "", client_name: "", client_email: "", notes: "" });

  const load = async () => {
    setLoading(true);
    try {
      const [workspaceRes, invitationRes] = await Promise.all([api.get("/workspaces"), api.get("/invitations")]);
      setWorkspaces(workspaceRes.data);
      setInvitations(invitationRes.data);
    } catch {
      toast.error("Could not load client workspaces");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const create = async (event) => {
    event.preventDefault();
    setCreating(true);
    try {
      await api.post("/workspaces", form);
      setForm({ name: "", client_name: "", client_email: "", notes: "" });
      toast.success("Client workspace created");
      load();
    } catch (error) {
      toast.error(error?.response?.data?.detail || "Could not create workspace");
    } finally {
      setCreating(false);
    }
  };

  const attach = async (workspaceId, invitationId) => {
    if (!invitationId) return;
    try {
      await api.post(`/workspaces/${workspaceId}/invitations/${invitationId}`);
      toast.success("Invitation added to workspace");
      load();
    } catch (error) {
      toast.error(error?.response?.data?.detail || "Could not add invitation");
    }
  };

  const detach = async (workspaceId, invitationId) => {
    try {
      await api.delete(`/workspaces/${workspaceId}/invitations/${invitationId}`);
      load();
    } catch (error) {
      toast.error(error?.response?.data?.detail || "Could not remove invitation");
    }
  };

  const archive = async (workspace) => {
    if (!window.confirm(`Archive "${workspace.name}"? Its review link will stop working.`)) return;
    try {
      await api.delete(`/workspaces/${workspace.id}`);
      toast.success("Workspace archived");
      load();
    } catch (error) {
      toast.error(error?.response?.data?.detail || "Could not archive workspace");
    }
  };

  const setStatus = async (workspaceId, status) => {
    try {
      await api.patch(`/workspaces/${workspaceId}/order-status`, { status });
      setWorkspaces((list) => list.map((w) => (w.id === workspaceId ? { ...w, order: { ...w.order, status } } : w)));
    } catch (error) {
      toast.error(error?.response?.data?.detail || "Could not update the order");
    }
  };

  const reviewUrl = (token) => `${window.location.origin}${appBasePath()}/client-review/${token}`;
  const copyReview = async (token) => {
    const url = reviewUrl(token);
    try { await navigator.clipboard.writeText(url); toast.success("Client review link copied"); } catch { window.prompt("Copy this review link:", url); }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6]">
      <Nav />
      <main className="mx-auto max-w-7xl px-6 py-10 sm:px-10 sm:py-16">
        <Link to="/dashboard" className="inline-flex items-center gap-2 text-sm text-stone-500 hover:text-[#D97757]"><ArrowLeft className="h-4 w-4" /> Back to studio</Link>
        <div className="mt-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><span className="chip-label">Professional studio</span><h1 className="font-display mt-2 text-5xl">Client workspaces</h1><p className="mt-2 max-w-xl text-sm leading-relaxed text-stone-600">Keep each family’s invitations together and send a clean review link before publishing.</p></div><div className="inline-flex items-center gap-2 rounded-full bg-[#FBEEE1] px-4 py-2 text-xs text-[#B85C3E]"><Briefcase className="h-4 w-4" /> Client-ready workflow</div></div>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-[360px_minmax(0,1fr)] lg:items-start">
          <form onSubmit={create} className="rounded-2xl border border-stone-200 bg-white p-6" data-testid="workspace-create-form">
            <div className="flex items-center gap-2"><Users className="h-5 w-5 text-[#D97757]" /><h2 className="font-display text-2xl">New client</h2></div>
            <div className="mt-5 space-y-4">
              <div><Label className="chip-label">Workspace name</Label><Input className="mt-2 rounded-xl" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Meera & Arvind wedding" required data-testid="workspace-name" /></div>
              <div><Label className="chip-label">Client name</Label><Input className="mt-2 rounded-xl" value={form.client_name} onChange={(e) => setForm({ ...form, client_name: e.target.value })} placeholder="Meera Sharma" required data-testid="workspace-client-name" /></div>
              <div><Label className="chip-label">Client email (optional)</Label><Input type="email" className="mt-2 rounded-xl" value={form.client_email} onChange={(e) => setForm({ ...form, client_email: e.target.value })} placeholder="meera@example.com" data-testid="workspace-client-email" /></div>
              <div><Label className="chip-label">Notes</Label><Textarea className="mt-2 rounded-xl" rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Color preferences, family contacts, print deadline…" /></div>
              <Button type="submit" disabled={creating} className="w-full rounded-full bg-[#1A1A1A] py-5 text-white hover:bg-[#D97757]" data-testid="workspace-create-btn"><Plus className="mr-2 h-4 w-4" /> {creating ? "Creating…" : "Create workspace"}</Button>
            </div>
          </form>

          <section className="space-y-5">
            {loading ? <p className="text-sm text-stone-500">Loading workspaces…</p> : workspaces.length === 0 ? <div className="rounded-2xl border border-dashed border-stone-300 bg-white/50 p-12 text-center"><span className="chip-label">Ready for your first client</span><p className="mt-3 text-sm text-stone-600">Create a workspace, then attach one of your invitations for review.</p></div> : workspaces.map((workspace) => <WorkspaceCard key={workspace.id} workspace={workspace} invitations={invitations} onAttach={attach} onDetach={detach} onArchive={archive} onStatus={setStatus} reviewUrl={reviewUrl} onCopy={copyReview} />)}
          </section>
        </div>
      </main>
    </div>
  );
}

function WorkspaceCard({ workspace, invitations, onAttach, onDetach, onArchive, onStatus, reviewUrl, onCopy }) {
  const attached = new Set(workspace.invitation_ids || []);
  // Newest feedback first (the API returns it that way); keep the latest per invitation.
  const latest = {};
  for (const f of workspace.feedback || []) if (!latest[f.invitation_id]) latest[f.invitation_id] = f;
  const available = invitations.filter((item) => !attached.has(item.id));
  return (
    <article className="rounded-2xl border border-stone-200 bg-white p-6" data-testid={`workspace-card-${workspace.id}`}>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start"><div><span className="chip-label">{workspace.client_name}</span><h2 className="font-display mt-1 text-3xl">{workspace.name}</h2>{workspace.notes && <p className="mt-2 max-w-2xl text-sm text-stone-600">{workspace.notes}</p>}</div><div className="flex gap-2"><button type="button" onClick={() => onCopy(workspace.review_token)} className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 px-3 py-2 text-xs hover:border-[#D97757]"><Copy className="h-3.5 w-3.5" /> Copy review link</button><a href={reviewUrl(workspace.review_token)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 px-3 py-2 text-xs hover:border-[#D97757]"><ExternalLink className="h-3.5 w-3.5" /> Preview</a><button type="button" onClick={() => onArchive(workspace)} title="Archive workspace" className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 px-3 py-2 text-xs text-stone-500 hover:border-[#D97757]" data-testid="workspace-archive-btn"><Archive className="h-3.5 w-3.5" /></button></div></div>
      {workspace.order && <OrderDetails workspace={workspace} onStatus={onStatus} />}<div className="mt-5 border-t border-stone-200 pt-5"><div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><span className="chip-label">Attached invitations · {attached.size}</span>{available.length > 0 && <select defaultValue="" onChange={(event) => onAttach(workspace.id, event.target.value)} className="rounded-full border border-stone-200 bg-white px-3 py-2 text-xs text-stone-700" aria-label="Attach invitation"><option value="">Attach an invitation…</option>{available.map((item) => <option key={item.id} value={item.id}>{item.title || "Untitled invitation"}</option>)}</select>}</div>{attached.size === 0 ? <p className="mt-3 text-sm text-stone-500">No invitations attached yet.</p> : <div className="mt-3 grid gap-2 sm:grid-cols-2">{invitations.filter((item) => attached.has(item.id)).map((item) => { const fb = latest[item.id]; return <div key={item.id} className="relative rounded-xl border border-stone-200 px-4 py-3 text-sm hover:border-[#D97757]" data-testid="workspace-invite"><Link to={`/editor/${item.id}`} className="block pr-6"><span className="block font-medium">{item.title || "Untitled invitation"}</span><span className="text-xs text-stone-500">Continue editing</span></Link>{fb ? <div className={`mt-2 rounded-lg px-2.5 py-1.5 text-xs ${fb.status === "approved" ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-900"}`} data-testid="workspace-feedback">{fb.status === "approved" ? "✓ Approved" : "Changes requested"}{fb.name ? ` · ${fb.name}` : ""}{fb.comment && <span className="mt-0.5 block opacity-80">“{fb.comment}”</span>}</div> : <div className="mt-2 text-xs text-stone-400">Awaiting client review</div>}<button type="button" onClick={() => onDetach(workspace.id, item.id)} title="Remove from workspace" className="absolute right-2 top-2 rounded-full p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700"><X className="h-3.5 w-3.5" /></button></div>; })}</div>}</div>
    </article>
  );
}

// A design order sent from the public Order page.
function OrderDetails({ workspace, onStatus }) {
  const o = workspace.order;
  const first = (workspace.client_name || "").split(/[ &]/)[0];
  const hello = `Hi ${first}! Thank you for your InviteCraft request (ref ${o.reference}). Shall we talk about your invite?`;
  const rows = [
    ["Package", packageName(o.package)],
    ["Date", o.date],
    ["Functions", (o.functions || []).join(", ")],
    ["Language", o.language],
    ["City", o.city],
    ["Style", o.style_label || o.style],
  ].filter(([, v]) => v);
  return (
    <div className={`mt-5 rounded-xl border p-4 ${o.status === "new" ? "border-[#D97757] bg-[#FBEEE1]/60" : "border-stone-200 bg-stone-50"}`} data-testid="workspace-order">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="chip-label">Order · ref {o.reference}</span>
        <select value={o.status} onChange={(e) => onStatus(workspace.id, e.target.value)} className="rounded-full border border-stone-200 bg-white px-3 py-1.5 text-xs" aria-label="Order status" data-testid="workspace-order-status">
          {ORDER_STATUSES.map((st) => <option key={st.id} value={st.id}>{st.label}</option>)}
        </select>
      </div>
      <dl className="mt-3 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
        {rows.map(([k, v]) => <div key={k} className="flex gap-2"><dt className="w-20 shrink-0 text-stone-500">{k}</dt><dd className="text-stone-800">{v}</dd></div>)}
      </dl>
      {o.notes && <p className="mt-2 whitespace-pre-line text-sm text-stone-700">“{o.notes}”</p>}
      <a href={`https://wa.me/${o.whatsapp}?text=${encodeURIComponent(hello)}`} target="_blank" rel="noreferrer"
        className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-4 py-2 text-xs font-medium text-white hover:bg-[#1DA851]" data-testid="workspace-order-whatsapp">
        <MessageCircle className="h-3.5 w-3.5" /> WhatsApp +{o.whatsapp}
      </a>
    </div>
  );
}
