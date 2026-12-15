// Browser regression tests. They run against the built app (frontend/build)
// with the backend faked in the browser, so no accounts, keys or live data
// are needed. See README.md.
const { defineConfig } = require("@playwright/test");

module.exports = defineConfig({
  testDir: "./tests",
  timeout: 120_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  workers: process.env.CI ? 2 : undefined,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : [["list"]],
  outputDir: "test-results",
  use: {
    browserName: "chromium",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    // A fake microphone, so the "blow the glitter" opener can be tested.
    launchOptions: { args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] },
  },
  webServer: {
    command: "node serve.js ../build",
    url: "http://localhost:5055/InviteGenerator/",
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
});
