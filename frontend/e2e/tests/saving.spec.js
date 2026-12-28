// When things go wrong: a guest's mistyped email, a save the server refuses,
// and a login that expires while editing.
const { test } = require("@playwright/test");
const { B, DESKTOP, chk, open, guestPage, noErrors } = require("./helpers");

const json = (r, body, status = 200) => r.fulfill({ status, contentType: "application/json", body: JSON.stringify(body) });
// The shape the backend uses for "this field isn't valid".
const INVALID = { detail: [{ type: "value_error", loc: ["body", "email"], msg: "value is not a valid email address", input: "ravi@gmail", ctx: { reason: "no period" } }] };
const USER = { id: "u1", name: "Priya", email: "priya@example.com" };

// The editor on a saved invitation, with a small fake backend whose saves
// answer with `server.status`. Like the real one, it only accepts requests
// from a valid login (`server.token`).
async function editor(browser) {
  const server = { status: 200, token: "t1", inv: null };
  const t = await open(browser, DESKTOP, (r) => {
    const url = new URL(r.request().url()).pathname;
    const method = r.request().method();
    if (url.endsWith("/auth/login")) { server.token = "t2"; return json(r, { token: "t2", user: USER }); }
    const signedIn = r.request().headers().authorization === `Bearer ${server.token}`;
    if (url.endsWith("/auth/me")) return json(r, USER);
    if (url.endsWith("/invitations/inv1")) {
      if (!signedIn) return json(r, { detail: "Token expired" }, 401);
      if (method === "PATCH") {
        if (server.status !== 200) return json(r, { detail: "Server error" }, server.status);
        server.inv = { ...server.inv, ...r.request().postDataJSON() };
      }
      return json(r, server.inv);
    }
    return json(r, []);
  });
  const { p } = t;
  await p.goto(`${B}/templates`);
  await p.click('[data-testid="template-use-bday-joy"]');
  await p.waitForURL("**/editor/draft");
  const draft = await p.evaluate(() => JSON.parse(localStorage.getItem("ic_draft")));
  server.inv = { ...draft, id: "inv1", user_id: "u1", share_id: "s1", updated_at: "2026-01-01T00:00:00+00:00" };
  await p.evaluate((u) => {
    localStorage.removeItem("ic_draft");
    localStorage.setItem("ic_token", "t1");
    localStorage.setItem("ic_user", JSON.stringify(u));
  }, USER);
  await p.goto(`${B}/editor/inv1`);
  await p.locator('[data-testid="input-title"]').waitFor();
  await p.waitForTimeout(900);
  return { ...t, server, status: p.locator('[data-testid="editor-save-status"]') };
}

test("RSVP: an incomplete email shows a message and keeps the form", async ({ browser }) => {
  const { ctx, p, errs } = await guestPage(browser, "bday-joy");
  await ctx.route(/\/rsvp$/, (r) => json(r, INVALID, 422));
  await p.fill('[data-testid="rsvp-name-input"]', "Ravi");
  await p.fill('[data-testid="rsvp-email-input"]', "ravi@gmail");
  await p.click('[data-testid="rsvp-submit-btn"]');
  await p.waitForTimeout(1000);
  chk(await p.getByText("Please enter a valid email address.").count() === 1, "says what's wrong");
  chk(await p.locator('[data-testid="rsvp-name-input"]').count() === 1 && await p.inputValue('[data-testid="rsvp-name-input"]') === "Ravi", "form still there, filled in");
  await noErrors(errs, ctx);
});

test("editor: a failed save is shown, blocks sharing, and is tried again", async ({ browser }) => {
  const { ctx, p, errs, server, status } = await editor(browser);
  chk((await status.innerText()) === "Auto-saved", "starts saved");
  server.status = 500;
  await p.fill('[data-testid="input-title"]', "Changed title");
  await p.waitForTimeout(1200);
  chk((await status.innerText()).includes("Not saved"), "says it isn't saved");
  await p.click('[data-testid="editor-share-btn"]');
  await p.waitForTimeout(800);
  chk(await p.locator('[data-testid="share-dialog-url"]').count() === 0, "sharing waits until it's saved");
  server.status = 200;
  await p.waitForTimeout(9000);
  chk((await status.innerText()) === "Auto-saved" && server.inv.title === "Changed title", "saved by itself once the server is back");
  chk(await p.evaluate(() => localStorage.getItem("ic_unsaved_inv1")) === null, "nothing left over");
  await noErrors(errs, ctx);
});

test("editor: changes survive an expired login", async ({ browser }) => {
  const { ctx, p, errs, server } = await editor(browser);
  server.token = "expired";
  await p.fill('[data-testid="input-title"]', "Typed before the login expired");
  await p.waitForURL("**/login");
  await p.fill("#email", USER.email);
  await p.fill("#password", "pw123456");
  await p.press("#password", "Enter");
  await p.waitForURL("**/editor/inv1");
  await p.waitForTimeout(1500);
  chk(await p.inputValue('[data-testid="input-title"]') === "Typed before the login expired", "changes are back in the editor");
  chk(server.inv.title === "Typed before the login expired", "and saved to the server");
  chk(await p.evaluate(() => localStorage.getItem("ic_unsaved_inv1")) === null, "nothing left over");
  await noErrors(errs, ctx);
});
