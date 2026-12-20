import { appAssetPath } from "@/lib/appPath";

// Premium wedding websites: one multi-section design ("Sacred Vows") in three
// colour themes. An invitation with `layout: "premium"` is rendered by
// components/premium/PremiumSite.jsx from its `website` object.

export const THEMES = {
  maroon: {
    label: "Maroon & Gold",
    primary: "#8E1B2C",
    primaryDark: "#5A0E1A",
    gold: "#C9A24A",
    goldLight: "#F2D488",
    paper: "#FAF3E6",
    ink: "#4A1D1F",
  },
  emerald: {
    label: "Emerald & Gold",
    primary: "#0F5A45",
    primaryDark: "#06372A",
    gold: "#C9A24A",
    goldLight: "#F2D488",
    paper: "#F3F4EC",
    ink: "#16352B",
  },
  rose: {
    label: "Rose Gold",
    primary: "#A04C64",
    primaryDark: "#64283A",
    gold: "#C99A7A",
    goldLight: "#F6D9C9",
    paper: "#FDF5F2",
    ink: "#4D2632",
  },
};

// Palettes made for the Temple Heritage design (usable with any design).
THEMES.kumkum = {
  label: "Kumkum & Gold",
  primary: "#8B1A1A",
  primaryDark: "#560E0E",
  gold: "#C9922E",
  goldLight: "#F3D27A",
  paper: "#FFF7E6",
  ink: "#4A2410",
};
THEMES.mango = {
  label: "Mango Leaf & Gold",
  primary: "#2F5D3A",
  primaryDark: "#1B3A24",
  gold: "#C9922E",
  goldLight: "#F3D27A",
  paper: "#FBF6E8",
  ink: "#243B26",
};

// Palettes for the Royal Palace, Floral Watercolour and Modern Minimal designs.
THEMES.rajwada = { label: "Rajwada Maroon & Gold", primary: "#7A1428", primaryDark: "#4A0A18", gold: "#C8A048", goldLight: "#F0D58C", paper: "#FBF3E4", ink: "#3E1420" };
THEMES.peacock = { label: "Peacock Teal & Gold", primary: "#0E5B63", primaryDark: "#073A40", gold: "#C8A048", goldLight: "#F0D58C", paper: "#F4F3EA", ink: "#14373B" };
THEMES.blush = { label: "Blush & Sage", primary: "#C77D8E", primaryDark: "#8E4A5C", gold: "#B89A72", goldLight: "#EFDCC4", paper: "#FFF9F6", ink: "#4B3238" };
THEMES.sage = { label: "Sage & Cream", primary: "#6E8B6A", primaryDark: "#435C42", gold: "#B89A72", goldLight: "#EADFC8", paper: "#FAF8F1", ink: "#2F3B2E" };
THEMES.ink = { label: "Ink & Stone", primary: "#2B2B2B", primaryDark: "#111111", gold: "#9C8A6E", goldLight: "#E4DACB", paper: "#FAFAF7", ink: "#1C1C1C" };
THEMES.sand = { label: "Sand & Terracotta", primary: "#B5654A", primaryDark: "#7A3C2A", gold: "#A8875F", goldLight: "#EBDCC6", paper: "#F7F1E8", ink: "#3A2A22" };

// Palettes for the Garden, Palace Night, Editorial, Jasmine and Boho designs.
THEMES.garden = { label: "Lilac & Peach", primary: "#A57FBF", primaryDark: "#6E4C8C", gold: "#C97C62", goldLight: "#FBE3D8", paper: "#FDFAF6", ink: "#4A3F55" };
THEMES.palacenight = { label: "Midnight Navy & Gold", primary: "#24346B", primaryDark: "#0B1230", gold: "#D4AF5A", goldLight: "#F3DC9B", paper: "#0E1636", ink: "#EDE3CC" };
THEMES.editorial = { label: "Newsprint & Vermilion", primary: "#B23A2E", primaryDark: "#1A1A1A", gold: "#8A8178", goldLight: "#EFE9E1", paper: "#F6F3EE", ink: "#141414" };
THEMES.jasmine = { label: "Brass, Leaf & Kumkum", primary: "#8A1F1F", primaryDark: "#5A1010", gold: "#C08A2E", goldLight: "#F5D88A", paper: "#FFF8E8", ink: "#3D2A12" };
THEMES.terracotta = { label: "Terracotta & Sand", primary: "#B9603F", primaryDark: "#6E3322", gold: "#C9A27A", goldLight: "#F2E2CC", paper: "#F6EEE4", ink: "#3B2A22" };

// Palettes for the showcase designs (batch 2); any design can use them.
THEMES.emeraldnoir = { label: "Emerald Noir & Gold", primary: "#123B30", primaryDark: "#06120E", gold: "#D4AF5A", goldLight: "#F3DC9B", paper: "#0A1713", ink: "#EDE6D3" };
THEMES.onyx = { label: "Onyx & Gold", primary: "#2A2A2A", primaryDark: "#0A0A0A", gold: "#CDA85C", goldLight: "#F0DCA0", paper: "#0E0E10", ink: "#EEE7D7" };
THEMES.marigold = { label: "Marigold & Rani Pink", primary: "#BE185D", primaryDark: "#7C1D12", gold: "#F59E0B", goldLight: "#FDE68A", paper: "#FFF7ED", ink: "#4A1C0B" };
THEMES.mehendi = { label: "Mehendi Green & Saffron", primary: "#3F6212", primaryDark: "#1A2E05", gold: "#EA580C", goldLight: "#FED7AA", paper: "#FBFDF2", ink: "#1F2A10" };
THEMES.tanjore = { label: "Tanjore Kumkum & Gold", primary: "#7A1F1F", primaryDark: "#4A0F12", gold: "#C9A23F", goldLight: "#F1D98A", paper: "#FBF3E2", ink: "#3B1D12" };
THEMES.tanjoregreen = { label: "Tanjore Emerald & Gold", primary: "#1F4D3A", primaryDark: "#0F2A1F", gold: "#C9A23F", goldLight: "#F1D98A", paper: "#F7F2E2", ink: "#22301F" };
THEMES.ruby = { label: "Ruby & Champagne", primary: "#9B1230", primaryDark: "#2C040D", gold: "#D9B26A", goldLight: "#F6E3B4", paper: "#22050B", ink: "#F5E9DC" };
THEMES.rouge = { label: "Rouge", primary: "#8E0F24", primaryDark: "#3A040D", gold: "#D9A6A0", goldLight: "#F7E9E5", paper: "#F7EEEA", ink: "#2B0A10" };
THEMES.noir = { label: "Noir & Champagne", primary: "#1C1C1C", primaryDark: "#0A0A0A", gold: "#C8B08A", goldLight: "#F1E9DC", paper: "#F3EFE8", ink: "#151515" };
THEMES.bleu = { label: "Bleu Nuit", primary: "#1F2D52", primaryDark: "#0C1430", gold: "#B9C6E4", goldLight: "#EEF1F8", paper: "#F2F4F8", ink: "#121A30" };
THEMES.champagne = { label: "Champagne & Black", primary: "#6B5530", primaryDark: "#15110A", gold: "#E3C98E", goldLight: "#F7EBCB", paper: "#120F09", ink: "#F2EAD8" };
THEMES.rosegold = { label: "Blush & Rose Gold", primary: "#9E4B5B", primaryDark: "#2B0F16", gold: "#E8B4A0", goldLight: "#F8E1D7", paper: "#1A0B10", ink: "#F5E6E0" };
THEMES.sapphire = { label: "Sapphire & Silver", primary: "#1F3A7A", primaryDark: "#070F26", gold: "#C9D3E8", goldLight: "#EEF2FA", paper: "#0A1228", ink: "#E9EEF8" };
THEMES.film = { label: "Rose & Cream", primary: "#9F1239", primaryDark: "#4C0519", gold: "#D4A373", goldLight: "#FAEDCD", paper: "#FEFAE0", ink: "#3A2E2A" };
THEMES.polaroid = { label: "Sage & Sand", primary: "#5F7A61", primaryDark: "#2F4231", gold: "#C9A27A", goldLight: "#EFE3CF", paper: "#FAF7F0", ink: "#2F3A30" };

