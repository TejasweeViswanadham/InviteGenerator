// Small helpers shared by the premium site and its designs.

// Traditional honorifics written before names on Indian invitations.
const HONORIFICS = /^(chi|la|sow|sou|kum|selvi|thiru|thiruvalar|tmt|sri|shri|smt|sau|dr|mr|mrs|ms|miss|rajkumari|rajkumar|kunwar|kanwar|kunwarani|thakur|maharaj|maharani|baisa)\.?$/i;

// "Chi. La. Sow. Sravani Rao" -> "Sravani"
export const firstName = (n) => {
  const words = (n || "").trim().split(/\s+/).filter(Boolean);
  return words.find((w) => !HONORIFICS.test(w)) || words[0] || "";
};

export function parseWhen(s) {
  if (!s) return null;
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function shortDate(s) {
  const d = parseWhen(s);
  if (!d) return "";
  const p = (n) => String(n).padStart(2, "0");
  return `${p(d.getDate())} · ${p(d.getMonth() + 1)} · ${d.getFullYear()}`;
}

export function placeShort(w) {
  const addr = w.venue?.address || "";
  const parts = addr.split(",").map((x) => x.trim()).filter(Boolean);
  // "Tirumala, Andhra Pradesh 517504" -> "TIRUMALA"; fall back to the venue name.
  return (parts[parts.length >= 2 ? parts.length - 2 : 0] || w.venue?.name || "").replace(/\d+/g, "").trim();
}
