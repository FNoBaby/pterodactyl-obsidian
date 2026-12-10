import { skin, type UiTone } from '@pterodactyl/sdk/theme';

/** Alerts: a tinted card with a coloured icon. Info uses the fixed info blue, not the accent. */
export const alert = skin('Alert', {
    root: {
        base: 'flex items-start rounded-lg border px-4 py-3 text-foreground',
        variants: {
            type: {
                success: 'border-success/30 bg-success/8',
                info: 'border-(--obsidian-info)/30 bg-(--obsidian-info)/8',
                warning: 'border-warning/30 bg-warning/8',
                danger: 'border-destructive/35 bg-destructive/8',
            },
        },
    },
    icon: {
        base: 'mr-3 mt-0.5 size-4 shrink-0',
        variants: {
            type: {
                success: 'text-success',
                info: 'text-(--obsidian-info)',
                warning: 'text-warning',
                danger: 'text-(--obsidian-error-text)',
            },
        },
    },
    title: 'mb-0.5 font-medium text-foreground',
});

const soft: Record<UiTone, string> = {
    neutral: 'border-border bg-popover text-muted-foreground',
    success: 'border-success/25 bg-success/10 text-success',
    warning: 'border-warning/25 bg-warning/10 text-warning',
    danger: 'border-destructive/30 bg-destructive/10 text-(--obsidian-error-text)',
    info: 'border-(--obsidian-info)/25 bg-(--obsidian-info)/10 text-(--obsidian-info)',
    accent: 'border-primary/25 bg-primary/10 text-primary',
};

const solid: Record<UiTone, string> = {
    neutral: 'border-transparent bg-secondary text-foreground',
    success: 'border-transparent bg-success text-success-foreground',
    warning: 'border-transparent bg-warning text-warning-foreground',
    danger: 'border-transparent bg-destructive text-destructive-foreground',
    info: 'border-transparent bg-(--obsidian-info) text-(--obsidian-ink)',
    accent: 'border-transparent bg-primary text-primary-foreground',
};

/** Badges are pills of the small radius; solid badges are rare, so both variants stay quiet. */
export const badge = skin('Badge', {
    root: ({ tone, size, variant }) =>
        [
            'inline-flex items-center gap-1 rounded-xs border font-medium whitespace-nowrap',
            size === 'sm' ? 'px-1.5 py-px text-[0.6875rem]' : 'px-2 py-0.5 text-xs',
            variant === 'soft' ? soft[tone ?? 'neutral'] : solid[tone ?? 'neutral'],
        ].join(' '),
});

/** Meters: thin and rounded, on a recessed track. */
export const progressBar = skin('ProgressBar', {
    root: ({ variant }, below) => (variant === 'meter' ? below('h-1.5 rounded-full bg-sunken') : below()),
    indicator: ({ variant }, below) => (variant === 'meter' ? below('h-1.5 rounded-full') : below('h-0.5 bg-primary')),
});

/** Stat tiles (the console's usage): flat cards with a small icon chip. */
export const stat = skin('Stat', {
    root: ({ variant }, below) => (variant === 'tile' ? below('rounded-lg border border-border bg-card shadow-none') : below()),
    icon: ({ variant }, below) =>
        variant === 'tile' ? below('h-9 w-9 rounded-sm shadow-none sm:mr-3 transition-colors duration-150') : below(),
    glyph: ({ variant }, below) => (variant === 'tile' ? below('size-4.5') : below()),
    label: ({ variant }, below) =>
        variant === 'tile' ? below('font-sans text-xs font-medium text-muted-foreground md:text-xs') : below(),
    value: (state, below) => below('tabular-nums'),
});

export const empty = skin('Empty', {
    root: (state, below) => below('rounded-lg'),
    media: (state, below) => below('rounded-sm bg-popover text-muted-foreground'),
    title: (state, below) => below('text-base font-semibold'),
});

export const spinner = skin('Spinner', {
    root: (state, below) => below('border-(--obsidian-border) border-t-primary'),
});
