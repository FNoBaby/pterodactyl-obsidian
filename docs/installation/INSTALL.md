# Installing Obsidian

Obsidian installs through Pterodactyl 2.0's own extension system: from the admin area, or with the
panel's artisan commands. It never copies files into the panel's code, and the stock look returns at any
time (Admin > Themes > activate **Classic**, or `php artisan p:theme:reset`).

> **Try it on a test panel first**, or preview it before activating: *Preview for me* on Admin > Themes
> shows Obsidian to you alone.

- [Before you start](#before-you-start)
- [Docker: volumes](#docker-volumes)
- [Install from the admin area (recommended)](#install-from-the-admin-area-recommended)
- [Install from the command line](#install-from-the-command-line)
- [Preview, activate, configure](#preview-activate-configure)
- [Upgrade](#upgrade)
- [Roll back](#roll-back)
- [Deactivate and uninstall](#deactivate-and-uninstall)
- [Persistence](#persistence)
- [Troubleshooting](#troubleshooting)

## Before you start

You need:

- Pterodactyl Panel **2.0.0 or later 2.x**, with extensions enabled (the default;
  `PTERODACTYL_EXTENSIONS_ENABLED` must not be `false`).
- A **root administrator** account.
- The release files `obsidian-<version>.pteroext` and `SHA256SUMS`, from the repository's **Releases**
  page on GitHub, or built yourself into `dist/release/` with `npm run build && npm run pack`
  ([DEVELOPMENT.md](../development/DEVELOPMENT.md)).
- A backup of the panel database. Obsidian adds no tables or migrations, but back up before any change.

Check the archive in the folder you copied it to:

```sh
sha256sum -c SHA256SUMS            # Linux
shasum -a 256 -c SHA256SUMS        # macOS
```

It must print `obsidian-<version>.pteroext: OK`.

## Docker: volumes

Pterodactyl 2.0 keeps extensions in two directories of its own, both in the official
`docker-compose.example.yml`. Obsidian needs a third, for the images uploaded in its settings.

| Container path | Needed for | In the official example |
| --- | --- | --- |
| `/app/extensions` | the installed package | yes |
| `/app/public/assets/extensions` | its published CSS, JavaScript and fonts | yes |
| `/app/storage/app/private` | uploaded logo and sign-in background | **no**: add it |

Not needed: **`/app/themes`**. Pterodactyl 2.0.0 never reads it; themes are extensions and live in
`/app/extensions`. An existing mount there is harmless and can stay or go.

**Remove any mount over `/app/public` or `/app/resources`** (for example one left from a 1.x theme). They
hide the panel's own files and break it on every upgrade.

In the panel service of your compose file (use your own host paths on the left):

```yaml
    volumes:
      # … your existing mounts …
      - "/srv/pterodactyl/extensions:/app/extensions"
      - "/srv/pterodactyl/extension-assets:/app/public/assets/extensions"
      - "/srv/pterodactyl/storage-private:/app/storage/app/private"
```

Then recreate the container: `docker compose up -d`. The panel's entrypoint fixes the ownership of these
directories on every start. If you do not upload a logo or background, the third mount can wait.

## Install from the admin area (recommended)

1. Sign in as a root administrator and open **Admin > Extensions**.
2. Choose **Install**, pick `obsidian-<version>.pteroext`, tick **Enable after install**, then **Install**.
   If Obsidian is already installed, the panel asks whether to replace it: see [Upgrade](#upgrade).
3. Open **Admin > Themes**. Obsidian is listed beside Classic. Continue with
   [Preview, activate, configure](#preview-activate-configure).

The panel accepts packages up to 50 MB; Obsidian's is about 0.25 MB.

## Install from the command line

The same result as the admin area, with `scripts/install.sh` from this repository:

```sh
# Docker: checks the checksum, the archive and the panel, then installs and enables. --dry-run changes nothing.
scripts/install.sh --archive dist/release/obsidian-1.0.0.pteroext --docker <panel-container> --dry-run
scripts/install.sh --archive dist/release/obsidian-1.0.0.pteroext --docker <panel-container>

# Conventional install
scripts/install.sh --archive dist/release/obsidian-1.0.0.pteroext --panel-dir /var/www/pterodactyl
```

`--activate` also makes Obsidian everyone's theme. The script downloads nothing and runs only the panel's
own commands. By hand, on Docker:

```sh
docker cp obsidian-1.0.0.pteroext <panel-container>:/tmp/obsidian.pteroext
docker exec -u nginx -w /app <panel-container> php artisan p:extension:install /tmp/obsidian.pteroext --enable --replace
docker exec <panel-container> rm /tmp/obsidian.pteroext
```

Conventional install: in the panel directory, run
`sudo -u www-data php artisan p:extension:install /path/to/obsidian-1.0.0.pteroext --enable --replace`
(with your web server's user).

## Preview, activate, configure

On **Admin > Themes**, Obsidian's card has:

- **Preview for me**: only you see Obsidian; everyone else keeps the current theme. **Stop preview** ends it.
- **Activate**: everyone sees Obsidian on their next page load.
- **Settings**, in three tabs:
  - *Appearance*: accent colour (Emerald, Indigo, Purple, Blue, Rose, Orange, Cyan, or Custom with a
    colour picker), corner radius, density, animations.
  - *Layout*: whether the sidebar starts expanded or collapsed, and the dashboard's default grid or list.
    Each user can change both for themselves; their choice is kept in their browser.
  - *Branding*: logo, sign-in background, footer text.

The panel name in the sidebar is the panel's own name setting (Admin > Settings). Open pages pick up
changes when reloaded.

Command line: `php artisan p:theme:activate obsidian`.

## Upgrade

Install the newer archive the same way. In the admin area the panel recognises the installed copy and
asks whether to replace it (the button reads **Replace obsidian**); on the command line, `--replace`
(which `install.sh` always passes). Files are replaced; **settings are kept**. Reload open pages.

Every release has a new version number. The panel adds the version to the theme's asset URLs
(`/assets/extensions/obsidian/theme.css?v=<version>`), and that is what makes browsers and Cloudflare
fetch the new files. Never redeploy a changed build under the same version.

After a **panel** upgrade: if the new panel no longer satisfies Obsidian's `requires`, the panel marks it
failed on Admin > Extensions and shows Classic to everyone until a compatible Obsidian is installed.
Nobody is locked out.

## Roll back

| To | Do |
| --- | --- |
| The stock look, for everyone, at once | Admin > Themes > **Activate** on Classic, or `php artisan p:theme:reset` |
| The stock look, for you, this session | Open any panel page with `?safe_mode=1` (`?safe_mode=0` leaves it) |
| An earlier Obsidian | Install the earlier archive with replace. Settings are kept; a stored value the earlier version does not accept reads as its default (`ThemeSetting::value` in the panel) |

## Deactivate and uninstall

The active theme cannot be disabled or removed, so first switch everyone back to Classic.

| Step | Admin area | Command line |
| --- | --- | --- |
| 1. Deactivate | Admin > Themes > **Activate** on Classic | `php artisan p:theme:reset` |
| 2. Disable (keeps files and settings) | Admin > Extensions: turn off Obsidian's **Enable** switch | `php artisan p:extension:disable obsidian` |
| 3. Remove (deletes files, published assets, settings and uploaded images) | Admin > Extensions: Obsidian's **Remove** button, then confirm | `php artisan p:extension:remove obsidian` |

On Docker, prefix the commands with `docker exec -u nginx -w /app <panel-container>`. After removal
nothing of Obsidian remains on the server: it had no tables or core files. Users' browsers may keep two
harmless `localStorage` keys, `obsidian.sidebar-choice` and `obsidian.dashboard-choice`.

## Persistence

| What | Stored in | Survives container recreation when |
| --- | --- | --- |
| The package | `/app/extensions/obsidian` | `/app/extensions` is mounted |
| Its published assets | `/app/public/assets/extensions/obsidian` | `/app/public/assets/extensions` is mounted |
| Installed and enabled state, active theme, settings values | the panel database | the database is persisted (as in any working install) |
| Uploaded logo and sign-in background | `/app/storage/app/private` | `/app/storage/app/private` is mounted |

Without the last mount, uploaded images vanish when the container is recreated; the settings then point
at missing files, and the theme falls back to the panel name and a plain sign-in page until you upload
again. Alternatively set `PTERODACTYL_EXTENSIONS_FILES_DISK` to another **private** disk you persist.

## Troubleshooting

| Symptom | Cause and fix |
| --- | --- |
| Still the stock look after installing | Not enabled or not activated, or the page was not reloaded. Admin > Extensions: enabled? Admin > Themes: active? Reload. |
| "Extensions are turned off on this panel" | `PTERODACTYL_EXTENSIONS_ENABLED=false` in the panel's environment. Remove it and recreate the container. |
| Colours partly blue-grey or indigo | The official **Dark Theme** extension is enabled too; its rules outrank Obsidian's. Disable it on Admin > Extensions. |
| The panel shows Classic and admins see a notice | The theme failed to load in that browser (network, timeout), or it is marked failed after a panel upgrade. Check Admin > Extensions; the browser console names the error (`[extensions] …`). |
| One page looks wrong | Open it with `?safe_mode=1` to confirm it is the theme, then report it with the console line `[extensions] "obsidian" failed in view "…"`. |
| Old styles after an upgrade | The new archive kept the old version number, or a proxy ignores query strings. Install a build with a new version; purge the Cloudflare cache for `/assets/extensions/obsidian/`. |
| Logo or sign-in background gone after recreating the container | `/app/storage/app/private` is not mounted: add the mount, recreate, upload again. |
| `Extension "obsidian" … requires panel …` | The panel is older than 2.0.0. Upgrade the panel. |
| Checksum mismatch | The archive is damaged or not the released one. Copy both files again. |
| Blank pages or missing assets after a panel upgrade (1.x theme leftovers) | Remove the `/app/public` and `/app/resources` mounts, recreate the container. |
