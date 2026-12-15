// Signature experiences inside the Jaadu invites (theatre, pallu & bangles,
// bells & diyas, mandap walk & vows, fireworks sky).
const { test } = require("@playwright/test");
const { chk, site, noErrors } = require("./helpers");

const openEnvelope = async (p) => { await p.click('[data-testid="premium-seal-btn"]'); await p.waitForTimeout(1500); };
const bless = async (p, msg) => {
  await p.fill('[data-testid="blessing-name"]', "Meera Joshi");
  await p.fill('[data-testid="blessing-message"]', msg);
  await p.click('[data-testid="blessing-send"]');
  await p.waitForTimeout(900);
};

test("theatre: playbill, tear-off ticket, applause, backstage notes", async ({ browser }) => {
  const { ctx, p, errs } = await site(browser, "premium-jaadu-ruby", { opener: "envelope" });
  await openEnvelope(p);
  chk(await p.locator('[data-testid="sig-playbill"]').count() === 1, "playbill replaces events");
  const acts = p.locator('[data-testid="sig-act"]');
  chk(await acts.count() >= 3, "acts listed");
  await acts.nth(0).scrollIntoViewIfNeeded();
  await p.waitForTimeout(1300);
  chk(await p.locator(".sg-act.sg-lit").count() >= 1, "act lights up when scrolled to");
  const stub = p.locator('[data-testid="sig-stub"]');
  await stub.scrollIntoViewIfNeeded();
  const st = await stub.boundingBox();
  await p.mouse.move(st.x + 20, st.y + st.height / 2); await p.mouse.down();
  await p.mouse.move(st.x + 90, st.y + st.height / 2, { steps: 6 }); await p.mouse.up();
  await p.waitForTimeout(1400);
  chk(await p.locator(".sg-torn").count() === 1, "dragging tears the stub");
  await p.locator('[data-testid="sig-applaud"]').scrollIntoViewIfNeeded();
  await p.click('[data-testid="sig-applaud"]');
  await p.waitForTimeout(500);
  chk(await p.locator(".sg-rose").count() > 0, "applause throws roses");
  await bless(p, "Bravo! What a pair.");
  chk((await p.textContent('[data-testid="sig-curtain-call"]')).includes("What a pair"), "backstage note appears");
  await noErrors(errs, ctx);
});

test("pallu & bangles: functions unfold, bangles count down", async ({ browser }) => {
  const { ctx, p, errs } = await site(browser, "premium-jaadu-ghunghat", { opener: "envelope" });
  await openEnvelope(p);
  chk(await p.locator('[data-testid="sig-mehendi"]').count() === 0, "the mehendi hunt stays removed");
  const heads = p.locator('[data-testid="sig-pallu-head"]');
  chk(await heads.count() >= 3, "pallu events");
  await heads.nth(0).scrollIntoViewIfNeeded();
  await heads.nth(0).click();
  await heads.nth(1).click();
  await p.waitForTimeout(900);
  chk(await p.locator(".sg-unfold").count() === 2, "pallus unfold");
  chk(await p.locator('[data-testid="sig-bangles"]').count() === 1, "bangle countdown");
  await noErrors(errs, ctx);
});

test("bells & diyas: kolam draws, bells reveal, blessings light diyas", async ({ browser }) => {
  const { ctx, p, errs } = await site(browser, "premium-jaadu-ghanti", { opener: "envelope" });
  await openEnvelope(p);
  const k = p.locator('[data-testid="sig-kolam"]');
  await k.scrollIntoViewIfNeeded();
  await p.mouse.wheel(0, 250);
  await p.waitForTimeout(700);
  chk(Number(await k.getAttribute("data-progress")) > 0.2, "kolam draws as you scroll");
  const bells = p.locator('[data-testid="sig-bell"]');
  chk(await bells.count() >= 3, "a bell per ceremony");
  await bells.nth(0).click();
  await p.waitForTimeout(900);
  chk(await p.locator(".sg-rung").count() === 1, "ringing reveals details");
  await p.locator('[data-testid="sig-diya-wall"]').scrollIntoViewIfNeeded();
  await bless(p, "May the lamp of your love never dim.");
  chk(await p.locator('[data-testid="sig-diya"]').count() === 1, "blessing lights a diya");
  chk((await p.textContent('[data-testid="sig-diya-msg"]')).includes("never dim"), "lit diya shows its blessing");
  await noErrors(errs, ctx);
});

test("mandap walk & seven vows", async ({ browser }) => {
  const { ctx, p, errs } = await site(browser, "premium-jaadu-mandap", { opener: "envelope" });
  await openEnvelope(p);
  const wk = p.locator('[data-testid="sig-walk"]');
  const top = await wk.evaluate((e) => e.getBoundingClientRect().top + scrollY);
  const h = await wk.evaluate((e) => e.offsetHeight);
  for (const f of [0, 0.2, 0.5, 0.85]) { await p.evaluate((y) => scrollTo(0, y), top + f * (h - 844)); await p.waitForTimeout(400); }
  chk(Number(await wk.getAttribute("data-progress")) > 0.7, "scrolling walks through the scenes (sticky works)");
  await p.locator('[data-testid="sig-phere"]').scrollIntoViewIfNeeded();
  for (let i = 0; i < 3; i++) await p.click('[data-testid="sig-step"]');
  await p.waitForTimeout(800);
  chk((await p.textContent('[data-testid="sig-vow"]')).includes("Prosperity"), "third step shows the third vow");
  for (let i = 0; i < 4; i++) await p.click('[data-testid="sig-step"]');
  await p.waitForTimeout(900);
  chk((await p.textContent('[data-testid="sig-phere"]')).includes("seven lifetimes"), "seven steps complete the phere");
  await noErrors(errs, ctx);
});

test("fireworks sky: cards light up, wishes burst", async ({ browser }) => {
  const { ctx, p, errs } = await site(browser, "premium-jaadu-phuljhadi", { opener: "envelope" });
  await openEnvelope(p);
  const gc = p.locator('[data-testid="sig-glow-card"]');
  chk(await gc.count() >= 3, "glowing event cards");
  await gc.nth(0).scrollIntoViewIfNeeded();
  await p.waitForTimeout(900);
  chk(await p.locator(".sg-glow-on").count() >= 1, "card lights up");
  await p.locator('[data-testid="sig-sky"]').scrollIntoViewIfNeeded();
  await bless(p, "Shine bright forever!");
  await p.waitForTimeout(1500);
  chk((await p.textContent('[data-testid="sig-sky-canvas"]')).includes("Shine bright"), "wish bursts into the sky");
  await noErrors(errs, ctx);
});

test("designs without a signature are unchanged", async ({ browser }) => {
  const { ctx, p, errs } = await site(browser, "premium-tanjore-kalyanam", { opener: "envelope" });
  await openEnvelope(p);
  chk(await p.locator('[data-testid^="sig-"]').count() === 0, "no signature sections");
  chk(await p.locator('[data-testid="blessings-wall"]').count() === 1, "regular blessings wall still there");
  await noErrors(errs, ctx);
});
