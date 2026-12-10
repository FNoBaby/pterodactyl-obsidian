# Contributing

Thanks for helping. Bug reports, fixes and ideas are all welcome.

## Reporting a bug

Open an issue with the **Bug report** template. Include your panel version, browser, and whether the
problem goes away with `?safe_mode=1` (the stock look). If it does not, the bug is in the panel rather
than Obsidian. Screenshots help.

Security problems: **do not open a public issue**; see [SECURITY.md](SECURITY.md).

## Making a change

1. Fork, and branch from `main`.
2. Set up (Node.js 22.12+):

   ```sh
   npm run setup:sdk
   npm ci
   ```

3. Make the change, following the project's rules:
   - Never change Pterodactyl's own files; everything goes through the theme API.
   - Views get data only from their `model`: no `fetch`, no extra polling.
   - A view that replaces another keeps every slot the original rendered, so other extensions keep working.
   - Colours come from tokens, and text keeps WCAG AA contrast.
   - No remote URLs, analytics or tracking.
   - No code or assets copied from other themes or projects unless their licence allows it under MIT.
4. Check it:

   ```sh
   npm run check          # typecheck, lint, tests, build, package checks
   npm run screenshots    # if it changes how anything looks
   ```

5. Add a line under **Unreleased** in [CHANGELOG.md](CHANGELOG.md), and open a pull request.

[docs/development/DEVELOPMENT.md](docs/development/DEVELOPMENT.md) explains the layout, the browser
preview, and a disposable test panel.

## Licence

By contributing, you agree that your contributions are licensed under the project's
[MIT License](LICENSE).
