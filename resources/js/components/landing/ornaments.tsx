import { cn } from '@/lib/utils';

type OrnamentMark = 'books' | 'globe' | 'nib' | 'telescope';

/** Brush-drawn marks from the Figma library, recoloured with the current text colour. */
export function BrushMark({ mark, className }: { mark: OrnamentMark; className?: string }) {
    const mask = `url(/images/ornaments/landing/mark-${mark}.webp) center / contain no-repeat`;

    return (
        <span
            aria-hidden="true"
            className={cn('block size-11 bg-current', className)}
            style={{ mask, WebkitMask: mask }}
        />
    );
}

/** Corner of the illuminated border. Flip it with scale utilities to frame other corners. */
export function VineCorner({ className }: { className?: string }) {
    return (
        <img
            src="/images/ornaments/landing/vine.webp"
            alt=""
            width={465}
            height={1022}
            loading="lazy"
            className={cn('landing-vine-corner pointer-events-none absolute select-none dark:hidden', className)}
        />
    );
}

const glyphs = {
    sulphur: 'M12 3 6.2 13h11.6zM12 13v8M8.8 17h6.4',
    mercury: 'M7.5 2.5a4.5 4.5 0 0 0 9 0M12 7a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 15v6.5M9 18.5h6',
    salt: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM4 12h16',
    sun: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 11.2a.8.8 0 1 0 0 1.6.8.8 0 0 0 0-1.6z',
    moon: 'M15.5 4.2A8 8 0 1 0 15.5 19.8 9.6 9.6 0 0 1 15.5 4.2z',
    fire: 'M12 4 3.5 19h17z',
    water: 'M12 20 3.5 5h17z',
    air: 'M12 4 3.5 19h17zM5.6 14h12.8',
    earth: 'M12 20 3.5 5h17zM5.6 10h12.8',
    antimony: 'M12 8.5a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM12 8.5V2M9 5h6',
};

type Glyph = keyof typeof glyphs;

function AlchemyGlyph({ glyph, x, y, size }: { glyph: Glyph; x: number; y: number; size: number }) {
    return (
        <path
            d={glyphs[glyph]}
            transform={`translate(${x - size / 2} ${y - size / 2}) scale(${size / 24})`}
            vectorEffect="non-scaling-stroke"
        />
    );
}

const constellation: { glyph: Glyph; x: number; y: number }[] = [
    { glyph: 'moon', x: 40, y: 58 },
    { glyph: 'mercury', x: 160, y: 30 },
    { glyph: 'water', x: 285, y: 64 },
    { glyph: 'sulphur', x: 400, y: 40 },
    { glyph: 'salt', x: 515, y: 66 },
    { glyph: 'antimony', x: 640, y: 28 },
    { glyph: 'sun', x: 760, y: 56 },
];

/** Divider that reads as illuminated filigree in light mode and as an alchemical chart in dark mode. */
export function FolioDivider({ className }: { className?: string }) {
    return (
        <div
            aria-hidden="true"
            className={cn('flex items-center justify-center', className)}
        >
            <span className="landing-rule-start h-px flex-1" />
            <img
                src="/images/ornaments/landing/vine-band.webp"
                alt=""
                width={790}
                height={156}
                loading="lazy"
                className="landing-vine-band mx-2 h-auto w-64 md:w-88 dark:hidden"
            />
            <svg
                viewBox="0 0 800 96"
                fill="none"
                stroke="currentColor"
                className="mx-4 hidden w-72 text-(--landing-brass) md:w-140 dark:block"
            >
                {constellation.slice(1).map((point, index) => {
                    const previous = constellation[index];
                    const length = Math.hypot(point.x - previous.x, point.y - previous.y);
                    const inset = 24 / length;

                    return (
                        <line
                            key={point.glyph}
                            x1={previous.x + (point.x - previous.x) * inset}
                            y1={previous.y + (point.y - previous.y) * inset}
                            x2={point.x - (point.x - previous.x) * inset}
                            y2={point.y - (point.y - previous.y) * inset}
                            strokeOpacity={0.35}
                            vectorEffect="non-scaling-stroke"
                        />
                    );
                })}
                <g strokeOpacity={0.8}>
                    {constellation.map((point) => (
                        <AlchemyGlyph
                            key={point.glyph}
                            {...point}
                            size={30}
                        />
                    ))}
                </g>
            </svg>
            <span className="landing-rule-end h-px flex-1" />
        </div>
    );
}

const compass: Glyph[] = ['sun', 'mercury', 'fire', 'sulphur', 'earth', 'salt', 'moon', 'antimony', 'water', 'air'];

/** The squared circle, drawn as a faint engraving behind dark surfaces. */
export function SquaredCircle({ className }: { className?: string }) {
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 600 600"
            fill="none"
            stroke="currentColor"
            className={cn('pointer-events-none absolute', className)}
        >
            <circle
                cx="300"
                cy="300"
                r="292"
            />
            <circle
                cx="300"
                cy="300"
                r="232"
            />
            <path d="M300 68 501 416H99zM136 136h328v328H136z" />
            <circle
                cx="300"
                cy="300"
                r="116"
            />
            <circle
                cx="300"
                cy="300"
                r="3"
            />
            {compass.map((glyph, index) => {
                const angle = (index / compass.length) * Math.PI * 2 - Math.PI / 2;

                return (
                    <AlchemyGlyph
                        key={glyph}
                        glyph={glyph}
                        x={300 + Math.cos(angle) * 262}
                        y={300 + Math.sin(angle) * 262}
                        size={28}
                    />
                );
            })}
        </svg>
    );
}
