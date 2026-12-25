import { Info, Plus } from 'lucide-react';

import { Eyebrow, SectionHeader } from '@/components/brand/brand-ui';

const principles = [
    {
        name: 'Calm',
        rule: 'Say what happened, then stop. No exclamation marks, no celebration for routine work.',
        yes: 'Saved',
        no: 'Woohoo! Your changes are safe and sound!',
    },
    {
        name: 'Literary',
        rule: 'Write like an editor’s margin note: exact nouns, plain verbs, the writer’s own world as the example.',
        yes: 'This World has no Files yet.',
        no: 'Your tome awaits its first scribblings, adventurer.',
    },
    {
        name: 'Architectural',
        rule: 'Name things by their structure and place. Use the canonical terms, capitalised, every time.',
        yes: 'Move to Folder…',
        no: 'Banish to the depths…',
    },
    {
        name: 'Honest',
        rule: 'Describe only what ships. Anything else is labelled Planned, or left out.',
        yes: 'Maps are planned.',
        no: 'Map your realm in seconds!',
    },
];

const registers = [
    { label: 'Tavern-fantasy', verdict: 'Never', copy: 'Hark! Thy realm lies barren. Inscribe thy first scroll!' },
    { label: 'Enterprise SaaS', verdict: 'Never', copy: 'No content items found. Click “Create” to add a new document to this workspace.' },
    { label: 'Grimoire', verdict: 'Always', copy: 'This World is empty. Start with a File, or jot something in the Scratchpad.' },
];

const terms = [
    {
        term: 'World',
        meaning: 'The top-level container for one fictional universe: its Folders, Files, and images.',
        say: 'Create a World',
        avoid: 'Setting, Vault, Realm, Project',
    },
    {
        term: 'File',
        meaning: 'A free-form document inside a World, stored as markdown, optionally typed by a Template.',
        say: 'New File',
        avoid: 'Document, Note, Page',
    },
    { term: 'Folder', meaning: 'A user-named grouping of Files in a World’s tree.', say: 'New Folder', avoid: 'Directory' },
    {
        term: 'Scratchpad',
        meaning: 'The one designated File per World for unsorted, spur-of-the-moment notes.',
        say: 'Open Scratchpad',
        avoid: 'Inbox, Quick notes, Daily note',
    },
    {
        term: 'Template',
        meaning: 'An optional preset that pre-fills a File and stamps a type such as Character or Location.',
        say: 'Apply Template',
        avoid: 'Asset type, Schema',
    },
    {
        term: 'Wiki-link',
        meaning: 'A [[…]] reference to another File in the same World, stored by File id so renames don’t break it.',
        say: 'Link a File',
        avoid: 'Backlink, Mention',
    },
];

const shipped = ['Worlds', 'Folders', 'Files with autosave', 'Optional Templates', 'Wiki-links', 'Inline images', 'Scratchpad', 'Dashboard'];
const planned = ['Maps', 'Timelines', 'Backlinks view', 'Soundscapes', 'Sandbox', 'Community library', 'Local-first & desktop sync', 'AI assistant'];

function EmptyState({ title, body, action }: { title: string; body: string; action: string }) {
    return (
        <div className="flex flex-col items-start gap-3 rounded-md border border-dashed border-(--b-border-strong) p-5">
            <p className="font-serif text-xl">{title}</p>
            <p className="text-sm leading-relaxed text-(--b-ink-muted)">{body}</p>
            <span className="inline-flex h-8 items-center gap-1.5 rounded-md border border-(--b-primary-edge) bg-(--b-primary) px-3 font-sans text-sm font-medium text-(--b-primary-ink)">
                <Plus className="size-3.5" />
                {action}
            </span>
        </div>
    );
}

function Tooltip({ children }: { children: string }) {
    return (
        <span className="inline-flex w-fit items-center gap-1.5 rounded-md bg-(--b-ink) px-2.5 py-1.5 font-sans text-xs text-(--b-surface)">
            <Info className="size-3" />
            {children}
        </span>
    );
}

