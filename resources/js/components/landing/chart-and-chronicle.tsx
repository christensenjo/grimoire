import { useState } from 'react';

import { cn } from '@/lib/utils';

import { InProgress } from './pillars';

const pins = [
    { name: 'The Citadel', note: 'Seat of the harbour council. Never taken by sea.', x: 57, y: 33 },
    { name: 'Tithe Anchorage', note: 'Deep water, good holding, one measure of oil.', x: 35, y: 55 },
    { name: 'Gull Stair', note: 'Four hundred steps cut by smugglers, now a pilgrim road.', x: 70, y: 66 },
];

const coast =
    'M404-20V0c-14 26-52 30-60 58-7 24 18 38 8 60-12 27-58 22-74 48-13 21 6 40-6 60-15 26-54 20-66 46-10 22 14 38 30 50 22 17 58 10 78 30 17 17 8 42 26 56 20 16 46 4 62 22 10 11 8 26 14 40H730V-20z';

function Chart() {
    const [selected, setSelected] = useState(0);
    const pin = pins[selected];

    return (
        <div className="landing-window relative overflow-hidden rounded-xl">
            <div className="relative aspect-[4/3] sm:aspect-[16/10]">
                <svg
                    viewBox="0 0 700 440"
                    preserveAspectRatio="xMidYMid slice"
                    aria-hidden="true"
                    fill="none"
                    className="landing-chart absolute inset-0 size-full"
                >
                    <g className="landing-chart-rhumb">
                        {Array.from({ length: 16 }, (_, index) => {
                            const angle = (index / 16) * Math.PI * 2;

                            return (
                                <path
                                    key={index}
                                    d={`M118 330 ${(118 + Math.cos(angle) * 900).toFixed(1)} ${(330 + Math.sin(angle) * 900).toFixed(1)}`}
                                />
                            );
                        })}
                    </g>
                    <g className="landing-chart-shoal">
                        {[54, 36, 19].map((width) => (
                            <path
                                key={width}
                                d={coast}
                                strokeWidth={width}
                            />
                        ))}
                    </g>
                    <path
                        d={coast}
                        className="landing-chart-land"
                    />
                    <g className="landing-chart-relief">
                        <path d="M446 60c-10 26-34 38-34 62 0 20 22 30 18 52-4 24-38 28-44 52-6 26 26 44 52 52 30 10 62 4 84 26 18 18 18 42 40 56" />
                        <path d="M510 40c-16 28-40 46-38 74 2 22 24 32 20 56-3 20-30 28-30 48 0 22 34 28 58 36 34 11 62 14 80 42" />
                        <path d="M580 40c-18 26-46 48-46 78 0 24 26 34 22 58-2 14-14 22-10 34 6 18 44 14 66 26" />
                        <path d="M640 74c-14 20-38 38-34 62 3 18 24 26 40 34" />
                    </g>
                    <path
                        d="M700 236c-44 6-62-18-102-8-38 9-48 40-90 38-34-2-52-22-88-14-28 6-44 26-74 26"
                        className="landing-chart-river"
                    />
                    <path
                        d="M0 150c70 20 90 96 160 98 34 1 58-8 84-6"
                        className="landing-chart-route"
                    />
                    <g className="landing-chart-rose">
                        <circle
                            cx="118"
                            cy="330"
                            r="42"
                        />
                        <circle
                            cx="118"
                            cy="330"
                            r="37"
                        />
                        <path d="m118 278 9 43 43 9-43 9-9 43-9-43-43-9 43-9z" />
                    </g>
                </svg>
                {pins.map((candidate, index) => (
                    <button
                        key={candidate.name}
                        type="button"
                        aria-label={candidate.name}
                        aria-pressed={index === selected}
                        onClick={() => setSelected(index)}
                        className="group absolute grid size-11 -translate-1/2 cursor-pointer place-items-center rounded-full"
                        style={{ left: `${candidate.x}%`, top: `${candidate.y}%` }}
                    >
                        <span className={cn('landing-pin block size-3.5 rounded-full', index === selected && 'landing-pin-selected')} />
                    </button>
                ))}
            </div>
            <div
                key={pin.name}
                aria-live="polite"
                className="landing-appear landing-note p-4 max-sm:min-h-24 sm:absolute sm:right-4 sm:bottom-4 sm:w-70 sm:rounded-lg"
            >
                <p className="font-serif text-lg leading-tight">{pin.name}</p>
                <p className="mt-1 text-sm leading-relaxed text-(--landing-muted)">{pin.note}</p>
            </div>
        </div>
    );
}

const chronicle = [
    { year: '112', event: 'First lamp lit on the Salt-Spire cliffs' },
    { year: '340', event: 'The Amber Reach charts the winter sky' },
    { year: '341', event: 'Founding of Ash-Peak Sanctum', dispute: 'The Canterlings date this to 338' },
    { year: '502', event: 'Lantern Tithe becomes law' },
    { year: '519', event: 'Ilse Varn takes the harbour ledger' },
];

function Chronicle() {
    return (
        <ol className="landing-chronicle relative">
            {chronicle.map((entry) => (
                <li
                    key={entry.year}
                    className="relative grid grid-cols-[3.4rem_1fr] gap-x-8 pb-7 last:pb-0"
                >
                    <span className="text-right font-serif text-xl leading-7 tabular-nums">{entry.year}</span>
                    <span
                        aria-hidden="true"
                        className={cn('landing-tick absolute top-2 left-[4.15rem] size-2.5 rotate-45', 'dispute' in entry && 'landing-tick-disputed')}
                    />
                    <span className="leading-7">
                        {entry.event}
                        {'dispute' in entry ? (
                            <span className="mt-0.5 block text-sm text-(--landing-accent) dark:text-(--landing-brass)">{entry.dispute}</span>
                        ) : null}
                    </span>
                </li>
            ))}
        </ol>
    );
}

export function ChartAndChronicle() {
    return (
        <section
            aria-label="Maps and timelines"
            className="px-5 pt-24 sm:px-8 md:pt-32"
        >
            <div className="mx-auto max-w-[78rem] space-y-24 md:space-y-32">
                <div className="grid items-center gap-x-16 gap-y-9 lg:grid-cols-[1fr_1.7fr]">
                    <div>
                        <h2 className="landing-subheading font-serif text-balance">Put the lore where it happened</h2>
                        <p className="mt-4 max-w-[30rem] leading-relaxed text-pretty text-(--landing-muted)">
                            Upload a map, drop a pin, and attach the file that belongs there. Readers find the story by looking around.
                        </p>
                        <p className="mt-5">
                            <InProgress />
                        </p>
                    </div>
                    <Chart />
                </div>

                <div className="grid items-center gap-x-20 gap-y-9 lg:grid-cols-[1.25fr_1fr]">
                    <div className="max-lg:order-2">
                        <Chronicle />
                    </div>
                    <div>
                        <h2 className="landing-subheading font-serif text-balance">Keep your centuries in order</h2>
                        <p className="mt-4 max-w-[30rem] leading-relaxed text-pretty text-(--landing-muted)">
                            Dates live beside the files they come from. When two chronicles disagree, you can see it, and decide whether it’s a
                            mistake or a plot.
                        </p>
                        <p className="mt-5">
                            <InProgress />
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
}
