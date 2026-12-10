import { useEffect, useState } from 'react';

export type DashboardLayout = 'grid' | 'list';

const STORAGE_KEY = 'obsidian.dashboard-layout';

function initial(): DashboardLayout {
    try {
        const value = window.localStorage.getItem(STORAGE_KEY);
        if (value === 'grid' || value === 'list') return value;
    } catch {
        // Storage blocked: use the administrator's default below.
    }
    if (typeof document === 'undefined') return 'grid';
    return document.documentElement.getAttribute('data-obsidian-dashboard') === 'list' ? 'list' : 'grid';
}

/** The dashboard's grid or list layout: the admin's default until the user picks, then theirs. */
export function useDashboardLayout() {
    const [layout, setLayout] = useState<DashboardLayout>(initial);

    useEffect(() => {
        try {
            window.localStorage.setItem(STORAGE_KEY, layout);
        } catch {
            // See initial().
        }
    }, [layout]);

    return [layout, setLayout] as const;
}
