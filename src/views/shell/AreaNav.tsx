import { Badge, NamedIcon } from '@pterodactyl/sdk';
import {
    Navigation,
    NavigationLink,
    Slot,
    type AccountArea,
    type AdminArea,
    type AppArea,
    type NavItem,
    type ServerArea,
} from '@pterodactyl/sdk/theme';
import { runStateLabel, runStateTone } from '../../utils/serverState';
import { groupLabel, navIcon, navItem, navLabel } from './styles';

type Area = AccountArea | ServerArea | AdminArea;

/**
 * The slots of the area's own navigation. Obsidian's thin area layouts do not draw navigation, so
 * the shell renders their slots where it draws the area's items, or extensions mounted there vanish.
 */
function AreaSlot({ area, at, compact }: { area: Area; at: 'before' | 'after'; compact: boolean }) {
    if (area.kind === 'server') return <Slot name={`server.navigation.${at}`} data={area.server} compact={compact} />;
    if (area.kind === 'account') return <Slot name={`account.navigation.${at}`} compact={compact} />;
    return <Slot name={`panel.navigation.${at}`} compact={compact} />;
}

const headings = { server: 'Server', account: 'Account', admin: 'Administration' } as const;

/** The pages of the area the user is in, grouped as the engine groups them (admin has groups). */
export default function AreaNav({ area, collapsed }: { area: AppArea; collapsed: boolean }) {
    if (area.kind === 'dashboard') return null;

    const items: readonly NavItem[] =
        area.kind === 'server' && area.adminLink ? [...area.nav.items, area.adminLink] : area.nav.items;

    return (
        <nav aria-label={headings[area.kind]} className='flex flex-col gap-0.5'>
            <p className={groupLabel}>{headings[area.kind]}</p>
            {area.kind === 'server' && (
                <div className='mb-1 flex min-w-0 items-center gap-2 px-2.5 py-1 in-data-[collapsed=true]:lg:sr-only'>
                    <span className='min-w-0 flex-1 truncate text-sm font-medium text-foreground' title={area.name}>
                        {area.name}
                    </span>
                    <Badge size='sm' variant='soft' tone={runStateTone(area.state, area.conflict)}>
                        {runStateLabel(area.state, area.conflict)}
                    </Badge>
                </div>
            )}
            <div className='min-w-0 overflow-hidden'>
                <AreaSlot area={area} at='before' compact={collapsed} />
            </div>
            <Navigation items={items}>
                {(item, { badge }) => {
                    // A heading before the first item of each group, decided from the list alone so
                    // that Navigation can re-render any item on its own.
                    const index = items.indexOf(item);
                    const heading = item.group && items[index - 1]?.group !== item.group ? item.group : null;

                    return (
                        <>
                            {heading && <p className={groupLabel}>{heading}</p>}
                            <NavigationLink item={item} className={navItem} title={collapsed ? item.label : undefined}>
                                {item.icon ? (
                                    <NamedIcon name={item.icon} size={16} className={navIcon} aria-hidden />
                                ) : (
                                    <span className={navIcon} aria-hidden />
                                )}
                                <span className={navLabel}>{item.label}</span>
                                {badge && <span className='in-data-[collapsed=true]:lg:hidden'>{badge}</span>}
                            </NavigationLink>
                        </>
                    );
                }}
            </Navigation>
            <div className='min-w-0 overflow-hidden'>
                <AreaSlot area={area} at='after' compact={collapsed} />
            </div>
        </nav>
    );
}
