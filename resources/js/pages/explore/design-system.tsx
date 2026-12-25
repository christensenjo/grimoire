import { Toggle } from '@base-ui/react/toggle';
import { ToggleGroup } from '@base-ui/react/toggle-group';
import { Head } from '@inertiajs/react';
import { CommandIcon, CompassIcon, FilePlusIcon, InfoIcon, LayoutDashboardIcon, MoonIcon, NotebookPenIcon, PlusIcon, SunIcon } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';

import { Badge, TemplatePill, TemplateSigil, templateKinds, type TemplateKind } from '@/components/v3/badge';
import { Button, IconButton } from '@/components/v3/button';
import { Callout } from '@/components/v3/callout';
import { CommandPalette, Kbd, type CommandGroup, type CommandItem } from '@/components/v3/command';
import { Dialog, DialogClose, DialogContent, DialogTrigger } from '@/components/v3/dialog';
import { Input, Textarea } from '@/components/v3/field';
import { Menu, MenuContent, MenuGroup, MenuGroupLabel, MenuItem, MenuSeparator, MenuTrigger } from '@/components/v3/menu';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/v3/popover';
import { Card, Surface } from '@/components/v3/surface';
import { Tab, Tabs, TabsList, TabsPanel } from '@/components/v3/tabs';
import { V3Root, type V3HeadingFont, type V3Mode } from '@/components/v3/theme';
import { Tooltip, TooltipProvider } from '@/components/v3/tooltip';
import { WikiLinkChip } from '@/components/v3/wiki-link-chip';
import { cn } from '@/lib/utils';

import { TriadDiagram } from './workbench/diagram';
import { TokenTable } from './workbench/token-table';
import { WorkspaceDemo } from './workbench/workspace-demo';

const sections = [
    { id: 'composition', label: 'Composition' },
    { id: 'palette', label: 'Palette' },
    { id: 'tokens', label: 'Semantic tokens' },
    { id: 'type', label: 'Typography' },
    { id: 'buttons', label: 'Buttons' },
    { id: 'fields', label: 'Fields' },
    { id: 'badges', label: 'Badges & Templates' },
    { id: 'surfaces', label: 'Surfaces & Callouts' },
    { id: 'tabs', label: 'Tabs' },
    { id: 'overlays', label: 'Overlays' },
    { id: 'domain', label: 'Worldbuilding' },
] as const;

const steps = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;
const scales = [
    { name: 'Blood', key: 'blood', note: 'Action and active state. Night lifts it to 400 so it still reads against Jet.' },
    { name: 'Jet', key: 'jet', note: 'Ink tones only. Lower steps lift toward slate for Night surfaces and secondary ink.' },
    { name: 'Parchment', key: 'parchment', note: 'Paper tones only. Higher steps age toward stone for Day hairlines and Night ink.' },
] as const;
const pigments = [
    { name: 'Verdigris', token: 'success' },
    { name: 'Ochre', token: 'warning' },
    { name: 'Lapis', token: 'info' },
    { name: 'Cinnabar', token: 'danger' },
] as const;
const typeScale = [
    { token: 'display', size: '64 / 64', sample: 'Vael Marrow', heading: true },
    { token: 'h1', size: '46 / 48', sample: 'The Sunken Archive', heading: true },
    { token: 'h2', size: '34 / 40', sample: 'Ysolde of the Ninth Bell', heading: true },
    { token: 'h3', size: '26 / 32', sample: 'Characters', heading: true },
    { token: 'h4', size: '21 / 28', sample: 'Tide tables', heading: true },
    { token: 'lead', size: '18 / 28', sample: 'A drowned continent where the tide archives everything it takes.', heading: false },
    { token: 'body', size: '15 / 24', sample: 'Files autosave as you write. Templates are optional and additive.', heading: false },
    { token: 'small', size: '13 / 20', sample: 'Controls, table cells, and secondary labels.', heading: false },
    { token: 'caption', size: '12 / 16', sample: 'Metadata, timestamps, eyebrows', heading: false },
] as const;
const allKinds: TemplateKind[] = ['world', 'character', 'location', 'faction', 'lore', 'item', 'scratchpad'];

