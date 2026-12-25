import { createContext, use, useMemo, useReducer, type PropsWithChildren } from 'react';

import { atlasKindOf, layoutFiles, layoutGhosts, type AtlasNodePosition, type AtlasPoint } from './layout';
import type {
    AtlasKind,
    GhostMention,
    LoomFile,
    LoomFolder,
    LoomTemplate,
    LoomWorld,
    ScratchpadFragment,
    TemplateSlug,
    WikiLink,
    WorldLoomSeed,
} from './types';
import { deriveGhostMentions, deriveWikiLinks, removeScratchpadFragment, resolveGhostInContent, slugify, splitScratchpad } from './wiki-links';

export type AtlasSelection = { kind: 'file'; fileId: number } | { kind: 'ghost'; key: string } | null;
export type LoomPanel = 'peek' | 'triage';

export interface NewFileInput {
    name: string;
    folderId: number | null;
    templateSlug: TemplateSlug | null;
    content: string;
}

export interface CreationReceipt {
    fileId: number;
    name: string;
    linkCount: number;
    resolvedMentionCount: number;
    origin: 'ghost' | 'scratchpad';
}

interface LoomState {
    world: LoomWorld;
    folders: LoomFolder[];
    templates: LoomTemplate[];
    files: LoomFile[];
    selection: AtlasSelection;
    kindFilter: AtlasKind[];
    highlightOrphans: boolean;
    showGhosts: boolean;
    panel: LoomPanel;
    freshFileId: number | null;
    receipt: CreationReceipt | null;
    /** Files a Scratchpad fragment will link to, lit in the atlas before promotion. */
    previewFileIds: number[];
}

type LoomAction =
    | { type: 'select'; selection: AtlasSelection }
    | { type: 'toggleKind'; kind: AtlasKind }
    | { type: 'clearKinds' }
    | { type: 'setHighlightOrphans'; value: boolean }
    | { type: 'setShowGhosts'; value: boolean }
    | { type: 'setPanel'; panel: LoomPanel }
    | { type: 'setPreview'; fileIds: number[] }
    | { type: 'createFile'; input: NewFileInput; origin: CreationReceipt['origin']; fragmentIndex?: number };

function createFile(state: LoomState, input: NewFileInput, origin: CreationReceipt['origin'], fragmentIndex?: number): LoomState {
    const id = Math.max(0, ...state.files.map((file) => file.id)) + 1;
    let resolvedMentionCount = 0;

    const files = state.files.map((file) => {
        let content = file.content;

        if (file.isScratchpad && fragmentIndex !== undefined) {
            content = removeScratchpadFragment(content, fragmentIndex);
        }

        const resolved = resolveGhostInContent(content, input.name, id);

        if (resolved !== content && !file.isScratchpad) {
            resolvedMentionCount++;
        }

        return resolved === file.content ? file : { ...file, content: resolved };
    });

    const usedSlugs = new Set(files.map((file) => file.slug));
    let slug = slugify(input.name);

    for (let suffix = 2; usedSlugs.has(slug); suffix++) {
        slug = `${slugify(input.name)}-${suffix}`;
    }

    const newFile: LoomFile = {
        id,
        slug,
        name: input.name,
        folderId: input.folderId,
        content: input.content,
        isScratchpad: false,
        template: state.templates.find((template) => template.slug === input.templateSlug) ?? null,
        updatedAt: new Date().toISOString(),
    };
    const nextFiles = [...files, newFile];
    const linkCount = deriveWikiLinks(nextFiles).filter((link) => link.sourceFileId === id || link.targetFileId === id).length;

    return {
        ...state,
        files: nextFiles,
        selection: { kind: 'file', fileId: id },
        freshFileId: id,
        highlightOrphans: false,
        kindFilter: state.kindFilter.length > 0 && !state.kindFilter.includes(atlasKindOf(newFile)) ? [] : state.kindFilter,
        receipt: { fileId: id, name: input.name, linkCount, resolvedMentionCount, origin },
        previewFileIds: [],
    };
}

function reducer(state: LoomState, action: LoomAction): LoomState {
    switch (action.type) {
        case 'select':
            return { ...state, selection: action.selection, panel: action.selection === null ? state.panel : 'peek' };
        case 'toggleKind':
            return {
                ...state,
                kindFilter: state.kindFilter.includes(action.kind)
                    ? state.kindFilter.filter((kind) => kind !== action.kind)
                    : [...state.kindFilter, action.kind],
            };
        case 'clearKinds':
            return { ...state, kindFilter: [] };
        case 'setHighlightOrphans':
            return { ...state, highlightOrphans: action.value };
        case 'setShowGhosts':
            return { ...state, showGhosts: action.value, selection: !action.value && state.selection?.kind === 'ghost' ? null : state.selection };
        case 'setPanel':
            return { ...state, panel: action.panel };
        case 'setPreview':
            return action.fileIds.join() === state.previewFileIds.join() ? state : { ...state, previewFileIds: action.fileIds };
        case 'createFile':
            return createFile(state, action.input, action.origin, action.fragmentIndex);
    }
}

