import { useCallback, useState } from 'react';

/** The administrator's default for a preference, which the panel writes on <html> from a theme setting. */
function adminDefault<T extends string>(attribute: string, values: readonly T[], fallback: T): T {
    if (typeof document === 'undefined') return fallback;
    const value = document.documentElement.getAttribute(attribute);
    return values.includes(value as T) ? (value as T) : fallback;
}

/**
 * Removes a key from Obsidian 1.0.0 and earlier, which stored the admin default on first render, so its
 * value cannot be told apart from a real choice.
 */
function forget(key: string | undefined) {
    if (!key) return;
    try {
        window.localStorage.removeItem(key);
    } catch {
        // Storage blocked: nothing was stored either.
    }
}

function stored<T extends string>(key: string, values: readonly T[]): T | null {
    try {
        const value = window.localStorage.getItem(key);
        return values.includes(value as T) ? (value as T) : null;
    } catch {
        // Storage can be blocked (private modes, strict cookie settings): fall back to the default.
        return null;
    }
}

/**
 * A per-browser choice that starts from the administrator's default.
 *
 * Only an explicit choice is stored, and choosing the administrator's default clears it. So a browser
 * that never chose, or chose the default, keeps following the admin setting when it changes; storing
 * the default on first render would freeze every visitor on whatever it was at their first visit.
 */
export function usePreference<T extends string>(key: string, attribute: string, values: readonly T[], fallback: T, legacyKey?: string) {
    const [value, setValue] = useState<T>(() => {
        forget(legacyKey);
        return stored(key, values) ?? adminDefault(attribute, values, fallback);
    });

    const choose = useCallback(
        (next: T) => {
            setValue(next);
            try {
                if (next === adminDefault(attribute, values, fallback)) window.localStorage.removeItem(key);
                else window.localStorage.setItem(key, next);
            } catch {
                // See stored(): the choice then lasts for this page only.
            }
        },
        [key, attribute, values, fallback]
    );

    return [value, choose] as const;
}
