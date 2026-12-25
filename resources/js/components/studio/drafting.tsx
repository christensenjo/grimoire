const C = 240;
const TAU = Math.PI * 2;

const point = (radius: number, degrees: number) => {
    const angle = ((degrees - 90) / 360) * TAU;

    return { x: C + radius * Math.cos(angle), y: C + radius * Math.sin(angle) };
};

const nodes = ['Folders', 'Templates', 'Files', 'Wiki-links', 'Images', 'Scratchpad'].map((label, index) => ({
    label,
    ...point(150, index * 60),
    label_: point(178, index * 60),
}));

const ticks = Array.from({ length: 72 }, (_, index) => {
    const major = index % 6 === 0;

    return { from: point(210, index * 5), to: point(major ? 196 : 203, index * 5), major };
});

const polygon = (indices: number[]) => indices.map((index) => `${nodes[index].x},${nodes[index].y}`).join(' ');

const facts = [
    { term: 'Links by identity', detail: 'A Wiki-link points at a File’s ID, not its title, so you can rename freely.' },
    { term: 'Files are records', detail: 'File content lives in the database and autosaves. Nothing hides in a stray export.' },
    { term: 'Addresses that follow you', detail: 'Rename a World, Folder or File and its old URL redirects to the new one.' },
    { term: 'Typing stays optional', detail: 'Templates add structure when you want it and never demand it.' },
];

const horizon = [
    { title: 'Backlinks view', detail: 'See every File that links to the one you are reading.', status: 'In progress' },
    { title: 'Maps', detail: 'Pin Files to places on maps of your own.', status: 'In progress' },
    { title: 'Timelines', detail: 'Lay events, eras and dynasties along one line.', status: 'In progress' },
    { title: 'Desktop app', detail: 'Your Worlds in a native window.', status: 'Planned' },
];

function WorldDiagram() {
    return (
        <svg
            viewBox="0 0 480 480"
            role="img"
            aria-labelledby="diagram-title"
            className="h-auto w-full max-w-[34rem] text-(--s-ink)"
        >
            <title id="diagram-title">
                Diagram of a World: Folders, Templates, Files, Wiki-links, Images and Scratchpad arranged around it, with Folders, Files and Images
                joined as its structure.
            </title>
            <g
                fill="none"
                stroke="currentColor"
                strokeWidth="1"
            >
                <circle
                    cx={C}
                    cy={C}
                    r={210}
                    strokeOpacity={0.35}
                />
                {ticks.map((tick, index) => (
                    <line
                        key={index}
                        x1={tick.from.x}
                        y1={tick.from.y}
                        x2={tick.to.x}
                        y2={tick.to.y}
                        strokeOpacity={tick.major ? 0.5 : 0.22}
                    />
                ))}
                <circle
                    cx={C}
                    cy={C}
                    r={150}
                    strokeOpacity={0.22}
                    strokeDasharray="2 5"
                />
                <rect
                    x={C - 106}
                    y={C - 106}
                    width={212}
                    height={212}
                    strokeOpacity={0.14}
                />
                <line
                    x1={C}
                    y1={14}
                    x2={C}
                    y2={466}
                    strokeOpacity={0.12}
                />
                <line
                    x1={14}
                    y1={C}
                    x2={466}
                    y2={C}
                    strokeOpacity={0.12}
                />
                <polygon
                    points={polygon([0, 1, 2, 3, 4, 5])}
                    strokeOpacity={0.55}
                />
                <polygon
                    points={polygon([0, 2, 4])}
                    strokeOpacity={0.7}
                    className="text-(--s-accent)"
                />
                {nodes.map((node) => (
                    <line
                        key={node.label}
                        x1={C}
                        y1={C}
                        x2={node.x}
                        y2={node.y}
                        strokeOpacity={0.2}
                        strokeDasharray="1 4"
                    />
                ))}
                <circle
                    cx={C}
                    cy={C}
                    r={42}
                    fill="var(--s-surface)"
                    strokeOpacity={0.7}
                />
                <circle
                    cx={C}
                    cy={C}
                    r={36}
                    strokeOpacity={0.25}
                />
            </g>
            {nodes.map((node) => (
                <circle
                    key={node.label}
                    cx={node.x}
                    cy={node.y}
                    r={4.5}
                    fill="var(--s-surface)"
                    stroke="currentColor"
                />
            ))}
            <g
                fill="currentColor"
                fontFamily="Geist, ui-sans-serif, sans-serif"
                fontSize="10.5"
                letterSpacing="1.6"
            >
                {nodes.map((node) => (
                    <text
                        key={node.label}
                        x={node.label_.x}
                        y={node.label_.y + 3.5}
                        textAnchor={Math.abs(node.label_.x - C) < 4 ? 'middle' : node.label_.x > C ? 'start' : 'end'}
                        dy={node.label_.y < C - 100 ? -6 : node.label_.y > C + 100 ? 8 : 0}
                        fillOpacity={0.62}
                    >
                        {node.label.toUpperCase()}
                    </text>
                ))}
                <text
                    x={C}
                    y={C + 5}
                    textAnchor="middle"
                    fontFamily="dutch-mediaeval-pro, serif"
                    fontSize="17"
                    letterSpacing="0.5"
                >
                    World
                </text>
                <text
                    x={22}
                    y={470}
                    fontSize="9"
                    fillOpacity={0.45}
                >
                    FIG. 1 · ANATOMY OF A WORLD
                </text>
                <text
                    x={458}
                    y={470}
                    fontSize="9"
                    textAnchor="end"
                    fillOpacity={0.45}
                >
                    1 : ∞
                </text>
            </g>
        </svg>
    );
}

