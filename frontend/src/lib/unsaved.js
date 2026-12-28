// Keeps editor changes the server hasn't accepted (server down, login expired)
// in this browser, so they can be put back when the invitation is next opened.
const key = (id) => `ic_unsaved_${id}`;

// Set by the server, never by the editor.
const NOT_EDITS = ["id", "user_id", "share_id", "created_at", "updated_at", "preview_image", "preview_version", "portfolio"];

export function keepUnsaved(id, data) {
  try {
    const edits = { ...data };
    NOT_EDITS.forEach((k) => delete edits[k]);
    localStorage.setItem(key(id), JSON.stringify({ at: Date.now(), edits }));
    return true;
  } catch {
    return false; // storage full or disabled
  }
}

export function readUnsaved(id) {
  try {
    const kept = JSON.parse(localStorage.getItem(key(id)) || "null");
    return kept?.edits ? kept : null;
  } catch {
    return null;
  }
}

export function clearUnsaved(id) {
  try { localStorage.removeItem(key(id)); } catch {}
}
