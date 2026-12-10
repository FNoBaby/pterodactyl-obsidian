import type { ThemeSkins } from '@pterodactyl/sdk/theme';
import { button, newButton } from './buttons';
import { chartCard, code, copyOnClick, pagination, table } from './data';
import { alert, badge, empty, progressBar, spinner, stat } from './feedback';
import { checkbox, fileInput, input, label, numberInput, select, switchControl, textArea } from './forms';
import { dialog, dropdownMenu, dropdownMenuItem, tooltip } from './overlays';
import { card, listRow, pageFooter, pageHeading } from './surfaces';

/**
 * Obsidian's skins for the panel's UI kit. Most build on classic's recipe with `below(…)` so they
 * keep the classes a primitive needs to work and only change the look; Button and Badge replace
 * their root recipe whole. Primitives not listed here stay classic, recoloured by the tokens.
 */
export const skins = {
    Button: button,
    NewButton: newButton,
    Input: input,
    TextArea: textArea,
    NumberInput: numberInput,
    Select: select,
    Checkbox: checkbox,
    Switch: switchControl,
    Label: label,
    FileInput: fileInput,
    Card: card,
    ListRow: listRow,
    PageHeading: pageHeading,
    PageFooter: pageFooter,
    Alert: alert,
    Badge: badge,
    ProgressBar: progressBar,
    Stat: stat,
    Empty: empty,
    Spinner: spinner,
    Dialog: dialog,
    Tooltip: tooltip,
    DropdownMenu: dropdownMenu,
    DropdownMenuItem: dropdownMenuItem,
    Table: table,
    Pagination: pagination,
    Code: code,
    ChartCard: chartCard,
    CopyOnClick: copyOnClick,
} satisfies ThemeSkins;
