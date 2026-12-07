// 30-second 9:16 Instagram Reel of an invitation: an envelope opening,
// the card reveal, a screen per detail and a closing call to action, with the
// invitation's own music (or a soft generated melody when it can't be used).
import { fileUrl } from "@/lib/templates";
import { themeOf } from "@/lib/premium";
import { firstName } from "@/components/premium/helpers";
import { STORY_W as W, STORY_H as H, VIDEO_TYPES } from "@/lib/storyExport";

export const REEL_SECONDS = 30;
const FPS = 30;

const loadImage = (src) =>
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
// 0→1→0 visibility of a scene running from a to b with fades.
const vis = (t, a, b, f = 0.6) => clamp((t - a) / f) * clamp((b - t) / f);

// What the Reel says, from a classic card or a premium website.
export function reelContent(data) {
  const premium = data.layout === "premium";
  const w = data.website || {};
  const t = premium ? themeOf(data.theme) : null;
  const names = premium ? `${firstName(w.bride)} & ${firstName(w.groom)}` : data.title || "You're invited";
  const details = premium
    ? [
        { eyebrow: "Save the date", lines: [w.date_line, w.time_line].filter(Boolean) },
        { eyebrow: "Where", lines: [w.venue?.name || w.place_line, w.venue?.address].filter(Boolean) },
        { eyebrow: "The celebrations", lines: (w.events || []).filter((e) => e.name).slice(0, 4).map((e) => [e.name, e.date].filter(Boolean).join(" · ")) },
      ]
    : [
        { eyebrow: "Save the date", lines: [data.date_text, data.time_text].filter(Boolean) },
        { eyebrow: "Where", lines: [data.venue].filter(Boolean) },
        { eyebrow: data.hosts || "A note for you", lines: [data.message].filter(Boolean) },
      ];
  return {
    names,
    eyebrow: premium ? w.invocation || "You're invited" : data.subtitle || "You're invited",
    details: details.filter((d) => d.lines.length),
    cta: premium ? w.closing || "Kindly RSVP" : data.rsvp || "Kindly RSVP",
    heading: premium ? "'Cormorant Garamond', serif" : data.heading_font || "'Cormorant Garamond', serif",
    primary: t?.primary || data.accent_color || "#8E1B2C",
    dark: t?.primaryDark || "#1C1410",
    gold: t?.gold || "#C9A24A",
    light: t?.goldLight || "#F6E7C8",
    seal: premium ? w.seal_symbol || "♥" : "♥",
    image: premium ? w.hero_image : "",
    music: data.music_url ? fileUrl(data.music_url) : "",
  };
}

function wrap(ctx, text, maxW) {
  const out = [];
  for (const para of String(text).split("\n")) {
    let line = "";
    for (const word of para.split(/\s+/)) {
      const next = line ? `${line} ${word}` : word;
      if (ctx.measureText(next).width > maxW && line) { out.push(line); line = word; } else line = next;
    }
    out.push(line);
  }
  return out;
}

function centered(ctx, text, y, font, color, maxW = 880, lh = 1.25) {
  ctx.font = font;
  ctx.fillStyle = color;
  const size = parseInt(font.match(/(\d+)px/)[1], 10);
  const lines = wrap(ctx, text, maxW);
  lines.forEach((l, i) => ctx.fillText(l, W / 2, y + i * size * lh));
  return y + lines.length * size * lh;
}

// The blurred background is made once at quarter size and reused every frame;
// blurring the full frame each time is too slow and makes the video stutter.
const blurCache = new WeakMap();
function blurredBackdrop(img) {
  let c = blurCache.get(img);
  if (!c) {
    c = document.createElement("canvas");
    c.width = W / 4;
    c.height = H / 4;
    const x = c.getContext("2d");
    x.filter = "blur(9px)";
    const s = Math.max(c.width / img.width, c.height / img.height) * 1.2;
    x.drawImage(img, (c.width - img.width * s) / 2, (c.height - img.height * s) / 2, img.width * s, img.height * s);
    blurCache.set(img, c);
  }
  return c;
}

