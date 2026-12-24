import { BrushMark, FolioDivider } from './ornaments';

const pillars = [
    {
        mark: 'books',
        title: 'Linked lore, no graph chaos',
        body: 'Type two brackets to join one file to another. Rename either and the link still holds.',
    },
    {
        mark: 'globe',
        title: 'Maps with context',
        body: 'Pin a harbour to the file that explains it, so geography and lore stay in step.',
        inProgress: true,
    },
    {
        mark: 'telescope',
        title: 'Timelines and canon',
        body: 'Lay reigns, wars and rumours in order, and see where two accounts disagree.',
        inProgress: true,
    },
    {
        mark: 'nib',
        title: 'Quick to open, plain underneath',
        body: 'Every file is plain markdown that saves as you write. No blocks to untangle later.',
    },
] as const;

export function InProgress() {
    return <span className="rounded-full border border-(--landing-line) px-2 py-0.5 text-xs text-(--landing-muted)">In progress</span>;
}

export function Pillars() {
    return (
        <section
            id="pillars"
            aria-label="What Grimoire does"
            className="scroll-mt-6 px-5 pt-14 sm:px-8 md:pt-20"
        >
            <FolioDivider className="mx-auto max-w-[78rem]" />
            <ul className="mx-auto mt-12 grid max-w-[78rem] gap-x-10 gap-y-11 sm:grid-cols-2 md:mt-16 lg:grid-cols-4">
                {pillars.map((pillar) => (
                    <li key={pillar.title}>
                        <BrushMark
                            mark={pillar.mark}
                            className="text-(--landing-accent) dark:text-(--landing-brass)"
                        />
                        <h2 className="mt-5 font-serif text-[1.35rem] leading-snug text-balance">{pillar.title}</h2>
                        <p className="mt-2 text-[0.95rem] leading-relaxed text-pretty text-(--landing-muted)">{pillar.body}</p>
                        {'inProgress' in pillar ? (
                            <p className="mt-3">
                                <InProgress />
                            </p>
                        ) : null}
                    </li>
                ))}
            </ul>
        </section>
    );
}
