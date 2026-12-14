/**
 * Drops the bundler's MODULE_LEVEL_DIRECTIVE warning for "use client". That directive marks client
 * components for React Server Components frameworks; in a browser-only bundle it means nothing, so
 * dropping it is correct, and libraries (lucide-react, TanStack, Base UI) print one warning per file.
 * Every other warning still shows.
 */
export const quietUseClient = {
    name: 'obsidian:quiet-use-client',
    onLog(_level, log) {
        if (log.code === 'MODULE_LEVEL_DIRECTIVE' && /use client/.test(log.message)) return false;
    },
};
