// Premium website designs. "sacred" is the original Sacred Vows layout built
// into PremiumSite; each other design can replace any section and restyle the
// shared pieces through its CSS (scoped under .ps-design-<id>).
import temple from "./temple";

export const DESIGNS = { temple };

export const PREMIUM_DESIGNS = [
  { id: "sacred", label: "Sacred Vows", defaultTheme: "maroon" },
  { id: "temple", label: "Temple Heritage", defaultTheme: "kumkum" },
];
