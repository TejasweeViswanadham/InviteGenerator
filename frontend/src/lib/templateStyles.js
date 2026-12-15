// Design style of every template (Traditional, Royal, Floral, Modern,
// Minimalist, Playful) for the gallery's Style filter. Most come from what a
// template already says about itself; a few are picked by hand below.
export const DESIGN_STYLES = [
  { id: "traditional", label: "Traditional", swatch: "#B45309" },
  { id: "royal", label: "Royal", swatch: "#7A1428" },
  { id: "floral", label: "Floral", swatch: "#E8A0B4" },
  { id: "modern", label: "Modern", swatch: "#1F2D52" },
  { id: "minimal", label: "Minimalist", swatch: "#D6D3CD" },
  { id: "playful", label: "Playful", swatch: "#F59E0B" },
];

const BY_ID = {
  // royal
  "anniv-golden": "royal", "anniv-lux": "royal", "anniv-midnight": "royal", "anniv-ruby": "royal",
  "fn-reception-gold": "royal", "corp-gala": "royal", "st-frame-navy-reception": "royal", "st-monogram-ruby": "royal",
  // floral
  "wed-silk": "floral", "fn-engagement-roses": "floral", "anniv-lanterns": "floral", "house-plants": "floral",
  "cel-rose-wall-vows": "floral", "cel-blush-shower": "floral", "st-arch-rose-engagement": "floral",
  // minimalist
  "wed-classic": "minimal", "st-monogram-ivory": "minimal", "st-modern-save-date": "minimal", "baby-neutral": "minimal",
  "anniv-terracotta": "minimal", "pro-client-dinner": "minimal", "pro-bridal-showcase": "minimal", "corp-townhall": "minimal",
  "pro-album-reveal": "minimal",
  // modern
  "fn-sangeet-night": "modern", "st-monogram-sangeet": "modern", "anniv-sunset": "modern", "bday-adult": "modern",
  "house-key-tag": "modern", "house-sweet-home": "modern",
};

// Premium website designs.
const BY_DESIGN = {
  sacred: "traditional", temple: "traditional", tanjore: "traditional", jasmine: "traditional", marigold: "traditional",
  royal: "royal", palace: "royal", midnight: "royal",
  floral: "floral", garden: "floral",
  minimal: "minimal", maison: "minimal",
  editorial: "modern", lovestory: "modern", boho: "floral",
};

const TRADITIONS = /south indian|shiv|vishnu|lakshmi|ram|sita|nikah|north indian|kannadiga/i;

export function designStyleOf(t) {
  if (BY_ID[t.id]) return BY_ID[t.id];
  // Regional-language copies take their English original's style.
  const base = t.id.replace(/^(te|hi|ta)-/, "");
  if (base !== t.id && BY_ID[base]) return BY_ID[base];
  if (t.premium) return BY_DESIGN[t.design || t.data?.website?.design || "sacred"] || "traditional";
  if (TRADITIONS.test(t.style || "")) return "traditional";
  if (t.look === "playful") return "playful";
  if (t.look === "editorial") return "minimal";
  switch (t.event_type) {
    case "birthday":
    case "baby_shower":
      return "playful";
    case "corporate":
    case "graduation":
      return "modern";
    case "wedding":
    case "ceremony":
    case "festival":
    case "housewarming":
      return "traditional";
    default:
      return "modern";
  }
}

export const styleLabel = (id) => DESIGN_STYLES.find((s) => s.id === id)?.label || "";
