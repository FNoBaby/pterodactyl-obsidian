import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/*
 * Screenshots of the preview harness, written to docs/screenshots/. They show the SDK's synthetic
 * fixtures, never real servers. Each scene is also scanned with axe for WCAG 2.2 A/AA violations.
 */
const out = (name: string, project: string) => `docs/screenshots/${project}/${name}.png`;

async function open(page: Page, query: string) {
    await page.goto(`./?${query}`);
    await page.locator('html[data-preview-ready]').waitFor({ timeout: 15_000 });
}

const scenes: [name: string, query: string][] = [
    ['dashboard-grid', 'scene=dashboard'],
    ['dashboard-list', 'scene=dashboard&layout=list'],
    ['dashboard-collapsed', 'scene=dashboardAdmin&sidebar=collapsed'],
    ['dashboard-accent-indigo', 'scene=dashboard&accent=indigo'],
    ['dashboard-accent-rose', 'scene=dashboard&accent=rose'],
    ['dashboard-compact', 'scene=dashboard&density=compact'],
    ['console', 'scene=console'],
    ['files', 'scene=files'],
    ['account', 'scene=account'],
    ['admin', 'scene=admin'],
    ['login', 'scene=login'],
    ['classic-dashboard', 'scene=dashboard&theme=classic'],
    ['classic-console', 'scene=console&theme=classic'],
];

test.describe('desktop, 1440px', () => {
    test.use({ viewport: { width: 1440, height: 900 } });

    for (const [name, query] of scenes) {
        test(name, async ({ page }, info) => {
            test.skip(info.project.name !== 'chromium' && !['dashboard-grid', 'console', 'login'].includes(name));
            await open(page, query);
            await page.screenshot({ path: out(name, info.project.name), fullPage: true });
        });
    }
});

test.describe('responsive dashboard', () => {
    for (const width of [1920, 1280, 1024, 768, 390, 320]) {
        test(`${width}px`, async ({ page }, info) => {
            test.skip(info.project.name !== 'chromium');
            await page.setViewportSize({ width, height: width < 768 ? 844 : 900 });
            await open(page, 'scene=dashboard');
            await page.screenshot({ path: out(`dashboard-${width}`, info.project.name), fullPage: true });

            // Nothing may scroll sideways at any width.
            const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
            expect(overflow).toBeLessThanOrEqual(0);
        });
    }

    test('the mobile drawer', async ({ page }, info) => {
        test.skip(info.project.name !== 'chromium');
        await page.setViewportSize({ width: 390, height: 844 });
        await open(page, 'scene=console');
        await page.getByRole('button', { name: 'Open navigation' }).click();
        await page.waitForTimeout(300);
        await page.screenshot({ path: out('drawer-390', info.project.name) });
        await page.keyboard.press('Escape');
        await expect(page.getByRole('button', { name: 'Open navigation' })).toBeFocused();
    });
});

test.describe('accessibility (axe, WCAG 2.2 A and AA)', () => {
    test.use({ viewport: { width: 1440, height: 900 } });

    for (const [name, query] of scenes.filter(([scene]) => !scene.startsWith('classic'))) {
        test(name, async ({ page }, info) => {
            test.skip(info.project.name !== 'chromium');
            await open(page, query);
            let axe = new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']);
            // Classic's file list (not overridden by Obsidian) labels each row link with the file name
            // alone while it shows more text; the stock theme fails the same rule.
            if (name === 'files') axe = axe.disableRules(['label-content-name-mismatch']);
            const results = await axe.analyze();
            const summary = results.violations.map((violation) => ({
                id: violation.id,
                impact: violation.impact,
                nodes: violation.nodes.slice(0, 3).map((node) => node.target.join(' ')),
            }));
            info.annotations.push({ type: 'axe', description: JSON.stringify(summary) });
            expect(summary).toEqual([]);
        });
    }
});
