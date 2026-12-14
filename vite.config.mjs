import { readFileSync } from 'node:fs';
import { defineThemeConfig } from '@pterodactyl/sdk/vite';
import { quietUseClient } from './scripts/quiet-use-client.mjs';

// Licence texts travel with the code and fonts they cover: Obsidian's MIT licence, the OFL for the fonts,
// and the notices for the bundled Lucide icons (ISC) and the rest.
const fontLicences = {
    name: 'obsidian-font-licences',
    generateBundle() {
        for (const file of ['Inter-OFL.txt', 'JetBrainsMono-OFL.txt']) {
            this.emitFile({ type: 'asset', fileName: file, source: readFileSync(`src/fonts/${file}`) });
        }
        // .txt, not .md or extensionless: the panel only accepts browser asset types in dist/.
        this.emitFile({ type: 'asset', fileName: 'LICENSE.txt', source: readFileSync('LICENSE') });
        this.emitFile({ type: 'asset', fileName: 'THIRD_PARTY_NOTICES.txt', source: readFileSync('THIRD_PARTY_NOTICES.md') });
    },
};

// Builds dist/client.js (src/theme.tsx and its lazy view chunks) and dist/theme.css (src/theme.css).
export default defineThemeConfig({ entry: 'src/theme.tsx', stylesheet: 'src/theme.css', plugins: [fontLicences, quietUseClient] });
