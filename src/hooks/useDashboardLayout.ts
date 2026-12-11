import { usePreference } from './usePreference';

export type DashboardLayout = 'grid' | 'list';

const LAYOUTS: readonly DashboardLayout[] = ['grid', 'list'];

/** The dashboard's grid or list layout: the administrator's default until the user picks, then theirs. */
export function useDashboardLayout() {
    return usePreference('obsidian.dashboard-choice', 'data-obsidian-dashboard', LAYOUTS, 'grid', 'obsidian.dashboard-layout');
}
