import { Bot, Box, Gamepad2, Globe, Pickaxe, Play, Square, type LucideIcon } from 'lucide-react';
import { Badge, Button, ProgressBar, bytesToString, cn } from '@pterodactyl/sdk';
import { Slot, View, type ServerCardModel, type ServerStatMetric, type UiTone, type ViewProps } from '@pterodactyl/sdk/theme';
import { cardStatus } from '../../utils/serverState';

/**
 * A generic glyph by the egg's tags. Pterodactyl has no game artwork to draw, and Obsidian ships
 * none, so this only distinguishes broad kinds; anything unrecognised gets a box.
 */
const tagIcons: [RegExp, LucideIcon][] = [
    [/minecraft|paper|spigot|forge|fabric|bungee|velocity/i, Pickaxe],
    [/discord|bot/i, Bot],
    [/web|nginx|apache|http/i, Globe],
    [/game|steam|source|rust|valheim|ark|terraria|factorio|palworld/i, Gamepad2],
];

function serverIcon(tags: readonly string[]): LucideIcon {
    for (const [pattern, icon] of tagIcons) if (tags.some((tag) => pattern.test(tag))) return icon;
    return Box;
}

interface MetricRow {
    label: string;
    metric: ServerStatMetric;
    value: string;
    limit: string | null;
}

/** Percent of the limit, or null when the limit is unlimited (0). */
function percent({ value, limit }: ServerStatMetric): number | null {
    return limit > 0 ? Math.min(100, Math.max(0, (value / limit) * 100)) : null;
}

const meterTone = ({ alarm }: ServerStatMetric): UiTone => alarm ?? 'accent';

/** Obsidian's `dashboard.serverCard.metrics`: three usage meters against their limits. */
export function ServerCardMetrics({ model, className }: ViewProps<'dashboard.serverCard.metrics'>) {
    const { state } = model;

    if (state.kind !== 'ready') {
        // No reading to show: say so instead of drawing empty meters as if they were zero.
        return (
            <p className={cn('text-xs text-muted-foreground', className)}>
                {state.kind === 'loading' ? 'Fetching usage…' : 'Usage is unavailable while the server is in this state.'}
            </p>
        );
    }

    const rows: MetricRow[] = [
        {
            label: 'CPU',
            metric: state.cpu,
            value: `${state.cpu.value.toFixed(1)}%`,
            limit: state.cpu.limit > 0 ? `${state.cpu.limit}%` : null,
        },
        {
            label: 'Memory',
            metric: state.memory,
            value: bytesToString(state.memory.value),
            limit: state.memory.limit > 0 ? bytesToString(state.memory.limit) : null,
        },
        {
            label: 'Disk',
            metric: state.disk,
            value: bytesToString(state.disk.value),
            limit: state.disk.limit > 0 ? bytesToString(state.disk.limit) : null,
        },
    ];

    return (
        <dl className={cn('grid grid-cols-3 gap-3', className)}>
            {rows.map((row) => (
                <div key={row.label} className='min-w-0'>
                    <dt className='text-[0.6875rem] font-medium uppercase tracking-[0.06em] text-muted-foreground'>
                        {row.label}
                    </dt>
                    <dd className='mt-1 min-w-0'>
                        <span
                            className={cn(
                                'block truncate text-[0.8125rem] font-medium tabular-nums',
                                row.metric.alarm === 'danger' ? 'text-(--obsidian-error-text)' : row.metric.alarm === 'warning' ? 'text-warning' : 'text-foreground'
                            )}
                            title={row.limit ? `${row.value} of ${row.limit}` : `${row.value} (unlimited)`}
                        >
                            {row.value}
                            <span className='font-normal text-muted-foreground'> / {row.limit ?? '∞'}</span>
                        </span>
                        <ProgressBar
                            value={percent(row.metric)}
                            tone={meterTone(row.metric)}
                            label={`${row.label} usage`}
                            className='mt-1.5'
                        />
                    </dd>
                </div>
            ))}
        </dl>
    );
}

