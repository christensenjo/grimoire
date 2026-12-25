import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

export type DirectionId = 'a' | 'b' | 'c' | 'd';

export type WordmarkFace = 'geist' | 'dutch';

export interface Direction {
    id: DirectionId;
    letter: string;
    name: string;
    idea: string;
    wordmark: string;
    strengths: string;
    risks: string;
}

export const directions: Direction[] = [
    {
        id: 'a',
        letter: 'A',
        name: 'Architectural Squared-Circle',
        idea: 'The alchemists’ “squaring the circle” redrawn as a drafting construction: square, inscribed circle, rotated square, centre point.',
        wordmark: 'Geist 500',
        strengths: 'Most ownable sigil, and the same construction at every size. Reads as precise and made, not mystical.',
        risks: 'Busiest favicon of the four: three nested shapes only just resolve at 16px. The Geist wordmark drops the literary voice.',
    },
    {
        id: 'b',
        letter: 'B',
        name: 'Illuminated Folio Monogram',
        idea: 'A geometric G, drawn from one arc and one bar, set inside a hairline folio frame with Blood corner blocks.',
        wordmark: 'Dutch Mediaeval Pro',
        strengths: 'Strongest favicon: a solid Blood tile with a knocked-out G is legible in any tab.',
        risks: 'Framed monograms are a familiar “premium” trope; the frame detail disappears below 28px.',
    },
    {
        id: 'c',
        letter: 'C',
        name: 'Split-Spine Codex',
        idea: 'An open book in architectural elevation: two pages, a board edge, and a dash-dot spine centreline.',
        wordmark: 'Dutch Mediaeval Pro',
        strengths: 'Instantly says “a book of worlds”. The centreline gives it a drafting signature.',
        risks: 'Open books are the most common symbol in writing and note apps. Least distinctive of the four.',
    },
    {
        id: 'd',
        letter: 'D',
        name: 'Editorial Seal',
        idea: 'A typographic wordmark whose period is a circumpunct: the alchemical sign for gold and a draftsman’s centre mark.',
        wordmark: 'Dutch Mediaeval Pro',
        strengths: 'Calmest and most literary. One small mark carries the whole idea and survives at 16px.',
        risks: 'Relies on the wordmark for recognition. The circumpunct alone is a shared symbol, not a unique shape.',
    },
];

const ACCENT = 'var(--b-accent, #5C1E27)';

interface MarkProps {
    size: number;
    className?: string;
}

function MarkSvg({ size, label, className, children }: MarkProps & { label: string; children: ReactNode }) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 32 32"
            role="img"
            aria-label={label}
            className={cn('shrink-0', className)}
            fill="none"
            stroke="currentColor"
            strokeLinecap="butt"
            strokeLinejoin="miter"
        >
            {children}
        </svg>
    );
}

/** Converts a screen-pixel stroke width into viewBox units for the size being drawn. */
function px(pixels: number, size: number): number {
    return (pixels * 32) / size;
}

const isFavicon = (size: number): boolean => size <= 20;
const isHero = (size: number): boolean => size >= 48;

export function SquaredCircleMark({ size, className }: MarkProps) {
    if (isFavicon(size)) {
        return (
            <MarkSvg
                size={size}
                label="Grimoire squared-circle mark"
                className={className}
            >
                <rect
                    x="1"
                    y="1"
                    width="30"
                    height="30"
                    strokeWidth="2"
                />
                <circle
                    cx="16"
                    cy="16"
                    r="14"
                    strokeWidth="2"
                />
                <path
                    d="M16 4 L28 16 L16 28 L4 16 Z"
                    stroke={ACCENT}
                    strokeWidth="2.4"
                />
                <circle
                    cx="16"
                    cy="16"
                    r="2.5"
                    fill="currentColor"
                    stroke="none"
                />
            </MarkSvg>
        );
    }

    const main = px(isHero(size) ? 1.75 : 1.5, size);
    const hair = px(1, size);

    return (
        <MarkSvg
            size={size}
            label="Grimoire squared-circle mark"
            className={className}
        >
            <rect
                x="3"
                y="3"
                width="26"
                height="26"
                strokeWidth={main}
            />
            <circle
                cx="16"
                cy="16"
                r="13"
                strokeWidth={main}
            />
            <path
                d="M16 3 L29 16 L16 29 L3 16 Z"
                stroke={ACCENT}
                strokeWidth={hair}
            />
            {isHero(size) ? (
                <>
                    <circle
                        cx="16"
                        cy="16"
                        r="9.19"
                        strokeWidth={hair}
                        strokeOpacity="0.45"
                    />
                    <path
                        d="M16 0 V2 M16 30 V32 M0 16 H2 M30 16 H32"
                        strokeWidth={hair}
                    />
                </>
            ) : null}
            <circle
                cx="16"
                cy="16"
                r={isHero(size) ? 1.4 : 1.9}
                fill={ACCENT}
                stroke="none"
            />
        </MarkSvg>
    );
}

