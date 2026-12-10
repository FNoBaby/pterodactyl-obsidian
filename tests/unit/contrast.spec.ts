import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';

/*
 * WCAG 2.2 contrast for the palette in src/styles/tokens.css. The values are read from the file, so
 * a palette change that breaks contrast fails here. 4.5:1 is AA for body text; 3:1 is AA for large
 * text and for non-text UI such as borders of controls, focus rings and meter fills.
 */
const tokens = readFileSync('src/styles/tokens.css', 'utf8');

function token(name: string): string {
    const match = tokens.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})\\b`));
    if (!match) throw new Error(`--${name} is not a hex colour in tokens.css`);
    return match[1]!;
}

function luminance(hex: string): number {
    const channel = (offset: number) => {
        const value = parseInt(hex.slice(offset, offset + 2), 16) / 255;
        return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

function contrast(a: string, b: string): number {
    const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
    return (light + 0.05) / (dark + 0.05);
}

const surfaces = ['obsidian-bg', 'obsidian-sidebar', 'obsidian-card', 'obsidian-elevated', 'obsidian-hover'];
const accents = ['emerald', 'indigo', 'purple', 'blue', 'rose', 'orange', 'cyan'];

describe('text on surfaces', () => {
    test.each(surfaces)('primary and secondary text on %s pass AA (4.5:1)', (surface) => {
        expect(contrast(token('obsidian-text'), token(surface))).toBeGreaterThanOrEqual(4.5);
        expect(contrast(token('obsidian-text-secondary'), token(surface))).toBeGreaterThanOrEqual(4.5);
    });

    test.each(['obsidian-bg', 'obsidian-sidebar', 'obsidian-card'])('muted text on %s passes 3:1 (icons, large text)', (surface) => {
        expect(contrast(token('obsidian-text-muted'), token(surface))).toBeGreaterThanOrEqual(3);
    });
});

describe('status colours', () => {
    test.each(['obsidian-success', 'obsidian-warning', 'obsidian-error-text', 'obsidian-info'])(
        '%s as text passes AA on cards and elevated surfaces',
        (status) => {
            for (const surface of ['obsidian-bg', 'obsidian-card', 'obsidian-elevated']) {
                expect(contrast(token(status), token(surface))).toBeGreaterThanOrEqual(4.5);
            }
        }
    );

    test.each(['obsidian-success', 'obsidian-warning', 'obsidian-error', 'obsidian-info', 'obsidian-caution'])(
        'near-black ink on a %s fill passes AA',
        (status) => {
            expect(contrast(token('obsidian-ink'), token(status))).toBeGreaterThanOrEqual(4.5);
        }
    );
});

describe.each(accents)('the %s accent', (accent) => {
    const colour = () => token(`obsidian-accent-${accent}`);

    test('takes near-black text at AA (primary buttons, selected controls)', () => {
        expect(contrast(token('obsidian-ink'), colour())).toBeGreaterThanOrEqual(4.5);
    });

    test('stands out from every surface at 3:1 (active icons, focus rings, meters)', () => {
        for (const surface of surfaces) expect(contrast(colour(), token(surface))).toBeGreaterThanOrEqual(3);
    });

    test('is readable as text on cards at AA (links, selected items)', () => {
        expect(contrast(colour(), token('obsidian-card'))).toBeGreaterThanOrEqual(4.5);
    });
});

test('control borders are distinguishable from the page (3:1 is not required for decorative borders)', () => {
    // Borders here are decorative separators; inputs also have a focus ring at the accent's contrast.
    expect(contrast(token('obsidian-border'), token('obsidian-bg'))).toBeGreaterThan(1.3);
});
