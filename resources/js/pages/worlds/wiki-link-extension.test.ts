// @vitest-environment jsdom

import { Editor } from '@tiptap/core';
import { Markdown } from '@tiptap/markdown';
import StarterKit from '@tiptap/starter-kit';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { createWikiLinkExtension, type WikiLinkFile, wikiLinkHrefFromTarget } from './wiki-link-extension';

const editors: Editor[] = [];

function createEditor(files: () => WikiLinkFile[], content = '', brokenTargetIds: () => number[] = () => []) {
    const editor = new Editor({
        extensions: [StarterKit.configure({ link: false }), createWikiLinkExtension(files, brokenTargetIds), Markdown],
        content,
        contentType: 'markdown',
    });
    editors.push(editor);

    return editor;
}

afterEach(() => {
    editors.splice(0).forEach((editor) => editor.destroy());
    document.body.replaceChildren();
});

describe('wiki-link extension', () => {
    it('opens current-World suggestions for [[ and stores the target File id', async () => {
        const files = [
            { id: 2, name: 'Aria Vale', href: '/worlds/sunbreak/files/aria-vale' },
            { id: 3, name: 'Glassreach', href: '/worlds/sunbreak/files/glassreach' },
        ];
        const editor = createEditor(() => files);

        editor.commands.insertContent('[[ari');
        await new Promise((resolve) => setTimeout(resolve, 0));

        const listbox = document.querySelector<HTMLElement>('[role="listbox"]');
        const option = listbox?.querySelector<HTMLButtonElement>('[role="option"]');

        expect(listbox?.getAttribute('aria-label')).toBe('Wiki-link Files');
        expect(listbox?.style.visibility).not.toBe('hidden');
        expect(option?.textContent).toBe('Aria Vale');

        option?.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));

        expect(editor.getMarkdown()).toContain('[[file:2]]');
    });

    it('opens suggestions when [[ is typed one character at a time at the end of a paragraph', async () => {
        const files = [
            { id: 2, name: 'Aria Vale', href: '/worlds/sunbreak/files/aria-vale' },
            { id: 7, name: 'Ievus', href: '/worlds/sunbreak/files/ievus' },
        ];
        const characterTemplateBody = `## First impression

What does someone notice before this Character says a word?

## Desire and cost

- What do they want badly enough to take a risk?
- What would getting it cost them?

## Contradiction

Which two truths about this Character should not fit together, but do?

## Ties to the World

Who relies on them, who fears them, and where do they belong?

`;
        const editor = createEditor(() => files, characterTemplateBody);

        editor.commands.focus('end');
        editor.commands.insertContent('[');
        await new Promise((resolve) => setTimeout(resolve, 0));
        editor.commands.insertContent('[');
        await new Promise((resolve) => setTimeout(resolve, 0));

        const listbox = document.querySelector('[role="listbox"]');

        expect(listbox).not.toBeNull();
        expect([...listbox!.querySelectorAll('[role="option"]')].map((option) => option.textContent)).toEqual(['Aria Vale', 'Ievus']);
    });

    it('only suggests Files from the provided current-World list', async () => {
        const currentWorldFiles = [{ id: 2, name: 'Aria Vale', href: '/worlds/sunbreak/files/aria-vale' }];
        const editor = createEditor(() => currentWorldFiles);

        editor.commands.insertContent('[[Other');
        await new Promise((resolve) => setTimeout(resolve, 0));

        const listbox = document.querySelector('[role="listbox"]');
        const options = [...(listbox?.querySelectorAll('[role="option"]') ?? [])].map((option) => option.textContent);

        expect(options).toEqual([]);
        expect(listbox?.textContent).toContain('No matching Files');
    });

    it('renders the current target name and navigable URL after a rename', () => {
        let files = [{ id: 2, name: 'Old Name', href: '/worlds/sunbreak/files/old-name' }];
        const editor = createEditor(() => files, 'Visit [[file:2]].');

        expect(editor.getHTML()).toContain('Old Name');
        expect(editor.getHTML()).toContain('data-wiki-link-href="/worlds/sunbreak/files/old-name"');

        files = [{ id: 2, name: 'New Name', href: '/worlds/sunbreak/files/new-name' }];
        editor.commands.setContent(editor.getMarkdown(), {
            contentType: 'markdown',
            emitUpdate: false,
        });

        expect(editor.getHTML()).toContain('New Name');
        expect(editor.getHTML()).toContain('data-wiki-link-href="/worlds/sunbreak/files/new-name"');
        expect(editor.getMarkdown()).toContain('[[file:2]]');
        expect(wikiLinkHrefFromTarget(editor.view.dom.querySelector('[data-wiki-link-href]'))).toBe('/worlds/sunbreak/files/new-name');
    });

    it('renders a deleted target as visibly broken without navigation', () => {
        let files = [{ id: 99, name: 'Lost City', href: '/worlds/sunbreak/files/lost-city' }];
        let brokenTargetIds: number[] = [];
        const editor = createEditor(
            () => files,
            'Lost [[file:99]].',
            () => brokenTargetIds,
        );

        files = [];
        brokenTargetIds = [99];
        editor.commands.setContent(editor.getMarkdown(), {
            contentType: 'markdown',
            emitUpdate: false,
        });

        const html = editor.getHTML();

        expect(html).toContain('Missing File');
        expect(html).toContain('data-wiki-link-broken');
        expect(html).not.toContain('data-wiki-link-href');
        expect(editor.getMarkdown()).toContain('[[file:99]]');
        expect(wikiLinkHrefFromTarget(editor.view.dom.querySelector('[data-wiki-link-broken]'))).toBeNull();
    });

    it('treats file_links-reported broken targets as broken even if a stale File remains in the list', () => {
        const files = [{ id: 99, name: 'Stale Name', href: '/worlds/sunbreak/files/stale-name' }];
        const editor = createEditor(
            () => files,
            'Lost [[file:99]].',
            () => [99],
        );

        const html = editor.getHTML();

        expect(html).toContain('Missing File');
        expect(html).toContain('data-wiki-link-broken');
        expect(html).not.toContain('Stale Name');
        expect(html).not.toContain('data-wiki-link-href');
    });
});
