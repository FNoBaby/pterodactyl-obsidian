# Obsidian: a dark theme for Pterodactyl 2.0

[![Pterodactyl 2.0](https://img.shields.io/badge/Pterodactyl-2.0-0e4688)](https://github.com/pterodactyl/panel)
[![Latest release](https://img.shields.io/github/v/release/FNoBaby/pterodactyl-obsidian)](https://github.com/FNoBaby/pterodactyl-obsidian/releases/latest)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

A modern dark theme built for **Pterodactyl Panel 2.0**: near-black surfaces, one accent colour, a
persistent sidebar, and server cards that show live usage at a glance.

Made for Pterodactyl 2.0's new theme system: install it from the admin area, with no panel files
changed and no rebuild. Panel upgrades no longer wipe your theme, and the stock look is one click away
at any time.

![Dashboard](docs/screenshots/chromium/dashboard-grid.png)

| Console | Sign-in | Mobile |
| --- | --- | --- |
| ![Console](docs/screenshots/chromium/console.png) | ![Sign-in](docs/screenshots/chromium/login.png) | ![Mobile navigation](docs/screenshots/chromium/drawer-390.png) |

| List layout | Collapsed sidebar | Rose accent |
| --- | --- | --- |
| ![List layout](docs/screenshots/chromium/dashboard-list.png) | ![Collapsed sidebar](docs/screenshots/chromium/dashboard-collapsed.png) | ![Rose accent](docs/screenshots/chromium/dashboard-accent-rose.png) |

> **Status: 1.0.0.** Installed and running on a Pterodactyl 2.0.0 Docker panel. Not every page has been
> checked on a live panel yet, so please report anything that looks off.

## Features

- **Sidebar navigation** for servers, account and admin in one place. Collapses to an icon rail
  (`Ctrl/⌘ + B`) and becomes a slide-out menu on phones. Breadcrumbs and the panel's search sit in a
  slim top bar.
- **Dashboard** with server cards in a grid or a list: status, CPU, memory and disk bars against their
  limits, node and address, and Start/Stop when you have permission. Filter by name or status.
- **Every other page** (console, files, databases, backups, schedules, account, admin) restyled: a
  JetBrains Mono console with a calm colour palette, rounded controls, borders instead of shadows.
- **Settings** in the admin area: accent colour (seven presets or any colour), corner radius, density,
  animations, default sidebar and dashboard layout, logo, sign-in background, footer text.
- **Accessible**: WCAG 2.2 AA contrast for every accent, visible focus, keyboard shortcuts, respects
  reduced motion.
- **Private and self-contained**: fonts hosted locally, no external requests, no tracking.
- **Works with other extensions**: everything they add to the panel's pages still shows.

## Requirements

- Pterodactyl Panel **2.0.0 or later 2.x** (Docker or a standard install). Panel 1.x is not supported.
- A root administrator account.
- Extensions enabled on the panel (the default).

## Install

### 1. Download

From this repository's **Releases** page, download both:

- `obsidian-<version>.pteroext`, the theme
- `SHA256SUMS`, its checksum

Check the download is intact, in the folder holding both files:

```sh
sha256sum -c SHA256SUMS        # Linux
shasum -a 256 -c SHA256SUMS    # macOS
```

It must print `obsidian-<version>.pteroext: OK`.

### 2. Docker only: check the volumes

Pterodactyl 2.0 keeps extensions in their own directories. In your `docker-compose.yml`, the panel
service should have:

```yaml
    volumes:
      # … your existing mounts …
      - "/srv/pterodactyl/extensions:/app/extensions"
      - "/srv/pterodactyl/extension-assets:/app/public/assets/extensions"
      # Only needed if you upload a logo or sign-in background in Obsidian's settings:
      - "/srv/pterodactyl/storage-private:/app/storage/app/private"
```

The first two are in the official example compose file. Use your own host paths on the left.

> Upgrading from Pterodactyl 1.x with a custom theme? **Remove any mount over `/app/public` or
> `/app/resources`.** Those hide the panel's own files and break 2.0.

If you changed anything, apply it with `docker compose up -d`.

### 3. Install from the admin area

1. Open **Admin > Extensions** and choose **Install**.
2. Pick `obsidian-<version>.pteroext`, tick **Enable after install**, and choose **Install**.
3. Open **Admin > Themes**. On Obsidian's card:
   - **Preview for me** shows it to you alone, so you can look around first;
   - **Activate** switches everyone to it on their next page load.

Prefer the command line? Copy the file to the server and run (Docker):

```sh
docker cp obsidian-<version>.pteroext <panel-container>:/tmp/obsidian.pteroext
docker exec -u nginx -w /app <panel-container> php artisan p:extension:install /tmp/obsidian.pteroext --enable --replace
docker exec -u nginx -w /app <panel-container> php artisan p:theme:activate obsidian
```

On a standard install, run the `php artisan` commands from the panel directory as your web server's
user (for example `sudo -u www-data php artisan …`). [`scripts/install.sh`](scripts/install.sh) does
the same with checksum and version checks, and has a `--dry-run` mode.

### 4. Configure

**Admin > Themes > Obsidian > Settings**:

| Tab | Settings |
| --- | --- |
| Appearance | Accent colour (Emerald, Indigo, Purple, Blue, Rose, Orange, Cyan, or Custom), corner radius, density, animations |
| Layout | Sidebar expanded or collapsed by default; dashboard as grid or list by default (each user can change both for themselves) |
| Branding | Logo, sign-in background, footer text |

The name in the sidebar is the panel's own name setting (Admin > Settings).

## Update

Install the newer `.pteroext` the same way. The panel sees Obsidian is already installed and offers to
**replace** it; your settings are kept. Then reload open pages.

## Switch back or uninstall

| To | Admin area | Command line |
| --- | --- | --- |
| Go back to the stock look | Admin > Themes > **Activate** on Classic | `php artisan p:theme:reset` |
| Disable (keeps it installed) | Admin > Extensions: turn off Obsidian's **Enable** switch | `php artisan p:extension:disable obsidian` |
| Uninstall (deletes its files and settings) | Admin > Extensions: Obsidian's **Remove** button | `php artisan p:extension:remove obsidian` |

Switch back to Classic before disabling or removing: the active theme can't be removed.

If a page won't load properly, add `?safe_mode=1` to any panel URL. That shows the stock look for your
session only; `?safe_mode=0` turns it off.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| Still the stock look | Check Obsidian is enabled (Admin > Extensions) and active (Admin > Themes), then reload. |
| Blue-grey or indigo colours mixed in | The official **Dark Theme** extension is also enabled. Disable it. |
| Old styles after an update | Purge your CDN's cache (for example Cloudflare) for `/assets/extensions/obsidian/`. |
| Logo or background gone after recreating the container | Add the `/app/storage/app/private` mount (step 2), then upload again. |
| "Extensions are turned off on this panel" | Remove `PTERODACTYL_EXTENSIONS_ENABLED=false` from the panel's environment. |

More, including persistence and rollback details: [docs/installation/INSTALL.md](docs/installation/INSTALL.md).

## Build from source

Requires Node.js 22.12+, git, and `zip`/`unzip`.

```sh
npm run setup:sdk    # fetch Pterodactyl v2.0.0 (commit-verified) and prepare its extension SDK
npm ci
npm run check        # typecheck, lint, tests, build, package checks
npm run pack         # dist/release/obsidian-<version>.pteroext and SHA256SUMS
```

See [docs/development/DEVELOPMENT.md](docs/development/DEVELOPMENT.md) for the project layout, the
browser preview, and a disposable test panel.

## Documentation

- [Installation guide](docs/installation/INSTALL.md)
- [Development](docs/development/DEVELOPMENT.md) · [Contributing](CONTRIBUTING.md) · [Changelog](CHANGELOG.md)
- [Security policy](SECURITY.md)

## License

[MIT](LICENSE) © 2026 F_No_Baby. Bundled fonts and icons keep their own licences: see
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Obsidian is an independent project, not affiliated with or endorsed by Pterodactyl®.
