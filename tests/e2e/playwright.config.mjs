import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
    testDir: "./scenarios",
    globalSetup: "./support/start-app.mjs",
    forbidOnly: true,
    workers: 4,
    reporter: [["list"], ["html", { open: "never" }]],
    use: {
        locale: "ru-RU",
        screenshot: "only-on-failure",
        trace: "retain-on-failure",
    },
    projects: [
        {
            name: "chromium-desktop",
            use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
        },
        {
            name: "chromium-mobile",
            use: { ...devices["Pixel 7"], viewport: { width: 320, height: 800 } },
        },
        {
            name: "firefox-desktop",
            use: { ...devices["Desktop Firefox"], viewport: { width: 1024, height: 768 } },
        },
        {
            name: "webkit-mobile",
            use: { ...devices["iPhone 13"] },
        },
    ],
});
