import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  timeout: 45000,
  expect: { timeout: 8500 },
  workers: 1,
  use: {
    baseURL: process.env.TEST_URL || "http://127.0.0.1:3271",
    channel: process.env.PLAYWRIGHT_CHANNEL || "chrome",
    launchOptions: { args: ["--enable-unsafe-swiftshader"] },
    screenshot: "only-on-failure",
    viewport: { width: 1366, height: 768 },
    reducedMotion: "reduce",
  },
  webServer: process.env.TEST_URL
    ? undefined
    : {
        command: "npm run start",
        url: "http://127.0.0.1:3271",
        reuseExistingServer: true,
      },
});