export function Drafting() {
    return (
        <section
            aria-labelledby="drafting-heading"
            className="border-t border-(--s-line) px-5 py-24 sm:px-8 lg:py-32"
        >
            <div className="mx-auto grid max-w-[90rem] items-center gap-16 lg:grid-cols-[1fr_1fr]">
                <div>
                    <p className="studio-eyebrow">03 · Built for long-form worlds</p>
                    <h2
                        id="drafting-heading"
                        className="mt-4 max-w-[34rem] font-serif text-[2.5rem] leading-[1.02] text-balance sm:text-[3.25rem]"
                    >
                        Drafted like a building, not a pile of notes.
                    </h2>
                    <p className="mt-6 max-w-[30rem] text-[0.9375rem] leading-relaxed text-(--s-ink-2)">
                        A campaign outlives a notebook. Grimoire is built so the structure you lay down in the first month still holds in the third
                        year.
                    </p>
                    <dl className="mt-10 grid border-t border-(--s-line) sm:grid-cols-2">
                        {facts.map((fact, index) => (
                            <div
                                key={fact.term}
                                className={`border-b border-(--s-line) py-5 ${index % 2 === 0 ? 'sm:border-r sm:pr-6' : 'sm:pl-6'}`}
                            >
                                <dt className="text-[0.875rem] font-medium">{fact.term}</dt>
                                <dd className="mt-1.5 text-[0.875rem] leading-relaxed text-(--s-ink-2)">{fact.detail}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
                <div className="studio-grid-bg flex items-center justify-center rounded-xl border border-(--s-line) p-6 sm:p-10">
                    <WorldDiagram />
                </div>
            </div>

            <div className="mx-auto mt-24 max-w-[90rem]">
                <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-(--s-line) pb-4">
                    <h3 className="font-serif text-2xl">On the horizon</h3>
                    <p className="text-[0.8125rem] text-(--s-ink-3)">Not shipped yet. Listed so you know where Grimoire is heading.</p>
                </div>
                <ul className="grid sm:grid-cols-2 lg:grid-cols-4">
                    {horizon.map((item, index) => (
                        <li
                            key={item.title}
                            className={`flex flex-col gap-2 border-b border-(--s-line) py-6 lg:border-b-0 ${index > 0 ? 'lg:border-l lg:pl-6' : ''} ${index % 2 === 1 ? 'sm:border-l sm:pl-6 lg:pl-6' : 'sm:pr-6'}`}
                        >
                            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-dashed border-(--s-line-strong) px-2.5 py-0.5 text-[0.6875rem] font-medium text-(--s-ink-2)">
                                <span
                                    aria-hidden="true"
                                    className={`size-1.5 rounded-full ${item.status === 'In progress' ? 'bg-(--s-accent)' : 'border border-(--s-ink-3)'}`}
                                />
                                {item.status}
                            </span>
                            <span className="mt-2 text-[0.9375rem] font-medium">{item.title}</span>
                            <span className="text-[0.875rem] leading-relaxed text-(--s-ink-2)">{item.detail}</span>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}