export const themeOf = (key) => THEMES[key] || THEMES.maroon;

const ornate = (name) => appAssetPath(`/backgrounds/${name}.svg`);
const unsplash = (id, w = 900) => `https://images.unsplash.com/photo-${id}?w=${w}&q=80`;
// The site owner's illustrated wedding artwork (public/backgrounds/samples).
const art = (name) => appAssetPath(`/backgrounds/samples/${name}.jpg`);
export const ARTWORK = [
  { url: art("kalyanam"), label: "Srinivasa Kalyanam", focus: "center 82%" },
  { url: art("kolam"), label: "Kolam", focus: "center 60%" },
  { url: art("shiv-parvati-1"), label: "Shiv–Parvati (pink)", focus: "center 96%" },
  { url: art("shiv-parvati-2"), label: "Shiv–Parvati (peacocks)", focus: "center 80%" },
  { url: art("shiv-parvati-3"), label: "Sacred bond", focus: "center 72%" },
  { url: art("vishnu-lakshmi-1"), label: "Gaja Lakshmi", focus: "center 75%" },
  { url: art("vishnu-lakshmi-2"), label: "Vishnu–Lakshmi", focus: "center 82%" },
  { url: art("nikah"), label: "Nikah", focus: "center bottom" },
  { url: art("nikah-couple"), label: "Nikah (couple)", focus: "center 30%" },
  { url: art("shiv-parvati-1-couple"), label: "Shiv–Parvati (couple)", focus: "center 20%" },
];
const ART = Object.fromEntries(ARTWORK.map((a) => [a.label, a]));
const galleryOf = (...labels) => labels.map((l) => ART[l].url);

export const eventSlug = (value) => (value || "event").toString().toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "event";

export const WEDDING_WEEKEND_EVENTS = [
  { slug: "save-the-date", name: "Save the Date", date: "", time: "", venue: "", note: "The first announcement of your wedding weekend." },
  { slug: "haldi", name: "Haldi", date: "", time: "", venue: "", note: "A bright morning of turmeric, laughter and family." },
  { slug: "mehendi", name: "Mehendi", date: "", time: "", venue: "", note: "An evening of henna, music and togetherness." },
  { slug: "sangeet", name: "Sangeet", date: "", time: "", venue: "", note: "Come ready to celebrate with song and dance." },
  { slug: "wedding", name: "Wedding", date: "", time: "", venue: "", note: "The sacred ceremony and the beginning of forever." },
  { slug: "reception", name: "Reception", date: "", time: "", venue: "", note: "Dinner, dancing and a warm welcome for everyone." },
];


let eventSeq = 0;
export const newEvent = (patch = {}) => ({
  id: `ev${Date.now().toString(36)}${(eventSeq++).toString(36)}`,
  name: "New event",
  date: "",
  time: "",
  venue: "",
  note: "",
  ...patch,
});

// Shared card-level fields so dashboards / the classic editor still have sensible values.
const cardBase = (title, bg) => ({
  title,
  subtitle: "Wedding website",
  hosts: "",
  date_text: "",
  time_text: "",
  venue: "",
  rsvp: "",
  message: "",
  background_url: bg,
  accent_color: "#C9A24A",
  text_color: "#FAF9F6",
  heading_font: "'Cormorant Garamond', serif",
  body_font: "'Outfit', sans-serif",
  overlay_opacity: 0,
  layout: "premium",
});

