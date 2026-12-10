#!/usr/bin/env bash
# Installs (or upgrades) the Obsidian theme on a Pterodactyl 2.x panel, through the panel's own
# extension commands. It never copies files into the panel's code: the panel unpacks the archive into
# its extensions directory and publishes the assets itself.
#
#   scripts/install.sh --archive obsidian-1.0.0.pteroext --docker <panel-container> [--activate]
#   scripts/install.sh --archive obsidian-1.0.0.pteroext --panel-dir /var/www/pterodactyl [--activate]
#
# Options:
#   --archive <file>    the .pteroext to install; its .sha256 file must sit beside it
#   --docker <name>     the panel container (Docker installs)
#   --panel-dir <dir>   the panel's directory (conventional installs)
#   --activate          make Obsidian the active theme for everyone (otherwise: Admin > Themes)
#   --dry-run           check everything, print the commands, change nothing
#
# Safe to run again: installing the same or a newer archive replaces the package and keeps its
# settings. Nothing is downloaded. Exit codes: 0 done, 1 a check failed, 2 bad arguments.
set -euo pipefail

archive="" container="" panel_dir="" activate=0 dry_run=0

usage() { sed -n '2,20p' "$0" | sed 's/^# \{0,1\}//'; exit 2; }
die() { echo "error: $*" >&2; exit 1; }
say() { echo "==> $*"; }

while [[ $# -gt 0 ]]; do
    case "$1" in
        --archive) archive="${2:-}"; shift 2 ;;
        --docker) container="${2:-}"; shift 2 ;;
        --panel-dir) panel_dir="${2:-}"; shift 2 ;;
        --activate) activate=1; shift ;;
        --dry-run) dry_run=1; shift ;;
        -h|--help) usage ;;
        *) echo "unknown option: $1" >&2; usage ;;
    esac
done

[[ -n "$archive" ]] || usage
[[ -n "$container" || -n "$panel_dir" ]] || { echo "give --docker or --panel-dir" >&2; usage; }
[[ -z "$container" || -z "$panel_dir" ]] || { echo "give only one of --docker and --panel-dir" >&2; usage; }

# 1. The archive: present, intact, and what it says it is.
[[ -f "$archive" ]] || die "$archive does not exist"
sums="$archive.sha256"
[[ -f "$sums" ]] || die "$sums is missing; download it with the archive"
expected="$(awk '{print $1}' "$sums")"
if command -v sha256sum >/dev/null; then actual="$(sha256sum "$archive" | awk '{print $1}')"
else actual="$(shasum -a 256 "$archive" | awk '{print $1}')"; fi
[[ "$expected" == "$actual" ]] || die "checksum mismatch for $archive ($actual, expected $expected)"
say "checksum ok ($actual)"

command -v unzip >/dev/null || die "unzip is required"
manifest="$(unzip -p "$archive" extension.json)" || die "$archive has no extension.json"
id="$(printf '%s' "$manifest" | sed -n 's/^ *"id": *"\([^"]*\)".*/\1/p' | head -1)"
version="$(printf '%s' "$manifest" | sed -n 's/^ *"version": *"\([^"]*\)".*/\1/p' | head -1)"
[[ "$id" == "obsidian" ]] || die "$archive is \"$id\", not the Obsidian theme"
say "package: $id $version"

# 2. The panel: reachable, and a 2.x panel with the theme system.
if [[ -n "$container" ]]; then
    command -v docker >/dev/null || die "docker is not installed"
    docker inspect --format '{{.State.Running}}' "$container" 2>/dev/null | grep -qx true || die "container $container is not running"
    run() { docker exec -u nginx -w /app "$container" "$@"; }
    panel_label="container $container"
else
    [[ -f "$panel_dir/artisan" ]] || die "$panel_dir has no artisan; give the panel's directory"
    owner="$(stat -c '%U' "$panel_dir/storage" 2>/dev/null || stat -f '%Su' "$panel_dir/storage")"
    run() { if [[ "$(id -un)" == "$owner" ]]; then (cd "$panel_dir" && "$@"); else (cd "$panel_dir" && sudo -u "$owner" "$@"); fi; }
    panel_label="$panel_dir (as $owner)"
fi

panel_version="$(run sh -c "grep -oE \"'version' => '[^']+'\" config/app.php | cut -d\"'\" -f4")" || die "cannot read the panel version"
case "$panel_version" in
    2.*|canary) ;;
    *) die "the panel is version $panel_version; Obsidian needs Pterodactyl 2.x" ;;
esac
run php artisan list p:theme >/dev/null 2>&1 || die "the panel has no theme commands (p:theme:*); is it 2.x?"
say "panel: $panel_label, version $panel_version"

# 3. Install through the panel. --replace upgrades in place and keeps settings.
target="/tmp/$id-$version.pteroext"
steps=()
[[ -n "$container" ]] && steps+=("docker cp $archive $container:$target")
steps+=("php artisan p:extension:install ${container:+$target}${panel_dir:+$(cd "$(dirname "$archive")" && pwd)/$(basename "$archive")} --enable --replace")
[[ $activate -eq 1 ]] && steps+=("php artisan p:theme:activate $id")

if [[ $dry_run -eq 1 ]]; then
    say "dry run; would run on $panel_label:"
    printf '    %s\n' "${steps[@]}"
    exit 0
fi

if [[ -n "$container" ]]; then
    docker cp "$archive" "$container:$target"
    docker exec "$container" chown nginx:nginx "$target"
    trap 'docker exec "$container" rm -f "$target" >/dev/null 2>&1 || true' EXIT
    run php artisan p:extension:install "$target" --enable --replace --no-interaction
else
    run php artisan p:extension:install "$(cd "$(dirname "$archive")" && pwd)/$(basename "$archive")" --enable --replace --no-interaction
fi
say "installed and enabled $id $version"

if [[ $activate -eq 1 ]]; then
    run php artisan p:theme:activate "$id" --no-interaction
    say "activated: every user now sees Obsidian (php artisan p:theme:reset returns to classic)"
else
    say "not activated: preview it from Admin > Themes (Preview for me), or rerun with --activate"
fi
say "reload open panel pages to load the new theme"
