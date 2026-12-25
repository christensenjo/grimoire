import type { GhostMention, LoomFile, ScratchpadFragment, WikiLink } from './types';

const WIKI_LINK_PATTERN = /\[\[file:(\d+)\]\]/g;
const GHOST_PATTERN = /\[\[(?!file:)([^[\]]+?)\]\]/g;
const ANY_TOKEN_PATTERN = /\[\[file:(\d+)\]\]|\[\[(?!file:)([^[\]]+?)\]\]/g;

export type ContentSegment = { type: 'text'; text: string } | { type: 'link'; fileId: number } | { type: 'ghost'; name: string };

export interface DetectedMention {
    fileId: number;
    fileName: string;
    start: number;
    end: number;
    matchedText: string;
}

export function ghostKey(name: string): string {
    return name.trim().replace(/\s+/g, ' ').toLowerCase();
}

/** Same contract as `App\Actions\ExtractWikiLinkIds`: unique positive target ids in order. */
export function extractWikiLinkIds(content: string): number[] {
    const ids = new Set<number>();

    for (const match of content.matchAll(WIKI_LINK_PATTERN)) {
        const id = Number(match[1]);

        if (id > 0) {
            ids.add(id);
        }
    }

    return [...ids];
}

export function extractGhostNames(content: string): string[] {
    const names = new Map<string, string>();

    for (const match of content.matchAll(GHOST_PATTERN)) {
        const name = match[1].trim();
        const key = ghostKey(name);

        if (key !== '' && !names.has(key)) {
            names.set(key, name);
        }
    }

    return [...names.values()];
}

/** The rows `SyncFileLinks` would write to `file_links`, skipping missing targets and self-links. */
export function deriveWikiLinks(files: LoomFile[]): WikiLink[] {
    const fileIds = new Set(files.map((file) => file.id));
    const links: WikiLink[] = [];

    for (const file of files) {
        for (const targetFileId of extractWikiLinkIds(file.content)) {
            if (targetFileId !== file.id && fileIds.has(targetFileId)) {
                links.push({ sourceFileId: file.id, targetFileId });
            }
        }
    }

    return links;
}

