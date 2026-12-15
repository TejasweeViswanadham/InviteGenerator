// The "blow the glitter" stage in each colour story: palette, stage photo,
// sparkle layer, couple picture.
const { test } = require("@playwright/test");
const { chk, site, noErrors } = require("./helpers");

const swipe = async (p, k) => {
  const y = 60 + (k * 97) % 760;
  await p.mouse.move(10, y); await p.mouse.down();
  await p.mouse.move(380, y + (k % 2 ? 40 : -40), { steps: 12 }); await p.mouse.up();
};
async function openStage(p) {
  await p.click('[data-testid="opener-tap"]', { position: { x: 200, y: 700 } });
  let n = 0;
  while (n < 36 && !(await p.locator(".mj-open").count())) await swipe(p, n++);
  await p.waitForTimeout(4300);
}
const sparkleDrawn = (p) => p.evaluate(() => {
  const c = document.querySelector('[data-testid="stage-sparkle"]');
  const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
  let k = 0;
  for (let i = 3; i < d.length; i += 16) if (d[i] > 0) k++;
  return k;
});

for (const [tpl, pal] of [["premium-jaadu-ruby", "ruby"], ["premium-jaadu-champagne", "champagne"], ["premium-jaadu-blush", "blush"], ["premium-jaadu-sapphire", "sapphire"]]) {
  test(`${pal}: palette, stage photo, sparkle, open`, async ({ browser }) => {
    const { ctx, p, errs } = await site(browser, tpl);
    chk(await p.locator(`[data-palette="${pal}"]`).count() === 1, "palette applied");
    await openStage(p);
    chk(await p.locator('[data-testid="stage-photo"]').count() === 1, "stage photo behind the curtain");
    const lit = await sparkleDrawn(p);
    chk(lit > 200, `sparkle layer drawing (${lit})`);
    chk(await p.locator('[data-testid="opener-enter"]').count() === 1, "open button");
    await p.click('[data-testid="opener-enter"]');
    await p.waitForTimeout(1300);
    chk(await p.locator('[data-testid="opener-blow"]').count() === 0, "opener closes");
    await noErrors(errs, ctx);
  });
}

test("without a stage photo: drawn stage, or an uploaded couple picture", async ({ browser }) => {
  let { ctx, p, errs } = await site(browser, "premium-jaadu-ruby", { stage_photo: "" });
  await openStage(p);
  chk(await p.locator('[data-testid="stage-photo"]').count() === 0, "no photo");
  chk(await p.locator("svg.mj-couple").count() >= 1, "drawn couple on the stage");
  await noErrors(errs, ctx);

  ({ ctx, p, errs } = await site(browser, "premium-jaadu-ruby", { stage_photo: "", stage_couple: "https://media.test/couple.png" }));
  await openStage(p);
  chk(await p.locator('[data-testid="stage-couple-img"]').count() === 1, "couple picture on the stage");
  await noErrors(errs, ctx);
});
