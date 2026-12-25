import Image from '@tiptap/extension-image';
import { Placeholder } from '@tiptap/extensions';
import { Markdown } from '@tiptap/markdown';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Check } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { cn } from '@/lib/utils';
import { createWikiLinkExtension, type WikiLinkFile, wikiLinkHrefFromTarget } from '@/pages/worlds/wiki-link-extension';

import { useStudio } from './studio-context';
import { folderPath, timeAgo } from './studio-lib';
import { TemplateBadge } from './template-badge';
import { type StudioFile } from './types';

const FILE_HREF_PREFIX = '#file-';

function fileIdFromHref(href: string): number | null {
    return href.startsWith(FILE_HREF_PREFIX) ? Number(href.slice(FILE_HREF_PREFIX.length)) : null;
}

interface ProseEditorProps {
    file: StudioFile;
    wikiLinkFiles: WikiLinkFile[];
    onChange: (markdown: string) => void;
    onOpenFile: (fileId: number) => void;
    editorRef: React.RefObject<HTMLElement | null>;
}

/**
 * The same TipTap engine, Markdown storage, and `[[file:<id>]]` Wiki-link
 * extension the authenticated editor uses; only the chrome is new.
 */
function ProseEditor({ file, wikiLinkFiles, onChange, onOpenFile, editorRef }: ProseEditorProps) {
    const filesRef = useRef(wikiLinkFiles);
    filesRef.current = wikiLinkFiles;
    // TipTap keeps the first callbacks it sees, so route them through refs.
    const callbacksRef = useRef({ onChange, onOpenFile });
    callbacksRef.current = { onChange, onOpenFile };
    const version = wikiLinkFiles.map((target) => `${target.id}:${target.name}`).join('|');
    const versionRef = useRef(version);
    const [wikiLinkExtension] = useState(() => createWikiLinkExtension(() => filesRef.current));

    const editor = useEditor(
        {
            immediatelyRender: false,
            extensions: [
                StarterKit.configure({ link: false }),
                Placeholder.configure({ placeholder: 'Start writing. Type [[ to link another File.' }),
                // Block images: a standalone `![…](…)` line parses to a top-level image, which an inline-only Image node rejects.
                Image.configure({ allowBase64: false, inline: false }),
                wikiLinkExtension,
                Markdown,
            ],
            content: file.content,
            contentType: 'markdown',
            editorProps: {
                attributes: {
                    class: 'studio-prose min-h-[40vh] pb-[30vh]',
                    'aria-label': 'File body',
                },
            },
            onCreate: ({ editor: current }) => {
                editorRef.current = current.view.dom;
            },
            onUpdate: ({ editor: current }) => callbacksRef.current.onChange(current.getMarkdown()),
        },
        [file.id],
    );

    // Renaming a File elsewhere re-renders every chip that points at it.
    useEffect(() => {
        if (!editor || versionRef.current === version) {
            return;
        }

        versionRef.current = version;
        editor.commands.setContent(editor.getMarkdown(), { contentType: 'markdown', emitUpdate: false });
    }, [editor, version]);

    if (!editor) {
        return (
            <div
                className="grid gap-3 pt-2"
                aria-hidden="true"
            >
                <div className="h-4 w-11/12 rounded bg-(--st-hover)" />
                <div className="h-4 w-10/12 rounded bg-(--st-hover)" />
                <div className="h-4 w-8/12 rounded bg-(--st-hover)" />
            </div>
        );
    }

    return (
        // Chips are real anchors, so intercept the native click (mouse, touch, or keyboard) to stay in the shell.
        <div
            onClick={(event) => {
                const href = wikiLinkHrefFromTarget(event.target);
                const targetId = href ? fileIdFromHref(href) : null;

                if (targetId !== null) {
                    event.preventDefault();
                    callbacksRef.current.onOpenFile(targetId);
                }
            }}
        >
            <EditorContent editor={editor} />
        </div>
    );
}