export const PREMIUM_TEMPLATES = [
  {
    id: "premium-sacred-maroon",
    event_type: "wedding",
    premium: true,
    style: "Wedding website",
    name: "Sacred Vows · Maroon & Gold",
    theme: "maroon",
    data: {
      ...cardBase("Ananya & Karthik", ART["Srinivasa Kalyanam"].url),
      theme: "maroon",
      effects: ["petals"],
      website: {
        opener: "envelope",
        seal_symbol: "ॐ",
        invocation: "Shubha Vivaha Mahotsavam",
        hero_image: ART["Srinivasa Kalyanam"].url,
        hero_focus: ART["Srinivasa Kalyanam"].focus,
        blessing_line: "With the blessings of the Almighty and our elders, we joyfully invite you to the wedding of",
        bride: "Ananya Reddy",
        groom: "Karthik Varma",
        date_line: "Sunday · 14 · February · 2027",
        time_line: "Muhurtham · 9:30 AM to 10:30 AM",
        extra_line: "Meena Lagnam",
        place_line: "at the sacred hills of Tirumala",
        story_title: "A Sacred Union",
        story_quote: "Two souls, two families, one blessed journey.",
        story_text: "With hearts full of gratitude and joy, we humbly seek your gracious presence and blessings as Ananya and Karthik take their sacred vows.",
        reveal_events: true,
        events: [
          newEvent({ name: "Haldi & Pelli Kuturu", date: "Friday, 12 Feb 2027", time: "8:00 AM", venue: "Family residence, Tirupati", note: "Wear yellow!" }),
          newEvent({ name: "Mehendi & Sangeet", date: "Friday, 12 Feb 2027", time: "6:00 PM onwards", venue: "Hotel Bliss lawns, Tirupati", note: "Music, dance and henna." }),
          newEvent({ name: "Muhurtham", date: "Sunday, 14 Feb 2027", time: "9:30 – 10:30 AM", venue: "Sri Venkateswara Kalyana Vedika, Tirumala", note: "Breakfast 8:00 AM · Lunch 12:30 PM" }),
          newEvent({ name: "Reception", date: "Sunday, 14 Feb 2027", time: "7:00 PM onwards", venue: "Fortune Select Grand Ridge, Tirupati", note: "Dinner will be served." }),
        ],
        venue: {
          title: "Blessings at Tirumala",
          name: "Sri Venkateswara Kalyana Vedika",
          address: "Tirumala, Andhra Pradesh 517504",
          photo: unsplash("1582510003544-4d00b7f74220"),
          map_query: "Sri Venkateswara Kalyana Vedika, Tirumala",
        },
        countdown_at: "2027-02-14T09:30",
        gallery: galleryOf("Vishnu–Lakshmi", "Gaja Lakshmi", "Kolam", "Sacred bond", "Shiv–Parvati (peacocks)", "Shiv–Parvati (pink)"),
        blessings_text: "Your presence is our most cherished blessing. May your love and good wishes light the path of this new journey.",
        family: "With love, the Reddy & Varma families",
        closing: "Sri Venkateswara Prasannam",
      },
    },
  },
  {
    id: "premium-sacred-emerald",
    event_type: "wedding",
    premium: true,
    style: "Wedding website",
    name: "Sacred Vows · Emerald & Gold",
    theme: "emerald",
    data: {
      ...cardBase("Ayesha & Imran", ART.Nikah.url),
      theme: "emerald",
      effects: ["sparkles"],
      website: {
        opener: "doors",
        seal_symbol: "☪",
        invocation: "Bismillah ir-Rahman ir-Rahim",
        hero_image: ART["Nikah (couple)"].url,
        hero_focus: ART["Nikah (couple)"].focus,
        blessing_line: "With the grace of Allah, we request the honour of your presence at the Nikah of",
        bride: "Ayesha Siddiqui",
        groom: "Imran Qureshi",
        date_line: "Friday · 15 · October · 2027",
        time_line: "Nikah after Asr prayer",
        extra_line: "Walima dinner to follow",
        place_line: "Banjara Hills, Hyderabad",
        story_title: "A Blessed Union",
        story_quote: "And among His signs is that He created for you mates, that you may find tranquillity in them.",
        story_text: "Our families joyfully invite you to celebrate the Nikah of Ayesha and Imran. Your duas and presence mean the world to us.",
        reveal_events: false,
        events: [
          newEvent({ name: "Mehndi", date: "Wednesday, 13 Oct 2027", time: "7:00 PM", venue: "Bride's residence, Tolichowki", note: "Ladies' evening with music." }),
          newEvent({ name: "Nikah", date: "Friday, 15 Oct 2027", time: "After Asr", venue: "Taj Krishna, Banjara Hills", note: "" }),
          newEvent({ name: "Walima", date: "Saturday, 16 Oct 2027", time: "8:00 PM", venue: "Taj Krishna, Banjara Hills", note: "Dinner will be served." }),
        ],
        venue: {
          title: "Join Us At",
          name: "Taj Krishna",
          address: "Road No. 1, Banjara Hills, Hyderabad 500034",
          photo: unsplash("1519167758481-83f550bb49b3"),
          map_query: "Taj Krishna, Banjara Hills, Hyderabad",
        },
        countdown_at: "2027-10-15T16:30",
        gallery: galleryOf("Nikah", "Sacred bond", "Kolam", "Gaja Lakshmi"),
        blessings_text: "Please keep the couple in your duas as they begin this beautiful journey together.",
        family: "With love, the Siddiqui & Qureshi families",
        closing: "JazakAllah Khair",
      },
    },
  },
  {
    id: "premium-sacred-rose",
    event_type: "wedding",
    premium: true,
    style: "Wedding website",
    name: "Sacred Vows · Rose Gold",
    theme: "rose",
    data: {
      ...cardBase("Nandini & Rudra", ART["Shiv–Parvati (pink)"].url),
      theme: "rose",
      effects: ["petals"],
      website: {
        opener: "diya",
        scratch_date: true,
        seal_symbol: "ॐ",
        invocation: "Om Namah Shivaya",
        hero_image: ART["Shiv–Parvati (couple)"].url,
        hero_focus: ART["Shiv–Parvati (couple)"].focus,
        blessing_line: "With the divine blessings of Lord Shiva and Goddess Parvati, we joyfully invite you to the wedding of",
        bride: "Nandini Sharma",
        groom: "Rudra Iyer",
        date_line: "Sunday · 21 · February · 2027",
        time_line: "Muhurtham · 10:30 AM",
        extra_line: "Maha Shivaratri week",
        place_line: "on the ghats of Varanasi",
        story_title: "Shiv & Shakti",
        story_quote: "As Shiva and Shakti are one, may two hearts become one.",
        story_text: "With the blessings of our families, Nandini and Rudra begin their journey together. We would be honoured by your presence.",
        reveal_events: true,
        events: [
          newEvent({ name: "Haldi", date: "Friday, 19 Feb 2027", time: "10:00 AM", venue: "Family residence, Varanasi", note: "Wear yellow!" }),
          newEvent({ name: "Mehendi & Sangeet", date: "Saturday, 20 Feb 2027", time: "6:00 PM onwards", venue: "BrijRama Palace lawns", note: "Music, dance and henna." }),
          newEvent({ name: "Muhurtham", date: "Sunday, 21 Feb 2027", time: "10:30 AM", venue: "Kashi Kalyana Mandapam, Varanasi", note: "Lunch will follow." }),
          newEvent({ name: "Reception", date: "Sunday, 21 Feb 2027", time: "7:30 PM", venue: "BrijRama Palace, Darbhanga Ghat", note: "Dinner will be served." }),
        ],
        venue: {
          title: "Blessings in Kashi",
          name: "BrijRama Palace",
          address: "Darbhanga Ghat, Varanasi, Uttar Pradesh 221001",
          photo: unsplash("1582510003544-4d00b7f74220"),
          map_query: "BrijRama Palace, Darbhanga Ghat, Varanasi",
        },
        countdown_at: "2027-02-21T10:30",
        gallery: galleryOf("Shiv–Parvati (peacocks)", "Sacred bond", "Srinivasa Kalyanam", "Vishnu–Lakshmi", "Gaja Lakshmi", "Kolam"),
        blessings_text: "Your presence and blessings are the greatest gift as we begin this sacred journey.",
        family: "With love, the Sharma & Iyer families",
        closing: "Har Har Mahadev",
      },
    },
  },
];

// ---- Temple Heritage design ----
PREMIUM_TEMPLATES.push(
  {
    id: "premium-temple-kumkum",
    event_type: "wedding",
    premium: true,
    style: "Wedding website",
    name: "Temple Heritage · Kumkum & Gold",
    theme: "kumkum",
    design: "temple",
    data: {
      ...cardBase("Sravani & Venkatesh", ART["Srinivasa Kalyanam"].url),
      theme: "kumkum",
      effects: ["flowers"],
      website: {
        design: "temple",
        opener: "doors",
        seal_symbol: "ॐ",
        invocation: "Sri Rastu · Shubhamastu · Avighnamastu",
        hero_image: ART["Srinivasa Kalyanam"].url,
        hero_focus: ART["Srinivasa Kalyanam"].focus,
        blessing_line: "With the grace of Sri Venkateswara Swamy and the blessings of our elders, we invite you to the Kalyanam of",
        bride: "Chi. La. Sow. Sravani",
        groom: "Chi. Venkatesh",
        date_line: "Thursday · 11 · March · 2027",
        time_line: "Sumuhurtham · 10:48 AM",
        extra_line: "Vrishabha Lagnam",
        place_line: "Sri Padmavathi Kalyana Mandapam, Tirupati",
        story_title: "Kalyanam",
        story_quote: "Sarva Mangala Mangalye",
        story_text: "As the sacred fire bears witness and the nadaswaram fills the mandapam, two families come together. Please grace the occasion with your presence and blessings.",
        reveal_events: true,
        events: [
          newEvent({ name: "Pellikuthuru & Pellikoduku", date: "Tuesday, 9 Mar 2027", time: "7:00 AM", venue: "Family residences, Tirupati", note: "Mangala snanam with turmeric and blessings." }),
          newEvent({ name: "Snathakam & Kasi Yatra", date: "Thursday, 11 Mar 2027", time: "7:30 AM", venue: "Sri Padmavathi Kalyana Mandapam", note: "The groom sets off for Kasi until the bride's family brings him back." }),
          newEvent({ name: "Sumuhurtham · Jeelakarra Bellam", date: "Thursday, 11 Mar 2027", time: "10:48 AM", venue: "Sri Padmavathi Kalyana Mandapam", note: "Followed by Mangalya Dharana and Talambralu." }),
          newEvent({ name: "Vivaha Bhojanam", date: "Thursday, 11 Mar 2027", time: "12:30 PM", venue: "Mandapam dining hall", note: "Traditional lunch served on banana leaves." }),
        ],
        venue: {
          title: "At the feet of the Seven Hills",
          name: "Sri Padmavathi Kalyana Mandapam",
          address: "Tiruchanur Road, Tirupati, Andhra Pradesh 517503",
          photo: unsplash("1582510003544-4d00b7f74220"),
          map_query: "Tiruchanur, Tirupati",
        },
        countdown_at: "2027-03-11T10:48",
        gallery: galleryOf("Srinivasa Kalyanam", "Gaja Lakshmi", "Vishnu–Lakshmi", "Kolam"),
        blessings_text: "May Sri Padmavathi Srinivasa bless the couple with a long, happy and prosperous married life.",
        family: "With respects, the Rao & Sastry families",
        closing: "Sri Venkateswara Prasannam",
      },
    },
  },
  {
    id: "premium-temple-mango",
    event_type: "wedding",
    premium: true,
    style: "Wedding website",
    name: "Temple Heritage · Mango Leaf & Gold",
    theme: "mango",
    design: "temple",
    data: {
      ...cardBase("Meenakshi & Sundar", ART["Shiv–Parvati (peacocks)"].url),
      theme: "mango",
      effects: ["petals"],
      website: {
        design: "temple",
        opener: "diya",
        seal_symbol: "ॐ",
        invocation: "Om Namah Shivaya",
        hero_image: ART["Shiv–Parvati (peacocks)"].url,
        hero_focus: ART["Shiv–Parvati (peacocks)"].focus,
        blessing_line: "With the blessings of Sri Meenakshi Sundareswarar and our elders, we joyfully invite you to the Thirumanam of",
        bride: "Selvi. Meenakshi",
        groom: "Thiru. Sundar",
        date_line: "Wednesday · 9 · June · 2027",
        time_line: "Muhurtham · 6:00 – 7:30 AM",
        extra_line: "Mithuna Lagnam",
        place_line: "Sri Meenakshi Kalyana Mandapam, Madurai",
        story_title: "Thirumanam",
        story_quote: "Mangalyam Thanthunanena",
        story_text: "Under the gaze of the temple towers, with mangala vadhyam and blessings of family, Meenakshi and Sundar begin their life together. Your presence will make it complete.",
        reveal_events: false,
        events: [
          newEvent({ name: "Nichayathartham", date: "Sunday, 6 Jun 2027", time: "6:00 PM", venue: "Hotel Fortune Pandiyan, Madurai", note: "Exchange of thamboolam and the formal engagement." }),
          newEvent({ name: "Nalangu", date: "Tuesday, 8 Jun 2027", time: "5:00 PM", venue: "Bride's residence, Madurai", note: "Games, songs and turmeric blessings." }),
          newEvent({ name: "Muhurtham", date: "Wednesday, 9 Jun 2027", time: "6:00 – 7:30 AM", venue: "Sri Meenakshi Kalyana Mandapam", note: "Kanyadaanam, Mangalya Dharanam and Saptapadi." }),
          newEvent({ name: "Reception", date: "Wednesday, 9 Jun 2027", time: "7:00 PM", venue: "Heritage Madurai", note: "Dinner and music." }),
        ],
        venue: {
          title: "In the temple city",
          name: "Sri Meenakshi Kalyana Mandapam",
          address: "West Masi Street, Madurai, Tamil Nadu 625001",
          photo: unsplash("1582510003544-4d00b7f74220"),
          map_query: "West Masi Street, Madurai",
        },
        countdown_at: "2027-06-09T06:00",
        gallery: galleryOf("Shiv–Parvati (peacocks)", "Sacred bond", "Shiv–Parvati (pink)", "Kolam"),
        blessings_text: "May the divine couple bless Meenakshi and Sundar with love, wisdom and a home full of joy.",
        family: "With love, the Pillai & Iyer families",
        closing: "Thiruchitrambalam",
      },
    },
  }
);

