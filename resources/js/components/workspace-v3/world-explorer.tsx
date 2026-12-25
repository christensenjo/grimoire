import { ChevronRight, FilePlus2, FolderPlus, ImageIcon, NotebookPen, Search, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

import { cn } from '@/lib/utils';

import { useStudio } from './studio-context';
import { Kbd, RailLabel, StudioIconButton } from './studio-controls';
import { folderPath, fuzzyMatch, modKey } from './studio-lib';
import { TemplateGlyph } from './template-glyph';
import { type StudioFile, type StudioFolder } from './types';

const INDENT_REM = 0.875;

const rowClass =
    'group/row relative flex h-7 w-full min-w-0 items-center gap-1.5 rounded-[5px] pr-2 text-left text-[13.5px] outline-none transition-colors hover:bg-(--st-hover) focus-visible:bg-(--st-hover) focus-visible:ring-1 focus-visible:ring-(--st-accent-line)';

interface VisibleTree {
    foldersByParent: Map<number | null, StudioFolder[]>;
    filesByFolder: Map<number | null, StudioFile[]>;
    matchCount: number;
    isFiltering: boolean;
}

function byName<T extends { name: string }>(a: T, b: T) {
    return a.name.localeCompare(b.name);
}

/** Groups the World into parent → children maps, pruned to the filter when one is active. */
function useVisibleTree(): VisibleTree {
    const { world, files, filter, templateFilter } = useStudio();

    return useMemo(() => {
        const isFiltering = filter.trim() !== '' || templateFilter !== null;
        const matchingFiles = files.filter(
            (file) =>
                (templateFilter === null || file.templateSlug === templateFilter) && (filter.trim() === '' || fuzzyMatch(filter, file.name) !== null),
        );
        const visibleFolderIds = new Set<number>();

        if (isFiltering) {
            for (const file of matchingFiles) {
                folderPath(world.folders, file.folderId).forEach((folder) => visibleFolderIds.add(folder.id));
            }
        }

        const foldersByParent = new Map<number | null, StudioFolder[]>();
        const filesByFolder = new Map<number | null, StudioFile[]>();

        // The default images Folder is infrastructure, not writing, so it sinks below the writer's own Folders.
        const sortedFolders = [...world.folders].sort(
            (a, b) => Number(a.isImagesFolder ?? false) - Number(b.isImagesFolder ?? false) || byName(a, b),
        );

        for (const folder of sortedFolders) {
            if (isFiltering && !visibleFolderIds.has(folder.id)) {
                continue;
            }

            foldersByParent.set(folder.parentId, [...(foldersByParent.get(folder.parentId) ?? []), folder]);
        }

        for (const file of [...matchingFiles].sort(byName)) {
            filesByFolder.set(file.folderId, [...(filesByFolder.get(file.folderId) ?? []), file]);
        }

        return { foldersByParent, filesByFolder, matchCount: matchingFiles.length, isFiltering };
    }, [files, filter, templateFilter, world.folders]);
}

function HighlightedName({ name, query }: { name: string; query: string }) {
    const match = query.trim() === '' ? null : fuzzyMatch(query, name);

    if (!match || match.indices.length === 0) {
        return <>{name || 'Untitled'}</>;
    }

    const hits = new Set(match.indices);

    return (
        <>
            {name.split('').map((character, index) =>
                hits.has(index) ? (
                    <mark
                        key={index}
                        className="bg-transparent text-(--st-accent-text) underline decoration-(--st-accent-line) underline-offset-2"
                    >
                        {character}
                    </mark>
                ) : (
                    <span key={index}>{character}</span>
                ),
            )}
        </>
    );
}

function FileRow({ file, depth }: { file: StudioFile; depth: number }) {
    const { activeFile, actions, filter, templateFor } = useStudio();
    const isActive = activeFile?.id === file.id;
    const template = templateFor(file.templateSlug);

    return (
        <button
            type="button"
            data-tree-row=""
            onClick={() => actions.openFile(file.id)}
            aria-current={isActive ? 'page' : undefined}
            title={template ? `${file.name} · ${template.name}` : file.name}
            className={cn(rowClass, isActive ? 'bg-(--st-accent-soft) text-(--st-ink)' : 'text-(--st-ink-soft)')}
            style={{ paddingLeft: `${depth * INDENT_REM + 1.375}rem` }}
        >
            {isActive ? (
                <span
                    aria-hidden="true"
                    className="absolute inset-y-1 left-0 w-px bg-(--st-accent-text)"
                />
            ) : null}
            {template ? (
                <TemplateGlyph
                    slug={template.slug}
                    className={cn(isActive ? 'text-(--st-accent-text)' : 'text-(--st-ink-muted)')}
                />
            ) : (
                <span
                    aria-hidden="true"
                    className="flex size-3.5 shrink-0 items-center justify-center"
                >
                    <span className="size-1 rounded-full bg-(--st-hairline-strong)" />
                </span>
            )}
            <span className="truncate">
                <HighlightedName
                    name={file.name}
                    query={filter}
                />
            </span>
        </button>
    );
}

function FolderBranch({ folder, depth, tree }: { folder: StudioFolder; depth: number; tree: VisibleTree }) {
    const { expandedFolderIds, toggleFolder, revealedFolderId, actions } = useStudio();
    const [isRenaming, setIsRenaming] = useState(false);
    const rowRef = useRef<HTMLButtonElement>(null);
    const isExpanded = tree.isFiltering || expandedFolderIds.has(folder.id);
    const childFolders = tree.foldersByParent.get(folder.id) ?? [];
    const childFiles = tree.filesByFolder.get(folder.id) ?? [];

    useEffect(() => {
        if (revealedFolderId === folder.id) {
            rowRef.current?.scrollIntoView({ block: 'nearest' });
            rowRef.current?.focus();
        }
    }, [folder.id, revealedFolderId]);

    // A brand-new Folder starts in rename mode so it never lingers as "Untitled Folder".
    useEffect(() => {
        if (folder.name === 'Untitled Folder' && revealedFolderId === folder.id) {
            setIsRenaming(true);
        }
    }, [folder.id, folder.name, revealedFolderId]);

    return (
        <div>
            {isRenaming ? (
                <div
                    className="flex h-7 items-center gap-1.5 pr-2"
                    style={{ paddingLeft: `${depth * INDENT_REM + 0.25}rem` }}
                >
                    <ChevronRight
                        className="size-3.5 shrink-0 rotate-90 text-(--st-ink-muted)"
                        aria-hidden="true"
                    />
                    <input
                        autoFocus
                        defaultValue={folder.name}
                        aria-label="Folder name"
                        onFocus={(event) => event.currentTarget.select()}
                        onBlur={(event) => {
                            actions.renameFolder(folder.id, event.currentTarget.value.trim() || folder.name);
                            setIsRenaming(false);
                        }}
                        onKeyDown={(event) => {
                            if (event.key === 'Enter' || event.key === 'Escape') {
                                event.currentTarget.blur();
                            }
                        }}
                        className="h-6 min-w-0 flex-1 rounded-[4px] border border-(--st-accent-line) bg-(--st-raised) px-1.5 text-[13.5px] text-(--st-ink) outline-none"
                    />
                </div>
            ) : (
                <button
                    ref={rowRef}
                    type="button"
                    data-tree-row=""
                    data-folder-id={folder.id}
                    aria-expanded={isExpanded}
                    onClick={() => toggleFolder(folder.id)}
                    onDoubleClick={() => setIsRenaming(true)}
                    className={cn(rowClass, 'font-medium text-(--st-ink)')}
                    style={{ paddingLeft: `${depth * INDENT_REM + 0.25}rem` }}
                >
                    <ChevronRight
                        className={cn('size-3.5 shrink-0 text-(--st-ink-muted) transition-transform duration-150', isExpanded && 'rotate-90')}
                        aria-hidden="true"
                    />
                    {folder.isImagesFolder ? (
                        <ImageIcon
                            className="size-3.5 shrink-0 stroke-[1.25] text-(--st-ink-muted)"
                            aria-hidden="true"
                        />
                    ) : null}
                    <span className="truncate">
                        <HighlightedName
                            name={folder.name}
                            query=""
                        />
                    </span>
                    <span className="ml-auto pl-2 text-[11px] font-normal text-(--st-ink-muted) tabular-nums opacity-0 transition-opacity group-hover/row:opacity-100">
                        {childFiles.length || ''}
                    </span>
                </button>
            )}
            {isExpanded ? (
                <div className="relative">
                    {/* The hairline guide that draws the hierarchy. */}
                    <span
                        aria-hidden="true"
                        className="absolute top-0 bottom-1 w-px bg-(--st-hairline)"
                        style={{ left: `${depth * INDENT_REM + 0.68}rem` }}
                    />
                    <TreeLevel
                        parentId={folder.id}
                        depth={depth + 1}
                        tree={tree}
                    />
                    {childFolders.length === 0 && childFiles.length === 0 && !tree.isFiltering ? (
                        <p
                            className="py-1 text-xs text-(--st-ink-muted) italic"
                            style={{ paddingLeft: `${(depth + 1) * INDENT_REM + 1.375}rem` }}
                        >
                            {folder.isImagesFolder ? 'Images you add to Files land here' : 'Empty Folder'}
                        </p>
                    ) : null}
                </div>
            ) : null}
        </div>
    );
}

function TreeLevel({ parentId, depth, tree }: { parentId: number | null; depth: number; tree: VisibleTree }) {
    return (
        <>
            {(tree.foldersByParent.get(parentId) ?? []).map((folder) => (
                <FolderBranch
                    key={folder.id}
                    folder={folder}
                    depth={depth}
                    tree={tree}
                />
            ))}
            {(tree.filesByFolder.get(parentId) ?? []).map((file) => (
                <FileRow
                    key={file.id}
                    file={file}
                    depth={depth}
                />
            ))}
        </>
    );
}

/** Arrow keys walk the visible rows; Left and Right fold and unfold Folders. */
function handleTreeKeyDown(event: React.KeyboardEvent<HTMLElement>, toggleFolder: (id: number, expanded?: boolean) => void) {
    const rows = [...event.currentTarget.querySelectorAll<HTMLElement>('[data-tree-row]')];
    const index = rows.indexOf(document.activeElement as HTMLElement);

    if (index === -1) {
        return;
    }

    const folderId = rows[index].dataset.folderId;

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        rows[Math.min(rows.length - 1, Math.max(0, index + (event.key === 'ArrowDown' ? 1 : -1)))]?.focus();
    } else if ((event.key === 'ArrowRight' || event.key === 'ArrowLeft') && folderId) {
        event.preventDefault();
        toggleFolder(Number(folderId), event.key === 'ArrowRight');
    }
}

