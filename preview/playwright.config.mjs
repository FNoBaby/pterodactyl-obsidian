import { defineConfig, devices } from '@playwright/test';

// Screenshots of the preview harness. `npm run screenshots` builds it first.
export default defineConfig({
    testDir: '.',
    testMatch: 'screenshots.spec.ts',
    outputDir: '../test-results',
    fullyParallel: true,
    reporter: [['list']],
    use: { baseURL: 'http://127.0.0.1:4178/', colorScheme: 'dark' },
    webServer: {
        command: 'npx vite preview --config preview/vite.config.mjs --host 127.0.0.1',
        url: 'http://127.0.0.1:4178/',
        cwd: '..',
        reuseExistingServer: true,
    },
    projects: [
        { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
        { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
        { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    ],
});
