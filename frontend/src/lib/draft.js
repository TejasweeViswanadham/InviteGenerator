// Guest drafts: visitors can design an invite before creating an account.
// The draft lives in this browser's localStorage until they sign up, then it
// is saved to their account ("claimed") and becomes a normal invitation.
import api from "./api";

const KEY = "ic_draft";
export const DRAFT_ID = "draft";

// Mirrors the backend's InvitationBase defaults so the editor has every field.
const DEFAULTS = {
  title: "Untitled Invitation",
  event_type: "wedding",
  subtitle: "",
  hosts: "",
  date_text: "",
  time_text: "",
  venue: "",
  rsvp: "",
  message: "",
  background_url: "",
  background_data: "",
  accent_color: "#D97757",
  text_color: "#1A1A1A",
  heading_font: "'Cormorant Garamond', serif",
  body_font: "'Outfit', sans-serif",
  overlay_opacity: 0.35,
  photos: [],
  envelope_style: "none",
  effects: [],
  music_url: "",
  music_label: "",
  scratch_reveal: false,
  video_url: "",
  text_offset: 0,
  text_x: 0,
  layout: "card",
  theme: "",
  website: {},
  language: "en",
  occasion: "",
  card_style: "classic",
  panel_color: "#FFFDF8",
  panel_opacity: 0.9,
  panel_text_color: "#3A2A1E",
};

const SERVER_FIELDS = ["id", "user_id", "share_id", "created_at", "updated_at", "preview_image", "preview_version"];

export function isSignedIn() {
  return !!localStorage.getItem("ic_token");
}

export function startDraft(fields) {
  const draft = { ...DEFAULTS, ...fields, id: DRAFT_ID };
  saveDraft(draft);
  return draft;
}

export function getDraft() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...DEFAULTS, ...JSON.parse(raw), id: DRAFT_ID } : null;
  } catch {
    return null;
  }
}

export function saveDraft(data) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
    return true;
  } catch {
    return false; // storage full or disabled — the editor still works in memory
  }
}

export function clearDraft() {
  localStorage.removeItem(KEY);
}

// Saves the browser draft to the signed-in user's account. Returns the new id.
export async function claimDraft() {
  const draft = getDraft();
  if (!draft) return null;
  const payload = { ...draft };
  SERVER_FIELDS.forEach((k) => delete payload[k]);
  const { data } = await api.post("/invitations", payload);
  clearDraft();
  return data.id;
}
