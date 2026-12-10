import { useCallback, useEffect, useState } from 'react';

export type SidebarState = 'expanded' | 'collapsed';

const STORAGE_KEY = 'obsidian.sidebar';

/** The administrator's default, which the panel writes on <html> from the "sidebar" setting. */
function adminDefault(): SidebarState {
    if (typeof document === 'undefined') return 'expanded';
    return document.documentElement.getAttribute('data-obsidian-sidebar') === 'collapsed' ? 'collapsed' : 'expanded';
}

function stored(): SidebarState | null {
    try {
        const value = window.localStorage.getItem(STORAGE_KEY);
        return value === 'expanded' || value === 'collapsed' ? value : null;
    } catch {
        // Storage can be blocked (private modes, strict cookie settings): fall back to the default.
        return null;
    }
}

/**
 * Whether the wide-screen sidebar is collapsed to an icon rail. A user's choice is a browser
 * preference, kept in localStorage: it changes nothing on the server and no other user sees it.
 */
export function useSidebar() {
    const [state, setState] = useState<SidebarState>(() => stored() ?? adminDefault());

    useEffect(() => {
        try {
            window.localStorage.setItem(STORAGE_KEY, state);
        } catch {
            // See stored(): the choice then lasts for this page only.
        }
    }, [state]);

    const toggle = useCallback(() => setState((current) => (current === 'expanded' ? 'collapsed' : 'expanded')), []);

    return { collapsed: state === 'collapsed', toggle };
}
