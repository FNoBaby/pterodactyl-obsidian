# Developing Obsidian

## Setup

Requirements: Node.js ≥ 22.12, git, `zip`/`unzip`. PHP and Docker are only needed for the test panel.

```sh
npm run setup:sdk     # clone pterodactyl/panel v2.0.0 into .panel/, verify the commit, prepare the SDK
npm ci                # or npm install
npm run check         # typecheck, lint, unit tests, build, package checks
```

`npm run setup:sdk` is needed once, and again after moving to another panel release (change
`PANEL_TAG` and `PANEL_COMMIT` in `scripts/setup-sdk.sh` together, then `FORCE=1 npm run setup:sdk`).

## Scripts

| Script | Does |
| --- | --- |
| `npm run build` | `dist/client.js`, lazy view chunks, `dist/theme.css`, fonts |
| `npm run dev` | The same, rebuilding on change |
| `npm run typecheck` / `lint` / `test` | `tsc`, `oxlint`, Vitest (views from SDK fixtures, contrast, manifest, built CSS) |
| `npm run verify` | Checks `dist/` (no maps, no bundled React, no remote URLs) |
| `npm run pack` | `dist/release/obsidian-<version>.pteroext`, its `.sha256` and `SHA256SUMS` (run after `build`, which empties `dist/`) |
| `node scripts/verify-package.mjs dist/release/obsidian-<v>.pteroext` | Checks the archive's contents and checksum |
| `npm run screenshots` | Builds the preview harness and runs Playwright: screenshots to `docs/screenshots/`, axe on each scene |
| `npm run fonts` | Copies Inter and JetBrains Mono from their npm packages into `src/fonts/` |

## Layout

```
extension.json          the theme manifest (the panel reads this)
src/
  theme.tsx             entry: defineTheme({ ui: skins, views })
  theme.css             stylesheet entry: panel CSS + fonts + base rules
  styles/tokens.css     the design tokens, tier 1 (--obsidian-*) and tier 2 (panel roles)
  settings.ts           the settings' TypeScript type
  skins/                UI-kit skins, one file per family
  views/                shell (layout.app), area and auth layouts, dashboard
  hooks/, utils/        sidebar and dashboard preferences, server-status vocabulary
  fonts/                self-hosted woff2 files and their OFL licences
tests/unit/             Vitest
preview/                browser harness for screenshots and axe (not shipped)
scripts/                setup-sdk, pack, verify, install, fonts
dev/                    an isolated test panel (Docker Compose)
docs/                   installation and development guides, screenshots
```

## Working on views

- `npx pterodactyl-theme list` lists every view; `npx pterodactyl-theme eject <view>` copies classic's
  source for one into `src/views` to start from.
- Register large views with `lazyView(() => import(...))`. Keep the entry small: skins and the layouts
  that render first only.
- A view that replaces another **renders its slots**. `renderView` in the tests fails when one is
  dropped, so a missing slot shows up as a failing test.
- Data comes only from the view's `model`. Never fetch: the engine already polls, and anything else
  would add requests.
- Colours come from tokens (`bg-card`, `text-muted-foreground`, `text-(--obsidian-error-text)`), never
  from literals in components.

## Preview harness

`preview/` renders the panel's real views in a browser from the SDK's fixtures (synthetic data: no
panel, no backend), with Obsidian's built CSS or classic's. It is how the screenshots are taken.

```sh
npm run build && npm run preview:build
npx vite preview --config preview/vite.config.mjs      # http://127.0.0.1:4178/?scene=console
```

Query parameters: `scene` (`dashboard`, `dashboardAdmin`, `console`, `files`, `account`, `admin`,
`login`), `theme=classic`, and the settings `accent`, `sidebar`, `layout`, `density`, `radius`.

## Test panel

`dev/docker-compose.yml` runs a separate Pterodactyl 2.0 panel with its own MariaDB and Redis, bound
to `127.0.0.1`, with no Wings node and no connection to any production service. It mounts the same
narrow volumes as production, so recreating it tests persistence.

```sh
cp dev/.env.example dev/.env            # set DB_PASSWORD and a throwaway ADMIN_PASSWORD
docker compose -f dev/docker-compose.yml --env-file dev/.env up -d
dev/bootstrap.sh                        # migrate, seed eggs, create admin@obsidian.test
npm run build && npm run pack
docker compose -f dev/docker-compose.yml --env-file dev/.env exec -u nginx -w /app panel \
    php artisan p:extension:install /release/obsidian-1.0.0.pteroext --enable --replace
```

Then check the pages your change touches. Remove everything with
`docker compose -f dev/docker-compose.yml --env-file dev/.env down -v`.

## Releasing

1. Bump `version` in both `extension.json` and `package.json` (a test checks they match).
2. Update `CHANGELOG.md`.
3. Push to `main`, then either:
   - **From GitHub:** Actions > Release > Run workflow, on `main`. It reads the version from
     `extension.json`, checks the tag is new and the changelog has its section, then creates the tag
     and the release together. Tick **Publish** to release at once; otherwise it stays a draft.
   - **From git:** tag `v<version>` and push the tag. That always opens a **draft** release.

   Either way the workflow runs every check, packs the archive and attaches it with `SHA256SUMS`;
   the notes are the version's changelog section.
