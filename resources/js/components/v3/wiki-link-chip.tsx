import { PreviewCard } from '@base-ui/react/preview-card';

import { TemplatePill, type TemplateKind } from '@/components/v3/badge';
import { floatingSurface } from '@/components/v3/popover';
import { useV3PortalHost } from '@/components/v3/theme';
import { cn } from '@/lib/utils';

type WikiLinkChipProps = {
    /** The target File's current name. Links are stored by File id, so renames flow through. */
    target: string;
    href: string;
    kind?: TemplateKind;
    excerpt?: string;
    folder?: string;
    /** The target File was deleted or moved out of the World. */
    broken?: boolean;
};

const bracket = 'font-v3-sans text-[0.8em] text-v3-ink-muted/70 select-none';

/**
 * An inline [[Target File]] reference. Hovering or focusing it opens a preview card after a short
 * delay. The preview is supplementary: the link itself always navigates to the File.
 */
export function WikiLinkChip({ target, href, kind, excerpt, folder, broken = false }: WikiLinkChipProps) {
    const container = useV3PortalHost();

    if (broken) {
        return (
            <span
                data-slot="v3-wiki-link"
                data-broken=""
                className="rounded-v3-xs px-0.5 text-v3-danger underline decoration-v3-danger decoration-dashed decoration-1 underline-offset-4"
                title="This File no longer exists in this World"
            >
                <span
                    aria-hidden="true"
                    className={bracket}
                >
                    [[
                </span>
                {target}
                <span
                    aria-hidden="true"
                    className={bracket}
                >
                    ]]
                </span>
                <span className="sr-only"> (missing File)</span>
            </span>
        );
    }

    return (
        <PreviewCard.Root>
            <PreviewCard.Trigger
                href={href}
                delay={350}
                closeDelay={150}
                data-slot="v3-wiki-link"
                className={cn(
                    'rounded-v3-xs px-0.5 text-v3-accent-ink no-underline transition-colors',
                    'bg-v3-accent-subtle/60 shadow-[inset_0_-1px_0_var(--accent-blood-ink)] hover:bg-v3-accent-subtle data-popup-open:bg-v3-accent-subtle',
                )}
            >
                <span
                    aria-hidden="true"
                    className={bracket}
                >
                    [[
                </span>
                {target}
                <span
                    aria-hidden="true"
                    className={bracket}
                >
                    ]]
                </span>
            </PreviewCard.Trigger>
            <PreviewCard.Portal container={container}>
                <PreviewCard.Positioner
                    sideOffset={8}
                    className="z-50"
                >
                    <PreviewCard.Popup className={cn(floatingSurface, 'w-80 overflow-hidden font-v3-sans')}>
                        <div className="flex items-center justify-between gap-3 border-b border-v3-hairline px-4 py-2.5">
                            <span className="truncate text-v3-caption text-v3-ink-muted">{folder ?? 'World root'}</span>
                            {kind ? <TemplatePill kind={kind} /> : null}
                        </div>
                        <div className="grid gap-1.5 px-4 py-3">
                            <p className="font-v3-heading text-v3-h4 text-v3-ink">{target}</p>
                            {excerpt ? <p className="line-clamp-3 text-v3-small text-v3-ink-secondary">{excerpt}</p> : null}
                        </div>
                    </PreviewCard.Popup>
                </PreviewCard.Positioner>
            </PreviewCard.Portal>
        </PreviewCard.Root>
    );
}
