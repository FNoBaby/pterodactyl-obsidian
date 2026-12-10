import { skin } from '@pterodactyl/sdk/theme';

/** Dialogs: the card radius, a hairline and a soft drop; no ring, no scale-from-75% entrance. */
export const dialog = skin('Dialog', {
    backdrop: (state, below) => below('bg-black/60'),
    root: (state, below) =>
        below('rounded-lg border border-border shadow-2xl ring-0 data-starting-style:scale-[0.98] data-ending-style:scale-[0.98]'),
    title: (state, below) => below('text-lg tracking-tight'),
    footer: (state, below) => below('rounded-b-lg border-t border-border bg-card px-6 py-3'),
    icon: (state, below) => below('size-9 rounded-sm'),
    iconGlyph: (state, below) => below('size-5'),
});

export const tooltip = skin('Tooltip', {
    root: (state, below) => below('rounded-sm border border-border px-2.5 py-1.5 text-xs shadow-xl'),
    arrow: (state, below) => below('hidden'),
});

export const dropdownMenu = skin('DropdownMenu', {
    root: (state, below) => below('rounded-lg p-1'),
});

export const dropdownMenuItem = skin('DropdownMenuItem', {
    root: (state, below) => below('rounded-sm px-2.5 py-2 data-highlighted:bg-secondary'),
});
