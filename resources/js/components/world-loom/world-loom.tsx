import { Moon, Sun } from 'lucide-react';

import { Lombardic } from '@/components/lombardic';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAppearance } from '@/hooks/use-appearance';

import './world-loom.css';
import { AtlasCanvas } from './atlas-canvas';
import { AtlasToggles, TemplateFilter } from './atlas-filter-bar';
import { ATLAS_SECTORS } from './layout';
import { PeekPane } from './peek-pane';
import { ScratchpadTriage } from './scratchpad-triage';
import { KIND_LABELS, TemplateGlyph } from './template-glyph';
import type { WorldLoomSeed } from './types';
import { WorldLoomProvider, useWorldLoom, type LoomPanel } from './world-loom-context';

function DayNightSwitch() {
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const isNight = resolvedAppearance === 'dark';

    return (
        <button
            type="button"
            onClick={() => updateAppearance(isNight ? 'light' : 'dark')}
            aria-label={isNight ? 'Switch to Day' : 'Switch to Night'}
            className="inline-flex h-8 cursor-pointer items-center gap-2 rounded-[3px] border border-(--loom-rule-strong) px-2.5 text-xs font-medium hover:bg-(--loom-wash) focus-visible:outline-2 focus-visible:outline-(--loom-accent)"
        >
            {isNight ? <Moon className="size-3.5" /> : <Sun className="size-3.5" />}
            {isNight ? 'Night' : 'Day'}
        </button>
    );
}

function WorldHeader() {
    const { state, derived } = useWorldLoom();
    const folderCount = state.folders.filter((folder) => !folder.isImagesFolder).length;
    const stats = [
        [derived.atlasFiles.length, 'Files'],
        [folderCount, 'Folders'],
        [derived.links.length, 'Wiki-links'],
        [derived.ghosts.length, 'Unwritten'],
        [derived.fragments.length, 'in Scratchpad'],
    ] as const;

    return (
        <header className="flex flex-col gap-5 border-b border-(--loom-rule) pb-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex max-w-2xl flex-col gap-2">
                <p className="text-[11px] font-medium tracking-[0.22em] text-(--loom-muted) uppercase">World</p>
                <h1 className="font-serif text-[2.75rem] leading-none tracking-[-0.015em] sm:text-[3.25rem]">
                    <Lombardic
                        text={state.world.name}
                        letterClassName="text-(--loom-accent)"
                    />
                </h1>
                <p className="text-[15px] text-(--loom-muted)">{state.world.description}</p>
            </div>
            <dl className="grid grid-cols-3 gap-y-3 border-t border-(--loom-rule) pt-3 sm:grid-cols-5 sm:gap-y-0 sm:divide-x sm:divide-(--loom-rule) sm:pt-0 lg:border-t-0">
                {stats.map(([value, label]) => (
                    <div
                        key={label}
                        className="flex flex-col gap-1 sm:px-4 sm:py-2 sm:first:pl-0"
                    >
                        <dd className="font-serif text-2xl leading-none tabular-nums">{value}</dd>
                        <dt className="text-[10px] tracking-[0.12em] text-(--loom-muted) uppercase sm:text-[11px]">{label}</dt>
                    </div>
                ))}
            </dl>
        </header>
    );
}

function AtlasPlate() {
    return (
        <section
            aria-label="Constellation Atlas"
            className="relative flex flex-col border border-(--loom-rule-strong) bg-(--loom-surface)"
        >
            <div className="flex flex-col gap-3 border-b border-(--loom-rule) p-3 sm:px-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] tracking-[0.16em] text-(--loom-muted) uppercase">Plate I · Constellation Atlas</span>
                    <AtlasToggles />
                </div>
                <TemplateFilter />
            </div>
            <div className="px-2 py-3 sm:px-4">
                <AtlasCanvas className="mx-auto max-h-[calc(100vh-22rem)] min-h-[320px]" />
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-(--loom-rule) px-4 py-2.5 text-xs text-(--loom-muted)">
                {ATLAS_SECTORS.map((kind) => (
                    <span
                        key={kind}
                        className="inline-flex items-center gap-1.5"
                    >
                        <TemplateGlyph
                            kind={kind}
                            className="text-(--loom-ink)"
                        />
                        {KIND_LABELS[kind]}
                    </span>
                ))}
                <span className="inline-flex items-center gap-1.5">
                    <TemplateGlyph
                        kind="ghost"
                        className="text-(--loom-ink)"
                    />
                    Unwritten
                </span>
                <span className="ml-auto hidden md:inline">Sector = Template · Ring = Connections</span>
            </div>
        </section>
    );
}

