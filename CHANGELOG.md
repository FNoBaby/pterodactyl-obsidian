# Changelog

All notable changes are listed here. The format follows [Keep a Changelog](https://keepachangelog.com/)
and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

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
