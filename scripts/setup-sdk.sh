#!/usr/bin/env bash
# Prepares the @pterodactyl/sdk this theme compiles against, in .panel/panel/packages/sdk.
#
# The SDK is not published to npm. Like the official extensions
# repository, Obsidian links it from a panel checkout, here pinned to a release tag whose commit is
# verified before anything runs: a moved tag or a tampered mirror fails instead of yielding another SDK.
# The SDK's generated parts (its test runtime, classic's sources, the class list) are then built by
# the SDK's own prepack script, as `npm pack` would.
#
#   scripts/setup-sdk.sh                 clone the panel into .panel/panel and prepare the SDK
#   FORCE=1 scripts/setup-sdk.sh         prepare it again
set -euo pipefail

PANEL_TAG="${PANEL_TAG:-v2.0.0}"
PANEL_COMMIT="${PANEL_COMMIT:-21303c33a5202a54a65ca01fdd13bbae56174805}"
PANEL_REPO="${PANEL_REPO:-https://github.com/pterodactyl/panel.git}"
SDK_VERSION="2.0.0"

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
src="$root/.panel/panel"
sdk="$src/packages/sdk"

if [[ -f "$sdk/testing-runtime/testing.js" && "${FORCE:-0}" != "1" ]]; then
    echo "SDK already prepared: $sdk (FORCE=1 to prepare it again)"
    exit 0
fi

mkdir -p "$root/.panel"
if [[ ! -d "$src/.git" ]]; then
    git clone --quiet --branch "$PANEL_TAG" --depth 1 "$PANEL_REPO" "$src"
else
    git -C "$src" fetch --quiet --depth 1 origin "refs/tags/$PANEL_TAG:refs/tags/$PANEL_TAG"
    git -C "$src" checkout --quiet "$PANEL_TAG"
fi

actual="$(git -C "$src" rev-parse HEAD)"
if [[ "$actual" != "$PANEL_COMMIT" ]]; then
    echo "error: $src is at $actual, expected $PANEL_TAG = $PANEL_COMMIT" >&2
    exit 1
fi

sdk_version="$(node -p "require('$src/packages/sdk/package.json').version")"
if [[ "$sdk_version" != "$SDK_VERSION" ]]; then
    echo "error: panel SDK is $sdk_version, expected $SDK_VERSION" >&2
    exit 1
fi

# Lifecycle scripts stay off: the SDK's prepack runs explicitly below, from the panel's own scripts.
if [[ ! -d "$src/node_modules" || "${FORCE:-0}" == "1" ]]; then
    (cd "$src" && npm ci --no-audit --no-fund --ignore-scripts)
fi
(cd "$sdk" && node prepack.mjs)

echo "SDK $SDK_VERSION prepared from $PANEL_TAG ($PANEL_COMMIT): $sdk"
