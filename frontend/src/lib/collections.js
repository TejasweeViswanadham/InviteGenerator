// Named design collections ("drops"), like the invite studios whose launch
// Reels get thousands of comments. Each groups premium templates under a name,
// a meaning and a mood; launch one as its own Reel ("Introducing MANDIR").
import { PREMIUM_TEMPLATES } from "@/lib/premium";

export const COLLECTIONS = [
  {
    id: "mandir", name: "Mandir", meaning: "temple",
    tagline: "Temple traditions in gold and kumkum",
    about: "Gopurams, gilded Tanjore frames, jasmine and brass lamps — for Kalyanams, Thirumanams and every wedding blessed in a temple's shadow.",
    colors: ["#8B1A1A", "#C9922E", "#F3D27A"],
    templates: ["premium-tanjore-kalyanam", "premium-temple-kumkum", "premium-temple-jasmine", "premium-temple-mango"],
  },
  {
    id: "rajwada", name: "Rajwada", meaning: "the royal court",
    tagline: "Palaces, jharokhas and royal seals",
    about: "Chhatri domes, firman scrolls sealed in wax and the grandeur of a Rajasthani palace wedding.",
    colors: ["#7A1428", "#C8A048", "#F0D58C"],
    templates: ["premium-royal-rajwada", "premium-sacred-maroon", "premium-sacred-emerald"],
  },
  {
    id: "sitara", name: "Sitara", meaning: "star",
    tagline: "Midnight, gold and starlight",
    about: "Dark, moody luxury — emerald noir, midnight navy and shimmering gold foil for evening weddings and black-tie receptions.",
    colors: ["#0A1713", "#123B30", "#D4AF5A"],
    templates: ["premium-midnight-emerald", "premium-palace-night"],
  },
  {
    id: "bagh", name: "Bagh", meaning: "garden",
    tagline: "Watercolour blooms and marigold garlands",
    about: "From pastel watercolour wreaths to swaying marigold garlands and rangoli colours — for garden ceremonies and joyful mehendis.",
    colors: ["#C77D8E", "#F59E0B", "#7E9C76"],
    templates: ["premium-marigold-mela", "premium-floral-blush", "premium-garden-lilac", "premium-sacred-rose"],
  },
  {
    id: "kahani", name: "Kahani", meaning: "story",
    tagline: "Your love story, beautifully told",
    about: "Film strips, polaroids, magazine covers and clean modern type — for couples who want their invite to feel like them.",
    colors: ["#9F1239", "#2B2B2B", "#D4A373"],
    templates: ["premium-lovestory-film", "premium-minimal-ink", "premium-editorial-vermilion"],
  },
  {
    id: "maison", name: "Maison", meaning: "house of couture",
    tagline: "One beautiful screen at a time",
    about: "Inspired by couture stationery: your names on a full photograph, a short letter, the date sealed in wax, each celebration on its own screen and a reply button always at hand. Clean, elegant and easy for every guest to read.",
    colors: ["#8E0F24", "#1C1C1C", "#1F2D52"],
    templates: ["premium-maison-rouge", "premium-maison-noir", "premium-maison-bleu"],
  },
  {
    id: "jaadu", name: "Jaadu", meaning: "magic",
    tagline: "Invites your guests play with",
    about: "Guests blow away glitter to raise the curtain, lift the bride's veil, shake their phone to ring temple bells, tilt to look around a 3D mandap or light sparklers with a swipe. Every one also works with a simple tap.",
    colors: ["#8B1028", "#D9B26A", "#12060A"],
    templates: ["premium-jaadu-ruby", "premium-jaadu-champagne", "premium-jaadu-blush", "premium-jaadu-sapphire", "premium-jaadu-ghunghat", "premium-jaadu-ghanti", "premium-jaadu-mandap", "premium-jaadu-phuljhadi"],
  },
];

export const collectionById = (id) => COLLECTIONS.find((c) => c.id === id);
export const collectionTemplates = (c) => (c?.templates || []).map((id) => PREMIUM_TEMPLATES.find((t) => t.id === id)).filter(Boolean);
export const collectionOfTemplate = (tplId) => COLLECTIONS.find((c) => c.templates.includes(tplId));
export const designName = (tpl) => (tpl?.name || "").split("·")[0].trim();
