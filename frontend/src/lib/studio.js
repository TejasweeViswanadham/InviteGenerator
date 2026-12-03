// InviteCraft studio: the design packages families can order, shared by the
// Order page and the Clients page. Set `price` (e.g. "₹1,499") to show it;
// left empty, the page says "Price on WhatsApp".
export const PACKAGES = [
  {
    id: "ready",
    name: "Ready design",
    price: "",
    blurb: "One of our designs, personalised for you.",
    features: ["Pick any design from Our work or Templates", "Your names, dates, venue and wording", "Card image + shareable link", "2 rounds of changes"],
  },
  {
    id: "website",
    name: "Premium website",
    price: "",
    popular: true,
    blurb: "A wedding website your guests open from WhatsApp.",
    features: ["Opening animation (temple doors, diya, curtain…)", "Every function, venue map and countdown", "RSVP + personal links: “Dear Lakshmi Aunty”", "Telugu · Tamil · Hindi · English"],
  },
  {
    id: "signature",
    name: "Signature",
    price: "",
    blurb: "Everything, designed just for you.",
    features: ["Custom monogram and colour palette", "Premium website + invite card", "Instagram / WhatsApp video Reel", "Save-the-date + printable QR card"],
  },
];

export const ORDER_FUNCTIONS = ["Engagement", "Haldi", "Mehendi", "Sangeet", "Wedding", "Reception", "Other"];
export const ORDER_LANGUAGES = ["English", "Telugu", "Tamil", "Hindi", "Bilingual"];

export const ORDER_STATUSES = [
  { id: "new", label: "New order" },
  { id: "talking", label: "Talking on WhatsApp" },
  { id: "designing", label: "Designing" },
  { id: "delivered", label: "Delivered" },
];

export const packageName = (id) => PACKAGES.find((p) => p.id === id)?.name || id;
