/**
 * World Loom types mirror the arrays Grimoire's Laravel models already send to Inertia
 * (`World::toInertiaArray`, `Folder::toInertiaArray`, `File::toInertiaArray`,
 * `Template::toInertiaArray`) so the prototype can swap its seed for real props.
 */

/** Template slugs. `world`, `character`, and `location` are seeded today; the rest are proposals. */
export type TemplateSlug = 'world' | 'character' | 'location' | 'faction' | 'lore' | 'item';

/** Mirrors `Template::toInertiaArray()`. */
export interface LoomTemplate {
    id: number;
    slug: TemplateSlug;
    name: string;
}

/** Mirrors `World::toInertiaArray()`. */
export interface LoomWorld {
    id: number;
    slug: string;
    name: string;
    description: string | null;
}

/** Mirrors `Folder::toInertiaArray()`. */
export interface LoomFolder {
    id: number;
    slug: string;
    name: string;
    parentId: number | null;
    isImagesFolder: boolean;
}

/**
 * Mirrors `File::toInertiaArray()`. `content` is markdown in which a Wiki-link is the token
 * `[[file:42]]`, exactly as the TipTap wiki-link extension serializes it.
 */
export interface LoomFile {
    id: number;
    slug: string;
    name: string;
    folderId: number | null;
    content: string;
    isScratchpad: boolean;
    template: LoomTemplate | null;
    updatedAt: string | null;
}

/** One row of the `file_links` table: a Wiki-link stored by target File id. */
export interface WikiLink {
    sourceFileId: number;
    targetFileId: number;
}

/**
 * An Unwritten Mention: a `[[Name]]` token in prose whose File does not exist yet.
 * Proposed storage is the plain token itself, which `ExtractWikiLinkIds` already ignores.
 */
export interface GhostMention {
    key: string;
    name: string;
    sourceFileIds: number[];
}

/** A spur-of-the-moment entry in the World's Scratchpad, one paragraph of its content. */
export interface ScratchpadFragment {
    index: number;
    text: string;
}

/** Atlas sectors: one per Template type, plus Files without a Template. */
export type AtlasKind = Exclude<TemplateSlug, 'world'> | 'untyped';

export interface WorldLoomSeed {
    world: LoomWorld;
    folders: LoomFolder[];
    templates: LoomTemplate[];
    files: LoomFile[];
}

/** Templates Grimoire seeds today. Others render as "Planned" in the prototype. */
export const SHIPPED_TEMPLATE_SLUGS: ReadonlySet<TemplateSlug> = new Set(['world', 'character', 'location']);
