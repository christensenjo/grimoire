import { Bold, Check, ChevronRight, FileText, Folder, Heading2, ImageIcon, ImagePlus, Italic, Link2, List, Quote, StickyNote, X } from 'lucide-react';
import { useState } from 'react';

import { cn } from '@/lib/utils';

type FileType = 'Character' | 'Location' | 'Faction';
type Part = string | { link: string };
type Block =
    | { kind: 'p'; parts: Part[] }
    | { kind: 'h'; text: string }
    | { kind: 'list'; items: Part[][] }
    | { kind: 'image'; src: string; name: string };

interface PreviewFile {
    id: string;
    name: string;
    folder: string;
    type: FileType | null;
    edited: string;
    blocks: Block[];
}

const folders = [
    { id: 'places', name: 'Places' },
    { id: 'people', name: 'People' },
    { id: 'factions', name: 'Factions' },
];

const files: PreviewFile[] = [
    {
        id: 'archive',
        name: 'The Alpine Archive',
        folder: 'places',
        type: 'Location',
        edited: 'Edited 2 minutes ago',
        blocks: [
            {
                kind: 'p',
                parts: [
                    'Carved into the north face above ',
                    { link: 'kessel' },
                    ', the Archive keeps every charter Bastrecht has ever sealed. Its keeper is ',
                    { link: 'maren' },
                    ', who answers only to ',
                    { link: 'order' },
                    '.',
                ],
            },
            { kind: 'image', src: '/images/hero/setting-alpine-archive.jpg', name: 'archive-elevation.jpg' },
            { kind: 'h', text: 'Notable features' },
            {
                kind: 'list',
                items: [
                    ['The ', { link: 'bridge' }, ', the only road in once the snows close.'],
                    ['A reading hall lit by one lamp for every century of the city.'],
                ],
            },
        ],
    },
    {
        id: 'bridge',
        name: 'Hollow Bridge',
        folder: 'places',
        type: 'Location',
        edited: 'Edited yesterday',
        blocks: [
            {
                kind: 'p',
                parts: [
                    'Two grey spans over a gorge that never clears of cloud. Pilgrims bound for ',
                    { link: 'archive' },
                    ' cross single file, and ',
                    { link: 'osk' },
                    ' takes the toll at the far end.',
                ],
            },
            { kind: 'h', text: 'Hooks' },
            {
                kind: 'list',
                items: [
                    ['The lower span is older than the city. Nobody remembers who built it.'],
                    ['Osk keeps a ledger of everyone who crosses after dark.'],
                ],
            },
        ],
    },
    {
        id: 'kessel',
        name: 'Kessel Pass',
        folder: 'places',
        type: 'Location',
        edited: 'Edited 3 days ago',
        blocks: [
            {
                kind: 'p',
                parts: [
                    'The high road into Bastrecht. Snow closes it from Firstfrost to the thaw, which leaves the ',
                    { link: 'bridge' },
                    ' as the only way in.',
                ],
            },
        ],
    },
    {
        id: 'maren',
        name: 'Archivist Maren Vell',
        folder: 'people',
        type: 'Character',
        edited: 'Edited 1 hour ago',
        blocks: [
            {
                kind: 'p',
                parts: [
                    'Keeper of ',
                    { link: 'archive' },
                    ' for thirty winters. Trained by ',
                    { link: 'order' },
                    ', and quietly certain that ',
                    { link: 'osk' },
                    ' reads what he should not.',
                ],
            },
            { kind: 'h', text: 'Wants' },
            { kind: 'p', parts: ['To find the sealed charter before the Order does.'] },
        ],
    },
    {
        id: 'osk',
        name: 'Brother Osk',
        folder: 'people',
        type: 'Character',
        edited: 'Edited 5 days ago',
        blocks: [
            {
                kind: 'p',
                parts: ['Toll-keeper at the ', { link: 'bridge' }, '. Cheerful, patient and far better read than a toll-keeper ought to be.'],
            },
        ],
    },
    {
        id: 'order',
        name: 'The Quiet Order',
        folder: 'factions',
        type: 'Faction',
        edited: 'Edited last week',
        blocks: [
            {
                kind: 'p',
                parts: [
                    'A cloistered order of scribes that has run ',
                    { link: 'archive' },
                    ' since the founding. ',
                    { link: 'maren' },
                    ' is its last lay member.',
                ],
            },
        ],
    },
];

const fileById = new Map(files.map((file) => [file.id, file]));

