import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests/integration",
  workers: 1,
  reporter: "list",
  timeout: 60000,
  use: { baseURL: "http://127.0.0.1:3001" },
  webServer: {
    command:
      "node node_modules/next/dist/bin/next start --port 3001 --hostname 127.0.0.1",
    url: "http://127.0.0.1:3001/api/health",
    reuseExistingServer: false,
    timeout: 60000,
  },
});
