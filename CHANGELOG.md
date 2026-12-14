# Changelog

All notable changes are listed here. The format follows [Keep a Changelog](https://keepachangelog.com/)
and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Changed

- Builds no longer print a `MODULE_LEVEL_DIRECTIVE` warning for every library file that starts with
  `"use client"`. The directive has no meaning in a browser-only bundle; other warnings still show.
- The Release workflow can be run by hand from the Actions tab. It tags the current commit with the
  version in `extension.json` and creates the release, as a draft or published.

### Changed

- Builds no longer print a `MODULE_LEVEL_DIRECTIVE` warning for every library file that starts with
  `"use client"`. The directive has no meaning in a browser-only bundle; other warnings still show.

## [1.0.2] - 2026-12-14

### Fixed

- Pages centre again on wide screens. 1.0.1 pinned them to the left at their maximum width, leaving an
  empty strip on the right and the footer off-centre, most visibly in the admin area. The top bar now
  centres with the page, so its breadcrumbs stay in line with the content at every width.

## [1.0.1] - 2026-12-11

### Fixed

- **Sidebar on wide screens** and **Default server layout** now apply. The theme used to store the admin
  default in the browser on the first visit, as if the user had chosen it, so later changes in the admin
  area never reached that browser. Only a real toggle is stored now, and choosing the admin default again
  clears it. Values stored by 1.0.0 are discarded once, so every browser follows the admin setting again.
- Pages line up with the top bar instead of centring in a narrower column, which left an uneven gap
  beside the sidebar on wide screens. The page gutter matches the top bar's padding.
- The dashboard grid fits as many cards (at least 24rem wide) as the page has room for, rather than
  choosing columns from the window width.

### Changed

- The browser keeps preferences under `obsidian.sidebar-choice` and `obsidian.dashboard-choice`.

## [1.0.0] - 2026-12-10

First public release, installed and running on a Pterodactyl 2.0.0 panel. Includes everything below.

### Changed

- Version 1.0.0: the theme's settings, view overrides and package layout are now stable. Breaking changes
  to them will bump the major version.

## [0.1.1] - 2026-12-10

### Changed

- Licensed under the MIT License. The licence ships in the package as `dist/LICENSE.txt`.
- No functional changes from 0.1.0.

## [0.1.0] - 2026-12-10

First pre-release, for testing on a non-production panel.

### Added

- Native Pterodactyl 2.0 theme package (`"type": "theme"`), extending classic.
- Design tokens: zinc surface scale, text scale, status colours, seven accent presets and a custom
  accent with automatic text contrast, radius scale (12/8/6 px), density, terminal and editor palettes.
- Self-hosted Inter and JetBrains Mono.
- Skins for 29 UI primitives (buttons, inputs, cards, badges, alerts, dialogs, menus, tables, …).
- `layout.app`: sidebar shell with collapsible rail, mobile drawer, breadcrumbs, panel search, admin link,
  footer text; all extension slots kept.
- `layout.account`, `layout.server`, `layout.admin`: content-only layouts under the shell.
- `layout.auth`: dark sign-in page with optional background image.
- `dashboard.serverList` and `dashboard.serverCard`: filter, status chips, grid/list, skeletons, empty
  states, meters, power action.
- Theme settings: accent, custom accent, radius, density, animations, sidebar, dashboard layout, logo,
  sign-in background, footer text.
- Server cards place `dashboard.serverCard.identity`, `.metrics` and `.address` as views, so extensions
  that override one piece keep working.
- Font licences and third-party notices shipped inside the package, as `.txt` (the panel accepts only browser asset types in `dist/`).
- Release packages in `dist/release/` with `SHA256SUMS`.
- Install script with checksum, panel and dry-run checks; isolated Docker test panel; CI and draft-release
  workflows; research, ADRs, installation, QA and security documentation.
