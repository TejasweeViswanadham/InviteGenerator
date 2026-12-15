// Premium website designs. "sacred" is the original Sacred Vows layout built
// into PremiumSite; each other design can replace any section and restyle the
// shared pieces through its CSS (scoped under .ps-design-<id>).
import temple from "./temple";
import royal from "./royal";
import floral from "./floral";
import minimal from "./minimal";
import { garden, palace, editorial, jasmine, boho } from "./collection";
import { midnight, marigold, tanjore, lovestory } from "./batch2";
import maison from "./maison";

export const DESIGNS = { temple, royal, floral, minimal, garden, palace, editorial, jasmine, boho, midnight, marigold, tanjore, lovestory, maison };

export const PREMIUM_DESIGNS = [
  { id: "maison", label: "Maison (one screen at a time)", defaultTheme: "rouge" },
  { id: "midnight", label: "Midnight Gold", defaultTheme: "emeraldnoir" },
  { id: "marigold", label: "Marigold Mela", defaultTheme: "marigold" },
  { id: "tanjore", label: "Tanjore Gold", defaultTheme: "tanjore" },
  { id: "lovestory", label: "Love Story", defaultTheme: "film" },
  { id: "sacred", label: "Sacred Vows", defaultTheme: "maroon" },
  { id: "temple", label: "Temple Heritage", defaultTheme: "kumkum" },
  { id: "royal", label: "Royal Palace", defaultTheme: "rajwada" },
  { id: "floral", label: "Floral Watercolour", defaultTheme: "blush" },
  { id: "minimal", label: "Modern Minimal", defaultTheme: "ink" },
  { id: "garden", label: "Watercolour Garden", defaultTheme: "garden" },
  { id: "palace", label: "Palace Night", defaultTheme: "palacenight" },
  { id: "editorial", label: "Editorial", defaultTheme: "editorial" },
  { id: "jasmine", label: "Temple Jasmine & Brass", defaultTheme: "jasmine" },
  // { id: "boho", label: "Boho Terracotta", defaultTheme: "terracotta" }, — hidden until boho-hero.jpg is added
];