export function FolioMonogramMark({ size, className }: MarkProps) {
    if (isFavicon(size)) {
        return (
            <MarkSvg
                size={size}
                label="Grimoire folio monogram"
                className={className}
            >
                <rect
                    x="0.5"
                    y="0.5"
                    width="31"
                    height="31"
                    rx="3"
                    fill="var(--b-primary, #5C1E27)"
                    stroke="var(--b-primary-edge, #5C1E27)"
                    strokeWidth="1"
                />
                <path
                    d="M22.01 9.99 A8.5 8.5 0 1 0 24.5 16 H16.5"
                    stroke="var(--b-primary-ink, #F8F7F2)"
                    strokeWidth="4"
                />
            </MarkSvg>
        );
    }

    const main = px(isHero(size) ? 1.75 : 1.5, size);
    const hair = px(1, size);

    return (
        <MarkSvg
            size={size}
            label="Grimoire folio monogram"
            className={className}
        >
            <rect
                x="2"
                y="2"
                width="28"
                height="28"
                strokeWidth={main}
            />
            {isHero(size) ? (
                <rect
                    x="5.5"
                    y="5.5"
                    width="21"
                    height="21"
                    strokeWidth={hair}
                    strokeOpacity="0.55"
                />
            ) : null}
            <g
                fill={ACCENT}
                stroke="none"
            >
                <rect
                    x="2"
                    y="2"
                    width="3.5"
                    height="3.5"
                />
                <rect
                    x="26.5"
                    y="2"
                    width="3.5"
                    height="3.5"
                />
                <rect
                    x="2"
                    y="26.5"
                    width="3.5"
                    height="3.5"
                />
                <rect
                    x="26.5"
                    y="26.5"
                    width="3.5"
                    height="3.5"
                />
            </g>
            <path
                d="M20.6 11.4 A6.5 6.5 0 1 0 22.5 16 H16.5"
                strokeWidth={isHero(size) ? 2 : 2.4}
            />
            <path
                d="M20.6 9.8 L22.2 11.4 L20.6 13 L19 11.4 Z"
                fill="currentColor"
                stroke="none"
            />
        </MarkSvg>
    );
}

export function SplitSpineMark({ size, className }: MarkProps) {
    if (isFavicon(size)) {
        return (
            <MarkSvg
                size={size}
                label="Grimoire split-spine codex"
                className={className}
            >
                <path
                    d="M14 10 L2 6 V24 L14 28 Z M18 10 L30 6 V24 L18 28 Z"
                    fill="currentColor"
                    stroke="none"
                />
            </MarkSvg>
        );
    }

    const main = px(isHero(size) ? 1.75 : 1.5, size);
    const hair = px(1, size);
    const dash = [5, 2, 1, 2].map((length) => px(length, size)).join(' ');

    return (
        <MarkSvg
            size={size}
            label="Grimoire split-spine codex"
            className={className}
        >
            <path
                d="M16 10 L4 7 V24 L16 27 Z M16 10 L28 7 V24 L16 27 Z"
                strokeWidth={main}
            />
            <path
                d="M4 24 V25.75 L16 28.75 L28 25.75 V24"
                strokeWidth={hair}
            />
            {isHero(size) ? (
                <path
                    d="M6.5 12.1 L13.5 13.9 M6.5 15.1 L13.5 16.9 M6.5 18.1 L13.5 19.9 M25.5 12.1 L18.5 13.9 M25.5 15.1 L18.5 16.9 M25.5 18.1 L18.5 19.9"
                    strokeWidth={hair}
                    strokeOpacity="0.5"
                />
            ) : null}
            <path
                d="M16 0.5 V31.5"
                stroke={ACCENT}
                strokeWidth={hair}
                strokeDasharray={dash}
            />
        </MarkSvg>
    );
}

