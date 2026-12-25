import { ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { useMemo } from 'react';

import { useStudio } from './studio-context';
import { RailLabel } from './studio-controls';
import { folderPath, incomingReferences, outgoingLinkIds, plainText, timeAgo, wordCount } from './studio-lib';
import { TemplateGlyph, TemplatePill } from './template-glyph';

function Section({ title, aside, children }: { title: string; aside?: React.ReactNode; children: React.ReactNode }) {
    return (
        <section className="grid gap-2.5 border-t border-(--st-hairline) px-4 py-4 first:border-t-0">
            <div className="flex items-center justify-between gap-2">
                <RailLabel>{title}</RailLabel>
                {aside}
            </div>
            {children}
        </section>
    );
}

function Fact({ label, value }: { label: string; value: React.ReactNode }) {
    return (
        <div className="flex items-baseline justify-between gap-3 text-[13px]">
            <dt className="text-(--st-ink-muted)">{label}</dt>
            <dd className="truncate text-right text-(--st-ink-soft) tabular-nums">{value}</dd>
        </div>
    );
}

export function ContextInspector() {
    const { world, files, activeFile, actions, nameFor, templateFor } = useStudio();

    const details = useMemo(() => {
        if (!activeFile) {
            return null;
        }

        return {
            words: wordCount(plainText(activeFile.content, nameFor)),
            outgoing: outgoingLinkIds(activeFile.content),
            incoming: incomingReferences(files, activeFile.id, nameFor),
        };
    }, [activeFile, files, nameFor]);

    if (!activeFile || !details) {
        return <p className="p-4 text-[13px] text-(--st-ink-muted)">Open a File to see its context.</p>;
    }

    const template = templateFor(activeFile.templateSlug);
    const path = folderPath(world.folders, activeFile.folderId);

    return (
        <div className="studio-scroll h-full overflow-y-auto pb-8">
            <Section title="Template">
                {template ? (
                    <div className="grid gap-1.5">
                        <TemplatePill
                            template={template}
                            className="justify-self-start"
                        />
                        {template.availability === 'demo' ? (
                            <p className="text-[12px] leading-relaxed text-(--st-ink-muted)">
                                Demo-only Template. Grimoire seeds World, Character, and Location today.
                            </p>
                        ) : null}
                    </div>
                ) : (
                    <p className="text-[13px] text-(--st-ink-muted)">None. Templates are optional; add one from the badge in the top bar.</p>
                )}
            </Section>

            <Section title="Details">
                <dl className="grid gap-1.5">
                    <Fact
                        label="Words"
                        value={details.words.toLocaleString()}
                    />
                    <Fact
                        label="Last edited"
                        value={timeAgo(activeFile.updatedAt)}
                    />
                    <Fact
                        label="Folder"
                        value={path.at(-1)?.name ?? 'World root'}
                    />
                </dl>
            </Section>

            <Section
                title="Outgoing Wiki-links"
                aside={<span className="text-[11px] text-(--st-ink-muted) tabular-nums">{details.outgoing.length}</span>}
            >
                {details.outgoing.length === 0 ? (
                    <p className="text-[13px] text-(--st-ink-muted)">
                        Type <span className="text-(--st-accent-text)">[[</span> in the body to link another File.
                    </p>
                ) : (
                    <ul className="-mx-1.5 grid gap-px">
                        {details.outgoing.map((targetId) => {
                            const target = files.find((file) => file.id === targetId);
                            const targetTemplate = templateFor(target?.templateSlug ?? null);

                            return (
                                <li key={targetId}>
                                    {target ? (
                                        <button
                                            type="button"
                                            onClick={() => actions.openFile(target.id)}
                                            className="group/link flex h-7 w-full min-w-0 items-center gap-2 rounded-[5px] px-1.5 text-left text-[13px] text-(--st-ink-soft) outline-none hover:bg-(--st-hover) hover:text-(--st-ink) focus-visible:ring-1 focus-visible:ring-(--st-accent-line)"
                                        >
                                            {targetTemplate ? (
                                                <TemplateGlyph
                                                    slug={targetTemplate.slug}
                                                    className="text-(--st-ink-muted)"
                                                />
                                            ) : (
                                                <span className="size-3.5 shrink-0" />
                                            )}
                                            <span className="truncate">{target.name || 'Untitled'}</span>
                                            <ArrowUpRight
                                                className="ml-auto size-3.5 shrink-0 stroke-[1.5] text-(--st-ink-muted) opacity-0 group-hover/link:opacity-100 group-focus-visible/link:opacity-100"
                                                aria-hidden="true"
                                            />
                                        </button>
                                    ) : (
                                        <span className="flex h-7 items-center gap-2 px-1.5 text-[13px] text-(--st-ink-muted) line-through">
                                            Missing File
                                        </span>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                )}
            </Section>

            <Section
                title="Incoming references"
                aside={
                    <span
                        className="rounded-full border border-(--st-hairline-strong) px-1.5 py-px text-[9.5px] font-medium tracking-[0.12em] text-(--st-ink-muted) uppercase"
                        title="A backlinks view is planned. This preview scans the demo World in your browser."
                    >
                        Preview
                    </span>
                }
            >
                {details.incoming.length === 0 ? (
                    <p className="text-[13px] text-(--st-ink-muted)">No other File links here yet.</p>
                ) : (
                    <ul className="-mx-1.5 grid gap-1">
                        {details.incoming.map(({ file, excerpt }) => (
                            <li key={file.id}>
                                <button
                                    type="button"
                                    onClick={() => actions.openFile(file.id)}
                                    className="grid w-full gap-0.5 rounded-[5px] px-1.5 py-1.5 text-left outline-none hover:bg-(--st-hover) focus-visible:ring-1 focus-visible:ring-(--st-accent-line)"
                                >
                                    <span className="flex items-center gap-2 text-[13px] text-(--st-ink-soft)">
                                        <ArrowDownLeft
                                            className="size-3.5 shrink-0 stroke-[1.5] text-(--st-ink-muted)"
                                            aria-hidden="true"
                                        />
                                        <span className="truncate">{file.name}</span>
                                    </span>
                                    <span className="line-clamp-2 pl-5.5 text-[12px] leading-snug text-(--st-ink-muted)">{excerpt}</span>
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
                <p className="text-[11.5px] leading-relaxed text-(--st-ink-muted)">
                    A full backlinks view is planned. This preview is computed in the browser for the demo.
                </p>
            </Section>
        </div>
    );
}
