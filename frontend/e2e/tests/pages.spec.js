// Every public page fits a phone screen (no sideways scrolling), and an
// unknown address shows a friendly "page not found" instead of a blank page.
const { test, expect } = require("@playwright/test");
const { B, PHONE, chk, open, noErrors } = require("./helpers");

const PAGES = [
  "/", "/templates", "/collections", "/collections/jaadu", "/our-work", "/order", "/login", "/register",
  "/quick-start", "/instagram-kit",
  "/indian-wedding-invitations", "/telugu-wedding-invitations", "/tamil-wedding-invitations",
  "/hindi-wedding-invitations", "/nikah-invitations", "/celebration-invitations", "/wedding-professionals",
];

test("public pages fit a phone screen", async ({ browser }) => {
  const { ctx, p, errs } = await open(browser, PHONE);
  for (const pg of PAGES) {
    await p.goto(`${B}${pg}`);
    await p.waitForTimeout(1200);
    const w = await p.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
    chk(w[0] <= w[1] + 1, `${pg} scrolls sideways on a phone (${w[0]}px wide on a ${w[1]}px screen)`);
  }
  await noErrors(errs, ctx);
});

test("an unknown address shows page not found", async ({ browser }) => {
  const { ctx, p, errs } = await open(browser, PHONE);
  await p.goto(`${B}/this-page-does-not-exist`);
  await expect(p.getByTestId("not-found")).toBeVisible();
  await p.getByRole("link", { name: "Browse designs" }).click();
  await p.waitForURL("**/templates");
  await noErrors(errs, ctx);
});