export interface WorldLoomDerived {
    atlasFiles: LoomFile[];
    fileById: Map<number, LoomFile>;
    links: WikiLink[];
    ghosts: GhostMention[];
    neighborsById: Map<number, Set<number>>;
    orphanIds: Set<number>;
    positions: Map<number, AtlasNodePosition>;
    ghostPositions: Map<string, AtlasPoint>;
    fragments: ScratchpadFragment[];
    countsByKind: Map<AtlasKind, number>;
}

interface WorldLoomContextValue {
    state: LoomState;
    derived: WorldLoomDerived;
    actions: {
        select: (selection: AtlasSelection) => void;
        toggleKind: (kind: AtlasKind) => void;
        clearKinds: () => void;
        setHighlightOrphans: (value: boolean) => void;
        setShowGhosts: (value: boolean) => void;
        setPanel: (panel: LoomPanel) => void;
        setPreview: (fileIds: number[]) => void;
        createFileFromGhost: (ghost: GhostMention, templateSlug: TemplateSlug | null, folderId: number | null) => void;
        promoteFragment: (fragmentIndex: number, input: NewFileInput) => void;
    };
}

const WorldLoomContext = createContext<WorldLoomContextValue | null>(null);

function derive(state: LoomState): WorldLoomDerived {
    const atlasFiles = state.files.filter((file) => !file.isScratchpad);
    const links = deriveWikiLinks(atlasFiles);
    const ghosts = deriveGhostMentions(atlasFiles);
    const neighborsById = new Map<number, Set<number>>(atlasFiles.map((file) => [file.id, new Set<number>()]));

    for (const link of links) {
        neighborsById.get(link.sourceFileId)?.add(link.targetFileId);
        neighborsById.get(link.targetFileId)?.add(link.sourceFileId);
    }

    const degreeById = new Map([...neighborsById].map(([id, neighbors]) => [id, neighbors.size]));
    const positions = layoutFiles(atlasFiles, degreeById);
    const countsByKind = new Map<AtlasKind, number>();

    for (const file of atlasFiles) {
        countsByKind.set(atlasKindOf(file), (countsByKind.get(atlasKindOf(file)) ?? 0) + 1);
    }

    const scratchpad = state.files.find((file) => file.isScratchpad);
    const ghostPositions = layoutGhosts(ghosts, positions);

    return {
        atlasFiles,
        fileById: new Map(state.files.map((file) => [file.id, file])),
        links,
        ghosts,
        neighborsById,
        orphanIds: new Set([...degreeById].filter(([, degree]) => degree === 0).map(([id]) => id)),
        positions,
        ghostPositions,
        fragments: scratchpad ? splitScratchpad(scratchpad.content) : [],
        countsByKind,
    };
}

export function WorldLoomProvider({ seed, children }: PropsWithChildren<{ seed: WorldLoomSeed }>) {
    const [state, dispatch] = useReducer(reducer, seed, (initial): LoomState => ({
        ...initial,
        selection: { kind: 'file', fileId: 6 },
        kindFilter: [],
        highlightOrphans: false,
        showGhosts: true,
        panel: 'peek',
        freshFileId: null,
        receipt: null,
        previewFileIds: [],
    }));

    const derived = useMemo(() => derive(state), [state]);

    const actions = useMemo<WorldLoomContextValue['actions']>(
        () => ({
            select: (selection) => dispatch({ type: 'select', selection }),
            toggleKind: (kind) => dispatch({ type: 'toggleKind', kind }),
            clearKinds: () => dispatch({ type: 'clearKinds' }),
            setHighlightOrphans: (value) => dispatch({ type: 'setHighlightOrphans', value }),
            setShowGhosts: (value) => dispatch({ type: 'setShowGhosts', value }),
            setPanel: (panel) => dispatch({ type: 'setPanel', panel }),
            setPreview: (fileIds) => dispatch({ type: 'setPreview', fileIds }),
            createFileFromGhost: (ghost, templateSlug, folderId) =>
                dispatch({ type: 'createFile', origin: 'ghost', input: { name: ghost.name, templateSlug, folderId, content: '' } }),
            promoteFragment: (fragmentIndex, input) => dispatch({ type: 'createFile', origin: 'scratchpad', input, fragmentIndex }),
        }),
        [],
    );

    const value = useMemo(() => ({ state, derived, actions }), [state, derived, actions]);

    return <WorldLoomContext value={value}>{children}</WorldLoomContext>;
}

export function useWorldLoom(): WorldLoomContextValue {
    const context = use(WorldLoomContext);

    if (context === null) {
        throw new Error('useWorldLoom must be used inside <WorldLoomProvider>.');
    }

    return context;
}
