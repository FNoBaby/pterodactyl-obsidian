# Security policy

## Supported versions

The latest release receives security fixes.

## Reporting a vulnerability

Please report it privately through GitHub: the repository's **Security** tab > **Report a
vulnerability**. Do not open a public issue.

Include what you found, how to reproduce it, and the affected version. You will get a reply as soon as
possible, and credit in the release notes if you want it.

## Scope

Obsidian is a theme: it changes how the panel looks and has no server code. Authentication, permissions,
sessions and the API are the panel's. Problems there belong to
[Pterodactyl](https://github.com/pterodactyl/panel/security). Obsidian issues include: a way to run
script through theme settings, an Obsidian view showing data or actions a user should not see, requests to
third parties, or a flaw in `scripts/install.sh`.