const commandGroups: CommandGroup[] = [
    {
        value: 'Files',
        items: [
            { value: 'vael', label: 'Vael Marrow', kind: 'world', meta: 'Settings' },
            { value: 'ysolde', label: 'Ysolde of the Ninth Bell', kind: 'character', meta: 'Characters' },
            { value: 'archive', label: 'The Sunken Archive', kind: 'location', meta: 'Locations' },
            { value: 'scratchpad', label: 'Scratchpad', kind: 'scratchpad' },
        ],
    },
    {
        value: 'Create',
        items: [
            { value: 'new-file', label: 'New File', icon: <FilePlusIcon />, shortcut: 'N' },
            { value: 'new-character', label: 'New File from Character Template', kind: 'character' },
            { value: 'new-location', label: 'New File from Location Template', kind: 'location' },
        ],
    },
    {
        value: 'Go to',
        items: [
            { value: 'dashboard', label: 'Dashboard', icon: <LayoutDashboardIcon />, shortcut: 'G D' },
            { value: 'toggle-mode', label: 'Toggle Day / Night', icon: <MoonIcon /> },
        ],
    },
];

export default function DesignSystemWorkbench() {
    const [mode, setMode] = useState<V3Mode>('day');
    const [heading, setHeading] = useState<V3HeadingFont>('dutch');
    const [paletteOpen, setPaletteOpen] = useState(false);
    const [lastCommand, setLastCommand] = useState<string | null>(null);

    useEffect(() => {
        function handleKeyDown(event: KeyboardEvent) {
            if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
                event.preventDefault();
                setPaletteOpen((open) => !open);
            }
        }

        window.addEventListener('keydown', handleKeyDown);

        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    function runCommand(item: CommandItem) {
        if (item.value === 'toggle-mode') {
            setMode((current) => (current === 'day' ? 'night' : 'day'));
        }

        setLastCommand(item.label);
    }

    return (
        <TooltipProvider delay={400}>
            <Head title="v3 Design System Workbench" />
            <V3Root
                mode={mode}
                heading={heading}
                className="min-h-screen antialiased"
            >
                <header className="relative z-40 border-b border-v3-hairline bg-v3-canvas/92 backdrop-blur-sm sm:sticky sm:top-0">
                    <div className="mx-auto flex max-w-[90rem] flex-wrap items-center gap-x-6 gap-y-3 px-5 py-3 lg:px-10">
                        <p className="flex items-baseline gap-2">
                            <span className="font-v3-blackletter text-[1.75rem] leading-none text-v3-accent-ink">G</span>
                            <span className="font-v3-serif text-v3-lead text-v3-ink">rimoire</span>
                            <span className="ml-1 text-v3-caption tracking-[0.12em] text-v3-ink-muted uppercase">v3 Studio</span>
                        </p>
                        <div className="ml-auto flex flex-wrap items-center gap-3">
                            <Segmented
                                label="Surface mode"
                                value={mode}
                                onChange={(value) => setMode(value as V3Mode)}
                                options={[
                                    { value: 'day', label: 'Day', icon: <SunIcon /> },
                                    { value: 'night', label: 'Night', icon: <MoonIcon /> },
                                ]}
                            />
                            <Segmented
                                label="Heading font"
                                value={heading}
                                onChange={(value) => setHeading(value as V3HeadingFont)}
                                options={[
                                    { value: 'dutch', label: 'Dutch Mediaeval' },
                                    { value: 'goudy', label: 'Goudy Text' },
                                    { value: 'geist', label: 'Geist' },
                                ]}
                            />
                            <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => setPaletteOpen(true)}
                            >
                                <CommandIcon />
                                <span className="sr-only sm:not-sr-only">Command</span>
                                <span className="hidden sm:contents">
                                    <Kbd>⌘K</Kbd>
                                </span>
                            </Button>
                        </div>
                    </div>
                </header>

                <div className="mx-auto grid max-w-[90rem] gap-10 px-5 lg:grid-cols-[11rem_minmax(0,1fr)] lg:px-10">
                    <nav
                        aria-label="Workbench sections"
                        className="sticky top-20 hidden self-start py-12 lg:block"
                    >
                        <ol className="grid gap-0.5 text-v3-small">
                            {sections.map((section, index) => (
                                <li key={section.id}>
                                    <a
                                        href={`#${section.id}`}
                                        className="flex gap-3 rounded-v3-xs px-2 py-1 text-v3-ink-muted transition-colors hover:bg-v3-sunken hover:text-v3-ink"
                                    >
                                        <span className="w-5 text-v3-caption leading-5 tabular-nums">{String(index + 1).padStart(2, '0')}</span>
                                        {section.label}
                                    </a>
                                </li>
                            ))}
                        </ol>
                    </nav>

                    <main className="grid min-w-0 gap-20 pt-12 pb-24">
                        <Hero />

                        <Section
                            index={1}
                            id="composition"
                            title="The primitives, composed"
                            lede="A World with its tree and an open File. Click rows, use the arrow keys in the tree, hover a Wiki-link, and open the row and File menus."
                        >
                            <WorkspaceDemo />
                        </Section>

                        <Section
                            index={2}
                            id="palette"
                            title="Three scales, one pigment set"
                            lede="Every 500 step is an anchor hex, exactly. Status colors are named for mineral pigments and kept at low chroma so they never outshout Blood."
                        >
                            <div className="grid gap-6">
                                {scales.map((scale) => (
                                    <div
                                        key={scale.key}
                                        className="grid gap-2"
                                    >
                                        <div className="flex flex-wrap items-baseline gap-x-3">
                                            <h3 className="font-v3-heading text-v3-h4">{scale.name}</h3>
                                            <p className="text-v3-small text-v3-ink-muted">{scale.note}</p>
                                        </div>
                                        <ol className="grid grid-cols-6 overflow-hidden rounded-v3-sm border border-v3-hairline sm:grid-cols-11">
                                            {steps.map((step) => (
                                                <li
                                                    key={step}
                                                    className={cn(
                                                        'grid h-16 content-end p-1.5 text-[0.625rem] tabular-nums',
                                                        step === 500 && 'ring-2 ring-v3-focus ring-inset',
                                                    )}
                                                    style={{
                                                        backgroundColor: `var(--v3-${scale.key}-${step})`,
                                                        color: inkFor(scale.key, step),
                                                    }}
                                                >
                                                    <span className="font-medium">{step}</span>
                                                </li>
                                            ))}
                                        </ol>
                                    </div>
                                ))}
                                <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                                    {pigments.map((pigment) => (
                                        <div
                                            key={pigment.name}
                                            className="grid gap-2 rounded-v3-sm border p-3"
                                            style={{
                                                backgroundColor: `var(--status-${pigment.token}-subtle)`,
                                                borderColor: `var(--status-${pigment.token}-line)`,
                                                color: `var(--status-${pigment.token})`,
                                            }}
                                        >
                                            <span
                                                aria-hidden="true"
                                                className="h-1 w-6 bg-current"
                                            />
                                            <span className="text-v3-small font-medium">{pigment.name}</span>
                                            <span className="text-v3-caption opacity-80">--status-{pigment.token}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </Section>

                        <Section
                            index={3}
                            id="tokens"
                            title="Semantic tokens, measured"
                            lede="Components only reference these. Values and ratios are read live from grimoire-v3.css for both modes, so this table cannot drift from the stylesheet."
                        >
                            <TokenTable />
                        </Section>

                        <Section
                            index={4}
                            id="type"
                            title="Typography"
                            lede="Geist 400 for reading, 500 for controls. The heading voice switches with the toggle above. Goudy Text is meant for single illuminated initials, not running headings."
                        >
                            <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_18rem]">
                                <ol className="grid divide-y divide-v3-hairline border-y border-v3-hairline">
                                    {typeScale.map((row) => (
                                        <li
                                            key={row.token}
                                            className="grid items-baseline gap-1 py-3 sm:grid-cols-[6rem_1fr]"
                                        >
                                            <span className="text-v3-caption text-v3-ink-muted tabular-nums">
                                                {row.token} · {row.size}
                                            </span>
                                            <span
                                                className={cn('truncate text-v3-ink', row.heading ? 'font-v3-heading' : 'font-v3-sans')}
                                                style={{
                                                    fontSize: `var(--text-v3-${row.token})`,
                                                    lineHeight: `var(--text-v3-${row.token}--line-height)`,
                                                }}
                                            >
                                                {row.sample}
                                            </span>
                                        </li>
                                    ))}
                                </ol>
                                <Surface
                                    variant="recessed"
                                    className="grid content-start gap-3 self-start"
                                >
                                    <p className="text-v3-caption tracking-[0.12em] text-v3-ink-muted uppercase">Illuminated initial</p>
                                    <p className="font-v3-serif text-v3-lead text-v3-ink">
                                        <span className="float-left mt-1 mr-2 font-v3-blackletter text-[3.75rem] leading-[0.8] text-v3-accent-ink">
                                            T
                                        </span>
                                        he tide keeps the archive’s hours. Every evening the water rises past the reading room and every morning it
                                        leaves the catalogue exactly as it found it.
                                    </p>
                                </Surface>
                            </div>
                        </Section>

                        <Section
                            index={5}
                            id="buttons"
                            title="Buttons"
                            lede="Blood is reserved for the one primary action in a view. Everything else is outline, ghost, or subtle."
                        >
                            <ButtonsDemo />
                        </Section>

                        <Section
                            index={6}
                            id="fields"
                            title="Fields"
                            lede="Base UI Field wires label, hint, and error to the control. Errors replace the hint instead of stacking under it."
                        >
                            <div className="grid gap-6 lg:grid-cols-2">
                                <div className="grid content-start gap-5">
                                    <Input
                                        label="World name"
                                        defaultValue="Vael Marrow"
                                        hint="Shown on the Dashboard and in every breadcrumb."
                                    />
                                    <Input
                                        label="File name"
                                        defaultValue=""
                                        placeholder="Untitled File"
                                        error="A File in this Folder already uses that name."
                                    />
                                    <Input
                                        label="Slug"
                                        defaultValue="vael-marrow"
                                        disabled
                                        hint="Generated from the name."
                                    />
                                </div>
                                <div className="grid content-start gap-5">
                                    <Textarea
                                        label="Scratchpad"
                                        rows={5}
                                        defaultValue="Who keeps the second key to the Sunken Archive?"
                                        hint="One per World. Opens from the Dashboard."
                                    />
                                    <Input
                                        label="Folder"
                                        inline
                                        defaultValue="Characters"
                                    />
                                </div>
                            </div>
                        </Section>

                        <Section
                            index={7}
                            id="badges"
                            title="Badges and Template pills"
                            lede="Each Template gets a hairline sigil instead of a color, so a tree full of typed Files stays calm. Dashed pills are not shipped yet."
                        >
                            <div className="grid gap-6">
                                <div className="flex flex-wrap gap-2">
                                    {allKinds.map((kind) => (
                                        <TemplatePill
                                            key={kind}
                                            kind={kind}
                                        />
                                    ))}
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    <Badge>Draft</Badge>
                                    <Badge tone="accent">Active</Badge>
                                    <Badge tone="success">Saved</Badge>
                                    <Badge tone="warning">Unsaved changes</Badge>
                                    <Badge tone="info">In progress</Badge>
                                    <Badge tone="danger">Broken link</Badge>
                                </div>
                            </div>
                        </Section>

                        <Section
                            index={8}
                            id="surfaces"
                            title="Surfaces and Callouts"
                            lede="Depth comes from tone and hairline. The only shadow in v3 belongs to floating layers."
                        >
                            <div className="grid gap-6">
                                <div className="grid gap-4 md:grid-cols-3">
                                    <Card
                                        eyebrow="Flat"
                                        title="Panel"
                                        description="Sits on the canvas. Sidebars, Dashboard cards."
                                    />
                                    <Card
                                        variant="recessed"
                                        eyebrow="Recessed"
                                        title="Well"
                                        description="Sinks below the canvas. Code, empty states, gutters."
                                    />
                                    <Card
                                        variant="elevated"
                                        eyebrow="Elevated"
                                        title="Sheet"
                                        description="One tone up with a hairline. Editors, forms, popups."
                                    />
                                </div>
                                <div className="grid gap-3">
                                    <Callout
                                        label="Note"
                                        title="Templates are optional"
                                    >
                                        Any File can gain a Template later. Applying one adds a type and starter headings; it never removes your text.
                                    </Callout>
                                    <Callout
                                        tone="accent"
                                        label="In progress"
                                    >
                                        Backlinks, the reverse view of Wiki-links, are planned and not available yet.
                                    </Callout>
                                    <Callout
                                        tone="success"
                                        label="Saved"
                                    >
                                        All changes to “Ysolde of the Ninth Bell” are saved.
                                    </Callout>
                                    <Callout
                                        tone="danger"
                                        label="Upload failed"
                                        action={
                                            <Button
                                                variant="secondary"
                                                size="sm"
                                            >
                                                Choose another image
                                            </Button>
                                        }
                                    >
                                        The image is larger than the upload limit. Try a smaller file.
                                    </Callout>
                                </div>
                            </div>
                        </Section>

                        <Section
                            index={9}
                            id="tabs"
                            title="Tabs"
                            lede="A 2px rule slides along a hairline baseline. Arrow keys move between tabs; disabled tabs stay visible so planned features read as planned."
                        >
                            <Tabs defaultValue="body">
                                <TabsList aria-label="File views">
                                    <Tab value="body">Body</Tab>
                                    <Tab value="details">Details</Tab>
                                    <Tab value="images">Images</Tab>
                                    <Tab
                                        value="backlinks"
                                        disabled
                                    >
                                        Backlinks
                                        <Badge tone="info">Planned</Badge>
                                    </Tab>
                                </TabsList>
                                <TabsPanel value="body">
                                    <p className="max-w-[62ch] font-v3-serif text-v3-lead">
                                        Ysolde rings the ninth bell at low tide, though nobody has told her the bell tower flooded a century ago.
                                    </p>
                                </TabsPanel>
                                <TabsPanel value="details">
                                    <dl className="grid max-w-md grid-cols-[8rem_1fr] gap-y-2 text-v3-small">
                                        <dt className="text-v3-ink-muted">Template</dt>
                                        <dd>
                                            <TemplatePill kind="character" />
                                        </dd>
                                        <dt className="text-v3-ink-muted">Folder</dt>
                                        <dd>Characters</dd>
                                        <dt className="text-v3-ink-muted">Wiki-links out</dt>
                                        <dd>3</dd>
                                    </dl>
                                </TabsPanel>
                                <TabsPanel value="images">
                                    <Surface
                                        variant="recessed"
                                        className="text-v3-small text-v3-ink-muted"
                                    >
                                        Paste or drop an image into the editor to upload it inline.
                                    </Surface>
                                </TabsPanel>
                            </Tabs>
                        </Section>

                        <Section
                            index={10}
                            id="overlays"
                            title="Overlays"
                            lede="Dialog traps and restores focus. Menu, Popover, and Tooltip position with Floating UI and portal into the v3 scope, so they follow the Day / Night toggle."
                        >
                            <OverlaysDemo />
                        </Section>

                        <Section
                            index={11}
                            id="domain"
                            title="Worldbuilding primitives"
                            lede="FileTreeRow and WikiLinkChip appear in the composition above. CommandRow lives in the palette: press ⌘K or Ctrl K anywhere on this page."
                        >
                            <div className="grid gap-6 lg:grid-cols-2">
                                <Surface
                                    variant="elevated"
                                    className="grid gap-3"
                                >
                                    <p className="text-v3-caption tracking-[0.12em] text-v3-ink-muted uppercase">WikiLinkChip states</p>
                                    <p className="font-v3-serif text-v3-lead">
                                        Resolved:{' '}
                                        <WikiLinkChip
                                            target="The Sunken Archive"
                                            href="#composition"
                                            kind="location"
                                            folder="Locations"
                                            excerpt="Twelve stacks, each sealed with tar and brass."
                                        />{' '}
                                        and missing:{' '}
                                        <WikiLinkChip
                                            target="The Cartographer"
                                            href="#"
                                            broken
                                        />
                                        .
                                    </p>
                                </Surface>
                                <Surface
                                    variant="elevated"
                                    className="grid content-start gap-3"
                                >
                                    <p className="text-v3-caption tracking-[0.12em] text-v3-ink-muted uppercase">Command palette</p>
                                    <div className="flex flex-wrap items-center gap-3">
                                        <Button onClick={() => setPaletteOpen(true)}>
                                            <CommandIcon />
                                            Open palette
                                        </Button>
                                        <p
                                            className="text-v3-small text-v3-ink-muted"
                                            aria-live="polite"
                                        >
                                            {lastCommand ? `Ran: ${lastCommand}` : 'Nothing run yet.'}
                                        </p>
                                    </div>
                                </Surface>
                            </div>
                        </Section>
                    </main>
                </div>

                <CommandPalette
                    open={paletteOpen}
                    onOpenChange={setPaletteOpen}
                    groups={commandGroups}
                    onRun={runCommand}
                />
            </V3Root>
        </TooltipProvider>
    );
}

function TemplateChoice({ kind }: { kind: TemplateKind }) {
    return (
        <>
            <TemplateSigil kind={kind} />
            {templateKinds[kind].label}
        </>
    );
}

/** Light text on the dark half of each scale; Jet is dark from its 100 step on. */
function inkFor(scale: string, step: number): string {
    const darkFrom = scale === 'jet' ? 100 : scale === 'blood' ? 400 : 900;

    return step >= darkFrom ? 'var(--v3-parchment-500)' : 'var(--v3-jet-500)';
}

function Hero() {
    return (
        <section className="grid items-center gap-10 border-b border-v3-hairline pb-16 md:grid-cols-[minmax(0,1fr)_auto]">
            <div className="grid max-w-2xl gap-5">
                <p className="flex items-center gap-2 text-v3-caption font-medium tracking-[0.14em] text-v3-ink-muted uppercase">
                    <span
                        aria-hidden="true"
                        className="h-px w-6 bg-v3-accent-ink"
                    />
                    Exploration · not shipped
                </p>
                <h1 className="font-v3-heading text-v3-h1 text-balance text-v3-ink sm:text-v3-display">A design system drawn from three colors</h1>
                <p className="max-w-[56ch] text-v3-lead text-v3-ink-secondary">
                    Blood for action, Jet for ink, Parchment for paper. Every surface, control, and state on this page is derived from those three
                    anchors and built on Base UI primitives.
                </p>
            </div>
            <TriadDiagram />
        </section>
    );
}

function Section({ index, id, title, lede, children }: { index: number; id: string; title: string; lede: string; children: ReactNode }) {
    return (
        <section
            id={id}
            aria-labelledby={`${id}-title`}
            className="grid scroll-mt-24 gap-6"
        >
            <header className="grid max-w-3xl gap-2">
                <p className="text-v3-caption tracking-[0.12em] text-v3-accent-ink tabular-nums">§ {String(index).padStart(2, '0')}</p>
                <h2
                    id={`${id}-title`}
                    className="font-v3-heading text-v3-h2 text-v3-ink"
                >
                    {title}
                </h2>
                <p className="text-v3-body text-v3-ink-secondary">{lede}</p>
            </header>
            {children}
        </section>
    );
}

type SegmentedProps = {
    label: string;
    value: string;
    onChange: (value: string) => void;
    options: { value: string; label: string; icon?: ReactNode }[];
};

function Segmented({ label, value, onChange, options }: SegmentedProps) {
    return (
        <ToggleGroup
            aria-label={label}
            value={[value]}
            onValueChange={(next) => {
                if (next[0]) {
                    onChange(next[0]);
                }
            }}
            className="flex rounded-v3-sm border border-v3-hairline bg-v3-panel p-0.5"
        >
            {options.map((option) => (
                <Toggle
                    key={option.value}
                    value={option.value}
                    className="flex h-7 items-center gap-1.5 rounded-v3-xs px-2.5 text-v3-small font-medium text-v3-ink-muted transition-colors select-none hover:text-v3-ink data-pressed:bg-v3-elevated data-pressed:text-v3-ink data-pressed:shadow-[inset_0_0_0_1px_var(--border-hairline)] [&_svg]:size-3.5"
                >
                    {option.icon}
                    {option.label}
                </Toggle>
            ))}
        </ToggleGroup>
    );
}

function ButtonsDemo() {
    const [saving, setSaving] = useState(false);

    function save() {
        setSaving(true);
        window.setTimeout(() => setSaving(false), 1600);
    }

    return (
        <div className="grid gap-6">
            <div className="flex flex-wrap items-center gap-3">
                <Button
                    loading={saving}
                    loadingLabel="Saving"
                    onClick={save}
                >
                    Save File
                </Button>
                <Button variant="secondary">Move to Folder</Button>
                <Button variant="ghost">Cancel</Button>
                <Button variant="subtle">
                    <PlusIcon />
                    Apply Template
                </Button>
                <Button variant="destructive">Delete World</Button>
                <Tooltip content="New File">
                    <IconButton
                        label="New File"
                        variant="secondary"
                    >
                        <FilePlusIcon />
                    </IconButton>
                </Tooltip>
            </div>
            <div className="flex flex-wrap items-end gap-3">
                <Button size="sm">Small</Button>
                <Button size="md">Medium</Button>
                <Button size="lg">Large</Button>
                <Button
                    size="md"
                    disabled
                >
                    Disabled
                </Button>
                <Button
                    size="md"
                    variant="secondary"
                    loading
                    loadingLabel="Uploading"
                >
                    Upload
                </Button>
            </div>
        </div>
    );
}

function OverlaysDemo() {
    const [name, setName] = useState('');
    const [template, setTemplate] = useState<string>('none');

    return (
        <div className="flex flex-wrap items-center gap-3">
            <Dialog>
                <DialogTrigger render={<Button />}>
                    <FilePlusIcon />
                    New File
                </DialogTrigger>
                <DialogContent
                    title="New File"
                    description="Files live in a Folder or at the World root. A Template is optional."
                    footer={
                        <>
                            <DialogClose render={<Button variant="ghost" />}>Cancel</DialogClose>
                            <DialogClose render={<Button disabled={!name.trim()} />}>Create File</DialogClose>
                        </>
                    }
                >
                    <div className="grid gap-4">
                        <Input
                            label="Name"
                            placeholder="Ysolde of the Ninth Bell"
                            value={name}
                            onChange={(event) => setName(event.currentTarget.value)}
                            autoFocus
                        />
                        <div className="grid gap-1.5">
                            <p
                                id="new-file-template"
                                className="text-v3-small font-medium"
                            >
                                Template <span className="font-normal text-v3-ink-muted">(optional)</span>
                            </p>
                            <ToggleGroup
                                aria-labelledby="new-file-template"
                                value={[template]}
                                onValueChange={(next) => setTemplate(next[0] ?? 'none')}
                                className="flex flex-wrap gap-2"
                            >
                                {(['none', 'world', 'character', 'location'] as const).map((kind) => (
                                    <Toggle
                                        key={kind}
                                        value={kind}
                                        className="flex h-8 items-center gap-1.5 rounded-v3-xs border border-v3-hairline px-2.5 text-v3-small text-v3-ink-secondary transition-colors hover:border-v3-strong data-pressed:border-v3-accent-ink data-pressed:bg-v3-accent-subtle data-pressed:text-v3-accent-ink"
                                    >
                                        {kind === 'none' ? 'None' : <TemplateChoice kind={kind} />}
                                    </Toggle>
                                ))}
                            </ToggleGroup>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>

            <Menu>
                <MenuTrigger render={<Button variant="secondary" />}>
                    <NotebookPenIcon />
                    File actions
                </MenuTrigger>
                <MenuContent>
                    <MenuGroup>
                        <MenuGroupLabel>Ysolde of the Ninth Bell</MenuGroupLabel>
                        <MenuItem shortcut="F2">Rename</MenuItem>
                        <MenuItem>Move to Folder…</MenuItem>
                        <MenuItem>Change Template…</MenuItem>
                    </MenuGroup>
                    <MenuSeparator />
                    <MenuItem tone="danger">Delete File</MenuItem>
                </MenuContent>
            </Menu>

            <Popover>
                <PopoverTrigger render={<Button variant="ghost" />}>
                    <CompassIcon />
                    About this World
                </PopoverTrigger>
                <PopoverContent title="Vael Marrow">
                    <dl className="grid grid-cols-[1fr_auto] gap-y-1.5 text-v3-small">
                        <dt className="text-v3-ink-muted">Files</dt>
                        <dd className="tabular-nums">48</dd>
                        <dt className="text-v3-ink-muted">Characters</dt>
                        <dd className="tabular-nums">17</dd>
                        <dt className="text-v3-ink-muted">Locations</dt>
                        <dd className="tabular-nums">9</dd>
                    </dl>
                </PopoverContent>
            </Popover>

            <Tooltip content="Templates add a type and starter headings">
                <IconButton label="About Templates">
                    <InfoIcon />
                </IconButton>
            </Tooltip>
        </div>
    );
}
