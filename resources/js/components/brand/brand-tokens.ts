import type { CSSProperties } from 'react';

export type BrandMode = 'day' | 'night';

export interface ToneStep {
    step: number;
    hex: string;
    /** What the step is for. Steps without a job are left out of the ramp on purpose. */
    role: string;
}

export interface Ramp {
    name: 'Blood' | 'Jet' | 'Parchment';
    anchor: string;
    summary: string;
    steps: ToneStep[];
}

/**
 * v3 "Studio" ramps. Each brand hex is pinned at step 500; the other steps come from
 * fixed OKLCH lightness targets on the anchor's hue, with chroma easing toward the ends.
 * Only steps with an assigned job are listed.
 */
export const ramps: Ramp[] = [
    {
        name: 'Blood',
        anchor: '#5C1E27',
        summary: 'Primary actions and active states. Never decoration, never large fills.',
        steps: [
            { step: 50, hex: '#FFEEEF', role: 'Tint reference' },
            { step: 200, hex: '#F0C4C6', role: 'Selection on Night' },
            { step: 300, hex: '#CE9C9F', role: 'Night accent ink, focus ring' },
            { step: 400, hex: '#9B6267', role: 'Day focus ring, Night button edge' },
            { step: 500, hex: '#5C1E27', role: 'Primary fill, Day accent ink' },
            { step: 600, hex: '#4E131D', role: 'Primary hover / pressed' },
            { step: 700, hex: '#430A15', role: 'Destructive confirm (Day)' },
        ],
    },
    {
        name: 'Jet',
        anchor: '#13181B',
        summary: 'Ink by Day, surface by Night. A cool near-black, never pure #000.',
        steps: [
            { step: 100, hex: '#E5E8EA', role: 'Cool divider reference' },
            { step: 200, hex: '#CED1D3', role: 'Disabled ink (Night)' },
            { step: 300, hex: '#A1A5A7', role: 'Muted ink (Night)' },
            { step: 400, hex: '#656A6C', role: 'Muted ink (Day)' },
            { step: 500, hex: '#13181B', role: 'Ink (Day), surface (Night)' },
            { step: 600, hex: '#0E1215', role: 'Sunken wells (Night)' },
        ],
    },
    {
        name: 'Parchment',
        anchor: '#F8F7F2',
        summary: 'Surface by Day, ink by Night. Warm white, flat, never a paper texture.',
        steps: [
            { step: 100, hex: '#FDFCF7', role: 'Raised surface (Day)' },
            { step: 500, hex: '#F8F7F2', role: 'Surface (Day), ink (Night)' },
            { step: 600, hex: '#EEEDE8', role: 'Sunken / hover (Day)' },
            { step: 700, hex: '#E1E0DB', role: 'Hairline border (Day)' },
            { step: 800, hex: '#CDCCC8', role: 'Strong border (Day)' },
            { step: 900, hex: '#ACABA7', role: 'Disabled control (Day)' },
        ],
    },
];

export type SemanticToken =
    | 'surface'
    | 'raised'
    | 'sunken'
    | 'border'
    | 'border-strong'
    | 'ink'
    | 'ink-muted'
    | 'accent'
    | 'accent-wash'
    | 'primary'
    | 'primary-ink'
    | 'primary-edge'
    | 'focus';

export interface SemanticValue {
    hex: string;
    source: string;
}

export const semanticTokens: Record<BrandMode, Record<SemanticToken, SemanticValue>> = {
    day: {
        surface: { hex: '#F8F7F2', source: 'Parchment 500' },
        raised: { hex: '#FDFCF7', source: 'Parchment 100' },
        sunken: { hex: '#EEEDE8', source: 'Parchment 600' },
        border: { hex: '#E1E0DB', source: 'Parchment 700' },
        'border-strong': { hex: '#CDCCC8', source: 'Parchment 800' },
        ink: { hex: '#13181B', source: 'Jet 500' },
        'ink-muted': { hex: '#656A6C', source: 'Jet 400' },
        accent: { hex: '#5C1E27', source: 'Blood 500' },
        'accent-wash': { hex: '#EDE8E4', source: 'Blood 500 at 7% on Parchment' },
        primary: { hex: '#5C1E27', source: 'Blood 500' },
        'primary-ink': { hex: '#F8F7F2', source: 'Parchment 500' },
        'primary-edge': { hex: '#5C1E27', source: 'Blood 500' },
        focus: { hex: '#9B6267', source: 'Blood 400' },
    },
    night: {
        surface: { hex: '#13181B', source: 'Jet 500' },
        raised: { hex: '#1E2326', source: 'Parchment 5% on Jet' },
        sunken: { hex: '#0E1215', source: 'Jet 600' },
        border: { hex: '#2A2E31', source: 'Parchment 10% on Jet' },
        'border-strong': { hex: '#414546', source: 'Parchment 20% on Jet' },
        ink: { hex: '#F8F7F2', source: 'Parchment 500' },
        'ink-muted': { hex: '#A1A5A7', source: 'Jet 300' },
        accent: { hex: '#CE9C9F', source: 'Blood 300' },
        'accent-wash': { hex: '#341B20', source: 'Blood 500 at 45% on Jet' },
        primary: { hex: '#5C1E27', source: 'Blood 500' },
        'primary-ink': { hex: '#F8F7F2', source: 'Parchment 500' },
        'primary-edge': { hex: '#9B6267', source: 'Blood 400' },
        focus: { hex: '#CE9C9F', source: 'Blood 300' },
    },
};

export const semanticRoles: Record<SemanticToken, string> = {
    surface: 'Page and editor canvas',
    raised: 'Cards, menus, popovers',
    sunken: 'Sidebar wells, code, hover',
    border: 'Hairline dividers',
    'border-strong': 'Input outlines',
    ink: 'Body text and icons',
    'ink-muted': 'Metadata, placeholders',
    accent: 'Links, active nav, Wiki-links',
    'accent-wash': 'Selected row background',
    primary: 'Primary button fill',
    'primary-ink': 'Text on primary',
    'primary-edge': 'Primary button edge',
    focus: 'Focus ring',
};

/** Exposes a mode's semantic tokens as `--b-*` custom properties for the specimen page. */
export function modeStyle(mode: BrandMode): CSSProperties {
    const entries = Object.entries(semanticTokens[mode]).map(([token, value]) => [`--b-${token}`, value.hex]);

    return Object.fromEntries(entries) as CSSProperties;
}

function channelToLinear(channel: number): number {
    const value = channel / 255;

    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function relativeLuminance(hex: string): number {
    const [r, g, b] = [1, 3, 5].map((index) => channelToLinear(parseInt(hex.slice(index, index + 2), 16)));

    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2.x contrast ratio between two opaque hex colours. */
export function contrastRatio(foreground: string, background: string): number {
    const [lighter, darker] = [relativeLuminance(foreground), relativeLuminance(background)].sort((a, b) => b - a);

    return (lighter + 0.05) / (darker + 0.05);
}

export type ContrastUse = 'text' | 'large-text' | 'non-text';

export type ContrastGrade = 'AAA' | 'AA' | 'AA Large' | '3:1 UI' | 'Fail';

export function contrastGrade(ratio: number, use: ContrastUse): ContrastGrade {
    if (use === 'non-text') {
        return ratio >= 3 ? '3:1 UI' : 'Fail';
    }

    if (ratio >= 7) {
        return 'AAA';
    }

    if (ratio >= 4.5) {
        return 'AA';
    }

    if (use === 'large-text' && ratio >= 3) {
        return 'AA Large';
    }

    return 'Fail';
}
