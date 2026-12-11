import { useDeferredValue, useId, useMemo, useState } from 'react';
import { LayoutGrid, List, Search, SearchX, Server as ServerIcon } from 'lucide-react';
import {
    Empty,
    EmptyContent,
    EmptyDescription,
    EmptyHeader,
    EmptyMedia,
    EmptyTitle,
    Input,
    NewLinkButton,
    PageHeading,
    Pagination,
    PanelLink,
    Switch,
    cn,
} from '@pterodactyl/sdk';
import { Slot, View, type ServerListItem, type ServerListModel, type ViewProps } from '@pterodactyl/sdk/theme';
import { useDashboardLayout, type DashboardLayout } from '../../hooks/useDashboardLayout';
import { matchesStatus, type StatusFilter } from '../../utils/serverState';

const filters: { value: StatusFilter; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'online', label: 'Online' },
    { value: 'offline', label: 'Offline' },
    { value: 'other', label: 'Other' },
];

/** The words a search matches: the name, the description, the address and the node. */
function haystack(item: ServerListItem): string {
    return [item.name, item.description, item.address, item.server.attributes.node].filter(Boolean).join(' ').toLowerCase();
}

/**
 * One server: a card the whole of which links to the server, with interactive controls (power, and
 * whatever extensions put in the row slots) lifted above the link so they stay clickable. The row
 * slots are rendered here, in the places classic renders them.
 */
function ServerRow({ item, layout }: { item: ServerListItem; layout: DashboardLayout }) {
    const { server } = item;

    return (
        <li
            className={cn(
                'group/server relative flex min-w-0 flex-col rounded-lg border border-border bg-card',
                'transition-[border-color,background-color] duration-150 hover:border-(--obsidian-border-strong) focus-within:border-(--obsidian-border-strong)'
            )}
        >
            <PanelLink
                destination={{ to: '/server/$id', params: { id: item.identifier } }}
                aria-label={item.name}
                className='absolute inset-0 z-0 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2'
            />
            <div className='pointer-events-none relative z-10 flex min-w-0 flex-1 flex-col [&_a]:pointer-events-auto [&_button]:pointer-events-auto [&_input]:pointer-events-auto'>
                <div className='min-w-0 overflow-hidden'>
                    <Slot name='dashboard.serverRow.before' data={server} />
                </div>
                <View name='dashboard.serverCard' server={server} className={layout === 'list' ? 'sm:flex-row sm:items-center' : undefined} />
                <div className='min-w-0 overflow-hidden empty:hidden'>
                    <Slot name='dashboard.serverRow.metrics.after' data={server} />
                    <Slot name='dashboard.serverRow.after' data={server} />
                </div>
            </div>
        </li>
    );
}

function NoServers({ model }: { model: ServerListModel }) {
    const others = model.scope === 'others';

    return (
        <Empty className='border border-dashed border-border bg-card'>
            <EmptyHeader>
                <EmptyMedia variant='icon'>
                    <ServerIcon />
                </EmptyMedia>
                <EmptyTitle>{others ? 'No other servers' : 'No servers yet'}</EmptyTitle>
                <EmptyDescription>
                    {others
                        ? 'There are no servers owned by other users.'
                        : 'Servers you own or are invited to will appear here.'}
                </EmptyDescription>
            </EmptyHeader>
            {model.canCreateServers && (
                <EmptyContent>
                    <NewLinkButton to='/panel/servers/new'>New server</NewLinkButton>
                </EmptyContent>
            )}
        </Empty>
    );
}

function NoMatches({ onClear }: { onClear: () => void }) {
    return (
        <Empty size='compact' className='border border-dashed border-border bg-card'>
            <EmptyHeader>
                <EmptyMedia variant='icon'>
                    <SearchX />
                </EmptyMedia>
                <EmptyTitle>No matching servers</EmptyTitle>
                <EmptyDescription>Nothing on this page matches the search and filter.</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
                <button type='button' onClick={onClear} className='text-sm text-primary underline-offset-4 hover:underline'>
                    Clear search and filter
                </button>
            </EmptyContent>
        </Empty>
    );
}

/** Placeholder cards while the first page loads, the same size as the cards they stand for. */
function Skeletons({ layout }: { layout: DashboardLayout }) {
    return (
        <ul aria-hidden className={layout === 'grid' ? 'grid gap-3 grid-cols-[repeat(auto-fill,minmax(min(24rem,100%),1fr))]' : 'flex flex-col gap-2'}>
            {Array.from({ length: layout === 'grid' ? 6 : 4 }, (_, index) => (
                <li key={index} className='rounded-lg border border-border bg-card p-4'>
                    <div className='flex items-center gap-3'>
                        <div className='size-9 animate-pulse rounded-sm bg-popover motion-reduce:animate-none' />
                        <div className='flex-1 space-y-2'>
                            <div className='h-3.5 w-1/2 animate-pulse rounded-xs bg-popover motion-reduce:animate-none' />
                            <div className='h-3 w-1/3 animate-pulse rounded-xs bg-popover motion-reduce:animate-none' />
                        </div>
                    </div>
                    {layout === 'grid' && (
                        <div className='mt-5 grid grid-cols-3 gap-3'>
                            {[0, 1, 2].map((bar) => (
                                <div key={bar} className='h-1.5 animate-pulse rounded-full bg-popover motion-reduce:animate-none' />
                            ))}
                        </div>
                    )}
                </li>
            ))}
        </ul>
    );
}

