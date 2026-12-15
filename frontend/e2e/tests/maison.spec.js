// Maison design (one idea per screen) and the "Your opening video" opener.
const { test } = require("@playwright/test");
const { chk, site, noErrors } = require("./helpers");

const V = "https://media.test/open.webm";

test("video opener: Touch to open, plays, then opens the invitation", async ({ browser }) => {
  let { ctx, p, errs } = await site(browser, "premium-maison-rouge", { opener: "film", opener_video: V });
  chk(await p.locator('[data-testid="opener-film"]').count() === 1, "opener shows");
  chk((await p.textContent('[data-testid="opener-film"]')).includes("Touch to open"), "Touch to open");
  await p.waitForTimeout(800);
  await p.click('[data-testid="opener-tap"]');
  await p.waitForTimeout(900);
  const t = await p.evaluate(() => document.querySelector('[data-testid="opener-video"]').currentTime);
  chk(t > 0.2, `video plays after tap (${t.toFixed(2)}s)`);
  await p.waitForTimeout(3200);
  chk(await p.locator('[data-testid="opener-film"]').count() === 0, "opener goes away when the video ends");
  await noErrors(errs, ctx);

  ({ ctx, p, errs } = await site(browser, "premium-maison-rouge", { opener: "film", opener_video: V, opener_caption: "Tap to open our story" }));
  chk((await p.textContent('[data-testid="opener-film"]')).includes("Tap to open our story"), "custom caption");
  await p.click('[data-testid="opener-tap"]');
  await p.waitForTimeout(400);
  await p.click('[data-testid="opener-skip"]');
  await p.waitForTimeout(1300);
  chk(await p.locator('[data-testid="opener-film"]').count() === 0, "skip works");
  await noErrors(errs, ctx);

  ({ ctx, p, errs } = await site(browser, "premium-maison-rouge", { opener: "film", opener_video: "" }));
  await p.click('[data-testid="opener-tap"]');
  await p.waitForTimeout(1300);
  chk(await p.locator('[data-testid="opener-film"]').count() === 0, "without a video a tap just opens");
  await noErrors(errs, ctx);
});

for (const [tpl, tag] of [["premium-maison-rouge", "rouge"], ["premium-maison-noir", "noir"], ["premium-maison-bleu", "bleu"]]) {
  test(`Maison ${tag}: every screen is there and fills the phone`, async ({ browser }) => {
    const { ctx, p, errs } = await site(browser, tpl, { opener: "envelope" });
    await p.click('[data-testid="premium-seal-btn"]');
    await p.waitForTimeout(1600);
    for (const id of ["mz-hero", "mz-letter", "mz-date", "mz-event", "mz-dress", "mz-venue", "mz-countdown", "mz-gallery", "mz-closing"]) {
      chk(await p.locator(`[data-testid="${id}"]`).count() > 0, `${id} screen`);
    }
    const h = await p.locator('[data-testid="mz-hero"]').evaluate((e) => e.offsetHeight);
    chk(Math.abs(h - 844) < 4, `hero fills the screen (${h})`);
    await noErrors(errs, ctx);
  });
}

test("Maison: press and hold the seal, date in words, reply pill", async ({ browser }) => {
  const { ctx, p, errs } = await site(browser, "premium-maison-rouge", { opener: "envelope" });
  await p.click('[data-testid="premium-seal-btn"]');
  await p.waitForTimeout(1600);
  const seal = p.locator('[data-testid="mz-seal"]');
  await seal.scrollIntoViewIfNeeded();
  await p.waitForTimeout(500);
  const b = await seal.boundingBox();
  await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await p.mouse.down(); await p.waitForTimeout(200); await p.mouse.up();
  await p.waitForTimeout(400);
  chk(!(await p.locator(".mz-datewords.mz-on").count()), "a quick tap does not open the seal");
  chk((await p.textContent('[data-testid="mz-date"]')).includes("hold a little longer"), "hint to hold longer");
  await p.mouse.down(); await p.waitForTimeout(1200); await p.mouse.up();
  await p.waitForTimeout(1500);
  chk(await p.locator(".mz-datewords.mz-on").count() === 1, "holding the seal reveals the date");
  const dw = await p.textContent('[data-testid="mz-datewords"]');
  chk(/the [a-z-]+ of [A-Z][a-z]+ two thousand/.test(dw), `date in words (${dw.slice(0, 70)})`);
  chk(await p.locator('[data-testid="reply-pill"]').count() === 1, "reply pill shows");
  await p.click('[data-testid="reply-pill"]');
  await p.waitForTimeout(1500);
  const top = await p.evaluate(() => document.getElementById("ps-rsvp")?.getBoundingClientRect().top);
  chk(top !== undefined && Math.abs(top) < 200, `reply pill scrolls to the reply form (${top})`);
  await p.waitForTimeout(600);
  chk(await p.locator(".ps-reply-pill.ps-hide").count() === 1, "pill steps aside at the form");
  await noErrors(errs, ctx);
});
