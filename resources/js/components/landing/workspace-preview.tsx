import { Check, FileText, Folder } from 'lucide-react';
import { Fragment, useState } from 'react';

import { cn } from '@/lib/utils';

interface SampleFile {
    title: string;
    type: string;
    folder: string;
    /** Paragraphs, with wiki-links written as they are in the editor: [[File title]]. */
    body: string[];
}

const sampleFiles: SampleFile[] = [
    {
        title: 'Salt-Spire Coast',
        type: 'Location',
        folder: 'Places',
        body: [
            'Eleven miles of limestone and bad weather, governed from a citadel nobody has taken by sea.',
            'Ships bound for [[The Amber Reach]] wait here for a clear night, and pay the [[Lantern Tithe]] while they do. [[Ilse Varn]] keeps the ledger.',
            'The cliffs lose a yard each winter. The oldest towers now stand closer to the edge than their builders meant them to.',
        ],
    },
    {
        title: 'The Amber Reach',
        type: 'Location',
        folder: 'Places',
        body: [
            'A river city of domes and archives, where every household keeps a star chart and argues over it at dinner.',
            'Its astronomers date the calendar from the first lamp lit on the [[Salt-Spire Coast]], a detail the coast has never let them forget.',
        ],
    },
    {
        title: 'Ilse Varn',
        type: 'Character',
        folder: 'People',
        body: [
            'Harbourmaster for nineteen years. Counts in her head, writes nothing down until the tide turns.',
            'She inherited the [[Lantern Tithe]] from her mother and has been quietly forgiving debts to crews from [[The Amber Reach]].',
        ],
    },
    {
        title: 'Lantern Tithe',
        type: 'Custom',
        folder: 'Customs',
        body: [
            'One measure of oil from every vessel at anchor, burned in the citadel tower before dawn.',
            'It began as a kindness to pilots on the [[Salt-Spire Coast]]. It is now a tax, and [[Ilse Varn]] is the only one who remembers the difference.',
        ],
    },
];

const folders = ['Places', 'People', 'Customs'];

const splitLinks = (paragraph: string) => paragraph.split(/\[\[(.+?)\]\]/);

const mentions = (title: string) => sampleFiles.filter((file) => file.body.some((paragraph) => paragraph.includes(`[[${title}]]`)));