const U = {
  couple: "1519225421980-715cb0215aed",
  rings: "1522673607200-164d1b6ce486",
  mandap: "1707831853477-545a84511e57",
  hands: "1518199266791-5375a83190b7",
  table: "1519167758481-83f550bb49b3",
  bride: "1710587385270-08f30d66bf31",
};

PREMIUM_TEMPLATES.push(
  {
    id: "premium-royal-rajwada",
    event_type: "wedding",
    premium: true,
    style: "Wedding website",
    name: "Royal Palace · Rajwada Maroon",
    theme: "rajwada",
    design: "royal",
    data: {
      ...cardBase("Aditi & Vikram", unsplash(U.mandap)),
      theme: "rajwada",
      effects: ["petals"],
      website: {
        design: "royal",
        opener: "curtain",
        seal_symbol: "श्री",
        invocation: "Shri Ganeshaya Namah",
        hero_image: unsplash(U.mandap, 1200),
        hero_focus: "center",
        blessing_line: "With the blessings of Kuldevi and our elders, the Rathore and Shekhawat families request the honour of your presence at the royal wedding of",
        bride: "Aditi Singh Rathore",
        groom: "Vikram Singh Shekhawat",
        date_line: "Saturday · 20 · February · 2027",
        time_line: "Pheras at 9:15 PM",
        extra_line: "",
        place_line: "Samode Palace, Jaipur",
        story_title: "A royal union",
        story_quote: "Two houses, one heart",
        story_text: "From a chance meeting at a friend's haveli in Udaipur to a promise made under the Jaipur stars — Aditi and Vikram now invite you to three days of colour, music and celebration at Samode.",
        reveal_events: true,
        events: [
          newEvent({ name: "Ganesh Sthapana", date: "Thursday, 18 Feb 2027", time: "10:00 AM", venue: "Durbar Hall, Samode Palace", note: "An auspicious beginning with family prayers." }),
          newEvent({ name: "Mehendi", date: "Thursday, 18 Feb 2027", time: "4:00 PM", venue: "Sheesh Mahal Courtyard", note: "Henna, folk music and rajasthani thali." }),
          newEvent({ name: "Haldi & Sangeet", date: "Friday, 19 Feb 2027", time: "11:00 AM onwards", venue: "Palace Lawns", note: "Turmeric in the morning, dancing all night." }),
          newEvent({ name: "Baraat & Pheras", date: "Saturday, 20 Feb 2027", time: "7:30 PM", venue: "Samode Palace Forecourt", note: "The baraat arrives on horseback; pheras at 9:15 PM." }),
          newEvent({ name: "Reception", date: "Sunday, 21 Feb 2027", time: "8:00 PM", venue: "Rambagh Palace, Jaipur", note: "Royal dinner and celebrations." }),
        ],
        venue: {
          title: "The palace",
          name: "Samode Palace",
          address: "Samode, Jaipur District, Rajasthan 303806",
          photo: unsplash(U.table),
          map_query: "Samode Palace, Jaipur",
        },
        countdown_at: "2027-02-20T21:15",
        gallery: [unsplash(U.couple), unsplash(U.bride), unsplash(U.hands), unsplash(U.rings)],
        blessings_text: "Padharo Mhare Des — your presence will make our celebrations truly royal.",
        family: "With warm regards, the Rathore & Shekhawat families",
        closing: "Khamma Ghani",
      },
    },
  },
  {
    id: "premium-floral-blush",
    event_type: "wedding",
    premium: true,
    style: "Wedding website",
    name: "Floral Watercolour · Blush & Sage",
    theme: "blush",
    design: "floral",
    data: {
      ...cardBase("Ananya & Rohan", unsplash(U.couple)),
      theme: "blush",
      effects: ["petals"],
      website: {
        design: "floral",
        opener: "envelope",
        seal_symbol: "A&R",
        invocation: "Together with our families",
        hero_image: unsplash(U.couple, 1000),
        hero_focus: "center 30%",
        blessing_line: "With full hearts, we invite you to celebrate the wedding of",
        bride: "Ananya Iyer",
        groom: "Rohan Mehta",
        date_line: "Sunday · 14 · November · 2027",
        time_line: "Ceremony at 5:00 PM",
        extra_line: "",
        place_line: "The Tamarind Tree, Bengaluru",
        story_title: "Our little story",
        story_quote: "It started with a borrowed umbrella",
        story_text: "One rainy June evening in Bengaluru, Rohan lent Ananya his umbrella and never got it back. Six years, two cities and one very patient dog later, we're making it official.",
        reveal_events: true,
        events: [
          newEvent({ name: "Mehendi Brunch", date: "Saturday, 13 Nov 2027", time: "11:00 AM", venue: "The Garden Room", note: "Henna, mimosas and a lot of laughing." }),
          newEvent({ name: "Sangeet Night", date: "Saturday, 13 Nov 2027", time: "7:00 PM", venue: "The Courtyard", note: "Fairy lights and dancing shoes." }),
          newEvent({ name: "Wedding Ceremony", date: "Sunday, 14 Nov 2027", time: "5:00 PM", venue: "The Tamarind Tree Lawn", note: "Followed by dinner under the trees." }),
        ],
        venue: {
          title: "In the garden",
          name: "The Tamarind Tree",
          address: "Kanakapura Road, Bengaluru, Karnataka 560082",
          photo: unsplash(U.table),
          map_query: "The Tamarind Tree, Kanakapura Road, Bengaluru",
        },
        countdown_at: "2027-11-14T17:00",
        gallery: [unsplash(U.hands), unsplash(U.rings), unsplash(U.bride), unsplash(U.couple)],
        blessings_text: "Leave us a little note — we'll read every one of them on our first morning as a married couple.",
        family: "With love, the Iyer & Mehta families",
        closing: "See you in the garden",
      },
    },
  },
  {
    id: "premium-minimal-ink",
    event_type: "wedding",
    premium: true,
    style: "Wedding website",
    name: "Modern Minimal · Ink & Stone",
    theme: "ink",
    design: "minimal",
    data: {
      ...cardBase("Kavya & Arjun", unsplash(U.bride)),
      theme: "ink",
      effects: [],
      website: {
        design: "minimal",
        opener: "scroll",
        seal_symbol: "K·A",
        invocation: "We're getting married",
        hero_image: unsplash(U.bride, 1200),
        hero_focus: "center 30%",
        blessing_line: "Please join us as we celebrate the marriage of",
        bride: "Kavya Reddy",
        groom: "Arjun Nair",
        date_line: "Saturday · 4 · December · 2027",
        time_line: "6:30 PM onwards",
        extra_line: "",
        place_line: "The Leela Palace, Hyderabad",
        story_title: "Ten years, one city",
        story_quote: "We were friends long before we knew we were anything more.",
        story_text: "We met in a college debate in 2017, argued about everything, and somehow never stopped talking. A decade later, Hyderabad is still home — and we'd love you to be there for the next chapter.",
        reveal_events: false,
        events: [
          newEvent({ name: "Haldi", date: "Friday, 3 Dec 2027", time: "10:00 AM", venue: "Reddy residence, Jubilee Hills", note: "Wear yellow. Expect to get messy." }),
          newEvent({ name: "Cocktail Evening", date: "Friday, 3 Dec 2027", time: "8:00 PM", venue: "The Rooftop, The Leela Palace", note: "Black tie optional." }),
          newEvent({ name: "Wedding", date: "Saturday, 4 Dec 2027", time: "6:30 PM", venue: "The Grand Ballroom, The Leela Palace", note: "Ceremony, dinner and dancing." }),
        ],
        venue: {
          title: "The venue",
          name: "The Leela Palace",
          address: "Road No. 2, Banjara Hills, Hyderabad, Telangana 500034",
          photo: unsplash(U.table),
          map_query: "The Leela Palace Hyderabad",
        },
        countdown_at: "2027-12-04T18:30",
        gallery: [unsplash(U.couple), unsplash(U.hands), unsplash(U.rings), unsplash(U.mandap)],
        blessings_text: "Your presence is the only gift we need. If you'd like to leave us a note, we'd love that too.",
        family: "With love, the Reddy & Nair families",
        closing: "Kavya + Arjun · 04.12.27",
      },
    },
  }
);

