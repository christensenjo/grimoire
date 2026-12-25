import { useState } from 'react';

import { Eyebrow, SectionHeader, Segmented } from '@/components/brand/brand-ui';
import { Lombardic } from '@/components/lombardic';
import { cn } from '@/lib/utils';

type Face = 'dutch' | 'goudy-initial' | 'goudy-full' | 'geist';
type BodyFace = 'geist' | 'dutch';
type Role = 'headline' | 'title' | 'body' | 'meta';
type Verdict = 'Use' | 'Sparingly' | 'Avoid';

const faceLabels: Record<Face, string> = {
    dutch: 'Dutch Mediaeval',
    'goudy-initial': 'Goudy initial',
    'goudy-full': 'Goudy full',
    geist: 'Geist 500',
};

const faceColumns: { face: Face; heading: string; detail: string }[] = [
    { face: 'dutch', heading: 'Dutch Mediaeval Pro', detail: '400 · 700 · italic' },
    { face: 'goudy-initial', heading: 'LTC Goudy Text Pro', detail: 'Initial only' },
    { face: 'goudy-full', heading: 'LTC Goudy Text Pro', detail: 'Full setting' },
    { face: 'geist', heading: 'Geist', detail: '400 body · 500 controls' },
];

const roles: { role: Role; label: string; sample: string }[] = [
    { role: 'headline', label: 'Marketing headline', sample: 'Build worlds that hold together.' },
    { role: 'title', label: 'File title', sample: 'The Drowned Archive' },
    {
        role: 'body',
        label: 'Body prose',
        sample: 'Its shelves flood twice a year, so the archivists write in wax and keep a second copy of every map at Vesper Quay.',
    },
    { role: 'meta', label: 'Metadata label', sample: 'Location · 412 words · Edited today' },
];

const verdicts: Record<Role, Record<Face, [Verdict, string]>> = {
    headline: {
        dutch: ['Use', 'The house voice: literary without costume.'],
        'goudy-initial': ['Sparingly', 'Hero only, one initial per page.'],
        'goudy-full': ['Avoid', 'Blackletter at length reads as tavern-fantasy.'],
        geist: ['Sparingly', 'Clear on product pages, but loses the literary voice.'],
    },
    title: {
        dutch: ['Use', 'Gives each File the weight of a chapter heading.'],
        'goudy-initial': ['Avoid', 'Repeats on every File and turns lists into noise.'],
        'goudy-full': ['Avoid', 'Unreadable for invented names.'],
        geist: ['Use', 'For dense places: tree, tabs, search results.'],
    },
    body: {
        dutch: ['Sparingly', 'A possible reading preference; not the default.'],
        'goudy-initial': ['Sparingly', 'One drop cap on long marketing prose. Never in the editor.'],
        'goudy-full': ['Avoid', 'Not a text face.'],
        geist: ['Use', 'Geist 400 at 15–16px: neutral, fast, no costume.'],
    },
    meta: {
        dutch: ['Avoid', 'Old-style figures and a small x-height blur at 11px.'],
        'goudy-initial': ['Avoid', 'Decoration has no place in metadata.'],
        'goudy-full': ['Avoid', 'Illegible at label sizes.'],
        geist: ['Use', 'Geist 500, 11px, tracked caps.'],
    },
};

const roleClass: Record<Role, string> = {
    headline: 'text-[28px] leading-[1.1]',
    title: 'text-[24px] leading-tight',
    body: 'text-[15px] leading-relaxed',
    meta: 'text-[11px] tracking-[0.12em] uppercase',
};

/** Sets text in one face. Goudy initial-only pairs the illuminated letter with Dutch for display and Geist for text roles. */
function FaceText({ face, role, text, className }: { face: Face; role: Role; text: string; className?: string }) {
    const isTextRole = role === 'body' || role === 'meta';

    if (face === 'goudy-initial') {
        return (
            <Lombardic
                text={text}
                className={cn(isTextRole ? 'font-sans' : 'font-serif', className)}
                letterClassName={cn('text-(--b-accent)', isTextRole ? 'text-[1.6em] leading-none' : 'text-[1.3em] leading-none')}
            />
        );
    }

    const faceClass: Record<Exclude<Face, 'goudy-initial'>, string> = {
        dutch: 'font-serif',
        'goudy-full': 'font-title',
        geist: isTextRole && role === 'body' ? 'font-sans font-normal' : 'font-sans font-medium',
    };

    return <span className={cn(faceClass[face], className)}>{text}</span>;
}

