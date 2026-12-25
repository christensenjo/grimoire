import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

/**
 * Surfaces separate by tone and hairline, never by drop shadow.
 * flat sits on the canvas, recessed sinks below it (wells, code, editor gutters),
 * elevated lifts one tone and gets the strong hairline (cards that hold controls).
 */
const surfaceVariants = cva('rounded-v3-md border', {
    variants: {
        variant: {
            flat: 'border-v3-hairline bg-v3-panel',
            recessed: 'border-transparent bg-v3-sunken',
            elevated: 'border-v3-hairline bg-v3-elevated',
        },
        padding: {
            none: '',
            sm: 'p-3',
            md: 'p-5',
            lg: 'p-8',
        },
    },
    defaultVariants: { variant: 'flat', padding: 'md' },
});

type SurfaceProps = ComponentProps<'div'> & VariantProps<typeof surfaceVariants>;

export function Surface({ variant, padding, className, ...props }: SurfaceProps) {
    return (
        <div
            data-slot="v3-surface"
            data-variant={variant ?? 'flat'}
            className={cn(surfaceVariants({ variant, padding }), className)}
            {...props}
        />
    );
}

type CardProps = Omit<SurfaceProps, 'title'> & {
    eyebrow?: string;
    title: string;
    description?: string;
};

/** A Surface with a heading block. The rule under the eyebrow is the one ornament v3 allows. */
export function Card({ eyebrow, title, description, children, className, ...props }: CardProps) {
    return (
        <Surface
            className={cn('flex flex-col gap-4', className)}
            {...props}
        >
            <header className="grid gap-1">
                {eyebrow ? (
                    <p className="flex items-center gap-2 text-v3-caption font-medium tracking-[0.12em] text-v3-ink-muted uppercase">
                        <span
                            aria-hidden="true"
                            className="h-px w-4 bg-v3-accent"
                        />
                        {eyebrow}
                    </p>
                ) : null}
                <h3 className="font-v3-heading text-v3-h4 text-v3-ink">{title}</h3>
                {description ? <p className="text-v3-small text-v3-ink-secondary">{description}</p> : null}
            </header>
            {children}
        </Surface>
    );
}