export function VoiceSection() {
    return (
        <section
            aria-labelledby="voice"
            className="flex flex-col gap-8"
        >
            <SectionHeader
                id="voice"
                index="04 · Voice"
                title="Calm, literary, architectural"
            >
                Never tavern-fantasy, never sterile enterprise SaaS. Grimoire sounds like a well-made reference book: it names things precisely, stays
                out of the writer’s way, and never claims a feature it hasn’t shipped.
            </SectionHeader>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                {principles.map((principle) => (
                    <article
                        key={principle.name}
                        className="flex flex-col gap-3 rounded-lg border border-(--b-border) bg-(--b-raised) p-5"
                    >
                        <h3 className="font-serif text-2xl">{principle.name}</h3>
                        <p className="text-sm leading-relaxed text-(--b-ink-muted)">{principle.rule}</p>
                        <div className="mt-auto flex flex-col gap-1.5 pt-2 font-sans text-sm">
                            <p>
                                <span className="mr-2 text-xs font-medium text-(--b-accent)">Say</span>
                                {principle.yes}
                            </p>
                            <p className="text-(--b-ink-muted)">
                                <span className="mr-2 text-xs font-medium">Not</span>
                                <span className="line-through decoration-(--b-ink-muted)/50">{principle.no}</span>
                            </p>
                        </div>
                    </article>
                ))}
            </div>

            <div className="flex flex-col gap-3">
                <h3 className="font-serif text-2xl">One message, three registers</h3>
                <div className="grid gap-3 md:grid-cols-3">
                    {registers.map((register) => (
                        <figure
                            key={register.label}
                            className={
                                register.verdict === 'Always'
                                    ? 'flex flex-col gap-2 rounded-md border border-(--b-accent) bg-(--b-accent-wash) p-4'
                                    : 'flex flex-col gap-2 rounded-md border border-(--b-border) p-4'
                            }
                        >
                            <Eyebrow>
                                {register.label} · {register.verdict}
                            </Eyebrow>
                            <blockquote className={register.verdict === 'Always' ? 'text-[15px]' : 'text-[15px] text-(--b-ink-muted)'}>
                                {register.copy}
                            </blockquote>
                        </figure>
                    ))}
                </div>
            </div>

            <div className="flex flex-col gap-3">
                <h3 className="font-serif text-2xl">Canonical terms</h3>
                <div className="overflow-x-auto rounded-md border border-(--b-border)">
                    <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                        <thead className="bg-(--b-sunken) font-sans text-xs text-(--b-ink-muted)">
                            <tr>
                                <th className="px-3 py-2 font-medium">Term</th>
                                <th className="px-3 py-2 font-medium">What it is</th>
                                <th className="px-3 py-2 font-medium">In a control</th>
                                <th className="px-3 py-2 font-medium">Never call it</th>
                            </tr>
                        </thead>
                        <tbody>
                            {terms.map((row) => (
                                <tr
                                    key={row.term}
                                    className="border-t border-(--b-border) align-top"
                                >
                                    <th className="px-3 py-2.5 font-serif text-lg font-normal">{row.term}</th>
                                    <td className="px-3 py-2.5 leading-relaxed text-(--b-ink-muted)">{row.meaning}</td>
                                    <td className="px-3 py-2.5 font-sans font-medium whitespace-nowrap">{row.say}</td>
                                    <td className="px-3 py-2.5 text-(--b-ink-muted)">{row.avoid}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="flex flex-col gap-3">
                <h3 className="font-serif text-2xl">Microcopy in place</h3>
                <div className="grid gap-4 lg:grid-cols-3 lg:items-start">
                    <EmptyState
                        title="No Worlds yet"
                        body="A World holds everything for one fictional universe: its Folders, Files, and images."
                        action="Create a World"
                    />
                    <EmptyState
                        title="Nothing in Locations"
                        body="Add the first File to this Folder. Templates are optional."
                        action="New File"
                    />
                    <div className="flex flex-col gap-3 rounded-md border border-(--b-border) p-5">
                        <Eyebrow>Tooltips &amp; status</Eyebrow>
                        <Tooltip>Type [[ to link a File</Tooltip>
                        <Tooltip>Templates are optional. You can apply one later.</Tooltip>
                        <Tooltip>Insert an image into this File</Tooltip>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1 font-sans text-xs text-(--b-ink-muted)">
                            <span>Saving…</span>
                            <span>Saved</span>
                            <span className="text-(--b-accent)">Couldn’t save your last change. Try again.</span>
                        </div>
                        <p className="font-serif text-lg text-(--b-ink-muted) italic">Scratchpad placeholder: Jot it down. Sort it later.</p>
                    </div>
                </div>
            </div>

            <div className="flex flex-col gap-3">
                <h3 className="font-serif text-2xl">What we can claim today</h3>
                <div className="grid gap-4 md:grid-cols-2">
                    <div className="flex flex-col gap-2 rounded-md border border-(--b-border) p-4">
                        <Eyebrow>Shipped · say it plainly</Eyebrow>
                        <ul className="flex flex-wrap gap-1.5">
                            {shipped.map((feature) => (
                                <li
                                    key={feature}
                                    className="rounded-sm border border-(--b-border-strong) px-2 py-1 font-sans text-xs"
                                >
                                    {feature}
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="flex flex-col gap-2 rounded-md border border-dashed border-(--b-border-strong) p-4">
                        <Eyebrow>Not shipped · label “Planned” or leave out</Eyebrow>
                        <ul className="flex flex-wrap gap-1.5">
                            {planned.map((feature) => (
                                <li
                                    key={feature}
                                    className="rounded-sm border border-dashed border-(--b-border) px-2 py-1 font-sans text-xs text-(--b-ink-muted)"
                                >
                                    {feature} <span className="text-(--b-accent)">· Planned</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        </section>
    );
}
