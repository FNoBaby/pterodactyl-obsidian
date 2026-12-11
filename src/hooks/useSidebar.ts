import { useCallback } from 'react';
import { usePreference } from './usePreference';

export type SidebarState = 'expanded' | 'collapsed';

const STATES: readonly SidebarState[] = ['expanded', 'collapsed'];

/**
 * Whether the wide-screen sidebar is collapsed to an icon rail: the administrator's "sidebar" setting
 * until the user toggles it, then their choice, kept in this browser only.
 */
export function useSidebar() {
    const [state, choose] = usePreference('obsidian.sidebar-choice', 'data-obsidian-sidebar', STATES, 'expanded', 'obsidian.sidebar');
    const toggle = useCallback(() => choose(state === 'expanded' ? 'collapsed' : 'expanded'), [choose, state]);

    return { collapsed: state === 'collapsed', toggle };
}