function TemplateFilterChips() {
    const { templates, files, templateFilter, setTemplateFilter } = useStudio();
    const used = templates.filter((template) => files.some((file) => file.templateSlug === template.slug));

    return (
        <div
            className="flex flex-wrap gap-1"
            role="group"
            aria-label="Filter by Template"
        >
            {used.map((template) => {
                const isOn = templateFilter === template.slug;

                return (
                    <button
                        key={template.slug}
                        type="button"
                        aria-pressed={isOn}
                        onClick={() => setTemplateFilter(isOn ? null : template.slug)}
                        title={`Only ${template.name} Files`}
                        className="inline-flex h-6 items-center gap-1 rounded-full border border-(--st-hairline) px-2 text-[11px] text-(--st-ink-muted) transition-colors outline-none hover:border-(--st-hairline-strong) hover:text-(--st-ink) focus-visible:ring-1 focus-visible:ring-(--st-accent-line) aria-pressed:border-(--st-accent-line) aria-pressed:bg-(--st-accent-soft) aria-pressed:text-(--st-accent-text)"
                    >
                        <TemplateGlyph
                            slug={template.slug}
                            className="size-3"
                        />
                        {template.name}
                    </button>
                );
            })}
        </div>
    );
}

export function WorldExplorer() {
    const {
        world,
        files,
        activeFile,
        actions,
        filter,
        setFilter,
        setTemplateFilter,
        toggleFolder,
        revealFolder,
        requestTitleFocus,
        scratchpad,
        scratchpadOpen,
        setScratchpadOpen,
    } = useStudio();
    const tree = useVisibleTree();
    const filterRef = useRef<HTMLInputElement>(null);
    // New things go where you are working: the active File's Folder, else the World root.
    const targetFolderId = activeFile?.folderId ?? null;
    const targetFolderName = targetFolderId === null ? world.name : world.folders.find((folder) => folder.id === targetFolderId)?.name;

    // "/" focuses the filter from anywhere outside a text field, like most keyboard-first tools.
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            const target = event.target as HTMLElement;

            if (event.key !== '/' || target.isContentEditable || ['INPUT', 'TEXTAREA'].includes(target.tagName)) {
                return;
            }

            event.preventDefault();
            filterRef.current?.focus();
        };

        window.addEventListener('keydown', handleKeyDown);

        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    return (
        <div className="flex h-full min-h-0 flex-col">
            <div className="grid gap-3 px-3 pt-4 pb-3">
                <div className="flex items-center justify-between gap-2 pl-1">
                    <RailLabel>World Explorer</RailLabel>
                    <div className="-mr-1 flex items-center">
                        <StudioIconButton
                            label={`New File in ${targetFolderName}`}
                            className="size-7"
                            onClick={() => {
                                const id = actions.createFile(targetFolderId);
                                requestTitleFocus(id);
                            }}
                        >
                            <FilePlus2 />
                        </StudioIconButton>
                        <StudioIconButton
                            label={`New Folder in ${targetFolderName}`}
                            className="size-7"
                            onClick={() => revealFolder(actions.createFolder(targetFolderId))}
                        >
                            <FolderPlus />
                        </StudioIconButton>
                    </div>
                </div>
                <label className="relative flex items-center">
                    <span className="sr-only">Filter Files</span>
                    <Search
                        className="pointer-events-none absolute left-2.5 size-3.5 stroke-[1.5] text-(--st-ink-muted)"
                        aria-hidden="true"
                    />
                    <input
                        ref={filterRef}
                        value={filter}
                        onChange={(event) => setFilter(event.target.value)}
                        onKeyDown={(event) => {
                            if (event.key === 'Escape') {
                                setFilter('');
                                event.currentTarget.blur();
                            }
                        }}
                        placeholder="Filter Files"
                        className="h-8 w-full rounded-md border border-(--st-hairline) bg-(--st-raised) pr-8 pl-8 text-[13px] text-(--st-ink) transition-colors outline-none placeholder:text-(--st-ink-muted) hover:border-(--st-hairline-strong) focus:border-(--st-accent-line)"
                    />
                    {filter ? (
                        <button
                            type="button"
                            aria-label="Clear filter"
                            onClick={() => setFilter('')}
                            className="absolute right-1.5 inline-flex size-5 items-center justify-center rounded text-(--st-ink-muted) hover:text-(--st-ink)"
                        >
                            <X
                                className="size-3.5"
                                aria-hidden="true"
                            />
                        </button>
                    ) : (
                        <Kbd className="pointer-events-none absolute right-2">/</Kbd>
                    )}
                </label>
                <TemplateFilterChips />
            </div>

            {scratchpad ? (
                <div className="border-y border-(--st-hairline) px-3 py-1.5">
                    <button
                        type="button"
                        onClick={() => setScratchpadOpen(!scratchpadOpen)}
                        aria-pressed={scratchpadOpen}
                        className={cn(rowClass, 'pl-1.5 text-(--st-ink-soft) aria-pressed:text-(--st-accent-text)')}
                    >
                        <NotebookPen
                            className="size-3.5 shrink-0 stroke-[1.5]"
                            aria-hidden="true"
                        />
                        <span className="truncate">Scratchpad</span>
                        <Kbd className="ml-auto">{modKey} J</Kbd>
                    </button>
                </div>
            ) : null}

            <nav
                className="studio-scroll min-h-0 flex-1 overflow-y-auto px-3 pt-2 pb-6"
                aria-label={`${world.name} Files`}
                onKeyDown={(event) => handleTreeKeyDown(event, toggleFolder)}
            >
                {tree.isFiltering ? (
                    <p
                        className="flex items-center justify-between px-1 pb-2 text-[11px] text-(--st-ink-muted)"
                        aria-live="polite"
                    >
                        <span>
                            {tree.matchCount} of {files.length} Files
                        </span>
                        <button
                            type="button"
                            className="underline-offset-2 hover:text-(--st-ink) hover:underline"
                            onClick={() => {
                                setFilter('');
                                setTemplateFilter(null);
                            }}
                        >
                            Clear
                        </button>
                    </p>
                ) : null}
                <TreeLevel
                    parentId={null}
                    depth={0}
                    tree={tree}
                />
                {tree.isFiltering && tree.matchCount === 0 ? (
                    <p className="px-1 py-4 text-[13px] text-(--st-ink-muted)">No Files match. Try fewer letters.</p>
                ) : null}
            </nav>
        </div>
    );
}
