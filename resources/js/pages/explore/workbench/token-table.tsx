import { useLayoutEffect, useRef, useState } from 'react';

import { Badge } from '@/components/v3/badge';
import { cn } from '@/lib/utils';

type TokenRow = {
    token: string;
    role: string;
    /** The token it is measured against, and the minimum that pairing needs. */
    against: string;
    need: 'text' | 'ui' | 'decorative';
};

const rows: TokenRow[] = [
    { token: '--surface-canvas', role: 'Page background', against: '--ink-primary', need: 'text' },
    { token: '--surface-panel', role: 'Sidebars, cards', against: '--ink-primary', need: 'text' },
    { token: '--surface-elevated', role: 'Inputs, popups', against: '--ink-secondary', need: 'text' },
    { token: '--surface-sunken', role: 'Wells, hover rows', against: '--ink-secondary', need: 'text' },
    { token: '--ink-primary', role: 'Body and headings', against: '--surface-canvas', need: 'text' },
    { token: '--ink-secondary', role: 'Supporting text', against: '--surface-canvas', need: 'text' },
    { token: '--ink-muted', role: 'Hints, metadata', against: '--surface-panel', need: 'text' },
    { token: '--border-hairline', role: 'Dividers, card edges', against: '--surface-canvas', need: 'decorative' },
    { token: '--border-strong', role: 'Input and control edges', against: '--surface-canvas', need: 'ui' },
    { token: '--accent-blood', role: 'Primary action fill', against: '--ink-on-accent', need: 'text' },
    { token: '--accent-blood-hover', role: 'Primary hover fill', against: '--ink-on-accent', need: 'text' },
    { token: '--accent-blood-subtle', role: 'Selected row tint', against: '--ink-primary', need: 'text' },
    { token: '--accent-blood-ink', role: 'Links, active marks', against: '--surface-canvas', need: 'text' },
    { token: '--ring-focus', role: 'Focus outline', against: '--surface-canvas', need: 'ui' },
    { token: '--status-success', role: 'Verdigris', against: '--status-success-subtle', need: 'text' },
    { token: '--status-warning', role: 'Ochre', against: '--status-warning-subtle', need: 'text' },
    { token: '--status-info', role: 'Lapis', against: '--status-info-subtle', need: 'text' },
    { token: '--status-danger', role: 'Cinnabar', against: '--status-danger-subtle', need: 'text' },
];

type Resolved = Record<string, { day: string; night: string }>;

function luminance(hex: string): number {
    const channels = [1, 3, 5].map((offset) => {
        const value = parseInt(hex.slice(offset, offset + 2), 16) / 255;

        return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    });

    return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

export function contrastRatio(a: string, b: string): number {
    const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);

    return (light + 0.05) / (dark + 0.05);
}

function verdict(ratio: number, need: TokenRow['need']) {
    if (need === 'decorative') {
        return { label: 'Decorative', tone: 'neutral' as const };
    }

    if (ratio >= 7) {
        return { label: 'AAA', tone: 'success' as const };
    }

    if (ratio >= 4.5) {
        return { label: 'AA', tone: 'success' as const };
    }

    if (ratio >= 3) {
        return need === 'ui' ? { label: 'UI 3:1', tone: 'success' as const } : { label: 'Large only', tone: 'warning' as const };
    }

    return { label: 'Fails', tone: 'danger' as const };
}

/**
 * Reads every token from two hidden `.gv3` probes, one per mode, so the table always shows what
 * grimoire-v3.css actually ships rather than a copy of it.
 */
export function TokenTable() {
    const dayRef = useRef<HTMLDivElement>(null);
    const nightRef = useRef<HTMLDivElement>(null);
    const [resolved, setResolved] = useState<Resolved | null>(null);

    useLayoutEffect(() => {
        if (!dayRef.current || !nightRef.current) {
            return;
        }

        const day = getComputedStyle(dayRef.current);
        const night = getComputedStyle(nightRef.current);
        const names = new Set(rows.flatMap((row) => [row.token, row.against]));
        const next: Resolved = {};

        for (const name of names) {
            next[name] = {
                day: day.getPropertyValue(name).trim().toUpperCase(),
                night: night.getPropertyValue(name).trim().toUpperCase(),
            };
        }

        setResolved(next);
    }, []);

    return (
        <div className="overflow-x-auto rounded-v3-md border border-v3-hairline">
            <div
                ref={dayRef}
                className="gv3"
                data-mode="day"
                hidden
            />
            <div
                ref={nightRef}
                className="gv3"
                data-mode="night"
                hidden
            />
            <table className="w-full min-w-[46rem] border-collapse text-left text-v3-small">
                <caption className="sr-only">Semantic tokens with their Day and Night values and contrast against their pairing</caption>
                <thead className="bg-v3-panel text-v3-caption tracking-[0.08em] text-v3-ink-muted uppercase">
                    <tr className="border-b border-v3-hairline">
                        <th className="px-4 py-2.5 font-medium">Token</th>
                        <th className="px-4 py-2.5 font-medium">Day</th>
                        <th className="px-4 py-2.5 font-medium">Night</th>
                        <th className="px-4 py-2.5 font-medium">Measured against</th>
                    </tr>
                </thead>
                <tbody>
                    {rows.map((row) => {
                        const value = resolved?.[row.token];
                        const pair = resolved?.[row.against];

                        return (
                            <tr
                                key={row.token}
                                className="border-b border-v3-hairline last:border-b-0"
                            >
                                <th
                                    scope="row"
                                    className="px-4 py-2.5 align-top font-normal"
                                >
                                    <code className="font-v3-sans text-v3-small font-medium text-v3-ink">{row.token}</code>
                                    <p className="text-v3-caption text-v3-ink-muted">{row.role}</p>
                                </th>
                                {(['day', 'night'] as const).map((mode) => {
                                    const hex = value?.[mode] ?? '';
                                    const ratio = value && pair ? contrastRatio(value[mode], pair[mode]) : 0;
                                    const result = verdict(ratio, row.need);

                                    return (
                                        <td
                                            key={mode}
                                            className="px-4 py-2.5 align-top"
                                        >
                                            <div className="flex items-center gap-2.5">
                                                <span
                                                    aria-hidden="true"
                                                    className={cn('size-5 shrink-0 rounded-v3-xs border border-v3-hairline')}
                                                    style={{ backgroundColor: hex }}
                                                />
                                                <span className="font-v3-sans text-v3-ink tabular-nums">{hex}</span>
                                            </div>
                                            <div className="mt-1.5 flex items-center gap-2 pl-7.5">
                                                <span className="text-v3-caption text-v3-ink-muted tabular-nums">
                                                    {ratio ? `${ratio.toFixed(2)}:1` : '…'}
                                                </span>
                                                {ratio ? <Badge tone={result.tone}>{result.label}</Badge> : null}
                                            </div>
                                        </td>
                                    );
                                })}
                                <td className="px-4 py-2.5 align-top">
                                    <code className="font-v3-sans text-v3-caption text-v3-ink-secondary">{row.against}</code>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}
