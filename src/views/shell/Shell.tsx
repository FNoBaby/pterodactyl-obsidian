import { useEffect, useRef, useState } from 'react';
import { LogOut, Menu, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';
import { Avatar, NamedIcon, PanelLink, SpinnerOverlay, cn, usePanelLocation, useShortcut } from '@pterodactyl/sdk';
import { Main, Slot, View, useThemeSettings, type ViewProps } from '@pterodactyl/sdk/theme';
import { useSidebar } from '../../hooks/useSidebar';
import type { ObsidianSettings } from '../../settings';
import AreaNav from './AreaNav';
import Breadcrumbs from './Breadcrumbs';
import { groupLabel, iconButton, navIcon, navItem, navLabel } from './styles';

/**
 * Obsidian's `layout.app`: a persistent sidebar beside a slim top bar.
 *
 * - Wide screens (lg and up): the sidebar is sticky and collapses to an icon rail; the choice is kept
 *   per browser (useSidebar).
 * - Narrow screens: the sidebar is a drawer behind the menu button in the top bar. It closes on
 *   navigation, on Escape and on a click outside it, and returns focus to the button.
 *
 * Every slot classic's layouts render is rendered here: `nav.items.*` around the links, and each
 * area's navigation slots in AreaNav, because the area layouts are thin.
 */
export default function Shell({ model, className, children }: ViewProps<'layout.app'>) {
    const { brand, links, user, area } = model;
    const { footerText } = useThemeSettings<ObsidianSettings>();
    const { collapsed, toggle } = useSidebar();
    const [drawerOpen, setDrawerOpen] = useState(false);
    const { pathname } = usePanelLocation();
    const menuButton = useRef<HTMLButtonElement>(null);
    const drawer = useRef<HTMLElement>(null);

    const collapseShortcut = useShortcut('mod+b', toggle);

    // Close the drawer when one of its links navigates.
    useEffect(() => setDrawerOpen(false), [pathname]);

    // While the drawer is open: Escape closes it, and focus moves into it.
    useEffect(() => {
        if (!drawerOpen) return;
        drawer.current?.querySelector<HTMLElement>('a, button')?.focus();

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key !== 'Escape') return;
            setDrawerOpen(false);
            menuButton.current?.focus();
        };
        document.addEventListener('keydown', onKeyDown);
        return () => document.removeEventListener('keydown', onKeyDown);
    }, [drawerOpen]);

    const workspace = links.filter((link) => link.id !== 'admin');
    const admin = links.find((link) => link.id === 'admin');

    return (
        <div
            data-obsidian-shell=''
            data-collapsed={collapsed}
            className={cn('min-h-dvh lg:grid lg:grid-cols-[auto_minmax(0,1fr)]', className)}
        >
            <SpinnerOverlay visible={model.signingOut} fixed />

            {drawerOpen && (
                <div
                    aria-hidden
                    onClick={() => setDrawerOpen(false)}
                    className='fixed inset-0 z-40 bg-black/60 lg:hidden'
                />
            )}

            {/* The grid column carries the sidebar's colour, so it runs the page's full height. */}
            <div className='lg:border-r lg:border-sidebar-border lg:bg-sidebar'>
                <aside
                    id='obsidian-sidebar'
                    ref={drawer}
                    aria-label='Sidebar'
                    className={cn(
                        'fixed inset-y-0 left-0 z-50 flex w-[min(18rem,85vw)] flex-col border-r border-sidebar-border bg-sidebar lg:border-r-0',
                        'transition-[translate,width,visibility] duration-200 ease-(--obsidian-ease)',
                        // A closed drawer is also invisible, which takes it out of the tab order and the
                        // accessibility tree; on wide screens the sidebar is always shown.
                        drawerOpen ? 'translate-x-0' : 'invisible -translate-x-full',
                        'lg:visible lg:sticky lg:top-0 lg:z-auto lg:h-dvh lg:translate-x-0',
                        collapsed ? 'lg:w-(--obsidian-sidebar-collapsed-width)' : 'lg:w-(--obsidian-sidebar-width)'
                    )}
                >
                    {/* Brand, and the drawer's close button on narrow screens. */}
                    <div className='flex h-(--obsidian-topbar-height) shrink-0 items-center gap-2 border-b border-sidebar-border px-3'>
                        <PanelLink
                            destination={{ to: '/' }}
                            className='flex min-w-0 flex-1 items-center gap-2.5 rounded-sm px-1 py-1 text-foreground no-underline'
                        >
                            {brand.logoUrl ? (
                                <img
                                    src={brand.logoUrl}
                                    alt={brand.name}
                                    className='h-7 w-auto max-w-full object-contain in-data-[collapsed=true]:lg:h-6'
                                />
                            ) : (
                                <>
                                    <span
                                        aria-hidden
                                        className='flex size-7 shrink-0 items-center justify-center rounded-sm bg-primary text-xs font-semibold text-primary-foreground'
                                    >
                                        {brand.name.trim().charAt(0).toUpperCase() || 'P'}
                                    </span>
                                    <span className='truncate text-sm font-semibold tracking-tight in-data-[collapsed=true]:lg:sr-only'>
                                        {brand.name}
                                    </span>
                                </>
                            )}
                        </PanelLink>
                        <button
                            type='button'
                            onClick={() => {
                                setDrawerOpen(false);
                                menuButton.current?.focus();
                            }}
                            aria-label='Close navigation'
                            className={cn(iconButton, 'lg:hidden')}
                        >
                            <X className='size-4' aria-hidden />
                        </button>
                    </div>

                    <div className='flex min-h-0 flex-1 flex-col overflow-y-auto overflow-x-hidden px-2 pb-3 [scrollbar-width:thin]'>
                        <nav aria-label='Main' className='flex flex-col gap-0.5'>
                            <p className={groupLabel}>Workspace</p>
                            <div className='min-w-0 overflow-hidden'>
                                <Slot name='nav.items.before' compact={collapsed} />
                            </div>
                            {workspace.map((link) => (
                                <PanelLink
                                    key={link.id}
                                    destination={link.destination}
                                    exact={link.exact}
                                    className={navItem}
                                    title={collapsed ? link.label : undefined}
                                >
                                    <NamedIcon name={link.id === 'dashboard' ? 'server' : link.icon} size={16} className={navIcon} aria-hidden />
                                    <span className={navLabel}>{link.id === 'dashboard' ? 'Servers' : link.label}</span>
                                </PanelLink>
                            ))}
                            <div className='min-w-0 overflow-hidden'>
                                <Slot name='nav.items.after' compact={collapsed} />
                            </div>
                        </nav>

                        <AreaNav area={area} collapsed={collapsed} />

                        {admin && area.kind !== 'admin' && (
                            <nav aria-label='Administration' className='flex flex-col gap-0.5'>
                                <p className={groupLabel}>Administration</p>
                                <PanelLink
                                    destination={admin.destination}
                                    exact={admin.exact}
                                    className={navItem}
                                    title={collapsed ? admin.label : undefined}
                                >
                                    <NamedIcon name={admin.icon} size={16} className={navIcon} aria-hidden />
                                    <span className={navLabel}>{admin.label}</span>
                                </PanelLink>
                            </nav>
                        )}

                        {footerText && (
                            <p className='mt-auto px-2.5 pt-6 text-xs leading-relaxed text-muted-foreground in-data-[collapsed=true]:lg:sr-only'>
                                {footerText}
                            </p>
                        )}
                    </div>

                    {/* The user, sign-out and the collapse control. */}
                    <div className='flex shrink-0 flex-col gap-1 border-t border-sidebar-border p-2'>
                        <div className='flex min-w-0 items-center gap-2.5 px-1.5 py-1 in-data-[collapsed=true]:lg:justify-center'>
                            {/* Decorative: the username is beside it. The SDK's avatar is an unnamed role="img". */}
                            <span aria-hidden className='size-7 shrink-0 overflow-hidden rounded-full'>
                                <Avatar name={user.uuid} image={user.avatar} size={28} />
                            </span>
                            <span className='min-w-0 flex-1 in-data-[collapsed=true]:lg:sr-only'>
                                <span className='block truncate text-sm font-medium text-foreground'>{user.username}</span>
                                <span className='block truncate text-xs text-muted-foreground'>{user.email}</span>
                            </span>
                        </div>
                        <div className='flex items-center gap-1 in-data-[collapsed=true]:lg:flex-col'>
                            <button
                                type='button'
                                onClick={model.signOut}
                                className={cn(navItem, 'flex-1 in-data-[collapsed=true]:lg:w-full in-data-[collapsed=true]:lg:justify-center')}
                                title={collapsed ? 'Sign out' : undefined}
                            >
                                <LogOut className={navIcon} aria-hidden />
                                <span className={navLabel}>Sign out</span>
                            </button>
                            <button
                                type='button'
                                onClick={toggle}
                                aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                                aria-keyshortcuts={collapseShortcut.aria}
                                aria-controls='obsidian-sidebar'
                                aria-expanded={!collapsed}
                                title={`${collapsed ? 'Expand' : 'Collapse'} sidebar (${collapseShortcut.label})`}
                                className={cn(iconButton, 'hidden lg:inline-flex')}
                            >
                                {collapsed ? <PanelLeftOpen className='size-4' aria-hidden /> : <PanelLeftClose className='size-4' aria-hidden />}
                            </button>
                        </div>
                    </div>
                </aside>
            </div>

            <div className='flex min-w-0 flex-col'>
                <header className='sticky top-0 z-30 flex h-(--obsidian-topbar-height) shrink-0 items-center gap-3 border-b border-border bg-background/85 backdrop-blur-sm obsidian-topbar'>
                    <button
                        ref={menuButton}
                        type='button'
                        onClick={() => setDrawerOpen(true)}
                        aria-label='Open navigation'
                        aria-expanded={drawerOpen}
                        aria-controls='obsidian-sidebar'
                        className={cn(iconButton, '-ml-1.5 lg:hidden')}
                    >
                        <Menu className='size-4' aria-hidden />
                    </button>
                    <div className='min-w-0 flex-1'>
                        <Breadcrumbs area={area} links={links} />
                    </div>
                    <View
                        name='app.search'
                        className='inline-flex h-8 shrink-0 items-center gap-2 rounded-sm border border-border bg-card px-2.5 text-sm text-muted-foreground transition-colors duration-150 hover:bg-secondary hover:text-foreground'
                    />
                </header>
                <Main className='min-w-0 flex-1'>{children}</Main>
            </div>
        </div>
    );
}
