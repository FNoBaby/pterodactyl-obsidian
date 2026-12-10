import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';

/*
 * Checks the built stylesheet, dist/theme.css. Run `npm run build` first; CI builds before testing.
 * Skipped when there is no build, so `vitest` alone still works on a fresh checkout.
 */
const built = existsSync('dist/theme.css');
const css = built ? readFileSync('dist/theme.css', 'utf8') : '';

describe.skipIf(!built)('dist/theme.css', () => {
    test('loads nothing from another origin (no CDN fonts, no remote images)', () => {
        const urls = [...css.matchAll(/url\(\s*['"]?([^'")]+)/g)].map((match) => match[1]!);
        const remote = urls.filter((url) => /^(https?:)?\/\//.test(url));
        expect(remote).toEqual([]);
        expect(css).not.toMatch(/@import\s+url\(\s*['"]?https?:/);
    });

    test('bundles the fonts beside itself', () => {
        const fonts = [...css.matchAll(/url\(\s*['"]?(\.\/[^'")]+\.woff2)/g)].map((match) => match[1]!);
        expect(fonts.length).toBeGreaterThanOrEqual(4);
        for (const font of fonts) expect(existsSync(`dist/${font.slice(2)}`), font).toBe(true);
    });

    test('maps the panel tokens to Obsidian', () => {
        expect(css).toContain('--background:var(--obsidian-bg)');
        expect(css).toContain('--primary:var(--obsidian-accent)');
        expect(css).toContain('--sidebar:var(--obsidian-sidebar)');
        expect(css).toContain('--terminal-background:');
    });

    test('keeps the near-black fallback for text on the accent', () => {
        expect(css).toContain('--primary-foreground:var(--obsidian-ink)');
        expect(css).toMatch(/@supports \(color:oklch\(from red l c h\)\)/);
    });

    test('rounds controls and cards from the radius tokens', () => {
        expect(css).toContain('.rounded-sm{border-radius:var(--obsidian-radius-control)}');
        expect(css).toContain('.rounded-lg{border-radius:var(--obsidian-radius-card)}');
    });

    test('respects reduced motion', () => {
        expect(css).toContain('prefers-reduced-motion:reduce');
        expect(css).toContain("[data-obsidian-motion=reduced]");
    });

    test('contains no script vectors', () => {
        // `behavior:` alone, not `scroll-behavior:` or `overscroll-behavior:`.
        expect(css).not.toMatch(/expression\(|javascript:|(^|[;{\s])behavior:/i);
    });
});