// ---- Designer collection: five more distinct looks ----
const pArt = (name) => appAssetPath(`/backgrounds/premium/${name}.jpg`);
const premiumTpl = (id, name, design, theme, opener, effects, website, card) => ({
  id, event_type: "wedding", premium: true, style: "Wedding website", name, theme, design,
  data: { ...cardBase(card, website.hero_image), theme, effects, website: { design, opener, reveal_events: true, ...website } },
});

PREMIUM_TEMPLATES.push(
  premiumTpl("premium-garden-lilac", "Watercolour Garden · Lilac & Peach", "garden", "garden", "envelope", ["petals"], {
    seal_symbol: "M&N", invocation: "Together with our families", hero_image: pArt("garden-hero"), hero_focus: "center 40%",
    blessing_line: "Under the wisteria and with all our love, we invite you to the wedding of",
    bride: "Meher Kapoor", groom: "Neil Bhatia", date_line: "Saturday · 17 · April · 2027", time_line: "Garden ceremony at 4:30 PM", extra_line: "",
    place_line: "The Lalit Mangar, Faridabad",
    story_title: "Our little story", story_quote: "We met over a shared love of terrible puns and very good chai.",
    story_text: "Five springs, two cities and countless garden walks later, we're saying yes under the flowers — and we'd love you there.",
    events: [
      newEvent({ name: "Mehendi in the Garden", date: "Friday, 16 Apr 2027", time: "12:00 PM", venue: "The Rose Lawn", note: "Pastels, henna and lemonade." }),
      newEvent({ name: "Sangeet Under the Stars", date: "Friday, 16 Apr 2027", time: "7:30 PM", venue: "The Courtyard", note: "Fairy lights and dancing shoes." }),
      newEvent({ name: "Wedding Ceremony", date: "Saturday, 17 Apr 2027", time: "4:30 PM", venue: "The Wisteria Arch", note: "Followed by dinner on the lawn." }),
    ],
    venue: { title: "In the garden", name: "The Lalit Mangar", address: "Mangar Village, Faridabad, Haryana 121001", photo: unsplash(U.table), map_query: "The Lalit Mangar Faridabad" },
    countdown_at: "2027-04-17T16:30", gallery: [unsplash(U.hands), unsplash(U.rings), unsplash(U.bride), unsplash(U.couple)],
    blessings_text: "Leave us a little note — we'll read every one with our morning chai as a married couple.",
    family: "With love, the Kapoor & Bhatia families", closing: "See you among the flowers",
  }, "Meher & Neil"),
  premiumTpl("premium-palace-night", "Palace Night · Midnight & Gold", "palace", "palacenight", "curtain", ["sparkles"], {
    seal_symbol: "✦", invocation: "Padharo Mhare Des", hero_image: pArt("palace-night-hero"), hero_focus: "center 55%",
    blessing_line: "Under a sky full of stars, the Singh and Rathore families invite you to the wedding of",
    bride: "Rajkumari Aditi Singh", groom: "Kunwar Veer Rathore", date_line: "Saturday · 4 · December · 2027", time_line: "Pheras at 9:00 PM", extra_line: "",
    place_line: "Taj Lake Palace, Udaipur",
    story_title: "A night to remember", story_quote: "Some stories are written in the stars.",
    story_text: "From a chance meeting at a friend's haveli to a proposal on the ghats of Lake Pichola, our story has always belonged to Udaipur's nights.",
    events: [
      newEvent({ name: "Welcome Dinner", date: "Thursday, 2 Dec 2027", time: "8:00 PM", venue: "Jagmandir Island Palace", note: "Boats leave from Rameshwar Ghat." }),
      newEvent({ name: "Mehendi & Sangeet", date: "Friday, 3 Dec 2027", time: "6:00 PM", venue: "Zenana Courtyard", note: "Rajasthani folk night." }),
      newEvent({ name: "Baraat & Pheras", date: "Saturday, 4 Dec 2027", time: "8:00 PM", venue: "Mewar Terrace", note: "Under the stars by the lake." }),
      newEvent({ name: "Reception", date: "Sunday, 5 Dec 2027", time: "7:30 PM", venue: "Durbar Hall", note: "Black tie · Indian royal." }),
    ],
    venue: { title: "The palace", name: "Taj Lake Palace", address: "Pichola, Udaipur, Rajasthan 313001", photo: pArt("palace-night-hero"), map_query: "Taj Lake Palace Udaipur" },
    countdown_at: "2027-12-04T21:00", gallery: [unsplash(U.couple), pArt("palace-night-hero"), unsplash(U.hands), unsplash(U.rings), unsplash(U.bride), unsplash(U.table)],
    blessings_text: "Your presence will make our celebrations truly royal. Khamma Ghani!",
    family: "With warm regards, the Singh & Rathore families", closing: "Khamma Ghani",
  }, "Aditi & Veer"),
  premiumTpl("premium-editorial-vermilion", "Editorial · Newsprint & Vermilion", "editorial", "editorial", "scroll", [], {
    seal_symbol: "T·S", invocation: "We're getting married", hero_image: unsplash("1617724975854-70b5d0cedb0a", 1100), hero_focus: "center 40%",
    blessing_line: "Please join us as we celebrate our wedding with the people who made us who we are.",
    bride: "Tara Menon", groom: "Sahil Arora", date_line: "Saturday · 20 · November · 2027", time_line: "Ceremony at 5:00 PM", extra_line: "",
    place_line: "Taj Exotica, Goa",
    story_title: "Cover story", story_quote: "“It was supposed to be one coffee.”",
    story_text: "Seven years ago in a Bandra café, one coffee became three hours, then a Sunday ritual, then a life. Now we're putting it in print: we're getting married, by the sea.",
    events: [
      newEvent({ name: "Welcome Drinks", date: "Friday, 19 Nov 2027", time: "7:00 PM", venue: "The Beach Deck", note: "Linen and sunsets." }),
      newEvent({ name: "Haldi", date: "Saturday, 20 Nov 2027", time: "10:00 AM", venue: "Poolside", note: "Wear yellow. Expect to get messy." }),
      newEvent({ name: "The Wedding", date: "Saturday, 20 Nov 2027", time: "5:00 PM", venue: "The Lawns, by the sea", note: "Dinner and dancing to follow." }),
    ],
    venue: { title: "The location", name: "Taj Exotica Resort & Spa", address: "Calwaddo, Benaulim, Goa 403716", photo: unsplash(U.table), map_query: "Taj Exotica Goa" },
    countdown_at: "2027-11-20T17:00", gallery: [unsplash("1773688200700-36fca8b0f7be"), unsplash("1710897778373-01081de751f1"), unsplash(U.rings)],
    blessings_text: "Your presence is the only gift we need. Leave us a note for the archive.",
    family: "With love, the Menon & Arora families", closing: "Tara + Sahil · 20.11.27 · Goa",
  }, "Tara & Sahil"),
  premiumTpl("premium-temple-jasmine", "Temple Jasmine & Brass", "jasmine", "jasmine", "doors", ["flowers"], {
    seal_symbol: "ॐ", invocation: "Subha Muhurtham", hero_image: pArt("jasmine-brass-hero"), hero_focus: "center 55%",
    blessing_line: "With the blessings of Sri Meenakshi Sundareswarar and our elders, we invite you to the wedding of",
    bride: "Selvi. Janani Raghavan", groom: "Thiru. Karthik Subramanian", date_line: "Wednesday · 9 · June · 2027", time_line: "Muhurtham · 6:00 – 7:30 AM", extra_line: "",
    place_line: "Madurai, Tamil Nadu",
    story_title: "A blessed union", story_quote: "Like jasmine and lamplight, two families become one.",
    story_text: "With hearts full of gratitude, we seek your gracious presence and blessings as Janani and Karthik take the seven steps together.",
    events: [
      newEvent({ name: "Nichayathartham", date: "Monday, 7 Jun 2027", time: "6:00 PM", venue: "Raghavan residence, Anna Nagar", note: "Engagement & dinner." }),
      newEvent({ name: "Nalangu", date: "Tuesday, 8 Jun 2027", time: "5:00 PM", venue: "Kalyana Mandapam", note: "Games, songs and turmeric." }),
      newEvent({ name: "Muhurtham", date: "Wednesday, 9 Jun 2027", time: "6:00 – 7:30 AM", venue: "Sri Meenakshi Kalyana Mandapam", note: "Breakfast at 8:00 AM · Lunch at 12:00 PM." }),
      newEvent({ name: "Reception", date: "Wednesday, 9 Jun 2027", time: "7:00 PM", venue: "Heritage Madurai", note: "Carnatic music and dinner." }),
    ],
    venue: { title: "The mandapam", name: "Sri Meenakshi Kalyana Mandapam", address: "West Masi Street, Madurai, Tamil Nadu 625001", photo: unsplash("1582510003544-4d00b7f74220"), map_query: "Kalyana Mandapam West Masi Street Madurai" },
    countdown_at: "2027-06-09T06:00", gallery: galleryOf("Kolam", "Gaja Lakshmi", "Vishnu–Lakshmi", "Srinivasa Kalyanam"),
    blessings_text: "Your presence and blessings are the greatest gift for the new couple.",
    family: "With love, the Raghavan & Subramanian families", closing: "Sri Meenakshi Sundareswarar Thunai",
  }, "Janani & Karthik"),
  premiumTpl("premium-boho-terracotta", "Boho Terracotta · Desert Sun", "boho", "terracotta", "envelope", ["petals"], {
    seal_symbol: "R&I", invocation: "Come celebrate with us", hero_image: pArt("boho-hero"), hero_focus: "center 50%",
    blessing_line: "Under the desert sun and an open sky, we invite you to the wedding of",
    bride: "Riya Sharma", groom: "Ishaan Khanna", date_line: "Saturday · 13 · February · 2027", time_line: "Sunset ceremony at 5:15 PM", extra_line: "",
    place_line: "Suryagarh, Jaisalmer",
    story_title: "How it began", story_quote: "A road trip, a flat tyre and a sunset neither of us forgot.",
    story_text: "We got stranded on the way to Jaisalmer five years ago and spent the evening watching the dunes turn gold. It only made sense to come back and say forever.",
    events: [
      newEvent({ name: "Desert Mehendi", date: "Friday, 12 Feb 2027", time: "1:00 PM", venue: "The Courtyard Tent", note: "Rugs, henna and folk music." }),
      newEvent({ name: "Dune Sangeet", date: "Friday, 12 Feb 2027", time: "7:30 PM", venue: "Sam Sand Dunes Camp", note: "Bonfire and dancing." }),
      newEvent({ name: "Sunset Vows", date: "Saturday, 13 Feb 2027", time: "5:15 PM", venue: "The Pampas Arch", note: "Dinner under the stars." }),
      newEvent({ name: "Farewell Brunch", date: "Sunday, 14 Feb 2027", time: "11:00 AM", venue: "Poolside", note: "Easy linens." }),
    ],
    venue: { title: "In the desert", name: "Suryagarh Jaisalmer", address: "Kahala Phata, Sam Road, Jaisalmer, Rajasthan 345001", photo: unsplash(U.table), map_query: "Suryagarh Jaisalmer" },
    countdown_at: "2027-02-13T17:15", gallery: [unsplash(U.hands), unsplash(U.couple), unsplash(U.rings), unsplash(U.bride), pArt("boho-hero"), unsplash(U.table)],
    blessings_text: "Bring your warmest wishes and your comfiest dancing shoes. We can't wait.",
    family: "With love, the Sharma & Khanna families", closing: "See you at sunset",
  }, "Riya & Ishaan"),
);

