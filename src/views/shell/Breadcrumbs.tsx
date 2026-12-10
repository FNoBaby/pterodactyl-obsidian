import { ChevronRight } from 'lucide-react';
import { PanelLink, type PanelDestination } from '@pterodactyl/sdk';
import { usePageTitle, type AppArea, type AppLayoutLink } from '@pterodactyl/sdk/theme';

interface Crumb {
    label: string;
    destination?: PanelDestination;
}

/** The last part of the document title the page set, such as "Console" of "Survival | Console". */
function pageName(title: string): string | null {
    const parts = title.split(' | ').map((part) => part.trim()).filter(Boolean);
    return parts.length > 0 ? parts[parts.length - 1]! : null;
}

function crumbs(area: AppArea, links: readonly AppLayoutLink[], title: string): Crumb[] {
    const page = pageName(title);
    const link = (id: AppLayoutLink['id']) => links.find((candidate) => candidate.id === id);
    const dashboard = link('dashboard');

    switch (area.kind) {
        case 'server': {
            const trail: Crumb[] = [
                { label: 'Servers', destination: dashboard?.destination },
                { label: area.name, destination: { to: '/server/$id', params: { id: area.identifier } } },
            ];
            return page && page !== area.name ? [...trail, { label: page }] : trail;
        }
        case 'account': {
            const account = link('account');
            const trail: Crumb[] = [{ label: account?.label ?? 'Account', destination: account?.destination }];
            return page && page !== trail[0]!.label ? [...trail, { label: page }] : trail;
        }
        case 'admin': {
            const admin = link('admin');
            const trail: Crumb[] = [{ label: admin?.label ?? 'Administration', destination: admin?.destination }];
            return page && page !== trail[0]!.label ? [...trail, { label: page }] : trail;
        }
        default:
            // The dashboard is the server list, named as the sidebar names it.
            return [{ label: page && page !== dashboard?.label ? page : 'Servers' }];
    }
}

/** Where the user is: the area, the server, the page. The last crumb is the current page. */
export default function Breadcrumbs({ area, links }: { area: AppArea; links: readonly AppLayoutLink[] }) {
    const title = usePageTitle();
    const trail = crumbs(area, links, title);

    return (
        <nav aria-label='Breadcrumb' className='min-w-0'>
            <ol className='flex min-w-0 items-center gap-1.5 text-sm'>
                {trail.map((crumb, index) => {
                    const last = index === trail.length - 1;

                    return (
                        <li key={`${index}-${crumb.label}`} className='flex min-w-0 items-center gap-1.5'>
                            {index > 0 && <ChevronRight className='size-3.5 shrink-0 text-(--obsidian-text-muted)' aria-hidden />}
                            {last || !crumb.destination ? (
                                <span
                                    aria-current={last ? 'page' : undefined}
                                    className={last ? 'truncate font-medium text-foreground' : 'truncate text-muted-foreground'}
                                >
                                    {crumb.label}
                                </span>
                            ) : (
                                <PanelLink
                                    destination={crumb.destination}
                                    className='truncate text-muted-foreground no-underline transition-colors duration-150 hover:text-foreground'
                                >
                                    {crumb.label}
                                </PanelLink>
                            )}
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
}
