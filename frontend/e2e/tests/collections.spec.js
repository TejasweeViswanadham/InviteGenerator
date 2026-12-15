// Collections pages, design preview, ordering a design, Reel Studio hooks.
const { test } = require("@playwright/test");
const { B, PHONE, DESKTOP, chk, open, noErrors } = require("./helpers");

test("collections, preview, order and try it yourself", async ({ browser }) => {
  const { ctx, p, errs } = await open(browser, PHONE);
  await p.goto(`${B}/collections`);
  await p.waitForSelector('[data-testid="collection-mandir"]');
  chk(await p.locator('[data-testid^="collection-"]').count() >= 5, "collections listed");
  await p.click('[data-testid="collection-mandir"]');
  await p.waitForSelector('[data-testid="collection-page"]');
  chk(await p.locator('[data-testid^="collection-design-"]').count() >= 4, "Mandir has its designs");
  await p.click('[data-testid="collection-design-premium-tanjore-kalyanam"] >> text=Live preview');
  await p.waitForSelector('[data-testid="design-preview-bar"]');
  chk(await p.locator('[data-testid="premium-site"]').count() === 1, "live preview opens the website");
  await p.click('[data-testid="design-preview-want"]');
  await p.waitForSelector('[data-testid="order-page"]');
  chk((await p.textContent('[data-testid="order-style"]')).includes("Tanjore Gold"), "order page has the design");
  await p.goto(`${B}/collections/sitara`);
  await p.click('[data-testid="collection-order"]');
  await p.waitForSelector('[data-testid="order-style"]');
  chk((await p.textContent('[data-testid="order-style"]')).includes("Sitara collection"), "collection order button");
  await p.goto(`${B}/collections/nope`);
  await p.waitForTimeout(600);
  chk((await p.textContent("body")).includes("Collection not found"), "unknown collection message");
  await p.goto(`${B}/designs/premium-lovestory-film`);
  await p.waitForSelector('[data-testid="design-preview-bar"]');
  await p.click("text=Try it yourself");
  await p.waitForURL("**/editor/draft");
  chk(true, "Try it yourself opens the editor");
  await noErrors(errs, ctx);
});

test("Reel Studio: collection launch hook", async ({ browser }) => {
  const { ctx, p, errs } = await open(browser, DESKTOP);
  await p.goto(`${B}/instagram-kit`);
  await p.waitForSelector('[data-testid="reel-collection"]');
  await p.selectOption('[data-testid="reel-collection"]', "mandir");
  await p.waitForTimeout(400);
  const t = await p.textContent('[data-testid="reel-studio"]');
  chk(t.includes("Introducing MANDIR") && t.includes("Includes: Tanjore Gold"), "launch hook and designs");
  await noErrors(errs, ctx);
});
