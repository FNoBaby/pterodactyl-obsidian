import { defineTheme, lazyView } from '@pterodactyl/sdk/theme';
import { skins } from './skins';
import AreaLayout from './views/AreaLayout';
import AuthLayout from './views/AuthLayout';

/**
 * Obsidian's entry. The panel loads it before its first render, so it stays small: skins and the two
 * layouts that render first are eager, and every larger view is a lazyView chunk loaded on first use.
 * Anything not listed here is classic, recoloured by the tokens in theme.css.
 */
export default defineTheme({
    ui: skins,
    views: {
        // Sign-in renders before anything else, so it does not wait for a chunk.
        'layout.auth': AuthLayout,

        // The shell draws every area's navigation in one sidebar; the area layouts only place pages.
        'layout.app': lazyView(() => import('./views/shell/Shell')),
        'layout.account': AreaLayout,
        'layout.server': AreaLayout,
        'layout.admin': AreaLayout,

        'dashboard.serverList': lazyView(() => import('./views/dashboard/ServerList')),
        // The card places its three pieces as views (as classic does), so extensions can override one.
        'dashboard.serverCard': lazyView(() => import('./views/dashboard/ServerCard')),
        'dashboard.serverCard.identity': lazyView(() => import('./views/dashboard/ServerCard'), 'ServerCardIdentity'),
        'dashboard.serverCard.metrics': lazyView(() => import('./views/dashboard/ServerCard'), 'ServerCardMetrics'),
        'dashboard.serverCard.address': lazyView(() => import('./views/dashboard/ServerCard'), 'ServerCardAddress'),
    },
});
