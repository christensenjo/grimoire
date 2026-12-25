import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps, ReactNode } from 'react';

import { cn } from '@/lib/utils';

/** An editorial strip: a 2px rule on the leading edge, a tinted field, no icon soup. */
const calloutVariants = cva('relative grid gap-1 rounded-v3-sm border-l-2 py-3 pr-4 pl-4', {
    variants: {
        tone: {
            note: 'border-v3-strong bg-v3-panel text-v3-ink',
            accent: 'border-v3-accent-ink bg-v3-accent-subtle text-v3-ink',
            success: 'border-v3-success bg-v3-success-subtle text-v3-ink',
            warning: 'border-v3-warning bg-v3-warning-subtle text-v3-ink',
            danger: 'border-v3-danger bg-v3-danger-subtle text-v3-ink',
        },
    },
    defaultVariants: { tone: 'note' },
});

const labelTone = {
    note: 'text-v3-ink-muted',
    accent: 'text-v3-accent-ink',
    success: 'text-v3-success',
    warning: 'text-v3-warning',
    danger: 'text-v3-danger',
} as const;

type CalloutProps = Omit<ComponentProps<'aside'>, 'title'> &
    VariantProps<typeof calloutVariants> & {
        label: string;
        title?: string;
        action?: ReactNode;
    };

export function Callout({ tone, label, title, action, className, children, ...props }: CalloutProps) {
    const resolvedTone = tone ?? 'note';

    return (
        <aside
            data-slot="v3-callout"
            data-tone={resolvedTone}
            role={resolvedTone === 'danger' ? 'alert' : undefined}
            className={cn(calloutVariants({ tone }), action && 'sm:grid-cols-[1fr_auto] sm:items-center sm:gap-x-6', className)}
            {...props}
        >
            <div className="grid gap-1">
                <p className={cn('text-v3-caption font-medium tracking-[0.12em] uppercase', labelTone[resolvedTone])}>{label}</p>
                {title ? <p className="font-v3-heading text-v3-lead text-v3-ink">{title}</p> : null}
                {children ? <div className="text-v3-small text-v3-ink-secondary">{children}</div> : null}
            </div>
            {action ? <div className="mt-2 sm:mt-0">{action}</div> : null}
        </aside>
    );
}
