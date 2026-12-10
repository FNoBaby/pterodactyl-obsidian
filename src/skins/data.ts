import { skin } from '@pterodactyl/sdk/theme';

/** Tables: a bordered card, a quiet header in sentence case, row hover on the hover surface. */
export const table = skin('Table', {
    root: (state, below) => below('rounded-lg'),
    head: (state, below) => below('bg-transparent'),
    headerCell: (state, below) => below('h-9 normal-case tracking-normal font-medium text-xs text-muted-foreground'),
    row: (state, below) => below('hover:bg-secondary/40'),
});

export const pagination = skin('Pagination', {
    page: (state, below) => below('w-8 h-8 not-last-of-type:mr-1'),
});

export const code = skin('Code', {
    root: (state, below) => below('rounded-xs text-[0.8125em]'),
});

export const chartCard = skin('ChartCard', {
    root: (state, below) => below('rounded-lg border border-border bg-card shadow-none'),
    title: (state, below) => below('text-sm text-muted-foreground'),
});

export const copyOnClick = skin('CopyOnClick', {
    status: (state, below) => below('rounded-sm border border-border bg-popover text-sm'),
});
