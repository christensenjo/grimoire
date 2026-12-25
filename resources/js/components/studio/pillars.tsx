import { Check, FolderTree, LayoutTemplate, Link2, PenLine, type LucideIcon } from 'lucide-react';

interface Pillar {
    icon: LucideIcon;
    title: string;
    body: string;
}

const pillars: Pillar[] = [
    {
        icon: FolderTree,
        title: 'Structured Worlds & Folders',
        body: 'Each World has its own tree of Folders and Files, and a Dashboard with type counts, recent Files and quick create.',
    },
    {
        icon: PenLine,
        title: 'A rich editor that saves itself',
        body: 'Write in Markdown or reach for the toolbar. The TipTap editor autosaves as you type, so there is no save button to forget.',
    },
    {
        icon: LayoutTemplate,
        title: 'Optional Templates & inline images',
        body: 'Start a File as a Character or Location, or leave it untyped. Upload images straight into the prose where they belong.',
    },
    {
        icon: Link2,
        title: 'Wiki-links that survive renames',
        body: 'Every [[Wiki-link]] is stored by File ID, so renaming never breaks one. Each World also keeps a single Scratchpad for loose ideas.',
    },
];

export function Pillars() {
    return (
        <section
            aria-labelledby="pillars-heading"
            className="border-t border-(--s-line) px-5 py-24 sm:px-8 lg:py-32"
        >
            <div className="mx-auto max-w-[90rem]">
                <div className="flex flex-wrap items-end justify-between gap-6">
                    <div>
                        <p className="studio-eyebrow">02 · Shipped in v1</p>
                        <h2
                            id="pillars-heading"
                            className="mt-4 max-w-[40rem] font-serif text-[2.5rem] leading-[1.02] text-balance sm:text-[3.25rem]"
                        >
                            Four things Grimoire already does well.
                        </h2>
                    </div>
                    <p className="max-w-[24rem] text-[0.9375rem] leading-relaxed text-(--s-ink-2)">
                        Everything on this list works today. What is still being built is labelled further down.
                    </p>
                </div>

                <ul className="mt-14 grid gap-px overflow-hidden rounded-xl border border-(--s-line) bg-(--s-line) sm:grid-cols-2 lg:grid-cols-4">
                    {pillars.map((pillar, index) => (
                        <li
                            key={pillar.title}
                            className="flex flex-col bg-(--s-surface) p-6 sm:p-7"
                        >
                            <div className="flex items-center justify-between">
                                <span className="inline-flex size-9 items-center justify-center rounded-md border border-(--s-line-strong) text-(--s-accent)">
                                    <pillar.icon
                                        aria-hidden="true"
                                        className="size-4"
                                        strokeWidth={1.5}
                                    />
                                </span>
                                <span className="studio-eyebrow tabular-nums">{String(index + 1).padStart(2, '0')}</span>
                            </div>
                            <h3 className="mt-10 font-serif text-[1.625rem] leading-tight">{pillar.title}</h3>
                            <p className="mt-3 flex-1 text-[0.875rem] leading-relaxed text-(--s-ink-2)">{pillar.body}</p>
                            <p className="mt-8 inline-flex items-center gap-1.5 text-xs font-medium text-(--s-ink-3)">
                                <Check
                                    aria-hidden="true"
                                    className="size-3.5 text-(--s-accent)"
                                />
                                Shipped
                            </p>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}
