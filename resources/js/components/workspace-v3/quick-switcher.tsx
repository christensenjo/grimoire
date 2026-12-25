import { Dialog } from '@base-ui/react/dialog';
import { CornerDownLeft, Folder, Maximize2, Moon, NotebookPen, Search } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';

import { useAppearance } from '@/hooks/use-appearance';
import { cn } from '@/lib/utils';

import { useStudio } from './studio-context';
import { Kbd } from './studio-controls';
import { folderPath, fuzzyMatch, modKey } from './studio-lib';
import { TemplateGlyph } from './template-glyph';
import { type TemplateSlug } from './types';

type ResultKind = 'File' | 'Folder' | 'Template' | 'Action';

interface Result {
    key: string;
    kind: ResultKind;
    label: string;
    detail: string;
    icon: React.ReactNode;
    indices: number[];
    score: number;
    run: () => void;
}

const GROUP_ORDER: ResultKind[] = ['File', 'Folder', 'Template', 'Action'];
const GROUP_TITLES: Record<ResultKind, string> = { File: 'Files', Folder: 'Folders', Template: 'Templates', Action: 'Actions' };
const GROUP_LIMITS: Record<ResultKind, number> = { File: 8, Folder: 4, Template: 6, Action: 4 };

function Label({ text, indices }: { text: string; indices: number[] }) {
    if (indices.length === 0) {
        return <>{text}</>;
    }

    const hits = new Set(indices);

    return (
        <>
            {text.split('').map((character, index) => (
                <span
                    key={index}
                    className={hits.has(index) ? 'text-(--st-accent-text)' : undefined}
                >
                    {character}
                </span>
            ))}
        </>
    );
}

function useResults(query: string, close: () => void): Result[] {
    const studio = useStudio();
    const { isDark, updateAppearance } = useAppearance();
    const {
        world,
        files,
        templates,
        recentFileIds,
        actions,
        revealFolder,
        setTemplateFilter,
        setExplorerOpen,
        setScratchpadOpen,
        toggleFocusMode,
        templateFor,
    } = studio;

    return useMemo(() => {
        const isSearching = query.trim() !== '';
        const candidates: Omit<Result, 'indices' | 'score'>[] = [];
        const done = (action: () => void) => () => {
            close();
            action();
        };
        const fileIds = isSearching
            ? files.map((file) => file.id)
            : recentFileIds.length > 0
              ? recentFileIds
              : files.slice(0, 6).map((file) => file.id);

        for (const id of fileIds) {
            const file = files.find((candidate) => candidate.id === id);

            if (!file) {
                continue;
            }

            const template = templateFor(file.templateSlug);
            candidates.push({
                key: `file-${file.id}`,
                kind: 'File',
                label: file.name || 'Untitled',
                detail:
                    folderPath(world.folders, file.folderId)
                        .map((folder) => folder.name)
                        .join(' / ') || world.name,
                icon: template ? <TemplateGlyph slug={template.slug} /> : <span className="size-1 rounded-full bg-current" />,
                run: done(() => actions.openFile(file.id)),
            });
        }

        if (isSearching) {
            for (const folder of world.folders) {
                candidates.push({
                    key: `folder-${folder.id}`,
                    kind: 'Folder',
                    label: folder.name,
                    detail: `${files.filter((file) => file.folderId === folder.id).length} Files`,
                    icon: <Folder className="size-3.5 stroke-[1.5]" />,
                    run: done(() => revealFolder(folder.id)),
                });
            }
        }

        for (const template of templates) {
            const count = files.filter((file) => file.templateSlug === template.slug).length;

            if (count === 0) {
                continue;
            }

            candidates.push({
                key: `template-${template.slug}`,
                kind: 'Template',
                label: template.name,
                detail: `Show ${count} ${count === 1 ? 'File' : 'Files'} in the Explorer`,
                icon: <TemplateGlyph slug={template.slug as TemplateSlug} />,
                run: done(() => {
                    setTemplateFilter(template.slug);
                    setExplorerOpen(true);
                }),
            });
        }

        candidates.push(
            {
                key: 'action-scratchpad',
                kind: 'Action',
                label: 'Open Scratchpad',
                detail: `${modKey} J`,
                icon: <NotebookPen className="size-3.5 stroke-[1.5]" />,
                run: done(() => setScratchpadOpen(true)),
            },
            {
                key: 'action-focus',
                kind: 'Action',
                label: 'Toggle Focus Mode',
                detail: `${modKey} .`,
                icon: <Maximize2 className="size-3.5 stroke-[1.5]" />,
                run: done(toggleFocusMode),
            },
            {
                key: 'action-theme',
                kind: 'Action',
                label: isDark ? 'Switch to Day' : 'Switch to Night',
                detail: 'Appearance',
                icon: <Moon className="size-3.5 stroke-[1.5]" />,
                run: done(() => updateAppearance(isDark ? 'light' : 'dark')),
            },
        );

        const scored: Result[] = [];

        for (const candidate of candidates) {
            const match = fuzzyMatch(query, candidate.label);

            if (match) {
                scored.push({ ...candidate, indices: match.indices, score: match.score });
            }
        }

        return GROUP_ORDER.flatMap((kind) =>
            scored
                .filter((result) => result.kind === kind)
                .sort((a, b) => (isSearching ? b.score - a.score : 0))
                .slice(0, GROUP_LIMITS[kind]),
        );
    }, [
        actions,
        close,
        files,
        isDark,
        query,
        recentFileIds,
        revealFolder,
        setExplorerOpen,
        setScratchpadOpen,
        setTemplateFilter,
        templateFor,
        templates,
        toggleFocusMode,
        updateAppearance,
        world.folders,
    ]);
}

