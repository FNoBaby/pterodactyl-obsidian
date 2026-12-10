import type { ServerCardState, ServerConflict, ServerRunState, UiTone } from '@pterodactyl/sdk/theme';

/**
 * One vocabulary for a server's status across the sidebar, the dashboard and the console. Labels
 * and tones only translate what the engine reports; nothing here guesses a state it did not send.
 */
const runLabels: Record<ServerRunState, string> = {
    running: 'Online',
    starting: 'Starting',
    stopping: 'Stopping',
    offline: 'Offline',
};

const runTones: Record<ServerRunState, UiTone> = {
    running: 'success',
    starting: 'warning',
    stopping: 'warning',
    offline: 'neutral',
};

const conflictLabels: Record<ServerConflict, string> = {
    suspended: 'Suspended',
    installing: 'Installing',
    transferring: 'Transferring',
    'restoring-backup': 'Restoring',
    maintenance: 'Maintenance',
};

const conflictTones: Record<ServerConflict, UiTone> = {
    suspended: 'danger',
    installing: 'info',
    transferring: 'info',
    'restoring-backup': 'info',
    maintenance: 'warning',
};

export function runStateLabel(state: ServerRunState | null, conflict: ServerConflict | null = null): string {
    if (conflict) return conflictLabels[conflict] ?? 'Unavailable';
    return state ? runLabels[state] : 'Connecting';
}

export function runStateTone(state: ServerRunState | null, conflict: ServerConflict | null = null): UiTone {
    if (conflict) return conflictTones[conflict] ?? 'neutral';
    return state ? runTones[state] : 'neutral';
}

/** A dashboard card's state: loading, unavailable for a reason, or ready with its power state. */
export function cardStatus(state: ServerCardState): { label: string; tone: UiTone } {
    switch (state.kind) {
        case 'loading':
            return { label: 'Loading', tone: 'neutral' };
        case 'unavailable':
            switch (state.reason) {
                case 'connection-error':
                    return { label: 'Unreachable', tone: 'danger' };
                case 'unavailable':
                    return { label: 'Unavailable', tone: 'neutral' };
                default:
                    return { label: conflictLabels[state.reason] ?? 'Unavailable', tone: conflictTones[state.reason] ?? 'neutral' };
            }
        case 'ready':
            return { label: runLabels[state.power], tone: runTones[state.power] };
    }
}

/** The status filter's buckets. */
export type StatusFilter = 'all' | 'online' | 'offline' | 'other';

export function matchesStatus(state: ServerCardState, filter: StatusFilter): boolean {
    if (filter === 'all') return true;
    if (state.kind !== 'ready') return filter === 'other';
    if (state.power === 'running') return filter === 'online';
    if (state.power === 'offline') return filter === 'offline';
    return filter === 'other';
}
