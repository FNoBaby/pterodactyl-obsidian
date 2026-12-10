import type { ReactNode } from 'react';
import { Main } from '@pterodactyl/sdk/theme';

/**
 * A thin area layout for `layout.account`, `layout.server` and `layout.admin`. Obsidian's shell
 * draws every area's navigation (and its slots) in the sidebar, so an area only places its pages.
 * The server's pages arrive in `children` already swapped for the conflict notice when the server is
 * installing, transferring or suspended, so nothing is lost by not drawing it here.
 */
export default function AreaLayout({ className, children }: { className?: string; children?: ReactNode }) {
    return <Main className={className}>{children}</Main>;
}
