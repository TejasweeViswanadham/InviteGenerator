// Shared set-up for the browser tests: fake backend, placeholder photos,
// phone / desktop pages, and opening a template as a guest would see it.
const fs = require("fs");
const path = require("path");
const { expect } = require("@playwright/test");

const B = "http://localhost:5055/InviteGenerator";
const FIX = path.join(__dirname, "..", "fixtures");
const fixture = (name) => fs.readFileSync(path.join(FIX, name));

const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true };
const DESKTOP = { viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 };

// A soft check: every failed check is listed, the test still runs to the end.
const chk = (cond, msg) => expect.soft(Boolean(cond), msg).toBe(true);

async function routes(ctx, api) {
  // No network: fonts and analytics are skipped, stock photos and media are local.
  await ctx.route(/fonts\.(googleapis|gstatic)\.com|googletagmanager|google-analytics|maps\.google|maps\.googleapis/, (r) => r.abort());
  await ctx.route(/images\.unsplash\.com|cdn\.pixabay\.com|images\.pexels\.com/, (r) => {
    const n = [...r.request().url()].reduce((a, c) => a + c.charCodeAt(0), 0) % 4;
    r.fulfill({ contentType: "image/jpeg", body: fixture(`p${n}.jpg`) });
  });
  await ctx.route("https://media.test/**", (r) => {
    const webm = r.request().url().endsWith(".webm");
    r.fulfill({ contentType: webm ? "video/webm" : "image/png", body: fixture(webm ? "open.webm" : "couple.png") });
  });
  // The backend: empty answers unless a test says otherwise.
  await ctx.route(/\/api\//, (r) => (api ? api(r) : r.fulfill({ contentType: "application/json", body: "[]" })));
}

// A fresh browser context with the fake backend. Returns { ctx, p, errs }.
async function open(browser, device = PHONE, api) {
  const ctx = await browser.newContext(device);
  await routes(ctx, api);
  const p = await ctx.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  await p.goto(`${B}/`);
  await p.evaluate(() => {
    localStorage.setItem("invitecraft_analytics_consent", "denied");
    localStorage.setItem("ic_editor_welcome_seen", "1");
  });
  return { ctx, p, errs };
}

// Opens a template's guest page (/i/t1) with `patch` applied: designs the
// draft from the template, then serves it as the public invitation.
async function guestPage(browser, tpl, patch = {}, device = PHONE) {
  const { ctx, p, errs } = await open(browser, device);
  await p.goto(`${B}/templates`);
  await p.click(`[data-testid="template-use-${tpl}"]`);
  await p.waitForURL("**/editor/draft");
  const d = await p.evaluate(() => JSON.parse(localStorage.getItem("ic_draft")));
  const { website, ...top } = patch;
  await ctx.route(/\/api\//, (r) => {
    const url = r.request().url();
    if (url.endsWith("/public/t1")) {
      return r.fulfill({ contentType: "application/json", body: JSON.stringify({ ...d, ...top, share_id: "t1", website: d.website ? { ...d.website, ...(website || {}) } : undefined }) });
    }
    if (r.request().method() === "POST" && url.includes("blessings")) {
      return r.fulfill({ contentType: "application/json", body: JSON.stringify({ id: `n${Date.now()}`, ...JSON.parse(r.request().postData()) }) });
    }
    return r.fulfill({ contentType: "application/json", body: "[]" });
  });
  await p.goto(`${B}/i/t1`);
  await p.waitForTimeout(1500);
  return { ctx, p, errs };
}

// Premium templates take their website settings as a `website` patch.
const site = (browser, tpl, websitePatch = {}, device = PHONE) => guestPage(browser, tpl, { website: websitePatch }, device);

async function noErrors(errs, ctx) {
  chk(errs.length === 0, `no page errors: ${errs.slice(0, 2).join(" | ")}`);
  await ctx.close();
}

module.exports = { B, PHONE, DESKTOP, chk, open, guestPage, site, noErrors, fixture };
