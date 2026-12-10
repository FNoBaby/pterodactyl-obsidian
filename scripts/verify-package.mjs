// Checks the build, and the release archive when there is one, before anything is installed.
//
//   node scripts/verify-package.mjs            check dist/ against extension.json
//   node scripts/verify-package.mjs <archive>  also check a .pteroext: contents and checksum
//
// On a panel, `php artisan p:extension:doctor <path>` runs the panel's own, fuller checks.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(readFileSync(join(root, 'extension.json'), 'utf8'));
const problems = [];

// The only file types the panel accepts in dist/ (app/Services/Extensions/ExtensionDistFiles.php,
// EXTENSIONS, at v2.0.0). Anything else fails the install with "… is not a browser asset".
const BROWSER_ASSETS = new Set([
    'js', 'mjs', 'css', 'map', 'json', 'wasm', 'txt',
    'png', 'jpg', 'jpeg', 'gif', 'webp', 'avif', 'svg', 'ico',
    'woff', 'woff2', 'ttf', 'otf', 'eot',
    'mp3', 'ogg', 'wav', 'mp4', 'webm',
]);
/** Why the panel would refuse this dist/ path, or null. */
function distProblem(path) {
    if (/(^|\/)\./.test(path)) return 'a dotfile';
    const extension = path.includes('.') ? path.split('.').pop().toLowerCase() : '';
    return BROWSER_ASSETS.has(extension) ? null : 'not a browser asset';
}
const check = (ok, message) => ok || problems.push(message);

// The build.
for (const file of [manifest.theme.stylesheet, manifest.ui.entry, 'dist/theme.json', 'dist/Inter-OFL.txt', 'dist/JetBrainsMono-OFL.txt', 'dist/THIRD_PARTY_NOTICES.txt', 'dist/LICENSE.txt']) {
    check(existsSync(join(root, file)), `${file} is missing: run npm run build`);
}
if (existsSync(join(root, 'dist'))) {
    const dist = readdirSync(join(root, 'dist')).filter((file) => file !== 'release');
    check(!dist.some((file) => file.endsWith('.map')), 'dist/ holds source maps, which embed the sources');
    for (const file of dist) {
        const problem = distProblem(file);
        check(problem === null, `dist/${file} is ${problem}: the panel refuses it`);
    }
    const theme = JSON.parse(readFileSync(join(root, 'dist/theme.json'), 'utf8'));
    check(Array.isArray(theme.parents) && theme.parents.length === 0, 'dist/theme.json: Obsidian extends classic only');

    const client = readFileSync(join(root, manifest.ui.entry), 'utf8');
    // The SDK, React and Query must stay external: the panel's import map provides them.
    check(!/function\s+createElement\s*\(|__SECRET_INTERNALS|react\.production/.test(client), 'dist/client.js bundles React');
    check(!/\beval\s*\(|new Function\s*\(/.test(client), 'dist/client.js uses eval or new Function');

    const css = readFileSync(join(root, manifest.theme.stylesheet), 'utf8');
    check(!/url\(\s*['"]?(https?:)?\/\//.test(css), 'dist/theme.css loads from another origin');

    const size = dist.reduce((total, file) => total + statSync(join(root, 'dist', file)).size, 0);
    console.log(`dist/: ${dist.length} files, ${(size / 1024).toFixed(1)} KiB`);
    console.log(`  client.js ${(statSync(join(root, manifest.ui.entry)).size / 1024).toFixed(1)} KiB (loaded before first render)`);
}

// The archive, when given.
const archive = process.argv[2];
if (archive) {
    check(existsSync(archive), `${archive} does not exist`);
    if (existsSync(archive)) {
        const listing = execFileSync('unzip', ['-Z1', archive], { encoding: 'utf8' }).trim().split('\n');
        check(listing.includes('extension.json'), 'the archive has no extension.json');
        check(listing.includes(manifest.theme.stylesheet), `the archive has no ${manifest.theme.stylesheet}`);
        check(listing.includes(manifest.ui.entry), `the archive has no ${manifest.ui.entry}`);
        const stray = listing.filter((file) => !/^(extension\.json|composer\.json|dist\/[^/]+)$/.test(file));
        check(stray.length === 0, `unexpected files in the archive: ${stray.join(', ')}`);
        for (const file of listing.filter((entry) => entry.startsWith('dist/'))) {
            const problem = distProblem(file.slice('dist/'.length));
            check(problem === null, `${file} in the archive is ${problem}: the panel refuses it`);
        }

        const packed = JSON.parse(execFileSync('unzip', ['-p', archive, 'extension.json'], { encoding: 'utf8' }));
        check(packed.version === manifest.version, `the archive is version ${packed.version}, not ${manifest.version}`);

        const sums = `${archive}.sha256`;
        if (existsSync(sums)) {
            const [expected, name] = readFileSync(sums, 'utf8').trim().split(/\s+/);
            const actual = createHash('sha256').update(readFileSync(archive)).digest('hex');
            check(name === basename(archive), `${sums} names ${name}`);
            check(expected === actual, `checksum mismatch: ${actual} is not ${expected}`);
        } else {
            problems.push(`${sums} is missing`);
        }
        console.log(`${archive}: ${listing.length} files`);
    }
}

if (problems.length) {
    for (const problem of problems) console.error(`✗ ${problem}`);
    process.exit(1);
}
console.log(`✓ ${manifest.id} ${manifest.version} is ready to install`);
