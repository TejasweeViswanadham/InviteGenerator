// Promo Reels for InviteCraft's own Instagram: 1080×1920 videos drawn on a
// canvas and recorded in the browser (like reelExport.js), each ending with
// "Comment INVITE and we'll send you the link", so families get in touch to order.
//   showcase     – flips through our best designs
//   beforeAfter  – a family's details typed in, the finished invite out
//   walkthrough  – a phone scrolling through a premium wedding website
import { STORY_W as W, STORY_H as H, VIDEO_TYPES } from "@/lib/storyExport";
import { playMelody } from "@/lib/reelExport";

const FPS = 30;
const DARK = "#1C1410";
const CREAM = "#FFF4E4";
const ACCENT = "#E8A27C";
const GOLD = "#D9B26A";
const SERIF = "'Cormorant Garamond', serif";
const SANS = "'Outfit', sans-serif";

export const HOOKS = {
  showcase: [
    "POV: your wedding invite makes everyone cry happy tears",
    "Your wedding invite should be as beautiful as your wedding",
    "Which one would you send to your family?",
    "POV: everyone asks who designed your invite",
  ],
  beforeAfter: [
    "POV: you sent us one WhatsApp message…",
    "Send us your details. We'll do the rest.",
    "From a WhatsApp message to a wedding invite",
  ],
  walkthrough: [
    "POV: Ammamma opens your wedding invite",
    "Not just an invite. Your whole wedding in one link.",
    "Not a PDF. A whole wedding website.",
  ],
};

export const loadImage = (src) =>
  new Promise((resolve) => {
    if (!src) return resolve(null);
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });

const clamp = (v) => Math.min(Math.max(v, 0), 1);
const ease = (v) => 1 - Math.pow(1 - clamp(v), 3);
const easeInOut = (v) => { const x = clamp(v); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
// 0→1→0 visibility of a scene running from a to b, with fades.
const vis = (t, a, b, f = 0.45) => clamp((t - a) / f) * clamp((b - t) / f);

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Draw `img` filling the box (like CSS object-fit: cover).
function cover(ctx, img, x, y, w, h, focusY = 0.5) {
  const s = Math.max(w / img.width, h / img.height);
  const sw = w / s;
  const sh = h / s;
  ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) * focusY, sw, sh, x, y, w, h);
}

function lines(ctx, text, maxW) {
  const words = String(text || "").split(/\s+/);
  const out = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > maxW && line) { out.push(line); line = word; } else line = next;
  }
  if (line) out.push(line);
  return out;
}

// Centered, wrapped text; returns the y below the last line.
function say(ctx, text, y, font, color, maxW = 900, lh = 1.18) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  const size = parseFloat(font.match(/(\d+)px/)[1]);
  const ls = lines(ctx, text, maxW);
  ls.forEach((l, i) => ctx.fillText(l, W / 2, y + i * size * lh));
  return y + (ls.length - 1) * size * lh + size * 0.4;
}

function eyebrow(ctx, text, y, color = ACCENT, size = 30) {
  ctx.font = `600 ${size}px ${SANS}`;
  ctx.letterSpacing = "10px";
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.fillText(text.toUpperCase(), W / 2, y);
  ctx.letterSpacing = "0px";
}

// Blurring a full 1080×1920 frame every frame is too slow and makes the video
// stutter, so each background is blurred once (at quarter size) and reused.
const blurCache = new WeakMap();
export function blurred(img) {
  if (!img) return null;
  let c = blurCache.get(img);
  if (!c) {
    c = document.createElement("canvas");
    c.width = W / 4;
    c.height = H / 4;
    const x = c.getContext("2d");
    x.filter = "blur(9px) saturate(1.15)";
    const s = Math.max(c.width / img.width, c.height / img.height) * 1.1;
    x.drawImage(img, (c.width - img.width * s) / 2, (c.height - img.height * s) / 2, img.width * s, img.height * s);
    blurCache.set(img, c);
  }
  return c;
}

function backdrop(ctx, img, t, darken = 0.62, alpha = 1) {
  if (alpha >= 1) {
    ctx.fillStyle = DARK;
    ctx.fillRect(0, 0, W, H);
  }
  const b = blurred(img);
  if (b) {
    const z = 1.06 + Math.sin(t / 4) * 0.03;
    ctx.globalAlpha = alpha;
    ctx.drawImage(b, -W * (z - 1) / 2, -H * (z - 1) / 2, W * z, H * z);
    ctx.fillStyle = `rgba(20,14,10,${darken})`;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;
  }
}

