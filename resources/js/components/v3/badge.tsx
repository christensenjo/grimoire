import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

const badgeVariants = cva(
    'inline-flex h-5 w-fit items-center gap-1.5 rounded-v3-xs border px-1.5 font-v3-sans text-v3-caption font-medium tracking-[0.02em] whitespace-nowrap',
    {
        variants: {
            tone: {
                neutral: 'border-v3-hairline bg-v3-panel text-v3-ink-secondary',
                accent: 'border-transparent bg-v3-accent-subtle text-v3-accent-ink',
                success: 'border-v3-success-line bg-v3-success-subtle text-v3-success',
                warning: 'border-v3-warning-line bg-v3-warning-subtle text-v3-warning',
                info: 'border-v3-info-line bg-v3-info-subtle text-v3-info',
                danger: 'border-v3-danger-line bg-v3-danger-subtle text-v3-danger',
            },
        },
        defaultVariants: { tone: 'neutral' },
    },
);

type BadgeProps = ComponentProps<'span'> & VariantProps<typeof badgeVariants>;

export function Badge({ tone, className, ...props }: BadgeProps) {
    return (
        <span
            data-slot="v3-badge"
            className={cn(badgeVariants({ tone }), className)}
            {...props}
        />
    );
}

/**
 * Template kinds the pill can show. World, Character, and Location are the Templates the app
 * seeds today. Faction, Lore, and Item are not seeded yet, so they render as planned.
 * Scratchpad is a File designation, not a Template, and gets its own dashed treatment.
 */
export type TemplateKind = 'world' | 'character' | 'location' | 'faction' | 'lore' | 'item' | 'scratchpad';

export const templateKinds: Record<TemplateKind, { label: string; shipped: boolean }> = {
    world: { label: 'World', shipped: true },
    character: { label: 'Character', shipped: true },
    location: { label: 'Location', shipped: true },
    faction: { label: 'Faction', shipped: false },
    lore: { label: 'Lore', shipped: false },
    item: { label: 'Item', shipped: false },
    scratchpad: { label: 'Scratchpad', shipped: true },
};

/** One hairline sigil per kind: a small diagram, not an illustration. */
export function TemplateSigil({ kind, className }: { kind: TemplateKind; className?: string }) {
    return (
        <svg
            viewBox="0 0 12 12"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            className={cn('size-3 shrink-0', className)}
        >
            {kind === 'world' ? (
                <>
                    <circle
                        cx="6"
                        cy="6"
                        r="4.5"
                    />
                    <path d="M1.5 6h9M6 1.5v9" />
                </>
            ) : kind === 'character' ? (
                <>
                    <path d="M6 1.5 10.5 10H1.5Z" />
                    <circle
                        cx="6"
                        cy="6.9"
                        r="1.2"
                    />
                </>
            ) : kind === 'location' ? (
                <>
                    <rect
                        x="1.5"
                        y="1.5"
                        width="9"
                        height="9"
                    />
                    <path d="M1.5 1.5 10.5 10.5M10.5 1.5 1.5 10.5" />
                </>
            ) : kind === 'faction' ? (
                <path d="M6 1 10.3 3.5v5L6 11 1.7 8.5v-5Z" />
            ) : kind === 'lore' ? (
                <>
                    <circle
                        cx="6"
                        cy="6"
                        r="4.5"
                    />
                    <circle
                        cx="6"
                        cy="6"
                        r="2"
                    />
                </>
            ) : kind === 'item' ? (
                <path d="M6 1.2 10.8 6 6 10.8 1.2 6Z" />
            ) : (
                <path
                    d="M1.5 10.5 10.5 1.5"
                    strokeDasharray="1.5 1.5"
                />
            )}
        </svg>
    );
}

type TemplatePillProps = Omit<ComponentProps<'span'>, 'children'> & { kind: TemplateKind };

export function TemplatePill({ kind, className, ...props }: TemplatePillProps) {
    const { label, shipped } = templateKinds[kind];

    return (
        <span
            data-slot="v3-template-pill"
            data-kind={kind}
            data-planned={shipped ? undefined : ''}
            className={cn(
                'inline-flex h-5 w-fit items-center gap-1.5 rounded-v3-xs border border-v3-hairline bg-v3-elevated px-1.5 font-v3-sans text-v3-caption font-medium whitespace-nowrap text-v3-ink-secondary',
                kind === 'scratchpad' && 'border-dashed bg-transparent',
                !shipped && 'border-dashed bg-transparent text-v3-ink-muted',
                className,
            )}
            {...props}
        >
            <TemplateSigil kind={kind} />
            {label}
            {shipped ? null : <span className="text-[0.625rem] tracking-[0.08em] uppercase">· Planned</span>}
        </span>
    );
}
