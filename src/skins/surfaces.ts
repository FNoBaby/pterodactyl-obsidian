import { skin, type UiTone } from '@pterodactyl/sdk/theme';

/** Cards: the card radius and a hairline border instead of classic's lift. */
export const card = skin('Card', {
    root: (state, below) => below('rounded-lg border border-border shadow-none'),
    header: (state, below) => below('rounded-t-lg bg-transparent px-4 py-3'),
    title: 'font-header text-sm font-semibold tracking-tight text-foreground',
    body: (state, below) => below('p-4'),
});

const statusDot: Record<UiTone, string> = {
    neutral: 'bg-(--obsidian-text-muted)',
    success: 'bg-success',
    warning: 'bg-warning',
    danger: 'bg-destructive',
    info: 'bg-(--obsidian-info)',
    accent: 'bg-accent',
};

/**
 * Rows (dashboard servers, backups, databases, schedules): a bordered card that lifts its border on
 * hover. Classic's full-height status bar becomes a small dot at the row's edge.
 */
export const listRow = skin('ListRow', {
    root: (state, below) => below('rounded-lg border-border px-4 py-3'),
    icon: (state, below) => below('w-10 h-10 p-0 rounded-sm bg-popover text-muted-foreground'),
    title: (state, below) => below('text-[0.9375rem] font-medium'),
    status: ({ status }) =>
        `absolute right-3 top-3 z-20 size-2 rounded-full ${statusDot[status ?? 'neutral']} ring-4 ring-card`,
});

export const pageHeading = skin('PageHeading', {
    title: 'font-header text-xl font-semibold tracking-tight text-foreground',
    description: 'mt-1 text-sm text-muted-foreground',
});

export const pageFooter = skin('PageFooter', {
    text: (state, below) => below('text-muted-foreground'),
});
