import type { PropsWithChildren, ReactNode } from 'react';

import { contrastGrade, contrastRatio, modeStyle, type BrandMode, type ContrastUse } from '@/components/brand/brand-tokens';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { cn } from '@/lib/utils';

export function SectionHeader({ id, index, title, children }: PropsWithChildren<{ id: string; index: string; title: string }>) {
    return (
        <header className="flex flex-col gap-3 border-t border-(--b-border) pt-6 md:flex-row md:items-baseline md:gap-10">
            <p className="w-28 shrink-0 font-sans text-xs font-medium tracking-[0.14em] text-(--b-ink-muted) uppercase">{index}</p>
            <div className="flex max-w-3xl flex-col gap-2">
                <h2
                    id={id}
                    className="scroll-mt-24 font-serif text-3xl leading-tight md:text-4xl"
                >
                    {title}
                </h2>
                <div className="text-[15px] leading-relaxed text-pretty text-(--b-ink-muted)">{children}</div>
            </div>
        </header>
    );
}

/** A block that renders its children with one mode's tokens, regardless of the page mode. */
export function ModeSurface({ mode, className, children }: PropsWithChildren<{ mode: BrandMode; className?: string }>) {
    return (
        <div
            data-brand-mode={mode}
            style={modeStyle(mode)}
            className={cn('bg-(--b-surface) text-(--b-ink)', className)}
        >
            {children}
        </div>
    );
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
    return <p className={cn('font-sans text-[11px] font-medium tracking-[0.14em] text-(--b-ink-muted) uppercase', className)}>{children}</p>;
}

const gradeTone: Record<string, string> = {
    AAA: 'border-(--b-ink)/25 text-(--b-ink)',
    AA: 'border-(--b-ink)/25 text-(--b-ink)',
    'AA Large': 'border-(--b-border-strong) text-(--b-ink-muted)',
    '3:1 UI': 'border-(--b-border-strong) text-(--b-ink-muted)',
    Fail: 'border-(--b-accent) text-(--b-accent)',
};

export function ContrastBadge({ foreground, background, use = 'text' }: { foreground: string; background: string; use?: ContrastUse }) {
    const ratio = contrastRatio(foreground, background);
    const grade = contrastGrade(ratio, use);

    return (
        <span
            className={cn(
                'inline-flex shrink-0 items-center gap-1.5 rounded-sm border bg-(--b-surface) px-1.5 py-0.5 font-sans text-[11px] leading-none font-medium tabular-nums',
                gradeTone[grade],
            )}
            title={`${ratio.toFixed(2)}:1 for ${use}`}
        >
            {ratio.toFixed(2)}
            <span className="opacity-70">{grade}</span>
        </span>
    );
}

interface SegmentOption<T extends string> {
    value: T;
    label: ReactNode;
}

/** A single-choice segmented control on the page's own tokens, built on the shared Base UI toggle group. */
export function Segmented<T extends string>({
    label,
    value,
    options,
    onChange,
    disabled,
    className,
}: {
    label: string;
    value: T;
    options: SegmentOption<T>[];
    onChange: (value: T) => void;
    disabled?: boolean;
    className?: string;
}) {
    return (
        <ToggleGroup
            aria-label={label}
            disabled={disabled}
            value={[value]}
            onValueChange={(next: string[]) => {
                const [selected] = next;

                if (selected) {
                    onChange(selected as T);
                }
            }}
            spacing={0}
            className={cn('flex-wrap rounded-md border border-(--b-border-strong) bg-(--b-raised) p-0.5', className)}
        >
            {options.map((option) => (
                <ToggleGroupItem
                    key={option.value}
                    value={option.value}
                    size="sm"
                    className="rounded-[5px]! px-3 font-sans font-medium text-(--b-ink-muted) hover:bg-(--b-sunken) hover:text-(--b-ink) focus-visible:ring-2 focus-visible:ring-(--b-focus) aria-pressed:bg-(--b-primary) aria-pressed:text-(--b-primary-ink)"
                >
                    {option.label}
                </ToggleGroupItem>
            ))}
        </ToggleGroup>
    );
}
