import { Check, ChevronRight, FileText, Folder, NotebookPen, Plus, Search } from 'lucide-react';
import { useState } from 'react';

import { BrandLockup, DirectionMark, directions, type Direction, type DirectionId, type WordmarkFace } from '@/components/brand/brand-marks';
import type { BrandMode } from '@/components/brand/brand-tokens';
import { Eyebrow, ModeSurface, SectionHeader, Segmented } from '@/components/brand/brand-ui';
import { cn } from '@/lib/utils';

function TabChip({ direction }: { direction: DirectionId }) {
    return (
        <span className="inline-flex h-8 items-center gap-2 rounded-t-md border border-b-0 border-(--b-border) bg-(--b-raised) px-2.5 font-sans text-xs">
            <DirectionMark
                direction={direction}
                size={16}
            />
            <span className="text-(--b-ink-muted)">Vesper Quay</span>
        </span>
    );
}

function SizeCell({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
    return (
        <div className={cn('flex flex-col gap-3', className)}>
            <span className="font-sans text-[10px] font-medium tracking-[0.12em] text-(--b-ink-muted) uppercase tabular-nums">{label}</span>
            <div className="flex min-h-8 items-end">{children}</div>
        </div>
    );
}

function SizeGrid({ direction, mode }: { direction: DirectionId; mode: BrandMode }) {
    return (
        <ModeSurface
            mode={mode}
            className="flex min-w-0 flex-col gap-6 overflow-hidden rounded-md border border-(--b-border) p-5"
        >
            <Eyebrow>{mode === 'day' ? 'Day · Parchment' : 'Night · Jet'}</Eyebrow>
            <div className="flex flex-wrap items-end gap-x-8 gap-y-5">
                <SizeCell label="16 · favicon">
                    <TabChip direction={direction} />
                </SizeCell>
                <SizeCell label="28 · navbar">
                    <BrandLockup
                        direction={direction}
                        size={28}
                    />
                </SizeCell>
            </div>
            <SizeCell label="72 · hero lockup">
                <div className="max-sm:[zoom:0.75]">
                    <BrandLockup
                        direction={direction}
                        size={72}
                    />
                </div>
            </SizeCell>
            <p className="-mt-3 font-sans text-[10px] text-(--b-ink-muted) sm:hidden">Hero shown at 75% to fit this screen.</p>
        </ModeSurface>
    );
}

function DirectionCard({ direction, selected, onSelect }: { direction: Direction; selected: boolean; onSelect: () => void }) {
    return (
        <article
            data-direction={direction.id}
            className={cn(
                'flex flex-col gap-5 rounded-lg border bg-(--b-raised) p-5 transition-colors md:p-6',
                selected ? 'border-(--b-accent)' : 'border-(--b-border)',
            )}
        >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex max-w-2xl flex-col gap-1.5">
                    <Eyebrow>
                        Direction {direction.letter} · Wordmark in {direction.wordmark}
                    </Eyebrow>
                    <h3 className="font-serif text-2xl leading-tight">{direction.name}</h3>
                    <p className="text-sm leading-relaxed text-(--b-ink-muted)">{direction.idea}</p>
                </div>
                <button
                    type="button"
                    onClick={onSelect}
                    aria-pressed={selected}
                    className={cn(
                        'inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 self-start rounded-md border px-3 font-sans text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-(--b-focus)',
                        selected
                            ? 'border-(--b-primary-edge) bg-(--b-primary) text-(--b-primary-ink)'
                            : 'border-(--b-border-strong) text-(--b-ink) hover:bg-(--b-sunken)',
                    )}
                >
                    {selected ? <Check className="size-4" /> : null}
                    {selected ? 'Previewing' : 'Preview in context'}
                </button>
            </div>
            <div className="grid gap-3 lg:grid-cols-2">
                <SizeGrid
                    direction={direction.id}
                    mode="day"
                />
                <SizeGrid
                    direction={direction.id}
                    mode="night"
                />
            </div>
            <dl className="grid gap-3 text-sm leading-relaxed sm:grid-cols-2">
                <div>
                    <dt className="font-sans text-xs font-medium text-(--b-ink)">Holds up</dt>
                    <dd className="text-(--b-ink-muted)">{direction.strengths}</dd>
                </div>
                <div>
                    <dt className="font-sans text-xs font-medium text-(--b-ink)">Watch out</dt>
                    <dd className="text-(--b-ink-muted)">{direction.risks}</dd>
                </div>
            </dl>
        </article>
    );
}

const treeItems = [
    { icon: NotebookPen, label: 'Scratchpad', depth: 0 },
    { icon: Folder, label: 'Locations', depth: 0 },
    { icon: FileText, label: 'Vesper Quay', depth: 1, active: true },
    { icon: FileText, label: 'The Drowned Archive', depth: 1 },
    { icon: Folder, label: 'Characters', depth: 0 },
];

function ContextPreview({ direction, wordmark }: { direction: DirectionId; wordmark?: WordmarkFace }) {
    return (
        <div
            className="flex flex-col gap-4"
            data-testid="context-preview"
        >
            <div className="overflow-hidden rounded-lg border border-(--b-border-strong) bg-(--b-surface)">
                <div className="flex items-end gap-1 border-b border-(--b-border) bg-(--b-sunken) px-3 pt-2">
                    <TabChip direction={direction} />
                    <span className="hidden h-8 items-center gap-2 px-2.5 font-sans text-xs text-(--b-ink-muted) sm:inline-flex">
                        <DirectionMark
                            direction={direction}
                            size={16}
                        />
                        Dashboard
                    </span>
                </div>
                <div className="flex items-center justify-between gap-4 px-4 py-3 md:px-6">
                    <BrandLockup
                        direction={direction}
                        size={28}
                        wordmark={wordmark}
                    />
                    <nav
                        aria-label="Mock marketing navigation"
                        className="hidden items-center gap-6 font-sans text-sm text-(--b-ink-muted) md:flex"
                    >
                        <span>Features</span>
                        <span>Pricing</span>
                        <span>Log in</span>
                    </nav>
                    <span className="inline-flex h-9 items-center rounded-md border border-(--b-primary-edge) bg-(--b-primary) px-3.5 font-sans text-sm font-medium text-(--b-primary-ink)">
                        Start a World
                    </span>
                </div>
            </div>

            <div className="flex min-h-72 overflow-hidden rounded-lg border border-(--b-border-strong) bg-(--b-surface)">
                <aside className="hidden w-60 shrink-0 flex-col gap-4 border-r border-(--b-border) bg-(--b-sunken) p-3 md:flex">
                    <div className="flex items-center justify-between px-1 pt-1">
                        <BrandLockup
                            direction={direction}
                            size={22}
                            wordmark={wordmark}
                        />
                    </div>
                    <div className="flex items-center justify-between rounded-md border border-(--b-border) bg-(--b-raised) px-2.5 py-2 font-sans text-sm">
                        <span className="font-medium">The Saltmarch Accord</span>
                        <ChevronRight className="size-3.5 text-(--b-ink-muted)" />
                    </div>
                    <ul className="flex flex-col gap-0.5 font-sans text-sm">
                        {treeItems.map((item) => (
                            <li
                                key={item.label}
                                className={cn(
                                    'flex items-center gap-2 rounded-md px-2 py-1.5',
                                    item.active ? 'bg-(--b-accent-wash) text-(--b-accent)' : 'text-(--b-ink-muted)',
                                )}
                                style={{ paddingLeft: 8 + item.depth * 16 }}
                            >
                                <item.icon className="size-3.5" />
                                {item.label}
                            </li>
                        ))}
                    </ul>
                </aside>

                <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-center justify-between gap-3 border-b border-(--b-border) px-4 py-2.5 font-sans text-xs text-(--b-ink-muted) md:px-6">
                        <span className="flex items-center gap-1.5 truncate">
                            <span className="truncate">The Saltmarch Accord</span>
                            <ChevronRight className="size-3 shrink-0" />
                            <span>Locations</span>
                            <ChevronRight className="size-3 shrink-0" />
                            <span className="text-(--b-ink)">Vesper Quay</span>
                        </span>
                        <span className="flex shrink-0 items-center gap-3">
                            <Search className="size-3.5" />
                            <span className="inline-flex items-center gap-1">
                                <Plus className="size-3.5" />
                                New File
                            </span>
                        </span>
                    </div>
                    <div className="flex max-w-2xl flex-col gap-3 px-4 py-6 md:px-10 md:py-8">
                        <Eyebrow>Location · Edited 2 min ago · Saved</Eyebrow>
                        <h3 className="font-serif text-4xl leading-tight">Vesper Quay</h3>
                        <p className="text-[15px] leading-relaxed">
                            The last dock before the marsh swallows the coast road. Smugglers answer to{' '}
                            <span className="text-(--b-accent) underline decoration-(--b-accent)/40 underline-offset-4">Harbourmaster Idris</span>,
                            and the tide charts are kept in the{' '}
                            <span className="text-(--b-accent) underline decoration-(--b-accent)/40 underline-offset-4">Drowned Archive</span>.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export function LogoSection({ selected, onSelect, mode }: { selected: DirectionId; onSelect: (direction: DirectionId) => void; mode: BrandMode }) {
    const [wordmark, setWordmark] = useState<WordmarkFace | 'own'>('own');

    return (
        <section
            aria-labelledby="marks"
            className="flex flex-col gap-8"
        >
            <SectionHeader
                id="marks"
                index="01 · Marks"
                title="Four directions, drawn as geometry"
            >
                Each mark is hand-built SVG on a 32-unit grid with two optical sizes: a pixel-snapped favicon drawing at 16px, and a hairline drawing
                above 20px whose strokes stay 1–1.75px at any scale. Wordmarks are live type for now.
            </SectionHeader>

            <div
                id="logo-grid"
                className="flex flex-col gap-5"
            >
                {directions.map((direction) => (
                    <DirectionCard
                        key={direction.id}
                        direction={direction}
                        selected={selected === direction.id}
                        onSelect={() => onSelect(direction.id)}
                    />
                ))}
            </div>

            <div
                id="in-context"
                className="flex scroll-mt-24 flex-col gap-4"
            >
                <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
                    <div className="flex flex-col gap-1">
                        <Eyebrow>In context · {mode === 'day' ? 'Day' : 'Night'}</Eyebrow>
                        <h3 className="font-serif text-2xl">Browser tab, navbar, and File header</h3>
                    </div>
                    <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
                        <Segmented
                            label="Logo direction"
                            value={selected}
                            onChange={onSelect}
                            options={directions.map((direction) => ({
                                value: direction.id,
                                label: `${direction.letter} · ${direction.name.split(' ').at(-1)}`,
                            }))}
                        />
                        <Segmented
                            label="Wordmark face"
                            value={selected === 'd' ? 'own' : wordmark}
                            onChange={setWordmark}
                            options={[
                                { value: 'own', label: 'As drawn' },
                                { value: 'geist', label: 'Geist' },
                                { value: 'dutch', label: 'Dutch' },
                            ]}
                            disabled={selected === 'd'}
                        />
                    </div>
                </div>
                <ContextPreview
                    direction={selected}
                    wordmark={wordmark === 'own' ? undefined : wordmark}
                />
            </div>
        </section>
    );
}
