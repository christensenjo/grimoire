/**
 * Data the Workspace Studio shell renders. The shapes mirror the authenticated
 * `worlds/show` props (World, Folder, File, Template) so the shell can be fed
 * by Inertia later; the demo page feeds it from in-memory sample data.
 */
export type TemplateSlug = 'world' | 'character' | 'location' | 'lore' | 'faction' | 'item';

export interface StudioTemplate {
    slug: TemplateSlug;
    name: string;
    /** `seeded` Templates exist in TemplateSeeder today; `demo` ones only exist in this exploration. */
    availability: 'seeded' | 'demo';
}

export interface StudioFolder {
    id: number;
    name: string;
    parentId: number | null;
    isImagesFolder?: boolean;
}

export interface StudioFile {
    id: number;
    name: string;
    folderId: number | null;
    templateSlug: TemplateSlug | null;
    /** Markdown with Wiki-links stored as `[[file:<id>]]`, same as production. */
    content: string;
    updatedAt: string;
    isScratchpad?: boolean;
}

export interface StudioWorld {
    id: number;
    name: string;
    tagline: string;
    folders: StudioFolder[];
    files: StudioFile[];
}

export type SaveStatus = 'saved' | 'saving';

export interface StudioActions {
    selectWorld: (worldId: number) => void;
    openFile: (fileId: number) => void;
    renameFile: (fileId: number, name: string) => void;
    changeFileContent: (fileId: number, content: string) => void;
    changeFileTemplate: (fileId: number, templateSlug: TemplateSlug | null) => void;
    /** Returns the new File's id so the shell can focus its title. */
    createFile: (folderId: number | null) => number;
    /** Returns the new Folder's id so the shell can reveal it. */
    createFolder: (parentId: number | null) => number;
    renameFolder: (folderId: number, name: string) => void;
}