function SaveIndicator() {
    const { saveStatus } = useStudio();

    return (
        <span
            className="inline-flex items-center gap-1.5 text-[12px] text-(--st-ink-muted)"
            aria-live="polite"
        >
            {saveStatus === 'saving' ? (
                <>
                    <span
                        aria-hidden="true"
                        className="size-1.5 animate-pulse rounded-full bg-(--st-accent-text)"
                    />
                    Saving…
                </>
            ) : (
                <>
                    <Check
                        className="size-3.5 stroke-[1.5]"
                        aria-hidden="true"
                    />
                    Saved
                </>
            )}
        </span>
    );
}

/** A hairline rule with a small open diamond at its centre: the shell's one ornament. */
function DiagramRule() {
    return (
        <div
            className="relative my-7 h-px bg-(--st-hairline)"
            aria-hidden="true"
        >
            <span className="absolute top-1/2 left-0 size-[7px] -translate-y-1/2 rotate-45 border border-(--st-accent-line) bg-(--st-surface)" />
        </div>
    );
}

export function WritingCanvas() {
    const { world, files, activeFile, actions, focusMode, titleFocusFileId, requestTitleFocus } = useStudio();
    const titleRef = useRef<HTMLTextAreaElement>(null);
    const editorRef = useRef<HTMLElement | null>(null);
    const wikiLinkFiles = files.map((file) => ({ id: file.id, name: file.name || 'Untitled', href: `${FILE_HREF_PREFIX}${file.id}` }));

    useEffect(() => {
        if (activeFile && titleFocusFileId === activeFile.id) {
            titleRef.current?.focus();
            titleRef.current?.select();
            requestTitleFocus(null);
        }
    }, [activeFile, requestTitleFocus, titleFocusFileId]);

    if (!activeFile) {
        return (
            <div className="flex h-full items-center justify-center p-8 text-center">
                <div className="grid max-w-sm gap-2">
                    <p className="font-serif text-2xl">{world.name}</p>
                    <p className="text-sm text-(--st-ink-muted)">Pick a File from the World Explorer, or press the new File button to start one.</p>
                </div>
            </div>
        );
    }

    const path = folderPath(world.folders, activeFile.folderId);

    return (
        <article className={cn('mx-auto w-full max-w-[70ch] px-5 pt-8 md:px-10 md:pt-14', focusMode && 'md:pt-20')}>
            <div className="mb-5 flex min-h-7 items-center justify-between gap-3">
                <p className="truncate text-[11px] font-medium tracking-[0.14em] text-(--st-ink-muted) uppercase">
                    {[world.name, ...path.map((folder) => folder.name)].join('  ·  ')}
                </p>
                <div className="flex shrink-0 items-center gap-3">
                    <TemplateBadge className="md:hidden" />
                    <SaveIndicator />
                </div>
            </div>

            <label
                htmlFor="studio-file-title"
                className="sr-only"
            >
                File title
            </label>
            <textarea
                id="studio-file-title"
                ref={titleRef}
                rows={1}
                value={activeFile.name}
                placeholder="Untitled"
                onChange={(event) => actions.renameFile(activeFile.id, event.target.value.replace(/\n/g, ''))}
                onKeyDown={(event) => {
                    if (
                        event.key === 'Enter' ||
                        (event.key === 'ArrowDown' && event.currentTarget.selectionStart === event.currentTarget.value.length)
                    ) {
                        event.preventDefault();
                        editorRef.current?.focus();
                    }
                }}
                className="block [field-sizing:content] w-full resize-none bg-transparent font-serif text-[2.25rem] leading-[1.12] tracking-[-0.005em] text-(--st-ink) outline-none placeholder:text-(--st-ink-muted) md:text-[2.75rem]"
            />
            <p className="mt-3 text-[13px] text-(--st-ink-muted)">Edited {timeAgo(activeFile.updatedAt)}</p>

            <DiagramRule />

            <ProseEditor
                key={activeFile.id}
                file={activeFile}
                wikiLinkFiles={wikiLinkFiles}
                onChange={(markdown) => actions.changeFileContent(activeFile.id, markdown)}
                onOpenFile={actions.openFile}
                editorRef={editorRef}
            />
        </article>
    );
}