const verdictTone: Record<Verdict, string> = {
    Use: 'bg-(--b-primary) text-(--b-primary-ink) border-(--b-primary-edge)',
    Sparingly: 'border-(--b-border-strong) text-(--b-ink)',
    Avoid: 'border-(--b-border) text-(--b-ink-muted) line-through decoration-(--b-ink-muted)/60',
};

function PairingMatrix() {
    return (
        <div className="overflow-x-auto rounded-lg border border-(--b-border)">
            <table className="w-full min-w-[920px] table-fixed border-collapse text-left">
                <thead className="bg-(--b-sunken)">
                    <tr>
                        <th className="w-40 px-4 py-3 align-bottom font-sans text-xs font-medium text-(--b-ink-muted)">Role</th>
                        {faceColumns.map((column) => (
                            <th
                                key={column.face}
                                className="px-4 py-3 align-bottom"
                            >
                                <span className="block font-sans text-sm font-medium">{column.heading}</span>
                                <span className="block font-sans text-xs font-normal text-(--b-ink-muted)">{column.detail}</span>
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {roles.map(({ role, label, sample }) => (
                        <tr
                            key={role}
                            className="border-t border-(--b-border) align-top"
                        >
                            <th className="px-4 py-4 font-sans text-sm font-medium">{label}</th>
                            {faceColumns.map(({ face }) => {
                                const [verdict, reason] = verdicts[role][face];

                                return (
                                    <td
                                        key={face}
                                        className="px-4 py-4"
                                    >
                                        <div className="flex flex-col gap-3">
                                            <FaceText
                                                face={face}
                                                role={role}
                                                text={sample}
                                                className={cn('block', roleClass[role], role === 'meta' ? 'text-(--b-ink-muted)' : null)}
                                            />
                                            <div className="flex flex-col gap-1">
                                                <span
                                                    className={cn(
                                                        'w-fit rounded-sm border px-1.5 py-0.5 font-sans text-[11px] leading-none font-medium',
                                                        verdictTone[verdict],
                                                    )}
                                                >
                                                    {verdict}
                                                </span>
                                                <span className="font-sans text-xs leading-snug text-(--b-ink-muted)">{reason}</span>
                                            </div>
                                        </div>
                                    </td>
                                );
                            })}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export function TypeSection() {
    const [headlineFace, setHeadlineFace] = useState<Face>('dutch');
    const [titleFace, setTitleFace] = useState<Face>('dutch');
    const [bodyFace, setBodyFace] = useState<BodyFace>('geist');
    const [headline, setHeadline] = useState('Build worlds that hold together.');
    const [title, setTitle] = useState('The Drowned Archive');
    const [headlineSize, setHeadlineSize] = useState(56);

    const faceOptions = (Object.keys(faceLabels) as Face[]).map((face) => ({ value: face, label: faceLabels[face] }));

    return (
        <section
            aria-labelledby="type"
            className="flex flex-col gap-8"
        >
            <SectionHeader
                id="type"
                index="03 · Type"
                title="A pairing lab for three faces"
            >
                Geist runs the product, Dutch Mediaeval carries the voice, and Goudy Text appears as one illuminated initial at most. Change the faces
                and text below to test any combination; the matrix records the verdict for each role.
            </SectionHeader>

            <div className="grid gap-6 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
                <form
                    className="flex flex-col gap-5 rounded-lg border border-(--b-border) bg-(--b-raised) p-5"
                    onSubmit={(event) => event.preventDefault()}
                    aria-label="Typography controls"
                >
                    <fieldset className="flex flex-col gap-2">
                        <legend className="mb-2 font-sans text-xs font-medium">Headline face</legend>
                        <Segmented
                            label="Headline face"
                            value={headlineFace}
                            onChange={setHeadlineFace}
                            options={faceOptions}
                            className="grid w-full grid-cols-2"
                        />
                    </fieldset>
                    <label className="flex flex-col gap-2 font-sans text-xs font-medium">
                        Headline text
                        <input
                            value={headline}
                            onChange={(event) => setHeadline(event.target.value)}
                            className="h-9 rounded-md border border-(--b-border-strong) bg-(--b-surface) px-2.5 text-sm font-normal outline-none focus-visible:ring-2 focus-visible:ring-(--b-focus)"
                        />
                    </label>
                    <label className="flex flex-col gap-2 font-sans text-xs font-medium">
                        <span className="flex justify-between">
                            Headline size <span className="text-(--b-ink-muted) tabular-nums">{headlineSize}px</span>
                        </span>
                        <input
                            type="range"
                            min={32}
                            max={88}
                            value={headlineSize}
                            onChange={(event) => setHeadlineSize(Number(event.target.value))}
                            className="accent-(--b-primary)"
                        />
                    </label>
                    <fieldset className="flex flex-col gap-2">
                        <legend className="mb-2 font-sans text-xs font-medium">File title face</legend>
                        <Segmented
                            label="File title face"
                            value={titleFace}
                            onChange={setTitleFace}
                            options={faceOptions}
                            className="grid w-full grid-cols-2"
                        />
                    </fieldset>
                    <label className="flex flex-col gap-2 font-sans text-xs font-medium">
                        File title
                        <input
                            value={title}
                            onChange={(event) => setTitle(event.target.value)}
                            className="h-9 rounded-md border border-(--b-border-strong) bg-(--b-surface) px-2.5 text-sm font-normal outline-none focus-visible:ring-2 focus-visible:ring-(--b-focus)"
                        />
                    </label>
                    <fieldset className="flex flex-col gap-2">
                        <legend className="mb-2 font-sans text-xs font-medium">Body face</legend>
                        <Segmented
                            label="Body face"
                            value={bodyFace}
                            onChange={setBodyFace}
                            options={[
                                { value: 'geist', label: 'Geist 400' },
                                { value: 'dutch', label: 'Dutch Mediaeval' },
                            ]}
                        />
                    </fieldset>
                </form>

                <div className="flex min-w-0 flex-col gap-4">
                    <div className="flex flex-col gap-4 rounded-lg border border-(--b-border) p-6 md:p-10">
                        <Eyebrow>Marketing headline</Eyebrow>
                        <h3
                            className="leading-[1.05] tracking-[-0.005em] text-balance"
                            style={{ fontSize: headlineSize }}
                        >
                            <FaceText
                                face={headlineFace}
                                role="headline"
                                text={headline || ' '}
                            />
                        </h3>
                        <p className="max-w-xl text-[17px] leading-relaxed text-(--b-ink-muted)">
                            Grimoire keeps every World in one place: Folders, Files, Templates, and Wiki-links that survive a rename.
                        </p>
                    </div>
                    <div className="flex flex-col gap-3 rounded-lg border border-(--b-border) bg-(--b-raised) p-6 md:p-10">
                        <Eyebrow>Location · 412 words · Edited today · Saved</Eyebrow>
                        <h3 className="text-[36px] leading-tight">
                            <FaceText
                                face={titleFace}
                                role="title"
                                text={title || ' '}
                            />
                        </h3>
                        <p className={cn('max-w-2xl text-[16px] leading-[1.7]', bodyFace === 'dutch' ? 'font-serif text-[18px]' : 'font-sans')}>
                            Its shelves flood twice a year, so the archivists write in wax and keep a second copy of every map at{' '}
                            <span className="text-(--b-accent) underline decoration-(--b-accent)/40 underline-offset-4">Vesper Quay</span>. Nobody
                            remembers who first chained the ledgers to the walls; the{' '}
                            <span className="text-(--b-accent) underline decoration-(--b-accent)/40 underline-offset-4">Saltmarch Accord</span> only
                            says they must stay there.
                        </p>
                    </div>
                </div>
            </div>

            <PairingMatrix />
        </section>
    );
}