export function WorkspacePreview() {
    const [openTitle, setOpenTitle] = useState(sampleFiles[0].title);
    const open = sampleFiles.find((file) => file.title === openTitle) ?? sampleFiles[0];
    const linkedFrom = mentions(open.title);

    return (
        <section
            id="workspace"
            aria-labelledby="workspace-heading"
            className="scroll-mt-4 px-5 pt-24 sm:px-8 md:pt-36"
        >
            <div className="mx-auto max-w-[78rem]">
                <div className="grid gap-x-16 gap-y-4 md:grid-cols-[1.15fr_1fr] md:items-end">
                    <h2
                        id="workspace-heading"
                        className="landing-heading font-serif text-balance"
                    >
                        Follow a thread without losing the page
                    </h2>
                    <p className="max-w-[34rem] text-pretty text-(--landing-muted) md:text-[1.05rem] md:leading-relaxed">
                        This is a small world you can wander. Open a file from the tree, or follow any underlined name to see where it leads.
                    </p>
                </div>

                <div className="landing-window mt-10 overflow-hidden rounded-xl md:mt-14">
                    <div className="flex h-12 items-center justify-between border-b border-(--landing-line) px-4 text-sm sm:px-5">
                        <span className="font-medium">The Saltward Isles</span>
                        <span className="inline-flex items-center gap-1.5 text-[0.8rem] text-(--landing-muted)">
                            <Check
                                aria-hidden="true"
                                className="size-3.5"
                            />
                            Saved
                        </span>
                    </div>
                    <div className="grid grid-cols-1 md:min-h-118 md:grid-cols-[14rem_minmax(0,1fr)] lg:grid-cols-[15rem_minmax(0,1fr)_16rem]">
                        <nav
                            aria-label="Sample world files"
                            className="border-(--landing-line) p-3 text-sm max-md:border-b md:border-r md:py-4"
                        >
                            <ul className="flex gap-1 max-md:overflow-x-auto md:flex-col md:gap-3">
                                {folders.map((folder) => (
                                    <li
                                        key={folder}
                                        className="max-md:contents"
                                    >
                                        <p className="flex items-center gap-2 px-2 py-1 text-(--landing-muted) max-md:hidden">
                                            <Folder
                                                aria-hidden="true"
                                                className="size-3.5"
                                            />
                                            {folder}
                                        </p>
                                        <ul className="max-md:contents">
                                            {sampleFiles
                                                .filter((file) => file.folder === folder)
                                                .map((file) => (
                                                    <li
                                                        key={file.title}
                                                        className="max-md:shrink-0"
                                                    >
                                                        <button
                                                            type="button"
                                                            aria-current={file.title === open.title ? 'page' : undefined}
                                                            onClick={() => setOpenTitle(file.title)}
                                                            className={cn(
                                                                'landing-file flex w-full items-center gap-2 rounded-md px-2 py-2 text-left whitespace-nowrap md:py-1.5 md:pl-7',
                                                                file.title === open.title && 'landing-file-open font-medium',
                                                            )}
                                                        >
                                                            <FileText
                                                                aria-hidden="true"
                                                                className="size-3.5 shrink-0 opacity-60"
                                                            />
                                                            {file.title}
                                                        </button>
                                                    </li>
                                                ))}
                                        </ul>
                                    </li>
                                ))}
                            </ul>
                        </nav>

                        <article
                            key={open.title}
                            aria-live="polite"
                            className="landing-appear min-h-84 px-5 py-7 sm:px-9 md:py-10 lg:px-12"
                        >
                            <p className="text-[0.8rem] text-(--landing-muted)">{open.type}</p>
                            <h3 className="mt-1.5 font-serif text-3xl md:text-[2.4rem] md:leading-tight">{open.title}</h3>
                            <div className="mt-5 max-w-[36rem] space-y-4 leading-[1.75]">
                                {open.body.map((paragraph) => (
                                    <p key={paragraph}>
                                        {splitLinks(paragraph).map((part, index) =>
                                            index % 2 === 1 ? (
                                                <button
                                                    key={part}
                                                    type="button"
                                                    onClick={() => setOpenTitle(part)}
                                                    className="landing-wiki cursor-pointer"
                                                >
                                                    {part}
                                                </button>
                                            ) : (
                                                <Fragment key={part}>{part}</Fragment>
                                            ),
                                        )}
                                    </p>
                                ))}
                            </div>
                        </article>

                        <aside
                            aria-label="Linked from"
                            className="border-(--landing-line) p-5 text-sm max-lg:col-span-full max-lg:border-t lg:border-l"
                        >
                            <p className="font-medium">Linked from</p>
                            <ul className="mt-3 grid gap-2.5 sm:max-lg:grid-cols-2">
                                {linkedFrom.map((file) => (
                                    <li key={file.title}>
                                        <button
                                            type="button"
                                            onClick={() => setOpenTitle(file.title)}
                                            className="landing-reference w-full cursor-pointer rounded-lg p-3 text-left"
                                        >
                                            <span className="block font-serif text-base">{file.title}</span>
                                            <span className="mt-1 line-clamp-2 block text-[0.8rem] leading-relaxed text-(--landing-muted)">
                                                {splitLinks(file.body.find((paragraph) => paragraph.includes(`[[${open.title}]]`)) ?? '').join('')}
                                            </span>
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </aside>
                    </div>
                </div>
                <p className="mt-4 text-sm text-(--landing-muted)">
                    The file tree, wiki-links and autosave are in Grimoire today. The “Linked from” panel is in progress.
                </p>
            </div>
        </section>
    );
}
