import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import { Button } from '@pterodactyl/sdk';
import { preloadTheme, renderView, renderWithTheme, type RenderedView } from '@pterodactyl/sdk/testing';
import { defineTheme } from '@pterodactyl/sdk/theme';
import theme from '../../src/theme';

/*
 * renderView is strict: it fails when a layer throws, or when a layer leaves out a slot that classic
 * renders for the same fixture. So every test here also proves Obsidian keeps extensions' slots.
 */
const themes = [theme];
let rendered: RenderedView | undefined;

beforeAll(() => preloadTheme(themes));
afterEach(() => {
    rendered?.unmount();
    rendered = undefined;
    window.localStorage.clear();
});

describe('layout.app (the sidebar shell)', () => {
    test.each(['user', 'admin', 'schemes', 'logo', 'accountArea', 'serverArea', 'adminArea'])('renders the %s fixture', (fixture) => {
        rendered = renderView('layout.app', { themes, fixture });

        expect(rendered.container.querySelector('[data-obsidian-shell]')).not.toBeNull();
        expect(screen.getByRole('navigation', { name: 'Main' })).toBeTruthy();
        expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeTruthy();
        expect(rendered.container.querySelector('main')).not.toBeNull();
    });

    test('shows the admin link only to root admins', () => {
        rendered = renderView('layout.app', { themes, fixture: 'user' });
        expect(screen.queryByRole('navigation', { name: 'Administration' })).toBeNull();
        rendered.unmount();

        rendered = renderView('layout.app', { themes, fixture: 'admin' });
        expect(screen.getByRole('navigation', { name: 'Administration' })).toBeTruthy();
    });

    test("draws the server area's navigation, with the slots its layout would render", () => {
        rendered = renderView('layout.app', {
            themes,
            fixture: 'serverArea',
            slots: { 'server.navigation.after': ({ data }) => <span>Mods for {data.attributes.name}</span> },
        });

        expect(screen.getByRole('navigation', { name: 'Server' })).toBeTruthy();
        expect(screen.getByText(/^Mods for /)).toBeTruthy();
    });

    test('collapses to a rail and remembers it in the browser', () => {
        rendered = renderView('layout.app', { themes, fixture: 'user' });
        const shell = rendered.container.querySelector('[data-obsidian-shell]')!;
        expect(shell.getAttribute('data-collapsed')).toBe('false');

        fireEvent.click(screen.getByRole('button', { name: 'Collapse sidebar' }));

        expect(shell.getAttribute('data-collapsed')).toBe('true');
        expect(window.localStorage.getItem('obsidian.sidebar-choice')).toBe('collapsed');
    });

    test('stores nothing until the user chooses, so the admin default keeps applying', () => {
        rendered = renderView('layout.app', { themes, fixture: 'user' });
        expect(window.localStorage.getItem('obsidian.sidebar-choice')).toBeNull();
        rendered.unmount();

        // The administrator later changes the default: a browser that never chose follows it.
        document.documentElement.setAttribute('data-obsidian-sidebar', 'collapsed');
        try {
            rendered = renderView('layout.app', { themes, fixture: 'user' });
            expect(rendered.container.querySelector('[data-obsidian-shell]')?.getAttribute('data-collapsed')).toBe('true');
        } finally {
            document.documentElement.removeAttribute('data-obsidian-sidebar');
        }
    });

    test("choosing the administrator's default again clears the stored choice", () => {
        rendered = renderView('layout.app', { themes, fixture: 'user' });
        fireEvent.click(screen.getByRole('button', { name: 'Collapse sidebar' }));
        expect(window.localStorage.getItem('obsidian.sidebar-choice')).toBe('collapsed');

        fireEvent.click(screen.getByRole('button', { name: 'Expand sidebar' }));
        expect(window.localStorage.getItem('obsidian.sidebar-choice')).toBeNull();
    });

    test('drops the value 1.0.0 stored on first render, so the admin default applies again', () => {
        window.localStorage.setItem('obsidian.sidebar', 'expanded');
        document.documentElement.setAttribute('data-obsidian-sidebar', 'collapsed');
        try {
            rendered = renderView('layout.app', { themes, fixture: 'user' });
            expect(rendered.container.querySelector('[data-obsidian-shell]')?.getAttribute('data-collapsed')).toBe('true');
            expect(window.localStorage.getItem('obsidian.sidebar')).toBeNull();
        } finally {
            document.documentElement.removeAttribute('data-obsidian-sidebar');
        }
    });

    test("starts collapsed when that is the administrator's default", () => {
        document.documentElement.setAttribute('data-obsidian-sidebar', 'collapsed');
        try {
            rendered = renderView('layout.app', { themes, fixture: 'user' });
            expect(rendered.container.querySelector('[data-obsidian-shell]')?.getAttribute('data-collapsed')).toBe('true');
        } finally {
            document.documentElement.removeAttribute('data-obsidian-sidebar');
        }
    });

    test('opens the drawer from the menu button and closes it with Escape', () => {
        rendered = renderView('layout.app', { themes, fixture: 'user' });
        const menu = screen.getByRole('button', { name: 'Open navigation' });

        fireEvent.click(menu);
        expect(menu.getAttribute('aria-expanded')).toBe('true');

        fireEvent.keyDown(document, { key: 'Escape' });
        expect(menu.getAttribute('aria-expanded')).toBe('false');
    });

    test('signs out through the engine', () => {
        const signOut = vi.fn();
        rendered = renderView('layout.app', { themes, fixture: 'user' });
        rendered.unmount();

        // The fixture's model, with a spy in place of its signOut.
        rendered = renderView('layout.app', { themes, fixture: 'user', model: { ...fixtureModel('user'), signOut } });
        fireEvent.click(screen.getByRole('button', { name: 'Sign out' }));
        expect(signOut).toHaveBeenCalledOnce();
    });
});