function SwitcherBody({ onClose }: { onClose: () => void }) {
    const [query, setQuery] = useState('');
    const [activeIndex, setActiveIndex] = useState(0);
    const results = useResults(query, onClose);
    const safeIndex = Math.min(activeIndex, Math.max(0, results.length - 1));
    const activeResult = results[safeIndex];

    const move = (delta: number) => {
        if (results.length === 0) {
            return;
        }

        const next = (safeIndex + delta + results.length) % results.length;
        setActiveIndex(next);
        document.getElementById(`switcher-${results[next].key}`)?.scrollIntoView({ block: 'nearest' });
    };

    return (
        <>
            <div className="flex items-center gap-3 border-b border-(--st-hairline) px-4">
                <Search
                    className="size-4 shrink-0 stroke-[1.5] text-(--st-ink-muted)"
                    aria-hidden="true"
                />
                <input
                    autoFocus
                    value={query}
                    onChange={(event) => {
                        setQuery(event.target.value);
                        setActiveIndex(0);
                    }}
                    onKeyDown={(event) => {
                        if (event.key === 'ArrowDown' || (event.key === 'n' && event.ctrlKey)) {
                            event.preventDefault();
                            move(1);
                        } else if (event.key === 'ArrowUp' || (event.key === 'p' && event.ctrlKey)) {
                            event.preventDefault();
                            move(-1);
                        } else if (event.key === 'Enter' && activeResult) {
                            event.preventDefault();
                            activeResult.run();
                        }
                    }}
                    placeholder="Jump to a File, Folder, or Template…"
                    aria-label="Search Files, Folders, and Templates"
                    role="combobox"
                    aria-expanded="true"
                    aria-controls="studio-switcher-results"
                    aria-activedescendant={activeResult ? `switcher-${activeResult.key}` : undefined}
                    className="h-13 min-w-0 flex-1 bg-transparent text-[15px] text-(--st-ink) outline-none placeholder:text-(--st-ink-muted)"
                />
                <Kbd>Esc</Kbd>
            </div>

            <div
                id="studio-switcher-results"
                role="listbox"
                aria-label="Results"
                className="studio-scroll max-h-[min(60vh,420px)] overflow-y-auto p-1.5"
            >
                {results.length === 0 ? <p className="px-3 py-8 text-center text-[13px] text-(--st-ink-muted)">Nothing matches “{query}”.</p> : null}
                {GROUP_ORDER.map((kind) => {
                    const group = results.filter((result) => result.kind === kind);

                    if (group.length === 0) {
                        return null;
                    }

                    return (
                        <div
                            key={kind}
                            role="group"
                            aria-label={GROUP_TITLES[kind]}
                            className="pb-1"
                        >
                            <p className="px-2.5 pt-2 pb-1 text-[10.5px] font-medium tracking-[0.14em] text-(--st-ink-muted) uppercase">
                                {kind === 'File' && query.trim() === '' ? 'Recent Files' : GROUP_TITLES[kind]}
                            </p>
                            {group.map((result) => {
                                const isActive = result === activeResult;

                                return (
                                    <div
                                        key={result.key}
                                        id={`switcher-${result.key}`}
                                        role="option"
                                        aria-selected={isActive}
                                        onMouseMove={() => setActiveIndex(results.indexOf(result))}
                                        onClick={result.run}
                                        className={cn(
                                            'flex h-9 cursor-pointer items-center gap-3 rounded-md px-2.5 text-[14px]',
                                            isActive ? 'bg-(--st-accent-soft) text-(--st-ink)' : 'text-(--st-ink-soft)',
                                        )}
                                    >
                                        <span
                                            className={cn(
                                                'flex size-4 shrink-0 items-center justify-center',
                                                isActive ? 'text-(--st-accent-text)' : 'text-(--st-ink-muted)',
                                            )}
                                            aria-hidden="true"
                                        >
                                            {result.icon}
                                        </span>
                                        <span className="truncate">
                                            <Label
                                                text={result.label}
                                                indices={result.indices}
                                            />
                                        </span>
                                        <span className="ml-auto truncate pl-3 text-[12px] text-(--st-ink-muted)">{result.detail}</span>
                                        {isActive ? (
                                            <CornerDownLeft
                                                className="size-3.5 shrink-0 stroke-[1.5] text-(--st-ink-muted)"
                                                aria-hidden="true"
                                            />
                                        ) : null}
                                    </div>
                                );
                            })}
                        </div>
                    );
                })}
            </div>

            <div className="flex items-center gap-4 border-t border-(--st-hairline) px-4 py-2 text-[11.5px] text-(--st-ink-muted)">
                <span className="flex items-center gap-1.5">
                    <Kbd>↑</Kbd>
                    <Kbd>↓</Kbd> move
                </span>
                <span className="flex items-center gap-1.5">
                    <Kbd>↵</Kbd> open
                </span>
                <span className="ml-auto hidden sm:inline">Search runs across this World only</span>
            </div>
        </>
    );
}

/** Cmd/Ctrl+K: one fuzzy list across Files, Folders, Templates, and a few shell actions. */
export function QuickSwitcher() {
    const { switcherOpen, setSwitcherOpen } = useStudio();
    const close = useCallback(() => setSwitcherOpen(false), [setSwitcherOpen]);

    return (
        <Dialog.Root
            open={switcherOpen}
            onOpenChange={setSwitcherOpen}
        >
            <Dialog.Portal>
                <Dialog.Backdrop className="fixed inset-0 z-50 bg-(--st-scrim) transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0" />
                <Dialog.Popup
                    aria-label="Quick Switcher"
                    className="studio-overlay fixed top-[12vh] left-1/2 z-50 w-[min(640px,calc(100vw-1.5rem))] -translate-x-1/2 overflow-hidden rounded-xl border border-(--st-hairline-strong) bg-(--st-raised) font-sans text-(--st-ink) shadow-(--st-shadow) transition-[opacity,scale] duration-150 outline-none data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0"
                >
                    <Dialog.Title className="sr-only">Quick Switcher</Dialog.Title>
                    {switcherOpen ? <SwitcherBody onClose={close} /> : null}
                </Dialog.Popup>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
