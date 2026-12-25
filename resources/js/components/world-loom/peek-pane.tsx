import { ArrowDownLeft, ArrowUpRight, FilePlus2 } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';

import { atlasKindOf } from './layout';
import { FolderSelect, TemplatePicker, suggestFolderId } from './placement-fields';
import { TemplateGlyph } from './template-glyph';
import { SHIPPED_TEMPLATE_SLUGS, type GhostMention, type LoomFile, type TemplateSlug } from './types';
import { extractGhostNames, ghostKey } from './wiki-links';
import { WikiProse } from './wiki-prose';
import { useWorldLoom } from './world-loom-context';

function SectionHeading({ children, aside }: { children: React.ReactNode; aside?: React.ReactNode }) {
    return (
        <div className="flex items-baseline justify-between gap-3 border-b border-(--loom-rule) pb-1.5">
            <h3 className="text-[11px] font-medium tracking-[0.18em] text-(--loom-muted) uppercase">{children}</h3>
            {aside}
        </div>
    );
}

function PlannedTag({ children = 'Planned' }: { children?: React.ReactNode }) {
    return (
        <span className="rounded-[3px] border border-(--loom-rule-strong) px-1.5 py-px text-[10px] font-medium tracking-wide text-(--loom-muted)">
            {children}
        </span>
    );
}

function FileRow({ file, direction }: { file: LoomFile; direction: 'out' | 'in' }) {
    const { actions } = useWorldLoom();
    const Arrow = direction === 'out' ? ArrowUpRight : ArrowDownLeft;

    return (
        <li>
            <button
                type="button"
                onClick={() => actions.select({ kind: 'file', fileId: file.id })}
                className="group flex w-full cursor-pointer items-center gap-2.5 py-1.5 text-left text-sm hover:text-(--loom-accent) focus-visible:outline-2 focus-visible:outline-(--loom-accent)"
            >
                <TemplateGlyph kind={atlasKindOf(file)} />
                <span className="flex-1 truncate">{file.name}</span>
                <Arrow className="size-3.5 text-(--loom-muted) group-hover:text-(--loom-accent)" />
            </button>
        </li>
    );
}

function FilePeek({ file }: { file: LoomFile }) {
    const { state, derived, actions } = useWorldLoom();
    const kind = atlasKindOf(file);
    const folder = state.folders.find((candidate) => candidate.id === file.folderId);
    const outgoing = derived.links.filter((link) => link.sourceFileId === file.id).map((link) => derived.fileById.get(link.targetFileId));
    const incoming = derived.links.filter((link) => link.targetFileId === file.id).map((link) => derived.fileById.get(link.sourceFileId));
    const unwritten = extractGhostNames(file.content)
        .map((name) => derived.ghosts.find((ghost) => ghost.key === ghostKey(name)))
        .filter((ghost): ghost is GhostMention => ghost !== undefined);
    const isFresh = state.freshFileId === file.id;

    return (
        <article className="flex flex-col gap-6">
            <header className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 rounded-[3px] border border-(--loom-rule-strong) px-2 py-1 font-medium">
                        <TemplateGlyph kind={kind} />
                        {file.template ? file.template.name : 'No Template'}
                    </span>
                    {file.template && !SHIPPED_TEMPLATE_SLUGS.has(file.template.slug) ? <PlannedTag>Planned Template</PlannedTag> : null}
                    {isFresh ? <span className="rounded-[3px] bg-(--loom-blood) px-2 py-1 font-medium text-(--loom-on-blood)">New File</span> : null}
                    <span className="ml-auto text-(--loom-muted)">{folder ? `${folder.name} /` : 'World root /'}</span>
                </div>
                <h2 className="font-serif text-[2.1rem] leading-[1.05] tracking-[-0.01em] text-balance">{file.name}</h2>
            </header>

            {file.content.trim() === '' ? (
                <p className="border-l border-(--loom-accent) pl-3 text-sm text-(--loom-muted)">
                    Nothing written yet. Its Wiki-links come from the Files that mentioned it, and they now point here by File id.
                </p>
            ) : (
                <WikiProse
                    content={file.content}
                    dropCap
                />
            )}

            <section className="flex flex-col gap-1">
                <SectionHeading aside={<span className="text-xs text-(--loom-muted) tabular-nums">{outgoing.length}</span>}>Links to</SectionHeading>
                {outgoing.length > 0 ? (
                    <ul className="divide-y divide-(--loom-rule)">
                        {outgoing.map((target) =>
                            target ? (
                                <FileRow
                                    key={target.id}
                                    file={target}
                                    direction="out"
                                />
                            ) : null,
                        )}
                    </ul>
                ) : (
                    <p className="py-1.5 text-sm text-(--loom-muted)">No outgoing Wiki-links.</p>
                )}
            </section>

            <section className="flex flex-col gap-1">
                <SectionHeading
                    aside={
                        <span className="flex items-center gap-2 text-xs text-(--loom-muted) tabular-nums">
                            <PlannedTag>Backlinks · Planned</PlannedTag>
                            {incoming.length}
                        </span>
                    }
                >
                    Linked from
                </SectionHeading>
                {incoming.length > 0 ? (
                    <ul className="divide-y divide-(--loom-rule)">
                        {incoming.map((source) =>
                            source ? (
                                <FileRow
                                    key={source.id}
                                    file={source}
                                    direction="in"
                                />
                            ) : null,
                        )}
                    </ul>
                ) : (
                    <p className="py-1.5 text-sm text-(--loom-muted)">No File links here yet.</p>
                )}
            </section>

            {unwritten.length > 0 ? (
                <section className="flex flex-col gap-2">
                    <SectionHeading>Unwritten Mentions</SectionHeading>
                    <ul className="flex flex-col gap-1.5">
                        {unwritten.map((ghost) => (
                            <li key={ghost.key}>
                                <button
                                    type="button"
                                    onClick={() => actions.select({ kind: 'ghost', key: ghost.key })}
                                    className="flex w-full cursor-pointer items-center gap-2.5 py-1 text-left font-serif text-base text-(--loom-accent) italic hover:underline focus-visible:outline-2 focus-visible:outline-(--loom-accent)"
                                >
                                    <TemplateGlyph kind="ghost" />
                                    {ghost.name}
                                    <span className="ml-auto font-sans text-xs text-(--loom-muted) not-italic">Write it →</span>
                                </button>
                            </li>
                        ))}
                    </ul>
                </section>
            ) : null}
        </article>
    );
}