// Boho Terracotta is hidden until its hero artwork (public/backgrounds/premium/boho-hero.jpg) is added.
{
  const i = PREMIUM_TEMPLATES.findIndex((t) => t.id === "premium-boho-terracotta");
  if (i >= 0) PREMIUM_TEMPLATES.splice(i, 1);
}

// Showcase templates (batch 2): one per new design, each with its own wording.
PREMIUM_TEMPLATES.push(
  premiumTpl("premium-midnight-emerald", "Midnight Gold · Emerald Noir", "midnight", "emeraldnoir", "curtain", ["sparkles"], {
    seal_symbol: "T&I", invocation: "An evening in black and gold", hero_image: unsplash(U.couple, 1100), hero_focus: "center 35%",
    blessing_line: "The Mehra and Kapoor families request the pleasure of your company at the wedding of",
    bride: "Tara Mehra", groom: "Ishaan Kapoor", date_line: "Saturday · 18 · December · 2027", time_line: "Black-tie dinner from 7:30 PM", extra_line: "",
    place_line: "The Taj Mahal Palace, Mumbai",
    story_title: "A night to remember", story_quote: "Some nights are meant to last forever.",
    story_text: "We met at a gallery opening in Colaba and talked until the lights went out. Seven years later, we'd love you beside us for the night we promise each other forever.",
    events: [
      newEvent({ name: "Cocktail Soirée", date: "Friday, 17 Dec 2027", time: "8:00 PM", venue: "Sea Lounge, The Taj", note: "Dress code: midnight glam." }),
      newEvent({ name: "Mehendi & Sangeet", date: "Saturday, 18 Dec 2027", time: "12:00 PM", venue: "Crystal Room", note: "Emerald, gold and dancing." }),
      newEvent({ name: "The Wedding", date: "Saturday, 18 Dec 2027", time: "7:30 PM", venue: "The Ballroom", note: "Pheras followed by a black-tie dinner.", dress_code: "Black tie — jewel tones or black and gold", dress_colors: ["#111111", "#D4AF37", "#0F766E"] }),
    ],
    venue: { title: "The venue", name: "The Taj Mahal Palace", address: "Apollo Bunder, Colaba, Mumbai, Maharashtra 400001", photo: unsplash(U.table), map_query: "The Taj Mahal Palace Mumbai" },
    countdown_at: "2027-12-18T19:30", gallery: [unsplash(U.couple), unsplash(U.rings), unsplash(U.hands), unsplash(U.bride), unsplash(U.table)],
    blessings_text: "Your presence is the finest gift. Raise a glass with us to forever.",
    family: "With love, the Mehra & Kapoor families", closing: "Tara & Ishaan", hashtag: "#TaraAndIshaanForever",
  }, "Tara & Ishaan"),
  premiumTpl("premium-marigold-mela", "Marigold Mela · Marigold & Rani Pink", "marigold", "marigold", "diya", ["petals"], {
    seal_symbol: "R&K", invocation: "Shree Ganeshaya Namah", hero_image: unsplash(U.bride, 900), hero_focus: "center 30%",
    blessing_line: "With the blessings of our elders, the Shah and Patel families joyfully invite you to celebrate",
    bride: "Riya Shah", groom: "Karan Patel", date_line: "Sunday · 23 · January · 2028", time_line: "Hast Melap at 11:15 AM", extra_line: "",
    place_line: "The House of MG, Ahmedabad",
    story_title: "Rang de, rang de", story_quote: "Life's too short for one colour.",
    story_text: "From a Navratri garba circle in 2019 to forever — we're bringing all the colour, music and marigolds. Come dance with us!",
    events: [
      newEvent({ name: "Ganesh Sthapana", date: "Friday, 21 Jan 2028", time: "10:00 AM", venue: "Shah residence", note: "Family puja and lunch.", dress_code: "Traditional, in soft pastels", dress_colors: ["#F9A8D4", "#F5F0E6"] }),
      newEvent({ name: "Mehendi", date: "Friday, 21 Jan 2028", time: "4:00 PM", venue: "The Courtyard", note: "Henna, chaat and dhol.", dress_code: "Greens and florals — comfy for sitting on the floor", dress_colors: ["#15803D", "#F97316"] }),
      newEvent({ name: "Garba Night", date: "Saturday, 22 Jan 2028", time: "8:00 PM", venue: "The Lawns", note: "Bring your dandiya!", dress_code: "Your brightest chaniya choli or kediyu", dress_colors: ["#E11D74", "#F97316", "#6D28D9"] }),
      newEvent({ name: "Haldi", date: "Sunday, 23 Jan 2028", time: "8:00 AM", venue: "The Courtyard", note: "Expect to get messy!", dress_code: "Yellows and whites you don't mind getting haldi on", dress_colors: ["#F5C518", "#F5F0E6"] }),
      newEvent({ name: "Wedding", date: "Sunday, 23 Jan 2028", time: "11:15 AM", venue: "The Mandap", note: "Hast Melap and pheras, lunch to follow.", dress_code: "Festive traditional — reds, pinks and gold", dress_colors: ["#B91C1C", "#E11D74", "#D4AF37"] }),
    ],
    venue: { title: "The venue", name: "The House of MG", address: "Lal Darwaja, Ahmedabad, Gujarat 380001", photo: unsplash(U.mandap), map_query: "The House of MG Ahmedabad" },
    countdown_at: "2028-01-23T11:15", gallery: [unsplash(U.hands), unsplash(U.mandap), unsplash(U.bride), unsplash(U.couple)],
    blessings_text: "Come with your family, your dancing shoes and your blessings — we can't wait to celebrate with you.",
    family: "With love, the Shah & Patel families", closing: "Padharo saa!", hashtag: "#RiyaKaRang", auto_night: true,
  }, "Riya & Karan"),
  premiumTpl("premium-tanjore-kalyanam", "Tanjore Gold · Kumkum & Gold", "tanjore", "tanjore", "doors", ["petals"], {
    seal_symbol: "ॐ", invocation: "Sri Ranganatha Swamy Thunai", hero_image: ART["Vishnu–Lakshmi"].url, hero_focus: ART["Vishnu–Lakshmi"].focus,
    blessing_line: "With the divine blessings of Sri Ranganathar and Thayar, and our elders, we invite you to the Thirumanam of",
    bride: "Selvi. Janani", groom: "Thiru. Karthik", date_line: "Thursday · 10 · February · 2028", time_line: "Muhurtham · 7:30 – 9:00 AM", extra_line: "Meena Lagnam",
    place_line: "Sri Rajarajeswari Kalyana Mandapam, Thanjavur",
    story_title: "Kalyanam", story_quote: "Maangalyam thanthunaanena",
    story_text: "In the shadow of the Big Temple, with nadaswaram, mantras and the blessings of both families, Janani and Karthik begin their journey together.",
    events: [
      newEvent({ name: "Nichayathartham", date: "Tuesday, 8 Feb 2028", time: "6:00 PM", venue: "Sangam Hotel, Thanjavur", note: "Exchange of thamboolam." }),
      newEvent({ name: "Vratham & Nalangu", date: "Wednesday, 9 Feb 2028", time: "10:00 AM", venue: "Kalyana Mandapam", note: "Games, songs and turmeric blessings." }),
      newEvent({ name: "Muhurtham", date: "Thursday, 10 Feb 2028", time: "7:30 – 9:00 AM", venue: "Kalyana Mandapam", note: "Kanyadanam, Mangalya Dharanam and Saptapadi." }),
      newEvent({ name: "Reception", date: "Thursday, 10 Feb 2028", time: "7:00 PM", venue: "Kalyana Mandapam", note: "Dinner with Carnatic music." }),
    ],
    venue: { title: "In the temple town", name: "Sri Rajarajeswari Kalyana Mandapam", address: "Medical College Road, Thanjavur, Tamil Nadu 613004", photo: unsplash("1582510003544-4d00b7f74220"), map_query: "Medical College Road, Thanjavur" },
    countdown_at: "2028-02-10T07:30", gallery: galleryOf("Vishnu–Lakshmi", "Gaja Lakshmi", "Srinivasa Kalyanam", "Kolam"),
    blessings_text: "May Sri Ranganathar and Thayar bless the couple with a long, prosperous and joyful life together.",
    family: "With respects, the Iyengar & Raghavan families", closing: "Sarvam Krishnarpanam",
  }, "Janani & Karthik"),
  premiumTpl("premium-lovestory-film", "Love Story · Rose & Cream", "lovestory", "film", "envelope", ["flowers"], {
    seal_symbol: "♥", invocation: "Our story so far", hero_image: unsplash(U.couple, 1000), hero_focus: "center 35%",
    blessing_line: "After seven years, two cities and one very long-distance phone bill, we're getting married!",
    bride: "Sneha Rao", groom: "Aarav Menon", date_line: "Saturday · 6 · November · 2027", time_line: "Ceremony at 6:00 PM", extra_line: "",
    place_line: "Taj West End, Bengaluru",
    story_title: "How it happened", story_quote: "You had me at ‘is this seat taken?’",
    story_text: "We met on a delayed train from Chennai in 2020. A shared samosa turned into a six-hour conversation. Two years of long distance taught us patience. He proposed at the same station, under the same clock. Now we're saying forever — and we want you there.",
    events: [
      newEvent({ name: "Mehendi & Music", date: "Friday, 5 Nov 2027", time: "4:00 PM", venue: "The Garden Terrace", note: "Henna, filter coffee and old Hindi songs.", dress_code: "Florals and pastels", dress_colors: ["#F9A8D4", "#F5C518"] }),
      newEvent({ name: "The Wedding", date: "Saturday, 6 Nov 2027", time: "6:00 PM", venue: "The Banyan Lawn", note: "Ceremony under the 150-year-old banyan.", dress_code: "Indian formal — ivory, gold and rose", dress_colors: ["#F5F0E6", "#D4AF37", "#7A1428"] }),
      newEvent({ name: "After Party", date: "Saturday, 6 Nov 2027", time: "9:30 PM", venue: "Blue Bar", note: "Bring your dancing shoes." }),
    ],
    venue: { title: "The venue", name: "Taj West End", address: "Race Course Road, Bengaluru, Karnataka 560001", photo: unsplash(U.table), map_query: "Taj West End Bengaluru" },
    countdown_at: "2027-11-06T18:00", gallery: [unsplash(U.couple), unsplash(U.hands), unsplash(U.rings), unsplash(U.bride), unsplash(U.table), unsplash(U.mandap)],
    blessings_text: "Thank you for being part of our story. Write us a note — we'll read them all on our first morning as husband and wife.",
    family: "With love, the Rao & Menon families", closing: "Chapter one begins", hashtag: "#SnehaMetAarav", auto_night: true,
  }, "Sneha & Aarav"),
);

