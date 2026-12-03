// 9:16 Instagram Story / WhatsApp Status exports built from a card snapshot.
export const STORY_W = 1080;
export const STORY_H = 1920;
const CARD_W = 880;
const CARD_H = (CARD_W * 4) / 3;

const loadImage = (src) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });

function drawBackdrop(ctx, img) {
  const scale = Math.max(STORY_W / img.width, STORY_H / img.height) * 1.15;
  const w = img.width * scale;
  const h = img.height * scale;
  ctx.save();
  ctx.filter = "blur(42px) saturate(1.15)";
  ctx.drawImage(img, (STORY_W - w) / 2, (STORY_H - h) / 2, w, h);
  ctx.restore();
  ctx.fillStyle = "rgba(20,14,10,0.38)";
  ctx.fillRect(0, 0, STORY_W, STORY_H);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawCard(ctx, img, scale = 1, alpha = 1) {
  const w = CARD_W * scale;
  const h = CARD_H * scale;
  const x = (STORY_W - w) / 2;
  const y = 330 + (CARD_H - h) / 2;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.shadowColor = "rgba(0,0,0,0.45)";
  ctx.shadowBlur = 60;
  ctx.shadowOffsetY = 24;
  roundRect(ctx, x, y, w, h, 28);
  ctx.fillStyle = "#fff";
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.clip();
  ctx.drawImage(img, x, y, w, h);
  ctx.restore();
}

function drawText(ctx, { eyebrow, cta, footer }, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = "#FFF7EC";
  ctx.textAlign = "center";
  ctx.font = "600 30px 'Outfit', sans-serif";
  ctx.letterSpacing = "10px";
  ctx.fillText(eyebrow.toUpperCase(), STORY_W / 2, 230);
  ctx.letterSpacing = "0px";
  ctx.font = "italic 58px 'Cormorant Garamond', serif";
  ctx.fillText(cta, STORY_W / 2, 1660);
  ctx.font = "400 28px 'Outfit', sans-serif";
  ctx.globalAlpha = alpha * 0.8;
  ctx.fillText(footer, STORY_W / 2, 1740);
  ctx.restore();
}

const DEFAULT_TEXT = {
  eyebrow: "You're invited",
  cta: "Tap the link to RSVP",
  footer: "Made with InviteCraft",
};

export async function storyImageBlob(cardDataUrl, text = DEFAULT_TEXT) {
  const img = await loadImage(cardDataUrl);
  const canvas = document.createElement("canvas");
  canvas.width = STORY_W;
  canvas.height = STORY_H;
  const ctx = canvas.getContext("2d");
  drawBackdrop(ctx, img);
  drawCard(ctx, img);
  drawText(ctx, { ...DEFAULT_TEXT, ...text });
  return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
}

// MP4 with AAC sound first (what Instagram handles best), then other formats the browser can record.
export const VIDEO_TYPES = ["video/mp4;codecs=avc1,mp4a.40.2", "video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4;codecs=avc1", "video/mp4", "video/webm;codecs=vp9", "video/webm"];
export const storyVideoSupported = () =>
  typeof MediaRecorder !== "undefined" && VIDEO_TYPES.some((t) => MediaRecorder.isTypeSupported(t));

// A 6-second animated Story: the card eases in while golden sparkles drift up.
export async function storyVideoBlob(cardDataUrl, text = DEFAULT_TEXT, seconds = 6) {
  const img = await loadImage(cardDataUrl);
  const canvas = document.createElement("canvas");
  canvas.width = STORY_W;
  canvas.height = STORY_H;
  const ctx = canvas.getContext("2d");
  const mimeType = VIDEO_TYPES.find((t) => MediaRecorder.isTypeSupported(t));
  const recorder = new MediaRecorder(canvas.captureStream(30), { mimeType, videoBitsPerSecond: 6_000_000 });
  const chunks = [];
  recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  const sparkles = Array.from({ length: 46 }, () => ({
    x: Math.random() * STORY_W, y: STORY_H * (0.4 + Math.random() * 0.7),
    r: 2 + Math.random() * 5, v: 60 + Math.random() * 140, p: Math.random() * Math.PI * 2,
  }));
  const copy = { ...DEFAULT_TEXT, ...text };
  const done = new Promise((resolve) => { recorder.onstop = resolve; });
  recorder.start();
  const start = performance.now();
  await new Promise((resolve) => {
    const frame = (now) => {
      const t = (now - start) / 1000;
      const ease = 1 - Math.pow(1 - Math.min(t / 1.4, 1), 3);
      drawBackdrop(ctx, img);
      for (const s of sparkles) {
        const y = (s.y - s.v * t + STORY_H) % STORY_H;
        ctx.globalAlpha = 0.35 + 0.45 * Math.abs(Math.sin(s.p + t * 2));
        ctx.fillStyle = "#F6D58A";
        ctx.beginPath();
        ctx.arc(s.x + Math.sin(s.p + t) * 14, y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      drawCard(ctx, img, 0.9 + 0.1 * ease + 0.015 * Math.sin(t * 1.4), ease);
      drawText(ctx, copy, Math.min(Math.max((t - 0.6) / 0.8, 0), 1));
      if (t < seconds) requestAnimationFrame(frame);
      else resolve();
    };
    requestAnimationFrame(frame);
  });
  recorder.stop();
  await done;
  return { blob: new Blob(chunks, { type: mimeType }), ext: mimeType.startsWith("video/mp4") ? "mp4" : "webm" };
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
