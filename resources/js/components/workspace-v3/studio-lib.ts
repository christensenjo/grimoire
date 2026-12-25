import { type StudioFile, type StudioFolder } from './types';

const WIKI_LINK_PATTERN = /\[\[file:(\d+)\]\]/g;

/** Target File ids in the order they first appear in a File body. */
export function outgoingLinkIds(content: string): number[] {
    const ids: number[] = [];

    for (const match of content.matchAll(WIKI_LINK_PATTERN)) {
        const id = Number(match[1]);

        if (!ids.includes(id)) {
            ids.push(id);
        }
    }

    return ids;
}

/** Markdown reduced to readable text, with Wiki-links shown by their target name. */
export function plainText(content: string, nameFor: (id: number) => string | undefined): string {
    return content
        .replace(WIKI_LINK_PATTERN, (_raw, id: string) => nameFor(Number(id)) ?? 'Missing File')
        .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
        .replace(/[#>*_`~-]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

export function wordCount(text: string): number {
    return text === '' ? 0 : text.split(' ').length;
}

export interface IncomingReference {
    file: StudioFile;
    excerpt: string;
}

/** Files whose body links to `targetId`, with a short excerpt around the first link. */
export function incomingReferences(files: StudioFile[], targetId: number, nameFor: (id: number) => string | undefined): IncomingReference[] {
    const token = `[[file:${targetId}]]`;
    const references: IncomingReference[] = [];

    for (const file of files) {
        const index = file.id === targetId ? -1 : file.content.indexOf(token);

        if (index === -1) {
            continue;
        }

        const start = file.content.lastIndexOf('\n', index) + 1;
        const endOfLine = file.content.indexOf('\n', index);
        const line = file.content.slice(start, endOfLine === -1 ? undefined : endOfLine);
        const text = plainText(line, nameFor);

        references.push({ file, excerpt: text.length > 140 ? `${text.slice(0, 137)}…` : text });
    }

    return references;
}

/** Folder chain from the World root down to `folderId`. */
export function folderPath(folders: StudioFolder[], folderId: number | null): StudioFolder[] {
    const byId = new Map(folders.map((folder) => [folder.id, folder]));
    const path: StudioFolder[] = [];
    let current = folderId === null ? undefined : byId.get(folderId);

    while (current) {
        path.unshift(current);
        current = current.parentId === null ? undefined : byId.get(current.parentId);
    }

    return path;
}

export interface FuzzyMatch {
    score: number;
    indices: number[];
}

/**
 * Subsequence match that rewards consecutive characters and word starts, so
 * "clun" finds "Caer Lunet" and "sund" ranks "Seven Undertows" highly.
 */
export function fuzzyMatch(query: string, text: string): FuzzyMatch | null {
    const needle = query.toLocaleLowerCase().replace(/\s+/g, '');

    if (needle === '') {
        return { score: 0, indices: [] };
    }

    const haystack = text.toLocaleLowerCase();
    const isWordStart = (index: number) => index === 0 || /[\s\-'’/]/.test(haystack[index - 1]);
    const substringAt = haystack.indexOf(needle);

    // A contiguous hit always wins over a scattered one.
    if (substringAt !== -1) {
        const indices = Array.from({ length: needle.length }, (_, offset) => substringAt + offset);

        return { score: 100 + needle.length * 5 + (isWordStart(substringAt) ? 10 : 0) - substringAt * 0.05 - haystack.length * 0.01, indices };
    }

    const indices: number[] = [];
    let score = 0;
    let searchFrom = 0;
    let previous = -2;
    let looseRuns = 0;

    for (const character of needle) {
        const index = haystack.indexOf(character, searchFrom);

        if (index === -1) {
            return null;
        }

        const continuesRun = index === previous + 1;
        const atWordStart = isWordStart(index);

        if (!continuesRun && !atWordStart) {
            looseRuns += 1;
        }

        score += 1 + (continuesRun ? 4 : 0) + (atWordStart ? 3 : 0);
        indices.push(index);
        previous = index;
        searchFrom = index + 1;
    }

    // Fragments that start mid-word read as noise ("undert" should not find "Founding of Caer Lunet").
    if (looseRuns > Math.floor(needle.length / 3)) {
        return null;
    }

    // Prefer shorter, earlier matches when scores tie.
    return { score: score - indices[0] * 0.05 - haystack.length * 0.01, indices };
}

const relativeTime = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

export function timeAgo(iso: string, now: number = Date.now()): string {
    const seconds = Math.round((new Date(iso).getTime() - now) / 1000);
    const steps: [Intl.RelativeTimeFormatUnit, number][] = [
        ['day', 86400],
        ['hour', 3600],
        ['minute', 60],
    ];

    for (const [unit, size] of steps) {
        if (Math.abs(seconds) >= size) {
            return relativeTime.format(Math.round(seconds / size), unit);
        }
    }

    return 'just now';
}

export const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);

export const modKey = isMac ? '⌘' : 'Ctrl';

/** True for Cmd on macOS and Ctrl elsewhere, so shortcuts never collide with the other platform's system keys. */
export function isModKey(event: KeyboardEvent): boolean {
    return isMac ? event.metaKey && !event.ctrlKey : event.ctrlKey && !event.metaKey;
}
