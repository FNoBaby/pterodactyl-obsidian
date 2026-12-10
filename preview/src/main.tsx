/*
 * The preview harness: renders the panel's real views, from the SDK's fixtures, in a browser, with
 * Obsidian's built stylesheet or classic's. It needs no panel, database or Wings, and shows only the
 * SDK's synthetic fixture data. Playwright drives it for screenshots (preview/screenshots.spec.ts).
 *
 *   ?scene=dashboard|console|account|admin|login   what to render
 *   &theme=obsidian|classic                       whose layers and stylesheet
 *   &accent=indigo …  &sidebar=collapsed  &layout=list  &density=compact   Obsidian's settings
 */
import type { ReactNode } from 'react';
import { preloadTheme, renderView } from '@pterodactyl/sdk/testing';
import { View, defineTheme, type ViewName, type ViewProps } from '@pterodactyl/sdk/theme';
import obsidian from '../../src/theme';
import obsidianCss from '../../dist/theme.css?url';
import classicCss from './classic.css?url';

interface Scene {
    /** The outer view and its fixture. */
    view: ViewName;
    fixture: string;
    /** A page placed inside the outer layout, as the router would. */
    page?: ViewName;
    /** The document title the page would set, which the breadcrumbs read. */
    title: string;
}

const scenes: Record<string, Scene> = {
    dashboard: { view: 'layout.app', fixture: 'user', page: 'page.dashboard', title: 'Dashboard' },
    dashboardAdmin: { view: 'layout.app', fixture: 'admin', page: 'page.dashboard', title: 'Dashboard' },
    console: { view: 'layout.app', fixture: 'serverArea', page: 'page.server.console', title: 'Survival | Console' },
    files: { view: 'layout.app', fixture: 'serverArea', page: 'page.server.files', title: 'Survival | File Manager' },
    account: { view: 'layout.app', fixture: 'accountArea', page: 'page.account.overview', title: 'Account Overview' },
    admin: { view: 'layout.app', fixture: 'adminArea', title: 'Administration | Overview' },
    login: { view: 'layout.auth', fixture: 'default', page: 'page.auth.login', title: 'Login' },
};

const params = new URLSearchParams(location.search);
const scene = scenes[params.get('scene') ?? 'dashboard'] ?? scenes.dashboard!;
const classic = params.get('theme') === 'classic';

// What the panel writes on <html> before any CSS loads: the scheme class and the settings' attributes.
const html = document.documentElement;
html.classList.add('dark');
for (const [param, attribute] of [
    ['accent', 'data-obsidian-accent'],
    ['sidebar', 'data-obsidian-sidebar'],
    ['layout', 'data-obsidian-dashboard'],
    ['density', 'data-obsidian-density'],
    ['radius', 'data-obsidian-radius'],
] as const) {
    const value = params.get(param);
    if (value) html.setAttribute(attribute, value);
}
window.localStorage.clear();
document.title = scene.title;

const link = document.createElement('link');
link.rel = 'stylesheet';
link.href = classic ? classicCss : obsidianCss;
document.head.append(link);

/** A layer over the outer layout that places the scene's page inside it, as the router would. */
function withPage(page: ViewName) {
    function Framed({ Default }: ViewProps<'layout.app'>): ReactNode {
        return (
            <Default>
                <View name={page} />
            </Default>
        );
    }
    return defineTheme({ views: { [scene.view]: Framed } as never });
}

const themes = [...(classic ? [] : [obsidian]), ...(scene.page ? [withPage(scene.page)] : [])];

await new Promise<void>((resolve) => (link.sheet ? resolve() : link.addEventListener('load', () => resolve())));
await document.fonts.ready;
await preloadTheme(themes);

renderView(scene.view, { themes, fixture: scene.fixture, strict: false });

// Playwright waits for this before it takes a screenshot.
await new Promise((resolve) => setTimeout(resolve, 300));
await document.fonts.ready;
html.setAttribute('data-preview-ready', '');