describe('area layouts', () => {
    test.each(['layout.account', 'layout.admin'] as const)('%s only places the page', (view) => {
        rendered = renderView(view, { themes, fixture: 'default' });
        expect(rendered.container.querySelector('main')).not.toBeNull();
        expect(rendered.container.querySelector('nav')).toBeNull();
    });

    test.each(['owner', 'subuser', 'installing', 'suspended'])('layout.server renders the %s fixture', (fixture) => {
        rendered = renderView('layout.server', { themes, fixture });
        expect(rendered.container.querySelector('main')).not.toBeNull();
    });
});

describe('dashboard.serverList', () => {
    test('renders servers with search, status filter and layout toggle', () => {
        rendered = renderView('dashboard.serverList', { themes, fixture: 'servers' });

        expect(screen.getByRole('search')).toBeTruthy();
        expect(screen.getByRole('group', { name: 'Status' })).toBeTruthy();
        expect(screen.getByRole('group', { name: 'Layout' })).toBeTruthy();
        expect(rendered.container.querySelectorAll('li').length).toBeGreaterThan(0);
    });

    test('filters the loaded page by name, and says so when nothing matches', () => {
        rendered = renderView('dashboard.serverList', { themes, fixture: 'servers' });
        const before = rendered.container.querySelectorAll('ul > li').length;

        fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'zzz-no-such-server' } });

        expect(rendered.container.querySelectorAll('ul > li').length).toBeLessThan(before);
        expect(screen.getByText('No matching servers')).toBeTruthy();
    });

    test('switches to the list layout and remembers it', () => {
        rendered = renderView('dashboard.serverList', { themes, fixture: 'servers' });
        fireEvent.click(screen.getByRole('button', { name: 'List' }));

        expect(screen.getByRole('button', { name: 'List' }).getAttribute('aria-pressed')).toBe('true');
        expect(window.localStorage.getItem('obsidian.dashboard-choice')).toBe('list');
    });

    test('follows the admin default layout until the user picks one', () => {
        document.documentElement.setAttribute('data-obsidian-dashboard', 'list');
        try {
            rendered = renderView('dashboard.serverList', { themes, fixture: 'servers' });
            expect(screen.getByRole('button', { name: 'List' }).getAttribute('aria-pressed')).toBe('true');
            expect(window.localStorage.getItem('obsidian.dashboard-choice')).toBeNull();

            // Picking the default again stores nothing.
            fireEvent.click(screen.getByRole('button', { name: 'Grid' }));
            expect(window.localStorage.getItem('obsidian.dashboard-choice')).toBe('grid');
            fireEvent.click(screen.getByRole('button', { name: 'List' }));
            expect(window.localStorage.getItem('obsidian.dashboard-choice')).toBeNull();
        } finally {
            document.documentElement.removeAttribute('data-obsidian-dashboard');
        }
    });

    test('shows an empty state with no servers', () => {
        rendered = renderView('dashboard.serverList', { themes, fixture: 'empty' });
        expect(screen.getByText('No servers yet')).toBeTruthy();
    });

    test('shows skeletons while loading', () => {
        rendered = renderView('dashboard.serverList', { themes, fixture: 'loading' });
        expect(rendered.container.querySelector('.animate-pulse')).not.toBeNull();
    });

    test('keeps the row slots', () => {
        rendered = renderView('dashboard.serverList', {
            themes,
            fixture: 'servers',
            slots: {
                'dashboard.serverRow.after': () => <span data-testid='row-after' />,
                'dashboard.before': () => <span data-testid='before' />,
            },
        });
        expect(screen.getAllByTestId('row-after').length).toBeGreaterThan(0);
        expect(screen.getByTestId('before')).toBeTruthy();
    });
});

