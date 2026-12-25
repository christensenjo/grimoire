import { describe, expect, it } from 'vite-plus/test';

import type { LoomFile } from './types';
import {
    applyMentions,
    deriveGhostMentions,
    deriveWikiLinks,
    detectMentions,
    extractWikiLinkIds,
    resolveGhostInContent,
    suggestFileFromFragment,
} from './wiki-links';

function file(id: number, name: string, content = '', isScratchpad = false): LoomFile {
    return { id, slug: name.toLowerCase(), name, folderId: null, content, isScratchpad, template: null, updatedAt: null };
}

describe('detectMentions', () => {
    it('prefers the full name with its article and respects word boundaries', () => {
        const mentions = detectMentions('Before the Long Ebb, the Long Ebbing tide was ordinary.', [file(13, 'The Long Ebb')]);

        expect(mentions).toEqual([{ fileId: 13, fileName: 'The Long Ebb', start: 7, end: 19, matchedText: 'the Long Ebb' }]);
    });

    it('keeps the longer of two overlapping names and skips existing tokens and the Scratchpad', () => {
        const text = '[[file:4]] met Maren Hollis at Port Caddow.';
        const mentions = detectMentions(text, [file(4, 'Maren Hollis'), file(6, 'Port Caddow'), file(7, 'Caddow'), file(1, 'Scratchpad', '', true)]);

        expect(mentions.map((mention) => [mention.fileId, text.slice(mention.start, mention.end)])).toEqual([
            [4, 'Maren Hollis'],
            [6, 'Port Caddow'],
        ]);
    });

    it('turns accepted mentions into Wiki-links stored by File id', () => {
        const text = 'Owes Maren Hollis a favor from before the Long Ebb.';
        const linked = applyMentions(text, detectMentions(text, [file(13, 'The Long Ebb'), file(4, 'Maren Hollis')]));

        expect(linked).toBe('Owes [[file:4]] a favor from before [[file:13]].');
        expect(extractWikiLinkIds(linked)).toEqual([4, 13]);
    });
});

describe('Unwritten Mentions', () => {
    it('resolves every spelling of the ghost and leaves other tokens alone', () => {
        const content = '[[the drowned abbey]] and [[The Drowned  Abbey]] near [[The Ninth Bell]] by [[file:3]].';

        expect(resolveGhostInContent(content, 'The Drowned Abbey', 19)).toBe('[[file:19]] and [[file:19]] near [[The Ninth Bell]] by [[file:3]].');
    });

    it('groups ghosts across Files and drops names that already have a File', () => {
        const files = [
            file(2, 'Ilse Varrow', 'Dreams of [[The Drowned Abbey]] and [[Port Caddow]].'),
            file(8, 'Archive', 'A clapper from [[the drowned abbey]].'),
            file(6, 'Port Caddow'),
        ];

        expect(deriveGhostMentions(files)).toEqual([{ key: 'the drowned abbey', name: 'The Drowned Abbey', sourceFileIds: [2, 8] }]);
    });
});

describe('deriveWikiLinks', () => {
    it('mirrors file_links rows: one per target, no self-links, no missing targets', () => {
        const files = [file(1, 'A', '[[file:2]] [[file:2]] [[file:1]] [[file:99]]'), file(2, 'B', '[[file:1]]')];

        expect(deriveWikiLinks(files)).toEqual([
            { sourceFileId: 1, targetFileId: 2 },
            { sourceFileId: 2, targetFileId: 1 },
        ]);
    });
});

describe('suggestFileFromFragment', () => {
    it('splits a "Name — body" lead and capitalizes the body', () => {
        expect(suggestFileFromFragment('Captain Oduya — smuggler who runs lamp oil.')).toEqual({
            name: 'Captain Oduya',
            body: 'Smuggler who runs lamp oil.',
        });
    });

    it('falls back to the first clause for fragments without a lead', () => {
        expect(suggestFileFromFragment('Ilse’s sister? A deserter from the guild.').name).toBe('Ilse’s sister');
    });
});