export function SealMark({ size, className }: MarkProps) {
    if (isFavicon(size)) {
        return (
            <MarkSvg
                size={size}
                label="Grimoire seal"
                className={className}
            >
                <circle
                    cx="16"
                    cy="16"
                    r="12"
                    strokeWidth="4"
                />
                <circle
                    cx="16"
                    cy="16"
                    r="4.5"
                    fill={ACCENT}
                    stroke="none"
                />
            </MarkSvg>
        );
    }

    const main = px(isHero(size) ? 1.75 : 1.5, size);
    const hair = px(1, size);

    return (
        <MarkSvg
            size={size}
            label="Grimoire seal"
            className={className}
        >
            <circle
                cx="16"
                cy="16"
                r="10"
                strokeWidth={main}
            />
            <circle
                cx="16"
                cy="16"
                r="3.25"
                fill={ACCENT}
                stroke="none"
            />
            <path
                d="M16 1 V5 M16 27 V31 M1 16 H5 M27 16 H31"
                strokeWidth={hair}
            />
        </MarkSvg>
    );
}

/** The circumpunct period that closes Direction D's wordmark, sized in ems to sit on the baseline. */
function SealPeriod() {
    return (
        <svg
            viewBox="0 0 12 12"
            aria-hidden="true"
            className="ml-[0.07em] inline-block h-[0.44em] w-[0.44em] align-baseline"
            fill="none"
        >
            <circle
                cx="6"
                cy="6"
                r="4.9"
                stroke="currentColor"
                strokeWidth="1.3"
            />
            <circle
                cx="6"
                cy="6"
                r="2.2"
                fill={ACCENT}
            />
        </svg>
    );
}

const marks: Record<DirectionId, (props: MarkProps) => ReactNode> = {
    a: SquaredCircleMark,
    b: FolioMonogramMark,
    c: SplitSpineMark,
    d: SealMark,
};

export function DirectionMark({ direction, size, className }: MarkProps & { direction: DirectionId }) {
    const Mark = marks[direction];

    return (
        <Mark
            size={size}
            className={className}
        />
    );
}

/**
 * A direction's lockup at a given mark height. At favicon sizes it is the mark alone;
 * above that it pairs the mark with the direction's wordmark, scaled from the mark height.
 */
export function BrandLockup({
    direction,
    size,
    wordmark,
    className,
}: {
    direction: DirectionId;
    size: number;
    /** Overrides the direction's own wordmark face, to test a sigil with the other face. */
    wordmark?: WordmarkFace;
    className?: string;
}) {
    if (isFavicon(size)) {
        return (
            <DirectionMark
                direction={direction}
                size={size}
                className={className}
            />
        );
    }

    if (direction === 'd') {
        return (
            <span
                className={cn('inline-flex items-baseline font-serif leading-none tracking-[0.005em] whitespace-nowrap', className)}
                style={{ fontSize: size * 0.9 }}
            >
                Grimoire
                <SealPeriod />
            </span>
        );
    }

    const isGeist = (wordmark ?? (direction === 'a' ? 'geist' : 'dutch')) === 'geist';

    return (
        <span
            className={cn('inline-flex items-center whitespace-nowrap', className)}
            style={{ gap: size * (isGeist ? 0.34 : 0.3) }}
        >
            <DirectionMark
                direction={direction}
                size={size}
            />
            <span
                className={cn('leading-none', isGeist ? 'font-sans font-medium tracking-[-0.015em]' : 'font-serif tracking-[0.005em]')}
                style={{ fontSize: size * (isGeist ? 0.6 : 0.78) }}
            >
                Grimoire
            </span>
        </span>
    );
}