function mentionContext(content: string, name: string, fileById: Map<number, LoomFile>): string {
    const plain = content.replace(/\[\[file:(\d+)\]\]/g, (token, id: string) => fileById.get(Number(id))?.name ?? token);
    const sentence = plain.split(/(?<=[.?!])\s+/).find((candidate) => candidate.toLowerCase().includes(`[[${name.toLowerCase()}]]`));

    return (sentence ?? '').replace(/\[\[([^\]]+)\]\]/g, '$1');
}

function GhostPeek({ ghost }: { ghost: GhostMention }) {
    const { state, derived, actions } = useWorldLoom();
    const [templateSlug, setTemplateSlug] = useState<TemplateSlug | null>(null);
    const [folderId, setFolderId] = useState<number | null>(null);
    const sources = ghost.sourceFileIds.map((id) => derived.fileById.get(id)).filter((file): file is LoomFile => file !== undefined);

    return (
        <article className="flex flex-col gap-6">
            <header className="flex flex-col gap-3">
                <div className="flex items-center gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 rounded-[3px] border border-dashed border-(--loom-accent) px-2 py-1 font-medium text-(--loom-accent)">
                        <TemplateGlyph kind="ghost" />
                        Unwritten Mention
                    </span>
                    <span className="ml-auto text-(--loom-muted)">No File yet</span>
                </div>
                <h2 className="font-serif text-[2.1rem] leading-[1.05] text-(--loom-accent) italic">{ghost.name}</h2>
                <p className="text-sm text-(--loom-muted)">
                    Mentioned as <code className="font-mono text-xs">[[{ghost.name}]]</code> in {sources.length}{' '}
                    {sources.length === 1 ? 'File' : 'Files'}. Creating the File turns every mention into a Wiki-link stored by File id.
                </p>
            </header>

            <section className="flex flex-col gap-2">
                <SectionHeading>Mentioned in</SectionHeading>
                <ul className="flex flex-col gap-3">
                    {sources.map((file) => (
                        <li
                            key={file.id}
                            className="flex flex-col gap-1"
                        >
                            <button
                                type="button"
                                onClick={() => actions.select({ kind: 'file', fileId: file.id })}
                                className="flex cursor-pointer items-center gap-2 text-left text-sm font-medium hover:text-(--loom-accent) focus-visible:outline-2 focus-visible:outline-(--loom-accent)"
                            >
                                <TemplateGlyph kind={atlasKindOf(file)} />
                                {file.name}
                            </button>
                            <p className="border-l border-(--loom-rule-strong) pl-3 font-serif text-[15px] leading-snug text-(--loom-muted) italic">
                                “{mentionContext(file.content, ghost.name, derived.fileById)}”
                            </p>
                        </li>
                    ))}
                </ul>
            </section>

            <section className="flex flex-col gap-4 rounded-[4px] border border-(--loom-rule-strong) bg-(--loom-raised) p-4">
                <SectionHeading>Create File</SectionHeading>
                <TemplatePicker
                    value={templateSlug}
                    onChange={(next) => {
                        setTemplateSlug(next);
                        setFolderId(suggestFolderId(derived.atlasFiles, next));
                    }}
                />
                <FolderSelect
                    folders={state.folders}
                    value={folderId}
                    onChange={setFolderId}
                />
                <Button
                    type="button"
                    onClick={() => actions.createFileFromGhost(ghost, templateSlug, folderId)}
                    className="h-10 bg-(--loom-blood) text-(--loom-on-blood) hover:bg-(--loom-blood)/90"
                >
                    <FilePlus2 />
                    Create “{ghost.name}”
                </Button>
            </section>
        </article>
    );
}

export function PeekPane() {
    const { state, derived } = useWorldLoom();
    const { selection } = state;

    if (selection?.kind === 'file') {
        const file = derived.fileById.get(selection.fileId);

        if (file) {
            return (
                <FilePeek
                    key={file.id}
                    file={file}
                />
            );
        }
    }

    if (selection?.kind === 'ghost') {
        const ghost = derived.ghosts.find((candidate) => candidate.key === selection.key);

        if (ghost) {
            return (
                <GhostPeek
                    key={ghost.key}
                    ghost={ghost}
                />
            );
        }
    }

    return (
        <div className="flex flex-col gap-3 py-8 text-center">
            <p className="font-serif text-2xl">Nothing selected</p>
            <p className="text-sm text-(--loom-muted)">
                Choose a File in the atlas to read it here. Dashed marks are mentions that have no File yet.
            </p>
        </div>
    );
}
