// Copies the self-hosted font files from their npm packages into src/fonts, with their licences.
//
// Inter and JetBrains Mono are both SIL Open Font License 1.1 (see THIRD_PARTY_NOTICES.md). Only
// the variable Latin and Latin Extended subsets ship: the stylesheet maps them with unicode-range, so
// a browser downloads a file only when the page uses its characters. The theme build copies these
// files beside dist/theme.css; nothing is fetched from another origin at runtime.
import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'src', 'fonts');

const fonts = [
    {
        pkg: '@fontsource-variable/inter',
        files: ['inter-latin-wght-normal.woff2', 'inter-latin-ext-wght-normal.woff2'],
        license: 'Inter-OFL.txt',
    },
    {
        pkg: '@fontsource-variable/jetbrains-mono',
        files: ['jetbrains-mono-latin-wght-normal.woff2', 'jetbrains-mono-latin-ext-wght-normal.woff2'],
        license: 'JetBrainsMono-OFL.txt',
    },
];

mkdirSync(out, { recursive: true });

for (const font of fonts) {
    const dir = join(root, 'node_modules', font.pkg);
    const { version, license } = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
    if (license !== 'OFL-1.1') throw new Error(`${font.pkg} is licensed ${license}, expected OFL-1.1`);

    for (const file of font.files) copyFileSync(join(dir, 'files', file), join(out, file));
    copyFileSync(join(dir, 'LICENSE'), join(out, font.license));
    console.log(`${font.pkg}@${version}: ${font.files.length} files`);
}
