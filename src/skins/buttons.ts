import { skin, type PrimitiveState } from '@pterodactyl/sdk/theme';

type ButtonState = PrimitiveState<'Button'>;

/** Solid fills by colour. Text on each fill is near-black: every fill is a light colour. */
const solid: Record<ButtonState['color'], string> = {
    primary: 'bg-primary text-primary-foreground border-primary hover:not-disabled:bg-primary/88 active:not-disabled:bg-primary/80',
    grey: 'bg-popover text-foreground border-border hover:not-disabled:bg-secondary active:not-disabled:bg-secondary/80',
    green: 'bg-success text-success-foreground border-success hover:not-disabled:bg-success/88 active:not-disabled:bg-success/80',
    // Destructive actions are tinted, not filled: they read as dangerous without shouting.
    red: 'bg-destructive/12 text-(--obsidian-error-text) border-destructive/40 hover:not-disabled:bg-destructive/20 hover:not-disabled:border-destructive/60 active:not-disabled:bg-destructive/25',
    orange: 'bg-caution text-caution-foreground border-caution hover:not-disabled:bg-caution/88 active:not-disabled:bg-caution/80',
};

/** Secondary buttons: an outline that fills with the colour's tint on hover. */
const outline: Record<ButtonState['color'], string> = {
    primary: 'hover:not-disabled:border-primary/60 hover:not-disabled:text-primary',
    grey: 'hover:not-disabled:bg-popover',
    green: 'hover:not-disabled:border-success/60 hover:not-disabled:text-success',
    red: 'text-(--obsidian-error-text) hover:not-disabled:border-destructive/60 hover:not-disabled:bg-destructive/12',
    orange: 'hover:not-disabled:border-caution/60 hover:not-disabled:text-caution',
};

const sizes: Record<ButtonState['size'], string> = {
    // A fixed 24px floor (WCAG 2.5.8 target size): h-7 shrinks with compact density, and so would min-h-6.
    xsmall: 'h-7 min-h-[24px] px-2.5 text-xs',
    small: 'h-8 px-3 text-sm',
    large: 'h-10 px-4 text-sm',
    xlarge: 'h-10 w-full px-4 text-sm',
};

/**
 * Every button: sentence case, medium weight, the control radius, a 1px border so solid and outline
 * buttons line up. `relative` stays for the loading spinner, which is positioned over the label.
 */
export const button = skin('Button', {
    root: ({ color, size, secondary }) =>
        [
            'relative inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-sm border font-medium',
            'transition-[background-color,border-color,color] duration-150',
            'disabled:cursor-default disabled:opacity-50',
            sizes[size ?? 'small'],
            secondary ? `border-border bg-transparent text-foreground ${outline[color]}` : solid[color],
        ].join(' '),
});

/** The "New …" buttons: same height as a small button, with its icon. */
export const newButton = skin('NewButton', {
    root: (state, below) => below('h-8 px-3 font-medium normal-case tracking-normal'),
});