/** Start an offline server or stop a running one, when the user's permissions allow it. */
function PowerAction({ model }: { model: ServerCardModel }) {
    const { state, permissions, actions, sending } = model;
    if (state.kind !== 'ready') return null;

    if (state.power === 'offline' && permissions.start) {
        return (
            <Button size='xsmall' color='grey' isSecondary disabled={sending} onClick={actions.start} aria-label={`Start ${model.name}`}>
                <Play className='size-3' aria-hidden />
                Start
            </Button>
        );
    }

    if (state.power === 'running' && permissions.stop) {
        return (
            <Button size='xsmall' color='grey' isSecondary disabled={sending} onClick={actions.stop} aria-label={`Stop ${model.name}`}>
                <Square className='size-3' aria-hidden />
                Stop
            </Button>
        );
    }

    return null;
}

/** Obsidian's `dashboard.serverCard.identity`: icon, name, description and status. */
export function ServerCardIdentity({ model, server, className }: ViewProps<'dashboard.serverCard.identity'>) {
    const status = cardStatus(model.state);
    const Icon = serverIcon(server.attributes.egg_tags ?? []);

    return (
        <div className={cn('flex min-w-0 items-start gap-3', className)}>
            <span className='flex size-9 shrink-0 items-center justify-center rounded-sm border border-border bg-popover text-muted-foreground'>
                <Icon className='size-4' aria-hidden />
            </span>
            <div className='min-w-0 flex-1'>
                <div className='flex min-w-0 items-center gap-2'>
                    <p className='truncate text-[0.9375rem] font-medium text-foreground'>{model.name}</p>
                    <Slot name='dashboard.serverRow.name.after' data={server} />
                </div>
                <p className='mt-0.5 truncate text-xs text-muted-foreground'>{model.description || server.attributes.node}</p>
            </div>
            <Badge size='sm' variant='soft' tone={status.tone} className='shrink-0'>
                <span
                    aria-hidden
                    className={cn(
                        'size-1.5 rounded-full bg-current',
                        model.state.kind === 'ready' && model.state.power !== 'offline' && model.state.power !== 'running' && 'animate-pulse motion-reduce:animate-none'
                    )}
                />
                {status.label}
            </Badge>
        </div>
    );
}

/** Obsidian's `dashboard.serverCard.address`: the node, the address and a power action. */
export function ServerCardAddress({ model, server, className }: ViewProps<'dashboard.serverCard.address'>) {
    return (
        <div className={cn('flex min-w-0 items-center gap-2 text-xs text-muted-foreground', className)}>
            <span className='min-w-0 flex-1 truncate'>
                <span className='sr-only'>Node </span>
                {server.attributes.node}
                {model.address && (
                    <>
                        <span aria-hidden className='px-1.5 text-(--obsidian-text-muted)'>·</span>
                        <span className='sr-only'>address </span>
                        <span className='font-mono text-[0.75rem]'>{model.address}</span>
                    </>
                )}
            </span>
            <PowerAction model={model} />
        </div>
    );
}

/**
 * Obsidian's `dashboard.serverCard`. Like classic's, it only places the card's three pieces, each a
 * view of its own, so an extension that overrides one piece (say, the metrics) keeps working under
 * Obsidian, and the rest of the card stays Obsidian's. Every value comes from the card's model, which
 * reads the resource cache the dashboard already polls: the card makes no request of its own.
 */
export default function ServerCard({ model, server, className }: ViewProps<'dashboard.serverCard'>) {
    return (
        <div className={cn('flex min-w-0 flex-1 flex-col gap-4 p-4', className)}>
            <View name='dashboard.serverCard.identity' model={model} server={server} className='sm:min-w-56 sm:flex-1' />
            <View name='dashboard.serverCard.metrics' model={model} server={server} className='min-w-0 sm:flex-[1.4]' />
            <View name='dashboard.serverCard.address' model={model} server={server} />
        </div>
    );
}
