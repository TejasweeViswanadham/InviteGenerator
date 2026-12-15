// Jaadu openers: blow/swipe the glitter, lift the veil, ring the bells,
// tilt the mandap, light the sparklers — plus carved doors, ribbon and
// scratch hearts.
const { test } = require("@playwright/test");
const { B, PHONE, chk, open, site, noErrors } = require("./helpers");

const gone = async (p, op) => (await p.locator(`[data-testid="opener-${op}"]`).count()) === 0;
const swipe = async (p, k) => {
  const y = 60 + (k * 97) % 760;
  await p.mouse.move(10, y);
  await p.mouse.down();
  await p.mouse.move(380, y + (k % 2 ? 40 : -40), { steps: 12 });
  await p.mouse.up();
};
// Brush the glitter away one stroke at a time, stopping as soon as the curtain rises.
const clearGlitter = async (p) => {
  let n = 0;
  while (n < 36 && !(await p.locator(".mj-open").count())) await swipe(p, n++);
  return n;
};

test("blow opener: swiping clears the glitter, then the stage show plays", async ({ browser }) => {
  const { ctx, p, errs } = await site(browser, "premium-jaadu-ruby");
  chk(await p.locator('[data-testid="opener-blow"]').count() === 1, "blow opener shows on Ruby Hour");
  await p.click('[data-testid="opener-tap"]', { position: { x: 200, y: 700 } });
  await p.waitForTimeout(800);
  const n = await clearGlitter(p);
  chk(await p.locator(".mj-open").count() === 1, `swiping clears the glitter (${n} swipes)`);
  await p.waitForTimeout(4800);
  chk(await p.locator('[data-testid="opener-enter"]').count() === 1, "stage shows Open button");
  await p.click('[data-testid="opener-enter"]');
  await p.waitForTimeout(1300);
  chk(await gone(p, "blow"), "blow opener goes away");
  await noErrors(errs, ctx);
});

test("blow opener: microphone path, and the mic is released afterwards", async ({ browser }) => {
  const { ctx, p, errs } = await site(browser, "premium-jaadu-ruby", {}, { ...PHONE, permissions: ["microphone"] });
  await p.evaluate(() => {
    const o = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    navigator.mediaDevices.getUserMedia = async (c) => { const s = await o(c); window.__mic = s; return s; };
  });
  await p.click('[data-testid="opener-tap"]', { position: { x: 200, y: 700 } });
  await p.waitForTimeout(1200);
  chk((await p.textContent('[data-testid="opener-blow"]')).includes("listening"), "mic path says listening");
  await clearGlitter(p);
  await p.waitForTimeout(1500);
  const live = await p.evaluate(() => window.__mic && window.__mic.getTracks().some((t) => t.readyState === "live"));
  chk(live === false, "microphone stopped once the stage opens");
  await noErrors(errs, ctx);
});

test("veil: swipe up lifts it, a small drag does not", async ({ browser }) => {
  let { ctx, p, errs } = await site(browser, "premium-jaadu-ghunghat");
  chk(await p.locator('[data-testid="opener-veil"]').count() === 1, "veil opener shows");
  await p.mouse.move(195, 640); await p.mouse.down();
  await p.mouse.move(195, 200, { steps: 16 }); await p.mouse.up();
  await p.waitForTimeout(1500);
  chk(await p.locator('[data-testid="opener-enter"]').count() === 1, "swipe up lifts the veil");
  await p.click('[data-testid="opener-enter"]');
  await p.waitForTimeout(1300);
  chk(await gone(p, "veil"), "veil opener goes away");
  await noErrors(errs, ctx);

  ({ ctx, p, errs } = await site(browser, "premium-jaadu-ghunghat"));
  await p.mouse.move(195, 640); await p.mouse.down();
  await p.mouse.move(195, 600, { steps: 4 }); await p.mouse.up();
  await p.waitForTimeout(1500);
  chk(await p.locator('[data-testid="opener-enter"]').count() === 0, "a small drag does not lift the veil");
  await noErrors(errs, ctx);
});

test("bells: three shakes (or taps) open the doors", async ({ browser }) => {
  let { ctx, p, errs } = await site(browser, "premium-jaadu-ghanti");
  chk(await p.locator('[data-testid="opener-bells"]').count() === 1, "bells opener shows");
  await p.click(".mj-bell-card");
  for (let i = 0; i < 3; i++) {
    await p.evaluate(() => {
      const f = (x) => window.dispatchEvent(new DeviceMotionEvent("devicemotion", { accelerationIncludingGravity: { x, y: 9.8, z: 0 } }));
      f(0); f(25);
    });
    await p.waitForTimeout(600);
  }
  chk((await p.textContent(".mj-bell-card")).includes("3 / 3"), "three shakes ring three times");
  await p.waitForTimeout(4200);
  chk(await gone(p, "bells"), "doors open and bells opener goes away");
  await noErrors(errs, ctx);

  ({ ctx, p, errs } = await site(browser, "premium-jaadu-ghanti"));
  for (let i = 0; i < 3; i++) { await p.click('[data-testid="bell"] >> nth=0'); await p.waitForTimeout(550); }
  await p.waitForTimeout(4200);
  chk(await gone(p, "bells"), "tapping the bells works too");
  await noErrors(errs, ctx);
});

