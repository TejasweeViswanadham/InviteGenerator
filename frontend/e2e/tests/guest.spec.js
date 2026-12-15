// Guest page: details and quick bars on regular and premium invitations.
const { test } = require("@playwright/test");
const { chk, guestPage, site, noErrors } = require("./helpers");

test("regular invitation: details card and Details / Directions / RSVP bar", async ({ browser }) => {
  const { ctx, p, errs } = await guestPage(browser, "bday-joy");
  chk(await p.locator('[data-testid="guest-bar"]').isVisible(), "guest bar visible on the first screen");
  await p.click('[data-testid="guest-bar-details"]');
  await p.waitForTimeout(1000);
  chk(await p.locator('[data-testid="event-details"]').isVisible(), "Details shows date and venue");
  chk((await p.getAttribute('[data-testid="details-directions"]', "href")).includes("google.com/maps"), "directions link");
  await p.click('[data-testid="guest-bar-rsvp"]');
  await p.waitForTimeout(1000);
  chk(await p.locator("#rsvp").evaluate((e) => e.getBoundingClientRect().top) < 120, "RSVP jumps to the form");
  await noErrors(errs, ctx);
});

test("premium website: Schedule / Venue / RSVP bar", async ({ browser }) => {
  const { ctx, p, errs } = await site(browser, "premium-temple-kumkum", { opener: "envelope" });
  await p.click('[data-testid="premium-seal-btn"]');
  await p.waitForTimeout(1500);
  chk(await p.locator('[data-testid="quick-nav"]').isVisible(), "quick bar visible");
  await p.click('[data-testid="quick-venue"]');
  await p.waitForTimeout(1300);
  chk(Math.abs(await p.locator("#ps-venue").evaluate((e) => e.getBoundingClientRect().top)) < 60, "Venue jumps to the venue");
  await p.click('[data-testid="quick-rsvp"]');
  await p.waitForTimeout(1300);
  chk(Math.abs(await p.locator("#ps-rsvp").evaluate((e) => e.getBoundingClientRect().top)) < 60, "RSVP jumps to the form");
  await noErrors(errs, ctx);
});

test("Maison keeps its own reply pill", async ({ browser }) => {
  const { ctx, p, errs } = await site(browser, "premium-maison-noir", { opener: "envelope" });
  await p.click('[data-testid="premium-seal-btn"]');
  await p.waitForTimeout(1500);
  chk(await p.locator('[data-testid="quick-nav"]').count() === 0 && await p.locator('[data-testid="reply-pill"]').count() === 1, "reply pill instead of the bar");
  await noErrors(errs, ctx);
});

test("Temple Heritage and Royal Palace no longer show the tower / domes", async ({ browser }) => {
  for (const tpl of ["premium-temple-kumkum", "premium-royal-rajwada"]) {
    const { ctx, p, errs } = await site(browser, tpl, { opener: "envelope" });
    await p.click('[data-testid="premium-seal-btn"]');
    await p.waitForTimeout(1200);
    chk(await p.locator(".tp-gopuram, .ry-chhatris").count() === 0, `${tpl}: removed drawing stays removed`);
    await noErrors(errs, ctx);
  }
});