// ---- Jaadu (magic) collection: the same designs, each opened by an
// interactive reveal that uses the guest's phone (Magic.jsx).
const jaadu = (id, name, fromId, theme, opener, effects, couple, over = {}) => {
  const base = PREMIUM_TEMPLATES.find((t) => t.id === fromId);
  if (!base) return null;
  const copy = JSON.parse(JSON.stringify(base));
  const [b, g] = couple;
  const short = `${b.split(" ")[0]} & ${g.split(" ")[0]}`;
  copy.id = id;
  copy.name = name;
  copy.theme = theme;
  copy.data.theme = theme;
  copy.data.effects = effects;
  copy.data.title = short;
  copy.data.website = { ...copy.data.website, opener, bride: b, groom: g, closing: short,
    seal_symbol: `${b[0]}&${g[0]}`, hashtag: `#${b.split(" ")[0]}${g.split(" ")[0]}KiShaadi`, ...over };
  return copy;
};
PREMIUM_TEMPLATES.push(...[
  jaadu("premium-jaadu-ruby", "Ruby Hour · Ruby & Champagne", "premium-midnight-emerald", "ruby", "blow", ["sparkles"],
    ["Anaya Sethi", "Vir Malhotra"], { signature: "theatre", glitter_palette: "ruby", look: "velvet", stage_photo: pArt("ruby-stage"), invocation: "An evening in ruby and gold", story_title: "Our first dance", story_quote: "One song, and the whole room disappeared." }),
  jaadu("premium-jaadu-champagne", "Champagne Hour · Champagne & Black", "premium-midnight-emerald", "champagne", "blow", ["sparkles"],
    ["Zoya Rizvi", "Aarav Khanna"], { signature: "theatre", glitter_palette: "champagne", look: "velvet", stage_photo: pArt("ruby-stage"), invocation: "An evening of champagne and gold", story_title: "Our first dance", story_quote: "Under a thousand golden lights, it was only ever you." }),
  jaadu("premium-jaadu-blush", "Blush Hour · Blush & Rose Gold", "premium-midnight-emerald", "rosegold", "blow", ["petals"],
    ["Meera Iyer", "Nikhil Rao"], { signature: "theatre", glitter_palette: "blush", look: "velvet", stage_photo: pArt("ruby-stage"), invocation: "An evening in blush and rose gold", story_title: "Our first dance", story_quote: "Some love stories are written in pink and gold." }),
  jaadu("premium-jaadu-sapphire", "Sapphire Night · Sapphire & Silver", "premium-midnight-emerald", "sapphire", "blow", ["sparkles"],
    ["Ishita Bose", "Rohan Sen"], { signature: "theatre", glitter_palette: "sapphire", look: "velvet", stage_photo: pArt("ruby-stage"), invocation: "A night under silver stars", story_title: "Our first dance", story_quote: "We danced until the stars came out to watch." }),
  jaadu("premium-jaadu-ghunghat", "Ghunghat · Kumkum & Gold", "premium-royal-rajwada", "rajwada", "veil", ["petals"],
    ["Gauri Rathore", "Aditya Singh"], { signature: "mehendi" }),
  jaadu("premium-jaadu-ghanti", "Mandir Ghanti · Tanjore Gold", "premium-tanjore-kalyanam", "tanjore", "bells", ["flowers"],
    ["Lakshmi Iyer", "Karthik Raman"], { signature: "diya" }),
  jaadu("premium-jaadu-mandap", "Mandap 3D · Kumkum & Brass", "premium-temple-kumkum", "kumkum", "mandap", ["petals"],
    ["Divya Reddy", "Arjun Varma"], { signature: "mandap" }),
  jaadu("premium-jaadu-phuljhadi", "Phuljhadi · Onyx & Gold", "premium-midnight-emerald", "onyx", "sparklers", ["sparkles"],
    ["Myra Khanna", "Rohan Bajaj"], { signature: "sky", invocation: "A night of sparklers and forever", story_title: "Light it up" }),
].filter(Boolean));

