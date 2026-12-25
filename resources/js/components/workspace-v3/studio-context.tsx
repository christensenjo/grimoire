import { createContext, use, useCallback, useEffect, useMemo, useState, type PropsWithChildren } from 'react';

import { useIsMobile } from '@/hooks/use-mobile';

import { folderPath, isModKey } from './studio-lib';
import { type SaveStatus, type StudioActions, type StudioFile, type StudioTemplate, type StudioWorld, type TemplateSlug } from './types';

interface StudioContextValue {
    worlds: StudioWorld[];
    world: StudioWorld;
    templates: StudioTemplate[];
    /** Files shown in the tree and switcher: everything but the Scratchpad. */
    files: StudioFile[];
    scratchpad: StudioFile | null;
    activeFile: StudioFile | null;
    saveStatus: SaveStatus;
    actions: StudioActions;
    nameFor: (fileId: number) => string | undefined;
    templateFor: (slug: TemplateSlug | null) => StudioTemplate | null;
    recentFileIds: number[];

    isMobile: boolean;
    focusMode: boolean;
    toggleFocusMode: () => void;
    explorerOpen: boolean;
    setExplorerOpen: (open: boolean) => void;
    inspectorOpen: boolean;
    setInspectorOpen: (open: boolean) => void;
    scratchpadOpen: boolean;
    setScratchpadOpen: (open: boolean) => void;
    switcherOpen: boolean;
    setSwitcherOpen: (open: boolean) => void;

    filter: string;
    setFilter: (filter: string) => void;
    templateFilter: TemplateSlug | null;
    setTemplateFilter: (slug: TemplateSlug | null) => void;
    expandedFolderIds: Set<number>;
    toggleFolder: (folderId: number, expanded?: boolean) => void;
    revealFolder: (folderId: number) => void;
    revealedFolderId: number | null;
    /** File whose title should take focus once rendered (set after "New File"). */
    titleFocusFileId: number | null;
    requestTitleFocus: (fileId: number | null) => void;
}

const StudioContext = createContext<StudioContextValue | null>(null);

export function useStudio(): StudioContextValue {
    const context = use(StudioContext);

    if (!context) {
        throw new Error('useStudio must be used inside <WorkspaceStudio>');
    }

    return context;
}

export interface StudioProviderProps {
    worlds: StudioWorld[];
    activeWorldId: number;
    activeFileId: number | null;
    templates: StudioTemplate[];
    saveStatus: SaveStatus;
    actions: StudioActions;
}

