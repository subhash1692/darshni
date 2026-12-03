import { defineConfig, devices } from "@playwright/test";

const PORT = 3000;
const isCI = Boolean(process.env.CI);

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: isCI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },
  projects: [
    { name: "mobile", use: { ...devices["Pixel 7"] } },
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } },
    },
  ],
  webServer: {
    // CI runs against the production build; locally reuse a running dev server.
    command: isCI ? "pnpm start" : "pnpm dev",
    port: PORT,
    reuseExistingServer: !isCI,
    timeout: 120_000,
    env: {
      COMMERCE_PROVIDER: "fixture",
      NEXT_PUBLIC_SITE_URL: `http://localhost:${PORT}`,
      // Test-only signing secret so the webhook endpoint can be exercised.
      SHOPIFY_WEBHOOK_SECRET: "e2e-webhook-secret-not-real",
    },
  },
});