// ---- Maison: couture, one idea per screen (designs/maison.jsx).
const maisonTpl = (id, name, theme, opener, couple, over = {}) => {
  const base = PREMIUM_TEMPLATES.find((t) => t.id === "premium-midnight-emerald");
  if (!base) return null;
  const copy = JSON.parse(JSON.stringify(base));
  const [b, g] = couple;
  const short = `${b.split(" ")[0]} & ${g.split(" ")[0]}`;
  Object.assign(copy, { id, name, theme, design: "maison" });
  copy.data.theme = theme;
  copy.data.effects = [];
  copy.data.title = short;
  copy.data.website = { ...copy.data.website, design: "maison", opener, bride: b, groom: g, closing: short, seal_symbol: `${b[0]}&${g[0]}`,
    hashtag: "", auto_night: false, invocation: "We are getting married", ...over };
  return copy;
};
PREMIUM_TEMPLATES.push(...[
  maisonTpl("premium-maison-rouge", "Maison Rouge · Rouge", "rouge", "blow", ["Aarohi Kapoor", "Vihaan Mehra"], {
    story_quote: "we are getting married, and we want the people we love most right beside us." }),
  maisonTpl("premium-maison-noir", "Maison Noir · Noir & Champagne", "noir", "curtain", ["Ira Malhotra", "Kabir Sethi"], {
    story_quote: "two families, one long table, and a night we will talk about for years." }),
  maisonTpl("premium-maison-bleu", "Maison Bleu · Bleu Nuit", "bleu", "ribbon", ["Tara Nair", "Dev Menon"], {
    story_quote: "after seven years and two cities, we are finally saying forever." }),
].filter(Boolean));
