import { cn } from '@/lib/utils';

import { type StudioTemplate, type TemplateSlug } from './types';

/**
 * Hairline geometric marks for each Template, drawn on a 16-unit grid like an
 * alchemical table redrawn by an architect: one stroke weight, no fills.
 */
const GLYPH_PATHS: Record<TemplateSlug, React.ReactNode> = {
    // Circle with cross: the old sign for the earth, used for a World overview.
    world: (
        <>
            <circle
                cx="8"
                cy="8"
                r="5.5"
            />
            <path d="M8 2.5v11M2.5 8h11" />
        </>
    ),
    // Circumpunct: a single self, a point held in a circle.
    character: (
        <>
            <circle
                cx="8"
                cy="8"
                r="5.5"
            />
            <circle
                cx="8"
                cy="8"
                r="1"
            />
        </>
    ),
    // Triangle on a ground line: a place that stands on something.
    location: <path d="M8 3 13.5 12.5h-11Z M1.5 14.5h13" />,
    // Two rules under an arc: a page of recorded knowledge.
    lore: <path d="M2.5 7.5a5.5 5.5 0 0 1 11 0M3.5 10.5h9M3.5 13h9" />,
    // Diamond with a horizon: allegiance, a banner seen edge-on.
    faction: <path d="M8 2.5 13.5 8 8 13.5 2.5 8Z M2.5 8h11" />,
    // Square with a diagonal: an object, a thing you can hold.
    item: <path d="M3.5 3.5h9v9h-9Z M3.5 12.5l9-9" />,
};

export function TemplateGlyph({ slug, className }: { slug: TemplateSlug; className?: string }) {
    return (
        <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            strokeLinejoin="round"
            className={cn('size-3.5 shrink-0', className)}
            aria-hidden="true"
        >
            {GLYPH_PATHS[slug]}
        </svg>
    );
}

export function TemplatePill({ template, className }: { template: StudioTemplate; className?: string }) {
    return (
        <span
            className={cn(
                'inline-flex h-5 items-center gap-1 rounded-full border border-(--st-hairline-strong) px-1.5 text-[10px] font-medium tracking-[0.08em] text-(--st-ink-muted) uppercase',
                className,
            )}
        >
            <TemplateGlyph
                slug={template.slug}
                className="size-3"
            />
            {template.name}
        </span>
    );
}
