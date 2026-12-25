import { ArrowRight, Check, Sparkles } from 'lucide-react';
import { useEffect, useId, useState, type ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

import { atlasKindOf } from './layout';
import { FolderSelect, TemplatePicker, suggestFolderId } from './placement-fields';
import { TemplateGlyph } from './template-glyph';
import type { ScratchpadFragment, TemplateSlug } from './types';
import { applyMentions, detectMentions, ghostKey, suggestFileFromFragment } from './wiki-links';
import { WikiProse } from './wiki-prose';
import { useWorldLoom } from './world-loom-context';

/** Shows a fragment with its detected mentions underlined, before anything is linked. */
function FragmentText({ text }: { text: string }) {
    const { derived } = useWorldLoom();
    const mentions = detectMentions(text, derived.atlasFiles);
    const parts: ReactNode[] = [];
    let cursor = 0;

    for (const mention of mentions) {
        parts.push(text.slice(cursor, mention.start));
        parts.push(
            <span
                key={mention.start}
                className="underline decoration-(--loom-accent)/70 decoration-dotted decoration-1 underline-offset-[3px]"
            >
                {mention.matchedText}
            </span>,
        );
        cursor = mention.end;
    }

    parts.push(text.slice(cursor));

    return <span>{parts}</span>;
}

function PromoteForm({ fragment }: { fragment: ScratchpadFragment }) {
    const { state, derived, actions } = useWorldLoom();
    const nameId = useId();
    const suggestion = suggestFileFromFragment(fragment.text);
    const [name, setName] = useState(suggestion.name);
    const [templateSlug, setTemplateSlug] = useState<TemplateSlug | null>(null);
    const [folderId, setFolderId] = useState<number | null>(null);
    const mentions = detectMentions(suggestion.body, derived.atlasFiles);
    const [declinedFileIds, setDeclinedFileIds] = useState<number[]>([]);
    const acceptedMentions = mentions.filter((mention) => !declinedFileIds.includes(mention.fileId));
    const body = applyMentions(suggestion.body, acceptedMentions);
    const trimmedName = name.trim();
    const resolvesGhost = derived.ghosts.find((ghost) => ghost.key === ghostKey(trimmedName));
    const nameTaken = derived.atlasFiles.some((file) => ghostKey(file.name) === ghostKey(trimmedName));
    const previewKey = [...acceptedMentions.map((mention) => mention.fileId), ...(resolvesGhost?.sourceFileIds ?? [])].join();
    const { setPreview } = actions;

    useEffect(() => {
        setPreview(previewKey === '' ? [] : previewKey.split(',').map(Number));
    }, [previewKey, setPreview]);

    useEffect(() => () => setPreview([]), [setPreview]);

    return (
        <form
            className="flex flex-col gap-5 border-t border-(--loom-rule) pt-4"
            onSubmit={(event) => {
                event.preventDefault();

                if (trimmedName !== '' && !nameTaken) {
                    actions.promoteFragment(fragment.index, { name: trimmedName, folderId, templateSlug, content: body });
                }
            }}
        >
            <div className="flex flex-col gap-2">
                <Label
                    htmlFor={nameId}
                    className="text-xs font-medium tracking-[0.14em] text-(--loom-muted) uppercase"
                >
                    File name
                </Label>
                <Input
                    id={nameId}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    aria-invalid={nameTaken || undefined}
                    className="h-10 border-(--loom-rule-strong) bg-(--loom-raised) font-serif text-lg dark:bg-(--loom-raised)"
                />
                {nameTaken ? <p className="text-xs text-(--loom-accent)">A File with this name already exists in this World.</p> : null}
                {resolvesGhost ? (
                    <p className="flex items-start gap-2 text-xs text-(--loom-accent)">
                        <Sparkles className="mt-px size-3.5 shrink-0" />
                        <span>
                            Resolves the Unwritten Mention <span className="font-serif text-sm italic">{resolvesGhost.name}</span> in{' '}
                            {resolvesGhost.sourceFileIds.length} {resolvesGhost.sourceFileIds.length === 1 ? 'File' : 'Files'}.
                        </span>
                    </p>
                ) : null}
            </div>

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

            <fieldset className="flex flex-col gap-2">
                <legend className="mb-2 text-xs font-medium tracking-[0.14em] text-(--loom-muted) uppercase">Detected mentions</legend>
                {mentions.length > 0 ? (
                    <ul className="flex flex-col divide-y divide-(--loom-rule) rounded-[4px] border border-(--loom-rule-strong)">
                        {mentions.map((mention) => {
                            const file = derived.fileById.get(mention.fileId);
                            const checked = !declinedFileIds.includes(mention.fileId);

                            return (
                                <li key={mention.fileId}>
                                    <label className="flex cursor-pointer items-center gap-3 px-3 py-2 text-sm hover:bg-(--loom-wash)">
                                        <Checkbox
                                            checked={checked}
                                            onCheckedChange={(next) =>
                                                setDeclinedFileIds((current) =>
                                                    next ? current.filter((id) => id !== mention.fileId) : [...current, mention.fileId],
                                                )
                                            }
                                            className="border-(--loom-rule-strong) data-checked:border-(--loom-blood) data-checked:bg-(--loom-blood) data-checked:text-(--loom-on-blood) dark:data-checked:bg-(--loom-blood)"
                                        />
                                        <span className="text-(--loom-muted)">“{mention.matchedText}”</span>
                                        <ArrowRight className="size-3 text-(--loom-muted)" />
                                        <span className="flex min-w-0 items-center gap-1.5 font-medium">
                                            {file ? <TemplateGlyph kind={atlasKindOf(file)} /> : null}
                                            <span className="truncate">{mention.fileName}</span>
                                        </span>
                                    </label>
                                </li>
                            );
                        })}
                    </ul>
                ) : (
                    <p className="text-sm text-(--loom-muted)">No existing Files are mentioned. The File will start unlinked.</p>
                )}
            </fieldset>

            <div className="flex flex-col gap-2">
                <span className="text-xs font-medium tracking-[0.14em] text-(--loom-muted) uppercase">Preview</span>
                <div className="rounded-[4px] border border-(--loom-rule) bg-(--loom-raised) p-4">
                    <p className="mb-2 font-serif text-xl">{trimmedName || 'Untitled'}</p>
                    <WikiProse
                        content={body}
                        className="text-sm"
                    />
                </div>
            </div>

            <Button
                type="submit"
                disabled={trimmedName === '' || nameTaken}
                className="h-10 bg-(--loom-blood) text-(--loom-on-blood) hover:bg-(--loom-blood)/90"
            >
                Promote to File
                <span className="text-(--loom-on-blood)/70">
                    · {acceptedMentions.length} {acceptedMentions.length === 1 ? 'link' : 'links'}
                </span>
            </Button>
        </form>
    );
}

export function ScratchpadTriage() {
    const { state, derived, actions } = useWorldLoom();
    const [selectedText, setSelectedText] = useState<string | null>(derived.fragments[0]?.text ?? null);
    const selected = derived.fragments.find((fragment) => fragment.text === selectedText) ?? null;
    const receipt = state.receipt?.origin === 'scratchpad' ? state.receipt : null;

    return (
        <div className="flex flex-col gap-5">
            <header className="flex flex-col gap-1.5">
                <h2 className="font-serif text-[1.9rem] leading-none">Scratchpad</h2>
                <p className="text-sm text-(--loom-muted)">
                    One per World. When a fragment earns a place, promote it to a File and its links join the atlas.
                </p>
            </header>

            {receipt ? (
                <div
                    role="status"
                    className="flex items-start gap-3 rounded-[4px] border border-(--loom-accent) bg-(--loom-wash) p-3 text-sm"
                >
                    <Check className="mt-0.5 size-4 shrink-0 text-(--loom-accent)" />
                    <div className="flex flex-1 flex-col gap-1">
                        <p>
                            <span className="font-serif text-base">{receipt.name}</span> is now a File with {receipt.linkCount} Wiki-
                            {receipt.linkCount === 1 ? 'link' : 'links'}
                            {receipt.resolvedMentionCount > 0
                                ? `, resolving mentions in ${receipt.resolvedMentionCount} ${receipt.resolvedMentionCount === 1 ? 'File' : 'Files'}`
                                : ''}
                            .
                        </p>
                        <button
                            type="button"
                            onClick={() => actions.select({ kind: 'file', fileId: receipt.fileId })}
                            className="w-fit cursor-pointer text-xs font-medium text-(--loom-accent) underline underline-offset-2"
                        >
                            Open in Peek
                        </button>
                    </div>
                </div>
            ) : null}

            {derived.fragments.length === 0 ? (
                <p className="rounded-[4px] border border-dashed border-(--loom-rule-strong) p-6 text-center text-sm text-(--loom-muted)">
                    The Scratchpad is clear. Every fragment has a home.
                </p>
            ) : (
                <ol className="flex flex-col gap-2">
                    {derived.fragments.map((fragment) => {
                        const isSelected = selected?.text === fragment.text;

                        return (
                            <li
                                key={fragment.text}
                                className={cn(
                                    'rounded-[4px] border transition-colors',
                                    isSelected
                                        ? 'border-(--loom-accent) bg-(--loom-surface)'
                                        : 'border-(--loom-rule) hover:border-(--loom-rule-strong)',
                                )}
                            >
                                <button
                                    type="button"
                                    aria-expanded={isSelected}
                                    onClick={() => setSelectedText(isSelected ? null : fragment.text)}
                                    className="flex w-full cursor-pointer gap-3 p-3 text-left text-sm leading-relaxed focus-visible:outline-2 focus-visible:outline-(--loom-accent)"
                                >
                                    <span className="pt-0.5 font-serif text-xs text-(--loom-muted) italic tabular-nums">
                                        {String(fragment.index + 1).padStart(2, '0')}
                                    </span>
                                    <FragmentText text={fragment.text} />
                                </button>
                                {isSelected ? (
                                    <div className="px-3 pb-3">
                                        <PromoteForm
                                            key={fragment.text}
                                            fragment={fragment}
                                        />
                                    </div>
                                ) : null}
                            </li>
                        );
                    })}
                </ol>
            )}
        </div>
    );
}
