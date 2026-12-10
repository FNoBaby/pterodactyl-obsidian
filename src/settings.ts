/**
 * The values of Obsidian's settings (extension.json → theme.settings), as `useThemeSettings()`
 * returns them. `p:extension:types` can generate this from the manifest on a panel; it is written by
 * hand here so the theme builds without one, and tests/unit/manifest.spec.ts keeps the two in step.
 */
export interface ObsidianSettings {
    accent: 'emerald' | 'indigo' | 'purple' | 'blue' | 'rose' | 'orange' | 'cyan' | 'custom';
    customAccent: string;
    radius: 'sharp' | 'default' | 'round';
    density: 'comfortable' | 'compact';
    motion: 'full' | 'reduced';
    sidebar: 'expanded' | 'collapsed';
    dashboardLayout: 'grid' | 'list';
    logo: string | null;
    loginBackground: string | null;
    footerText: string | null;
}

/** Keys of ObsidianSettings, for the manifest test. */
export const SETTING_KEYS = [
    'accent',
    'customAccent',
    'radius',
    'density',
    'motion',
    'sidebar',
    'dashboardLayout',
    'logo',
    'loginBackground',
    'footerText',
] as const satisfies readonly (keyof ObsidianSettings)[];
