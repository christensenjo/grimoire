import { Head } from '@inertiajs/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { type SaveStatus, type StudioActions, type StudioWorld } from '@/components/workspace-v3/types';
import { WorkspaceStudio } from '@/components/workspace-v3/workspace-studio';

import { DEMO_START_FILE_IDS, DEMO_TEMPLATES, DEMO_WORLDS } from './workspace-demo-data';

/**
 * Public, login-free demo of the v3 Workspace Studio. All edits live in this
 * tab's memory; nothing is sent to the server. The authenticated
 * `worlds/show` page would supply the same props from Inertia and route
 * `actions` to the existing World, Folder, and File endpoints instead.
 */
export default function ExploreWorkspace() {
    const [worlds, setWorlds] = useState<StudioWorld[]>(DEMO_WORLDS);
    const [activeWorldId, setActiveWorldId] = useState(DEMO_WORLDS[0].id);
    const [activeFileByWorld, setActiveFileByWorld] = useState<Record<number, number | null>>(DEMO_START_FILE_IDS);
    const [saveStatus, setSaveStatus] = useState<SaveStatus>('saved');
    const saveTimer = useRef<number | undefined>(undefined);
    const nextId = useRef(1000);

    useEffect(() => () => window.clearTimeout(saveTimer.current), []);

    /** Applies an edit to the active World and plays the same Saving → Saved beat autosave shows in the app. */
    const editWorld = useCallback(
        (edit: (world: StudioWorld) => StudioWorld) => {
            setWorlds((current) => current.map((world) => (world.id === activeWorldId ? edit(world) : world)));
            setSaveStatus('saving');
            window.clearTimeout(saveTimer.current);
            saveTimer.current = window.setTimeout(() => setSaveStatus('saved'), 700);
        },
        [activeWorldId],
    );

    const editFile = useCallback(
        (fileId: number, patch: Partial<StudioWorld['files'][number]>) =>
            editWorld((world) => ({
                ...world,
                files: world.files.map((file) => (file.id === fileId ? { ...file, ...patch, updatedAt: new Date().toISOString() } : file)),
            })),
        [editWorld],
    );

    const actions = useMemo<StudioActions>(
        () => ({
            selectWorld: setActiveWorldId,
            openFile: (fileId) => setActiveFileByWorld((current) => ({ ...current, [activeWorldId]: fileId })),
            renameFile: (fileId, name) => editFile(fileId, { name }),
            changeFileContent: (fileId, content) => editFile(fileId, { content }),
            changeFileTemplate: (fileId, templateSlug) => editFile(fileId, { templateSlug }),
            createFile: (folderId) => {
                const id = nextId.current++;
                editWorld((world) => ({
                    ...world,
                    files: [...world.files, { id, name: '', folderId, templateSlug: null, content: '', updatedAt: new Date().toISOString() }],
                }));
                setActiveFileByWorld((current) => ({ ...current, [activeWorldId]: id }));

                return id;
            },
            createFolder: (parentId) => {
                const id = nextId.current++;
                editWorld((world) => ({ ...world, folders: [...world.folders, { id, name: 'Untitled Folder', parentId }] }));

                return id;
            },
            renameFolder: (folderId, name) =>
                editWorld((world) => ({
                    ...world,
                    folders: world.folders.map((folder) => (folder.id === folderId ? { ...folder, name } : folder)),
                })),
        }),
        [activeWorldId, editFile, editWorld],
    );

    return (
        <>
            <Head title="Workspace Studio · Explore" />
            <WorkspaceStudio
                worlds={worlds}
                activeWorldId={activeWorldId}
                activeFileId={activeFileByWorld[activeWorldId] ?? null}
                templates={DEMO_TEMPLATES}
                saveStatus={saveStatus}
                actions={actions}
            />
        </>
    );
}
