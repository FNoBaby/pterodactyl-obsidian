import type { ViewProps } from '@pterodactyl/sdk/theme';

/**
 * `layout.auth` for the sign-in, password and two-factor pages. It keeps classic's layout through
 * `Default`, which also hands the brand to classic's sign-in card, and frames it on the dark page,
 * with the optional "Sign-in background" image dimmed behind it (see .obsidian-auth-backdrop).
 *
 * It is registered eagerly, not with lazyView: it renders before anything else on a cold load.
 * Authentication, CSRF and the forms themselves stay the engine's.
 */
export default function AuthLayout({ Default }: ViewProps<'layout.auth'>) {
    return (
        <div className='obsidian-auth-backdrop flex min-h-dvh flex-col justify-center px-4 py-10'>
            <Default className='pt-0 xl:pt-0' />
        </div>
    );
}
