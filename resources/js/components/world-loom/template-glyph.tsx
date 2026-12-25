import { cn } from '@/lib/utils';

import type { AtlasKind } from './types';

export const KIND_LABELS: Record<AtlasKind, string> = {
    character: 'Character',
    location: 'Location',
    faction: 'Faction',
    lore: 'Lore',
    item: 'Item',
    untyped: 'Untyped',
};

/** Glyph geometry centered on 0,0. Each Template reads as a distinct drafting mark, never a color. */
export function GlyphShape({ kind, radius = 8 }: { kind: AtlasKind | 'ghost'; radius?: number }) {
    const r = radius;

    switch (kind) {
        case 'character':
            return (
                <>
                    <circle r={r} />
                    <circle
                        r={r * 0.3}
                        className="fill-current stroke-none"
                    />
                </>
            );
        case 'location':
            return (
                <>
                    <rect
                        x={-r * 0.86}
                        y={-r * 0.86}
                        width={r * 1.72}
                        height={r * 1.72}
                    />
                    <path
                        d={`M ${-r * 0.86} 0 H ${r * 0.86}`}
                        className="fill-none"
                    />
                </>
            );
        case 'faction':
            return <path d={`M 0 ${-r * 1.05} L ${r * 0.98} ${r * 0.72} L ${-r * 0.98} ${r * 0.72} Z`} />;
        case 'lore':
            return (
                <>
                    <circle r={r} />
                    <circle
                        r={r * 0.5}
                        className="fill-none"
                    />
                </>
            );
        case 'item':
            return (
                <>
                    <path d={`M 0 ${-r * 1.1} L ${r * 1.1} 0 L 0 ${r * 1.1} L ${-r * 1.1} 0 Z`} />
                    <circle
                        r={r * 0.22}
                        className="fill-current stroke-none"
                    />
                </>
            );
        case 'untyped':
            return (
                <>
                    <circle r={r * 0.55} />
                    <path
                        d={`M ${-r} 0 H ${-r * 0.55} M ${r * 0.55} 0 H ${r} M 0 ${-r} V ${-r * 0.55} M 0 ${r * 0.55} V ${r}`}
                        className="fill-none"
                    />
                </>
            );
        case 'ghost':
            return (
                <circle
                    r={r * 0.85}
                    strokeDasharray="2 2.4"
                />
            );
    }
}

/** A 16px legend/badge glyph that inherits the surrounding text color. */
export function TemplateGlyph({ kind, className }: { kind: AtlasKind | 'ghost'; className?: string }) {
    return (
        <svg
            viewBox="-10 -10 20 20"
            aria-hidden="true"
            className={cn('size-3.5 shrink-0 fill-(--loom-surface) stroke-current', className)}
            strokeWidth={1.3}
        >
            <GlyphShape kind={kind} />
        </svg>
    );
}