describe('dashboard.serverCard', () => {
    test('shows usage meters and the online status for a running server', () => {
        rendered = renderView('dashboard.serverCard', { themes, fixture: 'running' });

        expect(screen.getByText('Online')).toBeTruthy();
        expect(screen.getByText('CPU')).toBeTruthy();
        expect(screen.getByText('Memory')).toBeTruthy();
        expect(screen.getByText('Disk')).toBeTruthy();
    });

    test('offers Stop on a running server and Start on an offline one, through the engine', () => {
        rendered = renderView('dashboard.serverCard', { themes, fixture: 'running' });
        expect(screen.queryByRole('button', { name: /^Stop / })).toBeTruthy();
        rendered.unmount();

        rendered = renderView('dashboard.serverCard', { themes, fixture: 'offline' });
        expect(screen.getByText('Offline')).toBeTruthy();
        expect(screen.queryByRole('button', { name: /^Start / })).toBeTruthy();
    });

    test('places its pieces as views, so a layer above can replace one and keep the rest', () => {
        const above = defineTheme({
            views: { 'dashboard.serverCard.metrics': () => <p data-testid='replaced-metrics'>replaced</p> },
        });
        rendered = renderView('dashboard.serverCard', { themes: [theme, above], fixture: 'running' });

        expect(screen.getByTestId('replaced-metrics')).toBeTruthy();
        expect(screen.queryByText('CPU')).toBeNull();
        // Obsidian's identity and address pieces are still there.
        expect(screen.getByText('Online')).toBeTruthy();
        expect(screen.queryByRole('button', { name: /^Stop / })).toBeTruthy();
    });

    test('draws no meters for a server without a reading', () => {
        rendered = renderView('dashboard.serverCard', { themes, fixture: 'suspended' });
        expect(screen.getByText('Suspended')).toBeTruthy();
        expect(screen.queryByText('CPU')).toBeNull();
        rendered.unmount();

        rendered = renderView('dashboard.serverCard', { themes, fixture: 'loading' });
        expect(screen.getByText('Fetching usage…')).toBeTruthy();
    });
});

describe('layout.auth', () => {
    test.each(['default', 'logo'])('frames classic sign-in for the %s fixture', (fixture) => {
        rendered = renderView('layout.auth', { themes, fixture });
        expect(rendered.container.querySelector('.obsidian-auth-backdrop main')).not.toBeNull();
    });
});

describe('skins', () => {
    test('buttons are sentence case with the control radius', () => {
        rendered = renderWithTheme(<Button>Save</Button>, { themes });
        const className = rendered.container.querySelector('button')!.className;

        expect(className).toContain('rounded-sm');
        expect(className).toContain('font-medium');
        expect(className).not.toContain('uppercase');
    });

    test('danger buttons are tinted, not filled', () => {
        rendered = renderWithTheme(<Button.Danger>Delete</Button.Danger>, { themes });
        expect(rendered.container.querySelector('button')!.className).toContain('bg-destructive/12');
    });
});

/** A view fixture's model, to spread with overrides. */
function fixtureModel(fixture: string) {
    // The SDK exposes fixtures through renderView only; reading one back from a render keeps this test
    // on public API. layout.app's model is not in the DOM, so rebuild the parts the shell reads.
    return {
        brand: { name: 'Pterodactyl', logoUrl: null },
        links: [{ id: 'dashboard', label: 'Dashboard', destination: { to: '/' }, exact: true, icon: 'server' }],
        area: { kind: 'dashboard' },
        user: { uuid: 'u', username: fixture, email: `${fixture}@example.com`, avatar: null, rootAdmin: false },
        scheme: 'dark',
        preference: 'dark',
        schemes: ['dark'],
        setScheme: null,
        signOut: () => undefined,
        signingOut: false,
    } as const;
}