function backdrop(ctx, c, img, t) {
  ctx.fillStyle = c.dark;
  ctx.fillRect(0, 0, W, H);
  if (img) {
    const z = 1 + t * 0.004;
    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.drawImage(blurredBackdrop(img), (W - W * z) / 2, (H - H * z) / 2, W * z, H * z);
    ctx.restore();
    ctx.fillStyle = "rgba(0,0,0,0.4)";
    ctx.fillRect(0, 0, W, H);
  }
  const g = ctx.createRadialGradient(W / 2, H * 0.45, 100, W / 2, H / 2, H * 0.75);
  g.addColorStop(0, "rgba(255,255,255,0.06)");
  g.addColorStop(1, "rgba(0,0,0,0.45)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

function particles(ctx, list, c, t) {
  for (const p of list) {
    const y = (p.y - p.v * t + H * 2) % (H + 40);
    ctx.globalAlpha = 0.3 + 0.5 * Math.abs(Math.sin(p.p + t * 1.6));
    ctx.fillStyle = c.light;
    ctx.beginPath();
    ctx.arc(p.x + Math.sin(p.p + t * 0.8) * 20, y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function rule(ctx, y, c, width = 260) {
  ctx.fillStyle = c.gold;
  ctx.fillRect(W / 2 - width / 2, y, width, 2);
  ctx.beginPath();
  ctx.arc(W / 2, y + 1, 7, 0, Math.PI * 2);
  ctx.fill();
}

function drawCardImage(ctx, card, cx, cy, w, alpha = 1) {
  if (!card) return;
  const h = (w * card.height) / card.width;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.shadowColor = "rgba(0,0,0,0.45)";
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 20;
  ctx.drawImage(card, cx - w / 2, cy - h / 2, w, h);
  ctx.restore();
}

// Envelope with a flap that swings open (p 0→1) and a card rising out (rise 0→1).
function envelope(ctx, c, card, p, rise) {
  const ew = 900, eh = 600, x = (W - ew) / 2, y = 980;
  ctx.fillStyle = c.dark;
  ctx.fillRect(x, y, ew, eh);
  const flap = Math.cos(Math.PI * clamp(p)); // 1 closed → -1 fully open
  const drawFlap = () => {
    ctx.save();
    ctx.translate(0, y);
    ctx.scale(1, flap);
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + ew, 0);
    ctx.lineTo(W / 2, eh * 0.62);
    ctx.closePath();
    ctx.fillStyle = flap > 0 ? c.primary : c.dark;
    ctx.fill();
    ctx.restore();
  };
  if (flap <= 0) drawFlap();
  if (card && rise > 0) {
    const cw = 720, ch = (cw * card.height) / card.width;
    const top = y + 40 - ease(rise) * (ch - 120);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, y + eh * 0.55);
    ctx.clip();
    ctx.drawImage(card, W / 2 - cw / 2, top, cw, ch);
    ctx.restore();
  } else if (!card && rise > 0) {
    ctx.fillStyle = "#FFFBF3";
    ctx.fillRect(W / 2 - 360, y + 40 - ease(rise) * 520, 720, 560);
  }
  // Front pocket.
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(W / 2, y + eh * 0.55);
  ctx.lineTo(x + ew, y);
  ctx.lineTo(x + ew, y + eh);
  ctx.lineTo(x, y + eh);
  ctx.closePath();
  ctx.fillStyle = c.primary;
  ctx.fill();
  ctx.strokeStyle = c.gold;
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 18, y + 18, ew - 36, eh - 36);
  if (flap > 0) {
    drawFlap();
    ctx.save();
    ctx.globalAlpha = clamp(flap * 1.5);
    ctx.fillStyle = c.gold;
    ctx.beginPath();
    ctx.arc(W / 2, y + eh * 0.62 * flap, 74, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c.dark;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "600 56px 'Cormorant Garamond', serif";
    ctx.fillText(c.seal.slice(0, 3), W / 2, y + eh * 0.62 * flap + 2);
    ctx.restore();
  }
}

function frame(ctx, c, imgs, t, list) {
  const { card, hero } = imgs;
  backdrop(ctx, c, hero || card, t);
  particles(ctx, list, c, t);
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  const light = c.light;

  // 1. Intro (0–4s)
  let a = vis(t, 0, 4);
  if (a) {
    ctx.globalAlpha = a;
    ctx.font = "600 30px 'Outfit', sans-serif";
    ctx.letterSpacing = "10px";
    ctx.fillStyle = c.gold;
    ctx.fillText("YOU'RE INVITED", W / 2, 760);
    ctx.letterSpacing = "0px";
    const y = centered(ctx, c.names, 900 + (1 - ease(t / 1.5)) * 40, `400 118px ${c.heading}`, light, 900, 1.1);
    rule(ctx, y + 10, c);
    centered(ctx, c.eyebrow, y + 110, "italic 44px 'Cormorant Garamond', serif", light, 860);
    ctx.globalAlpha = 1;
  }
  // 2. Envelope opening (3.5–10s)
  a = vis(t, 3.5, 10);
  if (a) {
    ctx.globalAlpha = a;
    centered(ctx, "Tap to open", 700, "italic 50px 'Cormorant Garamond', serif", light);
    envelope(ctx, { ...c }, card || hero, (t - 5) / 1.6, (t - 6.6) / 2.4);
    ctx.globalAlpha = 1;
  }
  // 3. Card reveal with a slow zoom (9.5–16s)
  a = vis(t, 9.5, 16);
  if (a && (card || hero)) {
    drawCardImage(ctx, card || hero, W / 2, H / 2 - 40, 860 + (t - 9.5) * 14, a);
  }
  // 4. Details (15.5–26s), split evenly.
  const span = 10.5 / Math.max(c.details.length, 1);
  c.details.forEach((d, i) => {
    const s = 15.5 + i * span;
    const v = vis(t, s, s + span + 0.3);
    if (!v) return;
    ctx.globalAlpha = v;
    const lift = (1 - ease((t - s) / 0.9)) * 50;
    ctx.font = "600 30px 'Outfit', sans-serif";
    ctx.letterSpacing = "10px";
    ctx.fillStyle = c.gold;
    ctx.fillText(d.eyebrow.toUpperCase().slice(0, 40), W / 2, 640 + lift);
    ctx.letterSpacing = "0px";
    rule(ctx, 690 + lift, c, 180);
    let y = 830 + lift;
    d.lines.forEach((line, j) => {
      const big = j === 0 && d.lines.length <= 2;
      y = centered(ctx, line, y, big ? `400 84px ${c.heading}` : "400 50px 'Cormorant Garamond', serif", light, 900, 1.25) + 30;
    });
    ctx.globalAlpha = 1;
  });
  // 5. Call to action (25.5–30s)
  a = clamp((t - 25.5) / 0.7);
  if (a) {
    ctx.globalAlpha = a;
    if (card || hero) drawCardImage(ctx, card || hero, W / 2, 620, 520, a);
    const y = centered(ctx, c.names, 1150, `400 92px ${c.heading}`, light, 900, 1.1);
    centered(ctx, c.promo ? "Want an invite like this?" : c.cta, y + 40, "italic 52px 'Cormorant Garamond', serif", light, 860);
    ctx.font = "600 30px 'Outfit', sans-serif";
    ctx.letterSpacing = "8px";
    ctx.fillStyle = c.gold;
    ctx.fillText(c.promo ? `COMMENT “${c.keyword}” FOR THE LINK` : "LINK IN BIO · RSVP", W / 2, 1640);
    ctx.letterSpacing = "0px";
    ctx.font = "400 26px 'Outfit', sans-serif";
    ctx.fillStyle = light;
    ctx.globalAlpha = a * 0.7;
    ctx.fillText(c.promo ? "Designed by InviteCraft" : "Made with InviteCraft", W / 2, 1720);
    ctx.globalAlpha = 1;
  }
}

// A soft generated melody (pad + chimes) used when the invite has no usable music.
export function playMelody(ac, out, seconds) {
  const notes = [261.63, 329.63, 392, 493.88, 440, 392, 329.63, 293.66];
  const now = ac.currentTime;
  [130.81, 196, 261.63].forEach((f) => {
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = "sine";
    o.frequency.value = f;
    g.gain.setValueAtTime(0, now);
    g.gain.linearRampToValueAtTime(0.05, now + 2);
    g.gain.setValueAtTime(0.05, now + seconds - 2);
    g.gain.linearRampToValueAtTime(0, now + seconds);
    o.connect(g).connect(out);
    o.start(now);
    o.stop(now + seconds);
  });
  for (let i = 0; i < seconds * 2 - 2; i++) {
    const o = ac.createOscillator();
    const g = ac.createGain();
    const at = now + 0.5 + i * 0.5;
    o.type = "triangle";
    o.frequency.value = notes[i % notes.length] * (i % 16 >= 8 ? 1.5 : 1);
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(0.09, at + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 1.4);
    o.connect(g).connect(out);
    o.start(at);
    o.stop(at + 1.5);
  }
}

async function musicSource(ac, url) {
  if (!url) return null;
  try {
    const res = await fetch(url, { mode: "cors" });
    if (!res.ok) return null;
    return await ac.decodeAudioData(await res.arrayBuffer());
  } catch {
    return null;
  }
}

/**
 * Records the Reel in real time (REEL_SECONDS). `cardDataUrl` is a snapshot
 * of a classic card (premium sites use their hero image). `onProgress` gets 0–1.
 * `options.promo` swaps the guest call to action for a "Comment <keyword> for the link" ending.
 * Resolves { blob, ext, usedOwnMusic }.
 */
export async function recordReel(data, cardDataUrl, onProgress = () => {}, options = {}) {
  const c = { ...reelContent(data), promo: !!options.promo, keyword: (options.keyword || "INVITE").toUpperCase() };
  await document.fonts?.ready;
  const [card, hero] = await Promise.all([loadImage(cardDataUrl), loadImage(c.image ? fileUrl(c.image) : "")]);
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  const ac = new AudioContext();
  await ac.resume();
  const dest = ac.createMediaStreamDestination();
  const master = ac.createGain();
  master.connect(dest);
  const buffer = await musicSource(ac, c.music);
  const startAudio = () => {
    if (buffer) {
      const src = ac.createBufferSource();
      src.buffer = buffer;
      src.loop = true;
      src.connect(master);
      const now = ac.currentTime;
      master.gain.setValueAtTime(0, now);
      master.gain.linearRampToValueAtTime(0.9, now + 1.5);
      master.gain.setValueAtTime(0.9, now + REEL_SECONDS - 2.5);
      master.gain.linearRampToValueAtTime(0, now + REEL_SECONDS);
      src.start(now);
      src.stop(now + REEL_SECONDS + 0.2);
    } else playMelody(ac, master, REEL_SECONDS);
  };

  const stream = new MediaStream([...canvas.captureStream(FPS).getVideoTracks(), ...dest.stream.getAudioTracks()]);
  const mimeType = VIDEO_TYPES.find((t) => MediaRecorder.isTypeSupported(t));
  const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 8_000_000 });
  const chunks = [];
  recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  const stopped = new Promise((resolve) => { recorder.onstop = resolve; });
  const list = Array.from({ length: 60 }, () => ({
    x: Math.random() * W, y: Math.random() * H * 2, r: 2 + Math.random() * 5,
    v: 40 + Math.random() * 110, p: Math.random() * Math.PI * 2,
  }));

  frame(ctx, c, { card, hero }, 0, list);
  recorder.start(1000);
  startAudio();
  const start = performance.now();
  await new Promise((resolve) => {
    const tick = (now) => {
      const t = (now - start) / 1000;
      frame(ctx, c, { card, hero }, Math.min(t, REEL_SECONDS), list);
      onProgress(Math.min(t / REEL_SECONDS, 1));
      if (t < REEL_SECONDS) requestAnimationFrame(tick);
      else resolve();
    };
    requestAnimationFrame(tick);
  });
  recorder.stop();
  await stopped;
  ac.close();
  return { blob: new Blob(chunks, { type: mimeType }), ext: mimeType.startsWith("video/mp4") ? "mp4" : "webm", usedOwnMusic: !!buffer };
}
