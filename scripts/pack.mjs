// Packs the built theme into dist/release/obsidian-<version>.pteroext, with its SHA-256 checksum beside
// it (obsidian-<version>.pteroext.sha256) and in dist/release/SHA256SUMS.
//
// dist/release/ is never packed itself. `npm run build` empties dist/, so pack again after a build.
//
// The official tool is `php artisan p:extension:pack <path>` on a panel; this script writes the same
// archive without one (app/Console/Commands/Extensions/PackCommand.php at v2.0.0): a zip holding
// extension.json and the runtime directories (dist/ for a theme), leaving out dotfiles, node_modules,
// tests and source maps. The panel validates the archive again when it is installed.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(readFileSync(join(root, 'extension.json'), 'utf8'));
const out = join(root, 'dist', 'release');
const outRelative = relative(root, out);
const archive = join(out, `${manifest.id}-${manifest.version}.pteroext`);

if (!existsSync(join(root, 'dist', 'theme.css'))) {
    console.error('dist/theme.css is missing: run `npm run build` first.');
    process.exit(1);
}

const excludedParts = new Set(['node_modules', 'tests', 'test', 'coverage']);

/** Every regular file under dir, as paths relative to the package root. */
function files(dir) {
    const found = [];
    for (const entry of readdirSync(join(root, dir))) {
        const path = join(dir, entry);
        if (entry.startsWith('.') || excludedParts.has(entry) || path === outRelative) continue;
        const stat = lstatSync(join(root, path));
        if (stat.isSymbolicLink()) continue;
        if (stat.isDirectory()) found.push(...files(path));
        else if (!path.endsWith('.map')) found.push(path);
    }
    return found;
}

const entries = ['extension.json'];
if (existsSync(join(root, 'composer.json'))) entries.push('composer.json');
for (const dir of ['routes', 'database', 'resources', 'dist', 'vendor']) {
    if (existsSync(join(root, dir))) entries.push(...files(dir));
}

mkdirSync(out, { recursive: true });
rmSync(archive, { force: true });
// -X leaves out extra file attributes, -D directory entries, so the archive is the files alone.
execFileSync('zip', ['-q', '-X', '-D', archive, ...entries.map((path) => path.split(sep).join('/'))], { cwd: root });

const sha256 = createHash('sha256').update(readFileSync(archive)).digest('hex');
const line = `${sha256}  ${relative(out, archive)}\n`;
writeFileSync(`${archive}.sha256`, line);
writeFileSync(join(out, 'SHA256SUMS'), line);

console.log(`Packed ${manifest.id} ${manifest.version}: ${relative(root, archive)} (${entries.length} files)`);
console.log(`sha256 ${sha256}`);
