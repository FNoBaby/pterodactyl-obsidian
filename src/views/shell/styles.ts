/** Class recipes shared by the shell's pieces. */

/** A sidebar row: navigation links, the area's items, the account controls. */
export const navItem = [
    'group/item relative flex h-9 min-w-0 items-center gap-3 rounded-sm px-2.5 text-sm no-underline',
    'text-sidebar-foreground transition-colors duration-150',
    'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
    'data-[status=active]:bg-sidebar-primary data-[status=active]:text-sidebar-primary-foreground',
    'focus-visible:outline-2 focus-visible:outline-offset-[-2px]',
].join(' ');

/** The icon of a row: muted at rest, the accent while its row is active. */
export const navIcon = [
    'size-4 shrink-0 text-(--obsidian-text-muted) transition-colors duration-150',
    'group-hover/item:text-sidebar-accent-foreground group-data-[status=active]/item:text-primary',
].join(' ');

/** A row's label, hidden (but still named) while the rail is collapsed. */
export const navLabel = 'min-w-0 flex-1 truncate text-left in-data-[collapsed=true]:lg:sr-only';

/** A group heading in the sidebar, such as WORKSPACE. */
export const groupLabel =
    'px-2.5 pb-1 pt-4 text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-muted-foreground in-data-[collapsed=true]:lg:sr-only';

/** A square icon button in the top bar or the sidebar. */
export const iconButton = [
    'inline-flex size-8 shrink-0 items-center justify-center rounded-sm text-muted-foreground',
    'transition-colors duration-150 hover:bg-secondary hover:text-foreground',
].join(' ');