export function StudioProvider({
    worlds,
    activeWorldId,
    activeFileId,
    templates,
    saveStatus,
    actions,
    children,
}: PropsWithChildren<StudioProviderProps>) {
    const isMobile = useIsMobile();
    const world = worlds.find((candidate) => candidate.id === activeWorldId) ?? worlds[0];
    const files = useMemo(() => world.files.filter((file) => !file.isScratchpad), [world.files]);
    const scratchpad = world.files.find((file) => file.isScratchpad) ?? null;
    const activeFile = files.find((file) => file.id === activeFileId) ?? null;

    const [focusMode, setFocusMode] = useState(false);
    const [explorerPreference, setExplorerPreference] = useState(true);
    const [mobileExplorerOpen, setMobileExplorerOpen] = useState(false);
    const [inspectorPreference, setInspectorPreference] = useState(true);
    const [mobileInspectorOpen, setMobileInspectorOpen] = useState(false);
    const [scratchpadOpen, setScratchpadOpen] = useState(false);
    const [switcherOpen, setSwitcherOpen] = useState(false);
    const [filter, setFilter] = useState('');
    const [templateFilter, setTemplateFilter] = useState<TemplateSlug | null>(null);
    const [expandedFolderIds, setExpandedFolderIds] = useState<Set<number>>(() => new Set(world.folders.map((folder) => folder.id)));
    const [revealedFolderId, setRevealedFolderId] = useState<number | null>(null);
    const [titleFocusFileId, setTitleFocusFileId] = useState<number | null>(null);
    const [recentFileIds, setRecentFileIds] = useState<number[]>([]);

    // On phones the rails are overlays that start closed; on desktop they are columns that start open.
    const explorerOpen = isMobile ? mobileExplorerOpen : explorerPreference && !focusMode;
    const inspectorOpen = isMobile ? mobileInspectorOpen : inspectorPreference && !focusMode;

    const setExplorerOpen = useCallback(
        (open: boolean) => {
            if (isMobile) {
                setMobileExplorerOpen(open);

                return;
            }

            setFocusMode(false);
            setExplorerPreference(open);
        },
        [isMobile],
    );

    const setInspectorOpen = useCallback(
        (open: boolean) => {
            if (isMobile) {
                setMobileInspectorOpen(open);

                return;
            }

            setFocusMode(false);
            setInspectorPreference(open);
        },
        [isMobile],
    );

    const toggleFocusMode = useCallback(() => setFocusMode((current) => !current), []);

    const toggleFolder = useCallback((folderId: number, expanded?: boolean) => {
        setExpandedFolderIds((current) => {
            const next = new Set(current);
            const shouldExpand = expanded ?? !next.has(folderId);

            if (shouldExpand) {
                next.add(folderId);
            } else {
                next.delete(folderId);
            }

            return next;
        });
    }, []);

    const revealFolder = useCallback(
        (folderId: number) => {
            setExpandedFolderIds((current) => new Set([...current, ...folderPath(world.folders, folderId).map((folder) => folder.id)]));
            setFilter('');
            setTemplateFilter(null);
            setRevealedFolderId(folderId);
            setExplorerOpen(true);
        },
        [setExplorerOpen, world.folders],
    );

    // Every World starts with its folders open, and switching Worlds clears the filter.
    useEffect(() => {
        setExpandedFolderIds(new Set(world.folders.map((folder) => folder.id)));
        setFilter('');
        setTemplateFilter(null);
        setRecentFileIds([]);
        // Only reset when the World itself changes, not when a Folder is added to it.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [world.id]);

    useEffect(() => {
        if (activeFileId === null) {
            return;
        }

        setRecentFileIds((current) => [activeFileId, ...current.filter((id) => id !== activeFileId)].slice(0, 6));
        setMobileExplorerOpen(false);
    }, [activeFileId]);

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (!isModKey(event) || event.altKey) {
                return;
            }

            const key = event.key.toLowerCase();

            if (key === 'k' && !event.shiftKey) {
                event.preventDefault();
                setSwitcherOpen((open) => !open);
            } else if (key === 'j' && !event.shiftKey) {
                event.preventDefault();
                setScratchpadOpen((open) => !open);
            } else if (key === '.' && !event.shiftKey) {
                event.preventDefault();
                toggleFocusMode();
            }
        };

        window.addEventListener('keydown', handleKeyDown);

        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [toggleFocusMode]);

    const nameFor = useCallback((fileId: number) => world.files.find((file) => file.id === fileId)?.name, [world.files]);
    const templateFor = useCallback((slug: TemplateSlug | null) => templates.find((template) => template.slug === slug) ?? null, [templates]);

    const value: StudioContextValue = {
        worlds,
        world,
        templates,
        files,
        scratchpad,
        activeFile,
        saveStatus,
        actions,
        nameFor,
        templateFor,
        recentFileIds,
        isMobile,
        focusMode: focusMode && !isMobile,
        toggleFocusMode,
        explorerOpen,
        setExplorerOpen,
        inspectorOpen,
        setInspectorOpen,
        scratchpadOpen,
        setScratchpadOpen,
        switcherOpen,
        setSwitcherOpen,
        filter,
        setFilter,
        templateFilter,
        setTemplateFilter,
        expandedFolderIds,
        toggleFolder,
        revealFolder,
        revealedFolderId,
        titleFocusFileId,
        requestTitleFocus: setTitleFocusFileId,
    };

    return <StudioContext value={value}>{children}</StudioContext>;
}
