import { defineConfig } from "@playwright/test";

// Responsive smoke tests. Compiles the JSX, then serves the static site
// from Python's built-in http.server so the suite has no extra Node dep
// beyond Playwright and esbuild. Three viewport projects mirror the DESIGN.md breakpoints.

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  timeout: 30_000,
  use: {
    baseURL: "http://127.0.0.1:8123",
    actionTimeout: 5_000,
    navigationTimeout: 15_000,
  },
  webServer: {
    // Threaded server with a deep accept queue: parallel workers each pull
    // a dozen local files at once, which overflows http.server's default
    // backlog of 5 and drops requests.
    command: "npm run build && python3 -c \"import http.server as s; s.ThreadingHTTPServer.request_queue_size = 128; s.test(HandlerClass=s.SimpleHTTPRequestHandler, ServerClass=s.ThreadingHTTPServer, port=8123, bind='127.0.0.1')\"",
    url: "http://127.0.0.1:8123/index.html",
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
  projects: [
    { name: "mobile",  use: { viewport: { width: 360,  height: 740 } } },
    { name: "tablet",  use: { viewport: { width: 768,  height: 1024 } } },
    { name: "desktop", use: { viewport: { width: 1280, height: 800 } } },
  ],
});