function SidePanel() {
    const { state, derived, actions } = useWorldLoom();

    return (
        <aside className="flex min-h-0 flex-col border border-(--loom-rule-strong) bg-(--loom-surface) lg:sticky lg:top-6 lg:max-h-[calc(100vh-3rem)]">
            <Tabs
                value={state.panel}
                onValueChange={(value) => actions.setPanel(value as LoomPanel)}
                className="min-h-0 flex-1 flex-col gap-0"
            >
                <TabsList
                    variant="line"
                    className="h-11 w-full justify-start gap-4 rounded-none border-b border-(--loom-rule) px-4"
                >
                    <TabsTrigger
                        value="peek"
                        className="flex-none px-0 text-(--loom-muted) after:bg-(--loom-accent) data-active:text-(--loom-ink) dark:data-active:text-(--loom-ink)"
                    >
                        Peek
                    </TabsTrigger>
                    <TabsTrigger
                        value="triage"
                        className="flex-none px-0 text-(--loom-muted) after:bg-(--loom-accent) data-active:text-(--loom-ink) dark:data-active:text-(--loom-ink)"
                    >
                        Scratchpad Triage
                        <span className="rounded-full bg-(--loom-blood) px-1.5 text-[10px] leading-4 text-(--loom-on-blood) tabular-nums">
                            {derived.fragments.length}
                        </span>
                    </TabsTrigger>
                </TabsList>
                <TabsContent
                    value="peek"
                    className="min-h-0 overflow-y-auto p-5 sm:p-6"
                >
                    <PeekPane />
                </TabsContent>
                <TabsContent
                    value="triage"
                    className="min-h-0 overflow-y-auto p-5 sm:p-6"
                >
                    <ScratchpadTriage />
                </TabsContent>
            </Tabs>
        </aside>
    );
}

/** The World Loom prototype: a Constellation Atlas with Peek Pane and Scratchpad Triage. */
export function WorldLoom({ seed }: { seed: WorldLoomSeed }) {
    return (
        <WorldLoomProvider seed={seed}>
            <div className="world-loom min-h-screen font-sans">
                <div className="mx-auto flex max-w-[1500px] flex-col gap-5 px-4 py-5 sm:px-8">
                    <nav className="flex items-center justify-between gap-4 text-sm">
                        <div className="flex items-center gap-2">
                            <span className="font-title text-2xl leading-none text-(--loom-accent)">G</span>
                            <span className="font-serif text-lg leading-none">Grimoire</span>
                            <span className="text-(--loom-muted)">/</span>
                            <span className="text-(--loom-muted)">World Loom</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="hidden rounded-[3px] border border-dashed border-(--loom-rule-strong) px-2 py-1 text-[11px] text-(--loom-muted) sm:inline">
                                Prototype · Not shipped · Sample World
                            </span>
                            <DayNightSwitch />
                        </div>
                    </nav>

                    <WorldHeader />

                    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_400px] xl:grid-cols-[minmax(0,1fr)_440px]">
                        <AtlasPlate />
                        <SidePanel />
                    </div>

                    <footer className="border-t border-(--loom-rule) pt-4 text-xs text-(--loom-muted)">
                        An exploration. Nothing here is saved. Faction, Lore, and Item Templates, Unwritten Mentions, and the “Linked from” list are
                        proposals, not shipped features.
                    </footer>
                </div>
            </div>
        </WorldLoomProvider>
    );
}
