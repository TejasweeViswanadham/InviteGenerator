// Premium website designs. "sacred" is the original Sacred Vows layout built
// into PremiumSite; each other design can replace any section and restyle the
// shared pieces through its CSS (scoped under .ps-design-<id>).
import temple from "./temple";
import royal from "./royal";
import floral from "./floral";
import minimal from "./minimal";

export const DESIGNS = { temple, royal, floral, minimal };

export const PREMIUM_DESIGNS = [
  { id: "sacred", label: "Sacred Vows", defaultTheme: "maroon" },
  { id: "temple", label: "Temple Heritage", defaultTheme: "kumkum" },
  { id: "royal", label: "Royal Palace", defaultTheme: "rajwada" },
  { id: "floral", label: "Floral Watercolour", defaultTheme: "blush" },
  { id: "minimal", label: "Modern Minimal", defaultTheme: "ink" },
];
