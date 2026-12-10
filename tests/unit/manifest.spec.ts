import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { SETTING_KEYS } from '../../src/settings';

/*
 * Checks extension.json against the rules of the panel's manifest schema and ThemeSetting
 * (app/Services/Themes/ThemeSetting.php at v2.0.0) that a typo would break, and keeps the manifest,
 * src/settings.ts and the stylesheet in step. The panel validates the manifest again on install.
 */
interface Setting {
    type: string;
    label: string;
    default?: string | number | boolean | null;
    token?: string;
    attribute?: string;
    options?: Record<string, string>;
    maxLength?: number;
}

const manifest = JSON.parse(readFileSync('extension.json', 'utf8'));
const schema = JSON.parse(readFileSync('node_modules/@pterodactyl/sdk/manifest.schema.json', 'utf8'));
const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const settings = manifest.theme.settings as Record<string, Setting>;
const css = readFileSync('src/styles/tokens.css', 'utf8') + readFileSync('src/theme.css', 'utf8');

describe('manifest', () => {
    test('is a theme with the fields the panel requires', () => {
        expect(manifest.id).toMatch(/^[a-z][a-z0-9-]{0,47}$/);
        expect(manifest.type).toBe('theme');
        expect(manifest.theme.stylesheet).toBe('dist/theme.css');
        expect(manifest.ui.entry).toBe('dist/client.js');
        // A theme builds the panel stylesheet itself and overrides views through defineTheme.
        expect(manifest.ui.prefix).toBeUndefined();
        expect(manifest.ui.views).toBeUndefined();
    });

    test('uses only properties the schema knows', () => {
        for (const key of Object.keys(manifest)) expect(Object.keys(schema.properties)).toContain(key);
        for (const key of Object.keys(manifest.theme)) expect(Object.keys(schema.properties.theme.properties)).toContain(key);
    });

    test('declares the panel and SDK ranges it was built for', () => {
        expect(manifest.requires.sdk).toBe('>=2.0.0 <3.0');
        expect(manifest.requires.panel).toMatch(/^\^2\./);
    });

    test('has the same version as package.json', () => {
        expect(manifest.version).toBe(pkg.version);
    });
});

describe('settings', () => {
    test('match the ObsidianSettings type', () => {
        expect(Object.keys(settings).sort()).toEqual([...SETTING_KEYS].sort());
    });

    test.each(Object.entries(settings))('%s is well formed', (name, setting) => {
        expect(name).toMatch(/^[a-zA-Z][a-zA-Z0-9_]{0,47}$/);
        expect(['color', 'select', 'toggle', 'number', 'text', 'image']).toContain(setting.type);
        expect(setting.label.length).toBeGreaterThan(0);
        if (setting.token) expect(setting.token).toMatch(/^--[a-zA-Z][a-zA-Z0-9-]{0,62}$/);
        if (setting.attribute) {
            expect(setting.attribute).toMatch(/^data-[a-z][a-z0-9-]{0,58}$/);
            expect(setting.attribute).not.toBe('data-theme');
        }
        if (setting.type === 'select') {
            expect(setting.options).toBeDefined();
            for (const value of Object.keys(setting.options!)) expect(value).toMatch(/^[a-zA-Z][a-zA-Z0-9_-]{0,63}$/);
            expect(Object.keys(setting.options!)).toContain(setting.default);
        }
        if (setting.type === 'color') expect(setting.default).toMatch(/^#[0-9a-f]{6}$/);
        if (setting.type === 'image') expect(setting.default).toBeUndefined();
    });

    test('no two settings write the same token or attribute', () => {
        const targets = Object.values(settings).flatMap((setting) => [setting.token, setting.attribute].filter(Boolean));
        expect(new Set(targets).size).toBe(targets.length);
    });

    test('every select option the stylesheet must style has a rule', () => {
        // Defaults need no rule (they are the base values); every other option does.
        for (const name of ['accent', 'radius', 'density', 'motion']) {
            const setting = settings[name]!;
            for (const option of Object.keys(setting.options!)) {
                if (option === setting.default) continue;
                expect(css, `${setting.attribute}='${option}'`).toContain(`[${setting.attribute}='${option}']`);
            }
        }
    });

    test('every token setting is read by the stylesheet', () => {
        // --brand-logo is the engine's: it becomes brand.logoUrl in the layout models.
        for (const setting of Object.values(settings)) {
            if (setting.token && setting.token !== '--brand-logo') expect(css).toContain(`var(${setting.token}`);
        }
    });

    test('free text is length-limited', () => {
        for (const setting of Object.values(settings)) {
            if (setting.type === 'text') expect(setting.maxLength).toBeLessThanOrEqual(255);
        }
    });
});