function sparkles(ctx, list, t, color = GOLD) {
  list.forEach((p) => {
    const y = (p.y - t * p.v) % (H + 40);
    ctx.globalAlpha = 0.25 + 0.35 * Math.sin(t * 2 + p.p) ** 2;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(p.x, y < 0 ? y + H + 40 : y, p.r, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
}

// A phone showing `img` (scaled to the screen width) scrolled down by `scroll` (0–1).
function phone(ctx, img, cx, cy, w, scroll = 0, alpha = 1) {
  const h = w * 2.06;
  const x = cx - w / 2;
  const y = cy - h / 2;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.shadowColor = "rgba(0,0,0,.5)";
  ctx.shadowBlur = 36;
  ctx.shadowOffsetY = 22;
  roundRect(ctx, x, y, w, h, w * 0.13);
  ctx.fillStyle = "#0D0D0D";
  ctx.fill();
  ctx.shadowColor = "transparent";
  const b = w * 0.035;
  roundRect(ctx, x + b, y + b, w - 2 * b, h - 2 * b, w * 0.1);
  ctx.clip();
  ctx.fillStyle = "#FFF";
  ctx.fillRect(x + b, y + b, w - 2 * b, h - 2 * b);
  if (img) {
    const sw = w - 2 * b;
    const s = sw / img.width;
    const visibleH = (h - 2 * b) / s;
    const top = Math.max(0, img.height - visibleH) * clamp(scroll);
    ctx.drawImage(img, 0, top, img.width, Math.min(visibleH, img.height - top), x + b, y + b, sw, Math.min(h - 2 * b, (img.height - top) * s));
  }
  ctx.restore();
  // Notch.
  ctx.save();
  ctx.globalAlpha = alpha;
  roundRect(ctx, cx - w * 0.14, y + b + 12, w * 0.28, w * 0.065, w * 0.033);
  ctx.fillStyle = "#0D0D0D";
  ctx.fill();
  ctx.restore();
}

// A printed-card look: the image with a soft shadow, optionally tilted.
// Tall images (phone screenshots) are cropped from the top to at most 3:4.2.
function card(ctx, img, cx, cy, w, alpha = 1, rot = 0) {
  if (!img) return;
  const srcH = Math.min(img.height, img.width * 1.4);
  const h = w * (srcH / img.width);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.shadowColor = "rgba(0,0,0,.45)";
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 20;
  roundRect(ctx, -w / 2, -h / 2, w, h, 18);
  ctx.fillStyle = "#fff";
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.clip();
  ctx.drawImage(img, 0, 0, img.width, srcH, -w / 2, -h / 2, w, h);
  ctx.restore();
}

function hook(ctx, text, t, a, b) {
  const v = vis(t, a, b);
  if (!v) return;
  ctx.globalAlpha = v;
  const lift = (1 - ease((t - a) / 0.8)) * 60;
  eyebrow(ctx, "InviteCraft", 640 + lift, ACCENT);
  say(ctx, text, 800 + lift, `500 96px ${SERIF}`, CREAM, 900, 1.12);
  ctx.globalAlpha = 1;
}

// Closing screen: what to do next.
// Bold yellow caption box (the style used by the invite Reels people comment on most).
function captionBox(ctx, text, y, pop = 1) {
  ctx.font = `700 54px ${SANS}`;
  const w = Math.min(ctx.measureText(text).width + 70, W - 80);
  const h = 96;
  const s = 0.85 + 0.15 * pop;
  ctx.save();
  ctx.translate(W / 2, y + h / 2);
  ctx.scale(s, s);
  ctx.rotate(-0.012);
  roundRect(ctx, -w / 2, -h / 2, w, h, 18);
  ctx.fillStyle = "#FFE14D";
  ctx.shadowColor = "rgba(0,0,0,.35)";
  ctx.shadowBlur = 18;
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.fillStyle = "#141414";
  ctx.textAlign = "center";
  ctx.fillText(text, 0, 19, W - 120);
  ctx.restore();
}

// Closing screen: ask for a comment with a keyword (comments push the Reel to
// more people, and you reply to each with the link).
function endCard(ctx, t, start, img, keyword = "INVITE") {
  const a = clamp((t - start) / 0.6);
  if (!a) return;
  ctx.globalAlpha = a;
  ctx.fillStyle = "rgba(20,14,10,.55)";
  ctx.fillRect(0, 0, W, H);
  if (img) card(ctx, img, W / 2, 610, 470, a, -0.04);
  const lift = (1 - ease((t - start) / 0.9)) * 50;
  ctx.globalAlpha = a;
  eyebrow(ctx, "InviteCraft · Invitations", 1050 + lift, ACCENT, 28);
  let y = say(ctx, "Want an invite like this?", 1170 + lift, `500 84px ${SERIF}`, CREAM, 900, 1.1);
  // Call to action pill.
  const pillY = y + 70;
  ctx.font = `600 50px ${SANS}`;
  const label = `Comment “${(keyword || "INVITE").toUpperCase()}”`;
  const pw = ctx.measureText(label).width + 120;
  roundRect(ctx, W / 2 - pw / 2, pillY, pw, 112, 56);
  ctx.fillStyle = ACCENT;
  ctx.fill();
  ctx.fillStyle = DARK;
  ctx.textAlign = "center";
  ctx.fillText(label, W / 2, pillY + 74);
  y = say(ctx, "and we'll send you the link", pillY + 190, `italic 46px ${SERIF}`, CREAM, 900);
  ctx.globalAlpha = a * 0.7;
  say(ctx, "or tap the link in bio", y + 70, `400 30px ${SANS}`, CREAM, 900);
  ctx.globalAlpha = 1;
}

/** Records `draw(ctx, t)` for `seconds` with a soft generated soundtrack. Resolves { blob, ext }. */
async function record(seconds, draw, onProgress) {
  await document.fonts?.ready;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  const ac = new AudioContext();
  await ac.resume();
  const dest = ac.createMediaStreamDestination();
  const master = ac.createGain();
  master.connect(dest);
  const stream = new MediaStream([...canvas.captureStream(FPS).getVideoTracks(), ...dest.stream.getAudioTracks()]);
  const mimeType = VIDEO_TYPES.find((t) => MediaRecorder.isTypeSupported(t));
  const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 8_000_000 });
  const chunks = [];
  recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  const stopped = new Promise((resolve) => { recorder.onstop = resolve; });
  draw(ctx, 0);
  // Browsers slow down hidden tabs, which makes the recording stutter.
  let hidden = document.hidden;
  const onVis = () => { if (document.hidden) hidden = true; };
  document.addEventListener("visibilitychange", onVis);
  let slowFrames = 0;
  let last = 0;
  recorder.start(1000);
  playMelody(ac, master, seconds);
  const start = performance.now();
  await new Promise((resolve) => {
    const tick = (now) => {
      const t = Math.min((now - start) / 1000, seconds);
      if (last && now - last > 70) slowFrames += 1;
      last = now;
      draw(ctx, t);
      onProgress(t / seconds);
      if (t < seconds) requestAnimationFrame(tick);
      else resolve();
    };
    requestAnimationFrame(tick);
  });
  recorder.stop();
  await stopped;
  ac.close();
  document.removeEventListener("visibilitychange", onVis);
  return {
    blob: new Blob(chunks, { type: mimeType }),
    ext: mimeType.startsWith("video/mp4") ? "mp4" : "webm",
    choppy: hidden || slowFrames > seconds, // more than ~1 dropped frame a second
    slowFrames,
  };
}

const makeSparkles = () => Array.from({ length: 50 }, () => ({
  x: Math.random() * W, y: Math.random() * H * 2, r: 2 + Math.random() * 4, v: 30 + Math.random() * 90, p: Math.random() * 7,
}));

/**
 * Design showcase. `slides`: [{ src, label, sub, kind: "phone" | "card" }].
 * About 2.2 s per design plus a hook and the closing screen.
 */
export async function recordShowcase({ slides, hookText, keyword }, onProgress = () => {}) {
  const imgs = await Promise.all(slides.map((s) => loadImage(s.src)));
  const items = slides.map((s, i) => ({ ...s, img: imgs[i] })).filter((s) => s.img);
  if (!items.length) throw new Error("No designs could be loaded");
  items.forEach((s) => blurred(s.img));
  const per = 2.4;   // seconds each design is on screen
  const move = 0.55; // slide-in / slide-out time
  const start = 3.1;
  const endAt = start + items.length * per;
  const seconds = endAt + 5;
  const dots = makeSparkles();
  const draw = (ctx, s, x, zoom) => {
    if (s.kind === "card") card(ctx, s.img, x, 860, 700 * zoom);
    else phone(ctx, s.img, x, 860, 560 * zoom);
  };
  return record(seconds, (ctx, t) => {
    const k = Math.min(items.length - 1, Math.max(0, Math.floor((t - start) / per)));
    const local = t - start - k * per;
    // Background: cross-fade from the previous design's colours to the current one.
    const prev = items[Math.max(k - 1, 0)];
    backdrop(ctx, prev.img, t);
    if (k > 0 && local < move) backdrop(ctx, items[k].img, t, 0.62, ease(local / move));
    else backdrop(ctx, items[k].img, t);
    sparkles(ctx, dots, t);
    // The opening line is gone before the first design slides in.
    hook(ctx, hookText, t, 0, start - move);
    if (t >= start - move && t < endAt + move) {
      const cur = items[k];
      const zoom = 1 + Math.max(local, 0) * 0.012;
      if (t < start) {
        // First design slides in as the opening line fades out.
        draw(ctx, cur, W / 2 + (1 - ease((t - start + move) / move)) * W, 1);
      } else if (t >= endAt) {
        // Last design slides out before the closing screen.
        draw(ctx, items[items.length - 1], W / 2 - ease((t - endAt) / move) * W, 1 + per * 0.012);
      } else {
        if (k > 0 && local < move) {
          // Previous design slides out to the left while the new one comes in from the right.
          draw(ctx, items[k - 1], W / 2 - ease(local / move) * W, 1 + per * 0.012);
          draw(ctx, cur, W / 2 + (1 - ease(local / move)) * W, zoom);
        } else draw(ctx, cur, W / 2, zoom);
        // Name of the design, only once it has settled.
        const la = clamp((local - move + 0.1) / 0.3) * clamp((per - local) / 0.2);
        if (la) {
          ctx.globalAlpha = la;
          eyebrow(ctx, `${k + 1} / ${items.length}`, 1560, ACCENT, 26);
          say(ctx, cur.label, 1650, `500 74px ${SERIF}`, CREAM, 940);
          if (cur.sub) say(ctx, cur.sub, 1730, `400 32px ${SANS}`, "rgba(255,244,228,.75)", 940);
          ctx.globalAlpha = 1;
        }
      }
    }
    endCard(ctx, t, endAt + 0.45, items[0].img, keyword);
  }, onProgress);
}

/** Before / after: the family's details typed as a message, then the finished invite. */
export async function recordBeforeAfter({ src, details, hookText, keyword }, onProgress = () => {}) {
  const img = await loadImage(src);
  if (!img) throw new Error("The invite design could not be loaded");
  const seconds = 16;
  const dots = makeSparkles();
  const text = details.filter(Boolean);
  const total = text.join("").length;
  return record(seconds, (ctx, t) => {
    backdrop(ctx, t < 7.2 ? null : img, t, 0.6);
    if (t < 7.2) {
      ctx.fillStyle = "#14100D";
      ctx.fillRect(0, 0, W, H);
    }
    sparkles(ctx, dots, t, t < 7.2 ? "rgba(232,162,124,.6)" : GOLD);
    hook(ctx, hookText, t, 0, 2.4);
    // BEFORE: a chat message being typed.
    let v = vis(t, 2.2, 7.4);
    if (v) {
      ctx.globalAlpha = v;
      eyebrow(ctx, "Before", 560, ACCENT);
      say(ctx, "You send us", 670, `italic 60px ${SERIF}`, CREAM);
      const shown = Math.floor(clamp((t - 2.8) / 3.4) * total);
      let left = shown;
      const bx = 110;
      const bw = W - 220;
      ctx.font = `400 46px ${SANS}`;
      const rows = text.map((l) => { const n = Math.min(l.length, Math.max(left, 0)); left -= l.length; return l.slice(0, n); });
      const wrapped = rows.flatMap((r) => (r ? lines(ctx, r, bw - 100) : [""]));
      const bh = 80 + wrapped.length * 66 + 40;
      roundRect(ctx, bx, 780, bw, bh, 36);
      ctx.fillStyle = "#DCF8C6";
      ctx.fill();
      ctx.fillStyle = "#1B2B1E";
      ctx.textAlign = "left";
      wrapped.forEach((l, k) => ctx.fillText(l, bx + 50, 870 + k * 66));
      if (shown < total && Math.floor(t * 2) % 2) {
        const last = wrapped[wrapped.length - 1] || "";
        ctx.fillRect(bx + 54 + ctx.measureText(last).width, 830 + (wrapped.length - 1) * 66, 4, 50);
      }
      ctx.textAlign = "center";
      ctx.globalAlpha = 1;
    }
    // Flash between the two.
    const f = vis(t, 6.9, 7.7, 0.4);
    if (f) { ctx.fillStyle = `rgba(255,244,228,${f * 0.9})`; ctx.fillRect(0, 0, W, H); }
    // AFTER: the finished invite.
    v = vis(t, 7.3, 12.4, 0.35);
    if (v) {
      ctx.globalAlpha = v;
      eyebrow(ctx, "After", 300, ACCENT);
      say(ctx, "We design this", 410, `italic 60px ${SERIF}`, CREAM);
      card(ctx, img, W / 2, 1090, 760 * (0.94 + ease((t - 7.3) / 1.2) * 0.06 + (t - 7.3) * 0.01), v);
      ctx.globalAlpha = 1;
    }
    endCard(ctx, t, 12.5, img, keyword);
  }, onProgress);
}

// Opening doors drawn over the phone screen (p: 0 closed → 1 open).
function doors(ctx, cx, cy, w, p, color) {
  const h = w * 2.06;
  const b = w * 0.035;
  const x = cx - w / 2 + b;
  const y = cy - h / 2 + b;
  const sw = w - 2 * b;
  const sh = h - 2 * b;
  const open = easeInOut(p);
  ctx.save();
  roundRect(ctx, x, y, sw, sh, w * 0.1);
  ctx.clip();
  [0, 1].forEach((side) => {
    const dw = (sw / 2) * (1 - open);
    const dx = side ? x + sw - dw : x;
    ctx.fillStyle = color;
    ctx.fillRect(dx, y, dw, sh);
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 6;
    ctx.strokeRect(dx + 18, y + 40, Math.max(dw - 36, 0), sh - 80);
    ctx.fillStyle = GOLD;
    ctx.beginPath();
    ctx.arc(side ? dx + 34 : dx + dw - 34, y + sh / 2, 12, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

const TOUR = [
  [0.0, "Guests open your invite"],
  [0.16, "Your story, beautifully told"],
  [0.38, "Every function, one link"],
  [0.62, "Live countdown & directions"],
  [0.85, "RSVP in one tap"],
];

/** Phone scrolling through a premium wedding website (`src` is a full-length snapshot). */
export async function recordWalkthrough({ src, hookText, keyword, color = "#7A1428" }, onProgress = () => {}) {
  const img = await loadImage(src);
  if (!img) throw new Error("The website snapshot could not be loaded");
  const seconds = 24;
  const dots = makeSparkles();
  const S0 = 4.6;
  const S1 = 18.6;
  return record(seconds, (ctx, t) => {
    backdrop(ctx, img, t, 0.66);
    sparkles(ctx, dots, t);
    hook(ctx, hookText, t, 0, 2.5);
    const v = vis(t, 2.2, 19.3, 0.35);
    if (v) {
      const raw = clamp((t - S0) / (S1 - S0));
      // Ease in and out of a few stops so each section is readable.
      const scroll = raw - Math.sin(raw * Math.PI * 8) / (Math.PI * 8) * 0.9;
      const lift = (1 - ease((t - 2.2) / 0.8)) * 120;
      phone(ctx, img, W / 2, 900 + lift, 600, clamp(scroll), v);
      if (t < S0 + 0.3) doors(ctx, W / 2, 900 + lift, 600, clamp((t - 3.2) / 1.3), color);
      const step = TOUR.filter(([at]) => raw >= at).pop();
      if (step && t > 3) {
        ctx.globalAlpha = v;
        eyebrow(ctx, "Premium wedding website", 108, ACCENT, 26);
        captionBox(ctx, step[1], 148, ease((t - Math.max(3, S0 + step[0] * (S1 - S0))) / 0.35));
        ctx.globalAlpha = 1;
      }
    }
    endCard(ctx, t, 19.4, img, keyword);
  }, onProgress);
}

export const promoVideoSupported = () =>
  typeof MediaRecorder !== "undefined" && typeof AudioContext !== "undefined" &&
  VIDEO_TYPES.some((t) => MediaRecorder.isTypeSupported(t));