export function deriveGhostMentions(files: LoomFile[]): GhostMention[] {
    const existingNames = new Set(files.map((file) => ghostKey(file.name)));
    const ghosts = new Map<string, GhostMention>();

    for (const file of files) {
        for (const name of extractGhostNames(file.content)) {
            const key = ghostKey(name);

            if (existingNames.has(key)) {
                continue;
            }

            const ghost = ghosts.get(key) ?? { key, name, sourceFileIds: [] };
            ghost.sourceFileIds.push(file.id);
            ghosts.set(key, ghost);
        }
    }

    return [...ghosts.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export function tokenizeContent(content: string): ContentSegment[] {
    const segments: ContentSegment[] = [];
    let cursor = 0;

    for (const match of content.matchAll(ANY_TOKEN_PATTERN)) {
        const start = match.index ?? 0;

        if (start > cursor) {
            segments.push({ type: 'text', text: content.slice(cursor, start) });
        }

        segments.push(match[1] !== undefined ? { type: 'link', fileId: Number(match[1]) } : { type: 'ghost', name: match[2].trim() });
        cursor = start + match[0].length;
    }

    if (cursor < content.length) {
        segments.push({ type: 'text', text: content.slice(cursor) });
    }

    return segments;
}

/** Rewrites every `[[Name]]` token matching the ghost into a Wiki-link to the new File id. */
export function resolveGhostInContent(content: string, name: string, fileId: number): string {
    const key = ghostKey(name);

    return content.replace(GHOST_PATTERN, (token, tokenName: string) => (ghostKey(tokenName) === key ? `[[file:${fileId}]]` : token));
}

function escapeRegExp(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function aliasesFor(name: string): string[] {
    const withoutArticle = name.replace(/^the\s+/i, '');

    return withoutArticle !== name && withoutArticle.length > 3 ? [name, withoutArticle] : [name];
}

/**
 * Finds plain-text mentions of existing Files so they can become Wiki-links.
 * Matches whole words, case-insensitively, outside existing `[[...]]` tokens. Each File is
 * suggested once (its first mention) and overlapping matches keep the longer name.
 */
export function detectMentions(text: string, files: LoomFile[]): DetectedMention[] {
    const tokenRanges = [...text.matchAll(ANY_TOKEN_PATTERN)].map((match) => [match.index ?? 0, (match.index ?? 0) + match[0].length]);
    const insideToken = (start: number, end: number) => tokenRanges.some(([tokenStart, tokenEnd]) => start < tokenEnd && end > tokenStart);
    const candidates: DetectedMention[] = [];

    for (const file of files) {
        if (file.isScratchpad) {
            continue;
        }

        let best: DetectedMention | null = null;

        for (const alias of aliasesFor(file.name)) {
            const pattern = new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegExp(alias)}(?![\\p{L}\\p{N}])`, 'giu');

            for (const match of text.matchAll(pattern)) {
                const start = match.index ?? 0;
                const end = start + match[0].length;

                if (insideToken(start, end)) {
                    continue;
                }

                if (best === null || start < best.start || (start === best.start && end > best.end)) {
                    best = { fileId: file.id, fileName: file.name, start, end, matchedText: match[0] };
                }

                break;
            }
        }

        if (best !== null) {
            candidates.push(best);
        }
    }

    candidates.sort((a, b) => b.end - b.start - (a.end - a.start) || a.start - b.start);

    const accepted: DetectedMention[] = [];

    for (const candidate of candidates) {
        if (!accepted.some((other) => candidate.start < other.end && candidate.end > other.start)) {
            accepted.push(candidate);
        }
    }

    return accepted.sort((a, b) => a.start - b.start);
}

/** Replaces the chosen mentions with `[[file:id]]` tokens. */
export function applyMentions(text: string, mentions: DetectedMention[]): string {
    return [...mentions]
        .sort((a, b) => b.start - a.start)
        .reduce((result, mention) => `${result.slice(0, mention.start)}[[file:${mention.fileId}]]${result.slice(mention.end)}`, text);
}

export function splitScratchpad(content: string): ScratchpadFragment[] {
    return content
        .split(/\n{2,}/)
        .map((text) => text.trim())
        .filter((text) => text !== '')
        .map((text, index) => ({ index, text }));
}

export function removeScratchpadFragment(content: string, index: number): string {
    return splitScratchpad(content)
        .filter((fragment) => fragment.index !== index)
        .map((fragment) => fragment.text)
        .join('\n\n');
}

/**
 * Suggests a File name and body from a fragment. A lead such as "Captain Oduya — smuggler…"
 * becomes the name, and the rest becomes the body.
 */
export function suggestFileFromFragment(text: string): { name: string; body: string } {
    const cleaned = text.replace(/^(idea|todo|note|q)\s*:\s*/i, '');
    const lead = cleaned.match(/^(.{2,60}?)\s+[—–]\s+([\s\S]+)$/);

    if (lead) {
        const body = lead[2].trim();

        return { name: lead[1].trim(), body: body.charAt(0).toUpperCase() + body.slice(1) };
    }

    const firstClause = cleaned.split(/[.?!:;,]/)[0];
    const name = firstClause
        .replace(/[^\p{L}\p{N}\s'’-]/gu, ' ')
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 5)
        .join(' ');

    return { name: name.charAt(0).toUpperCase() + name.slice(1), body: cleaned };
}

export function slugify(name: string): string {
    return (
        name
            .toLowerCase()
            .normalize('NFKD')
            .replace(/[^\p{L}\p{N}]+/gu, '-')
            .replace(/^-+|-+$/g, '') || 'file'
    );
}

export function excerpt(content: string, maxLength = 420): string {
    const firstParagraphs = content
        .split(/\n{2,}/)
        .slice(0, 2)
        .join('\n\n');

    if (firstParagraphs.length <= maxLength) {
        return firstParagraphs;
    }

    const cut = firstParagraphs.slice(0, maxLength);
    const lastToken = cut.lastIndexOf('[[');

    return `${lastToken > cut.lastIndexOf(']]') ? cut.slice(0, lastToken) : cut.replace(/\s+\S*$/, '')}…`;
}
