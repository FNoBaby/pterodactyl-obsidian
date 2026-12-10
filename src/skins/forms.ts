import { skin } from '@pterodactyl/sdk/theme';

/**
 * Text controls build on classic's recipe, so they keep its states (read-only, light, error). Only
 * the geometry and the focus treatment change: a 1px border, 36px tall, and an accent ring.
 */
const control = 'border px-3 py-2 focus:shadow-none focus:ring-3';

export const input = skin('Input', {
    root: (state, below) => below(control),
});

export const textArea = skin('TextArea', {
    root: (state, below) => below(control),
});

export const numberInput = skin('NumberInput', {
    input: (state, below) => below(control),
});

export const select = skin('Select', {
    root: (state, below) => below('focus-within:shadow-none focus-within:ring-3'),
    input: (state, below) => below('px-3 py-2'),
    popup: (state, below) => below('rounded-sm p-1 shadow-xl bg-popover'),
    item: (state, below) => below('rounded-xs px-2.5 py-1.5 data-highlighted:bg-secondary data-selected:text-primary'),
    summary: (state, below) => below('py-2'),
});

export const checkbox = skin('Checkbox', {
    root: (state, below) => below('rounded-[4px] border-(--obsidian-border-strong)'),
});

export const switchControl = skin('Switch', {
    control: (state, below) => below('w-9 h-5 border-(--obsidian-border-strong) bg-sunken'),
    thumb: (state, below) =>
        below('size-3.5 left-[3px] bg-(--obsidian-text-secondary) border-transparent group-data-checked:left-[calc(100%_-_0.875rem_-_3px)]'),
});

/** Labels in sentence case, secondary colour: the uppercase of classic is louder than Obsidian wants. */
export const label = skin('Label', {
    root: (state, below) => below('mb-1.5 normal-case text-[0.8125rem] font-medium text-foreground/90'),
});

export const fileInput = skin('FileInput', {
    root: (state, below) => below('file:rounded-sm file:bg-secondary file:py-1.5 hover:file:bg-popover'),
});