const segmented = 'inline-flex h-8 items-center rounded-sm border border-border bg-card p-0.5';
const segment = [
    'inline-flex h-full items-center justify-center gap-1.5 rounded-xs px-2.5 text-xs font-medium text-muted-foreground',
    'transition-colors duration-150 hover:text-foreground aria-pressed:bg-secondary aria-pressed:text-foreground',
].join(' ');

/**
 * Obsidian's `dashboard.serverList`. Search and the status filter narrow the page the engine has
 * loaded (the dashboard is paginated, and the engine offers no server-side search to this view), so
 * they add no request. The panel's own search (the top bar) searches every server.
 */
export default function ServerList({ model, className }: ViewProps<'dashboard.serverList'>) {
    const others = model.scope === 'others';
    const { pagination } = model;
    const [layout, setLayout] = useDashboardLayout();
    const [query, setQuery] = useState('');
    const [status, setStatus] = useState<StatusFilter>('all');
    const deferredQuery = useDeferredValue(query.trim().toLowerCase());
    const searchId = useId();
    const filtering = deferredQuery !== '' || status !== 'all';

    const visible = useMemo(
        () =>
            model.servers.filter(
                (item) =>
                    matchesStatus(item.state, status) && (deferredQuery === '' || haystack(item).includes(deferredQuery))
            ),
        [model.servers, status, deferredQuery]
    );

    const clear = () => {
        setQuery('');
        setStatus('all');
    };

    const subtitle = pagination
        ? `${model.totals.servers} ${model.totals.servers === 1 ? 'server' : 'servers'} · ${model.totals.runningOnPage} online on this page`
        : 'Manage your game servers.';

    return (
        <div className={className}>
            <PageHeading
                title={others ? "Other users' servers" : 'Your servers'}
                description={subtitle}
                className='mb-5'
                actions={
                    model.canViewOthers && (
                        <Switch
                            checked={others}
                            onChange={() => model.actions.setScope(others ? 'mine' : 'others')}
                            label="Show others' servers"
                            controlPosition='end'
                            className='gap-2'
                        />
                    )
                }
            />

            <div role='search' className='mb-4 flex flex-col gap-2 sm:flex-row sm:items-center'>
                <label htmlFor={searchId} className='sr-only'>
                    Filter servers on this page
                </label>
                <div className='relative min-w-0 flex-1'>
                    <Search className='pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-(--obsidian-text-muted)' aria-hidden />
                    <Input
                        id={searchId}
                        type='search'
                        value={query}
                        onChange={(event) => setQuery(event.currentTarget.value)}
                        placeholder='Search servers…'
                        autoComplete='off'
                        className='h-8 pl-9'
                    />
                </div>
                <div className='flex items-center gap-2'>
                    <div role='group' aria-label='Status' className={segmented}>
                        {filters.map((filter) => (
                            <button
                                key={filter.value}
                                type='button'
                                aria-pressed={status === filter.value}
                                onClick={() => setStatus(filter.value)}
                                className={segment}
                            >
                                {filter.label}
                            </button>
                        ))}
                    </div>
                    <div role='group' aria-label='Layout' className={segmented}>
                        <button type='button' aria-pressed={layout === 'grid'} onClick={() => setLayout('grid')} className={segment}>
                            <LayoutGrid className='size-3.5' aria-hidden />
                            <span className='sr-only'>Grid</span>
                        </button>
                        <button type='button' aria-pressed={layout === 'list'} onClick={() => setLayout('list')} className={segment}>
                            <List className='size-3.5' aria-hidden />
                            <span className='sr-only'>List</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Mounted before it has anything to say: screen readers ignore a live region inserted with its text. */}
            <p className='sr-only' aria-live='polite'>
                {filtering && model.servers.length > 0 ? `${visible.length} of ${model.servers.length} servers shown` : ''}
            </p>

            <Slot name='dashboard.before' />

            {pagination ? (
                <Pagination
                    data={{
                        data: [...model.servers],
                        meta: {
                            pagination: {
                                total: pagination.total,
                                count: pagination.count,
                                per_page: pagination.perPage,
                                current_page: pagination.currentPage,
                                total_pages: pagination.totalPages,
                            },
                        },
                    }}
                    onPageSelect={model.actions.setPage}
                >
                    {() =>
                        model.servers.length === 0 ? (
                            <NoServers model={model} />
                        ) : visible.length === 0 ? (
                            <NoMatches onClear={clear} />
                        ) : (
                            <>
                                <ul
                                    className={
                                        layout === 'grid' ? 'grid gap-3 grid-cols-[repeat(auto-fill,minmax(min(24rem,100%),1fr))]' : 'flex flex-col gap-2'
                                    }
                                >
                                    {visible.map((item) => (
                                        <ServerRow key={item.uuid} item={item} layout={layout} />
                                    ))}
                                </ul>
                            </>
                        )
                    }
                </Pagination>
            ) : (
                <Skeletons layout={layout} />
            )}

            <Slot name='dashboard.after' />
        </div>
    );
}