const toolbar = [Bold, Italic, Heading2, List, Quote, Link2, ImagePlus];

function Prose({ parts, onOpen }: { parts: Part[]; onOpen: (id: string) => void }) {
    return parts.map((part, index) =>
        typeof part === 'string' ? (
            part
        ) : (
            <button
                key={index}
                type="button"
                onClick={() => onOpen(part.link)}
                className="studio-wikilink"
            >
                {fileById.get(part.link)?.name}
            </button>
        ),
    );
}

function TypeTag({ type }: { type: FileType | null }) {
    if (!type) {
        return null;
    }

    return (
        <span className="rounded-[3px] border border-(--s-line) px-1.5 py-px text-[0.625rem] font-medium tracking-wide text-(--s-ink-3) uppercase">
            {type}
        </span>
    );
}

export function WorkspacePreview() {
    const [activeId, setActiveId] = useState('archive');
    const [closedFolders, setClosedFolders] = useState<Set<string>>(() => new Set());
    const [scratchpadOpen, setScratchpadOpen] = useState(false);
    const active = fileById.get(activeId) ?? files[0];
    const activeFolder = folders.find((folder) => folder.id === active.folder);

    const open = (id: string) => {
        const file = fileById.get(id);

        if (!file) {
            return;
        }

        setActiveId(id);
        setClosedFolders((current) => {
            const next = new Set(current);
            next.delete(file.folder);

            return next;
        });
    };

    const toggleFolder = (id: string) => {
        setClosedFolders((current) => {
            const next = new Set(current);

            if (next.has(id)) {
                next.delete(id);
            } else {
                next.add(id);
            }

            return next;
        });
    };

    return (
        <section
            id="workspace"
            aria-labelledby="workspace-heading"
            className="scroll-mt-16 border-t border-(--s-line) px-5 py-24 sm:px-8 lg:py-32"
        >
            <div className="mx-auto max-w-[90rem]">
                <div className="grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-end">
                    <div>
                        <p className="studio-eyebrow">01 · The workspace</p>
                        <h2
                            id="workspace-heading"
                            className="mt-4 font-serif text-[2.5rem] leading-[1.02] text-balance sm:text-[3.25rem]"
                        >
                            Your whole World on one calm surface.
                        </h2>
                    </div>
                    <p className="max-w-[32rem] text-[0.9375rem] leading-relaxed text-(--s-ink-2) lg:justify-self-end">
                        This is a working model of Grimoire. Open a File from the tree, follow a{' '}
                        <span className="whitespace-nowrap">[[Wiki-link]]</span> in the prose, or pull up the World&apos;s Scratchpad.
                    </p>
                </div>

                <div className="mt-12 overflow-hidden rounded-xl border border-(--s-line-strong) bg-(--s-raised) shadow-[0_1px_0_var(--s-line),0_24px_60px_-30px_rgb(19_24_27/0.28)]">
                    <div className="flex h-12 items-center justify-between gap-3 border-b border-(--s-line) px-3 sm:px-4">
                        <div className="flex min-w-0 items-center gap-2 text-[0.8125rem]">
                            <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-[4px] bg-(--s-ink) font-serif text-sm text-(--s-surface)">
                                B
                            </span>
                            <span className="font-medium">Bastrecht</span>
                            <ChevronRight
                                aria-hidden="true"
                                className="size-3.5 shrink-0 text-(--s-ink-3) max-sm:hidden"
                            />
                            <span className="text-(--s-ink-3) max-sm:hidden">{activeFolder?.name}</span>
                            <ChevronRight
                                aria-hidden="true"
                                className="size-3.5 shrink-0 text-(--s-ink-3) max-sm:hidden"
                            />
                            <span className="truncate text-(--s-ink-2) max-sm:hidden">{active.name}</span>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                            <span className="hidden items-center gap-1 text-xs text-(--s-ink-3) sm:inline-flex">
                                <Check
                                    aria-hidden="true"
                                    className="size-3.5"
                                />
                                Saved
                            </span>
                            <button
                                type="button"
                                aria-pressed={scratchpadOpen}
                                aria-controls="studio-scratchpad"
                                onClick={() => setScratchpadOpen((value) => !value)}
                                className={cn(
                                    'inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors',
                                    scratchpadOpen
                                        ? 'border-(--s-accent) bg-(--s-accent-soft) text-(--s-accent)'
                                        : 'border-(--s-line-strong) text-(--s-ink-2) hover:text-(--s-ink)',
                                )}
                            >
                                <StickyNote
                                    aria-hidden="true"
                                    className="size-3.5"
                                />
                                Scratchpad
                            </button>
                        </div>
                    </div>

                    <div
                        className={cn('relative grid min-h-[34rem] md:grid-cols-[15.5rem_1fr]', scratchpadOpen && 'lg:grid-cols-[15.5rem_1fr_19rem]')}
                    >
                        <nav
                            aria-label="World tree"
                            className="hidden border-r border-(--s-line) bg-(--s-surface) p-2 md:block"
                        >
                            <p className="studio-eyebrow px-2 pt-2 pb-3">Files</p>
                            <ul className="flex flex-col gap-px text-[0.8125rem]">
                                {folders.map((folder) => {
                                    const isOpen = !closedFolders.has(folder.id);
                                    const children = files.filter((file) => file.folder === folder.id);

                                    return (
                                        <li key={folder.id}>
                                            <button
                                                type="button"
                                                aria-expanded={isOpen}
                                                onClick={() => toggleFolder(folder.id)}
                                                className="flex h-8 w-full items-center gap-1.5 rounded-md px-2 text-left text-(--s-ink-2) transition-colors hover:bg-(--s-line) hover:text-(--s-ink)"
                                            >
                                                <ChevronRight
                                                    aria-hidden="true"
                                                    className={cn('size-3.5 text-(--s-ink-3) transition-transform', isOpen && 'rotate-90')}
                                                />
                                                <Folder
                                                    aria-hidden="true"
                                                    className="size-3.5"
                                                />
                                                <span className="flex-1 font-medium">{folder.name}</span>
                                                <span className="text-xs text-(--s-ink-3) tabular-nums">{children.length}</span>
                                            </button>
                                            {isOpen ? (
                                                <ul className="ml-[1.1rem] flex flex-col gap-px border-l border-(--s-line) pl-1.5">
                                                    {children.map((file) => (
                                                        <li key={file.id}>
                                                            <button
                                                                type="button"
                                                                aria-current={file.id === active.id ? 'page' : undefined}
                                                                onClick={() => open(file.id)}
                                                                className={cn(
                                                                    'flex h-8 w-full items-center gap-2 rounded-md px-2 text-left transition-colors',
                                                                    file.id === active.id
                                                                        ? 'bg-(--s-accent-soft) text-(--s-accent)'
                                                                        : 'text-(--s-ink-2) hover:bg-(--s-line) hover:text-(--s-ink)',
                                                                )}
                                                            >
                                                                <FileText
                                                                    aria-hidden="true"
                                                                    className="size-3.5 shrink-0"
                                                                />
                                                                <span className="truncate">{file.name}</span>
                                                            </button>
                                                        </li>
                                                    ))}
                                                </ul>
                                            ) : null}
                                        </li>
                                    );
                                })}
                                <li>
                                    <div className="flex h-8 items-center gap-1.5 px-2 text-(--s-ink-3)">
                                        <ChevronRight
                                            aria-hidden="true"
                                            className="size-3.5 opacity-0"
                                        />
                                        <ImageIcon
                                            aria-hidden="true"
                                            className="size-3.5"
                                        />
                                        <span className="flex-1">Images</span>
                                        <span className="text-xs tabular-nums">1</span>
                                    </div>
                                </li>
                            </ul>
                        </nav>

                        <div className="min-w-0">
                            <div className="flex gap-1.5 overflow-x-auto border-b border-(--s-line) px-3 py-2 md:hidden">
                                {files.map((file) => (
                                    <button
                                        key={file.id}
                                        type="button"
                                        aria-current={file.id === active.id ? 'page' : undefined}
                                        onClick={() => open(file.id)}
                                        className={cn(
                                            'h-7 shrink-0 rounded-full border px-3 text-xs whitespace-nowrap',
                                            file.id === active.id
                                                ? 'border-(--s-accent) bg-(--s-accent-soft) text-(--s-accent)'
                                                : 'border-(--s-line) text-(--s-ink-2)',
                                        )}
                                    >
                                        {file.name}
                                    </button>
                                ))}
                            </div>

                            <div
                                aria-hidden="true"
                                className="flex items-center gap-0.5 border-b border-(--s-line) px-3 py-1.5 text-(--s-ink-3) sm:px-6"
                            >
                                {toolbar.map((Icon, index) => (
                                    <span
                                        key={index}
                                        className="inline-flex size-7 items-center justify-center rounded"
                                    >
                                        <Icon className="size-3.5" />
                                    </span>
                                ))}
                            </div>

                            <article
                                key={active.id}
                                aria-live="polite"
                                className="studio-file-in mx-auto max-w-[42rem] px-5 py-8 sm:px-10 sm:py-10"
                            >
                                <div className="flex flex-wrap items-center gap-2">
                                    <TypeTag type={active.type} />
                                    <span className="text-xs text-(--s-ink-3)">{active.edited}</span>
                                </div>
                                <h3 className="mt-3 font-serif text-[2rem] leading-tight sm:text-[2.5rem]">{active.name}</h3>
                                <div className="mt-5 flex flex-col gap-4 text-[0.9375rem] leading-[1.7] text-(--s-ink-2)">
                                    {active.blocks.map((block, index) => {
                                        if (block.kind === 'h') {
                                            return (
                                                <h4
                                                    key={index}
                                                    className="mt-2 font-serif text-xl text-(--s-ink)"
                                                >
                                                    {block.text}
                                                </h4>
                                            );
                                        }

                                        if (block.kind === 'image') {
                                            return (
                                                <figure key={index}>
                                                    <img
                                                        src={block.src}
                                                        alt="Inline image of the Alpine Archive"
                                                        loading="lazy"
                                                        className="aspect-[16/7] w-full rounded-md border border-(--s-line) object-cover"
                                                    />
                                                    <figcaption className="mt-1.5 text-xs text-(--s-ink-3)">{block.name}</figcaption>
                                                </figure>
                                            );
                                        }

                                        if (block.kind === 'list') {
                                            return (
                                                <ul
                                                    key={index}
                                                    className="flex list-disc flex-col gap-1.5 pl-5 marker:text-(--s-ink-3)"
                                                >
                                                    {block.items.map((item, itemIndex) => (
                                                        <li key={itemIndex}>
                                                            <Prose
                                                                parts={item}
                                                                onOpen={open}
                                                            />
                                                        </li>
                                                    ))}
                                                </ul>
                                            );
                                        }

                                        return (
                                            <p key={index}>
                                                <Prose
                                                    parts={block.parts}
                                                    onOpen={open}
                                                />
                                            </p>
                                        );
                                    })}
                                </div>
                            </article>
                        </div>

                        {scratchpadOpen ? (
                            <aside
                                id="studio-scratchpad"
                                aria-label="Scratchpad"
                                className="studio-file-in absolute inset-y-0 right-0 flex w-[min(20rem,88%)] flex-col border-l border-(--s-line-strong) bg-(--s-raised) shadow-[-24px_0_48px_-32px_rgb(19_24_27/0.35)] lg:static lg:w-auto lg:border-(--s-line) lg:bg-(--s-surface) lg:shadow-none"
                            >
                                <div className="flex h-11 items-center justify-between border-b border-(--s-line) px-4">
                                    <span className="inline-flex items-center gap-2 text-[0.8125rem] font-medium">
                                        <StickyNote
                                            aria-hidden="true"
                                            className="size-3.5 text-(--s-accent)"
                                        />
                                        Scratchpad
                                    </span>
                                    <button
                                        type="button"
                                        aria-label="Close Scratchpad"
                                        onClick={() => setScratchpadOpen(false)}
                                        className="inline-flex size-7 items-center justify-center rounded-md text-(--s-ink-3) hover:text-(--s-ink)"
                                    >
                                        <X className="size-4" />
                                    </button>
                                </div>
                                <label
                                    htmlFor="studio-scratchpad-text"
                                    className="sr-only"
                                >
                                    Scratchpad note
                                </label>
                                <textarea
                                    id="studio-scratchpad-text"
                                    defaultValue={
                                        'Does Osk know about the sealed charter?\n\nSnow closes Kessel Pass in Firstfrost. Check the timing against the pilgrimage.\n\nName for the lamp-keepers? Something older than the Order.'
                                    }
                                    className="studio-focus flex-1 resize-none bg-transparent px-4 py-4 text-[0.875rem] leading-relaxed text-(--s-ink-2) outline-none"
                                />
                                <p className="border-t border-(--s-line) px-4 py-2.5 text-xs text-(--s-ink-3)">
                                    One Scratchpad per World, for notes that have no home yet.
                                </p>
                            </aside>
                        ) : null}
                    </div>
                </div>
            </div>
        </section>
    );
}