test("mandap: tilting moves the layers, a tap steps inside", async ({ browser }) => {
  const { ctx, p, errs } = await site(browser, "premium-jaadu-mandap");
  chk(await p.locator('[data-testid="opener-mandap"]').count() === 1, "mandap opener shows");
  await p.click('[data-testid="opener-mandap"]');
  await p.evaluate(() => window.dispatchEvent(new DeviceOrientationEvent("deviceorientation", { alpha: 0, beta: 40, gamma: 0 })));
  await p.evaluate(() => window.dispatchEvent(new DeviceOrientationEvent("deviceorientation", { alpha: 0, beta: 52, gamma: -22 })));
  await p.waitForTimeout(300);
  const tf = await p.evaluate(() => document.querySelector(".mj-front").style.transform);
  chk(tf.includes("-"), `tilting moves the layers (${tf})`);
  await p.click('[data-testid="opener-mandap"]');
  await p.waitForTimeout(1900);
  chk(await gone(p, "mandap"), "tap steps inside the mandap");
  await noErrors(errs, ctx);
});

test("sparklers: swiping across the tips lights them all", async ({ browser }) => {
  const { ctx, p, errs } = await site(browser, "premium-jaadu-phuljhadi");
  chk(await p.locator('[data-testid="opener-sparklers"]').count() === 1, "sparklers opener shows");
  await p.click('[data-testid="opener-tap"]', { position: { x: 20, y: 20 } });
  chk(await p.locator('[data-testid="opener-sparklers"]').count() === 1, "tapping before lighting does not skip");
  const pts = [];
  for (let o = -0.62; o <= 0.62; o += 0.04) pts.push([195 + Math.sin(o) * 340, 854 - Math.cos(o) * 340]);
  await p.mouse.move(...pts[0]); await p.mouse.down();
  for (const q of pts) await p.mouse.move(...q, { steps: 2 });
  await p.mouse.up();
  await p.waitForTimeout(1600);
  chk(await p.locator(".mj-spark-on").count() === 1, "swiping lights all sparklers");
  await p.click('[data-testid="opener-tap"]');
  await p.waitForTimeout(1300);
  chk(await gone(p, "sparklers"), "sparklers opener goes away");
  await noErrors(errs, ctx);
});

for (const [tpl, op] of [["premium-tanjore-kalyanam", "carved"], ["premium-lovestory-film", "ribbon"]]) {
  test(`${op} opener on ${tpl} opens with a tap`, async ({ browser }) => {
    const { ctx, p, errs } = await site(browser, tpl, { opener: op });
    chk(await p.locator(`[data-testid="opener-${op}"]`).count() === 1, `${op} opener shows`);
    await p.click('[data-testid="opener-tap"]');
    await p.waitForTimeout(3500);
    chk(await gone(p, op), `${op} opener goes away after tap`);
    await noErrors(errs, ctx);
  });
}

test("scratch hearts reveal the date; a tiny scratch does not", async ({ browser }) => {
  let { ctx, p, errs } = await site(browser, "premium-floral-blush", { opener: "envelope", scratch_date: true, scratch_style: "hearts" });
  await p.click('[data-testid="premium-seal-btn"]');
  await p.waitForTimeout(1500);
  const sd = p.locator('[data-testid="scratch-date"]');
  await sd.scrollIntoViewIfNeeded();
  const coins = p.locator('[data-testid="scratch-coin"]');
  for (let i = 0; i < await coins.count(); i++) {
    const bx = await coins.nth(i).boundingBox();
    await p.mouse.move(bx.x + bx.width * 0.2, bx.y + bx.height * 0.25); await p.mouse.down();
    for (let y = 0.15; y < 0.95; y += 0.1) {
      await p.mouse.move(bx.x + bx.width * 0.1, bx.y + bx.height * y, { steps: 4 });
      await p.mouse.move(bx.x + bx.width * 0.9, bx.y + bx.height * y, { steps: 6 });
    }
    await p.mouse.up();
  }
  await p.waitForTimeout(700);
  chk((await sd.textContent()).includes("Save the date"), "scratching the three hearts reveals the date");
  await noErrors(errs, ctx);

  ({ ctx, p, errs } = await site(browser, "premium-royal-rajwada", { opener: "envelope", scratch_date: true }));
  await p.click('[data-testid="premium-seal-btn"]');
  await p.waitForTimeout(1500);
  const sd2 = p.locator('[data-testid="scratch-date"]');
  await sd2.scrollIntoViewIfNeeded();
  const bx = await p.locator('[data-testid="scratch-coin"]').nth(0).boundingBox();
  await p.mouse.move(bx.x + bx.width / 2, bx.y + bx.height / 2); await p.mouse.down();
  await p.mouse.move(bx.x + bx.width / 2 + 8, bx.y + bx.height / 2 + 4, { steps: 3 }); await p.mouse.up();
  await p.waitForTimeout(300);
  chk(!(await sd2.textContent()).includes("Save the date"), "a tiny scratch does not reveal a coin");
  await noErrors(errs, ctx);
});

test("Jaadu collection page lists its designs", async ({ browser }) => {
  const { ctx, p, errs } = await open(browser);
  await p.goto(`${B}/collections/jaadu`);
  await p.waitForSelector('[data-testid="collection-page"]');
  chk(await p.locator('[data-testid^="collection-design-"]').count() >= 8, "Jaadu collection has its designs");
  await p.goto(`${B}/collections`);
  await p.waitForTimeout(800);
  chk(await p.locator('[data-testid="collection-jaadu"]').count() === 1, "Jaadu listed on Collections");
  await noErrors(errs, ctx);
});
