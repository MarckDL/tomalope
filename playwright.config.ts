import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://127.0.0.1:3100";
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE;

export default defineConfig({
  testDir: "./tests/e2e",
  reporter: "list",
  use: {
    baseURL,
    trace: "retain-on-failure",
    launchOptions: { executablePath },
  },
  projects: [
    { name: "movil", use: { ...devices["Pixel 7"], viewport: { width: 320, height: 800 } } },
    { name: "escritorio", use: { ...devices["Desktop Chrome"], viewport: { width: 1366, height: 900 } } },
  ],
  webServer: {
    command: "pnpm catalog:seed && pnpm start --hostname 127.0.0.1 --port 3100",
    env: { APP_URL: baseURL, EMAIL_API_KEY: "", GOOGLE_CLIENT_ID: "sintetico", GOOGLE_CLIENT_SECRET: "sintetico" },
    url: `${baseURL}/api/health`,
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
