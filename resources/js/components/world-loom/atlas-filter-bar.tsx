import { Toggle } from '@/components/ui/toggle';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

import { ATLAS_SECTORS } from './layout';
import { KIND_LABELS, TemplateGlyph } from './template-glyph';
import type { AtlasKind } from './types';
import { useWorldLoom } from './world-loom-context';

export function TemplateFilter() {
    const { state, derived, actions } = useWorldLoom();

    return (
        <ToggleGroup
            multiple
            aria-label="Filter the atlas by Template"
            value={state.kindFilter}
            onValueChange={(next) => {
                const added = (next as AtlasKind[]).find((kind) => !state.kindFilter.includes(kind));
                const removed = state.kindFilter.find((kind) => !next.includes(kind));
                const changed = added ?? removed;

                if (changed) {
                    actions.toggleKind(changed);
                }
            }}
            spacing={1}
            className="-mx-3 w-auto max-w-none flex-nowrap overflow-x-auto px-3 pb-1 sm:mx-0 sm:w-fit sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0"
        >
            {ATLAS_SECTORS.map((kind) => (
                <ToggleGroupItem
                    key={kind}
                    value={kind}
                    size="sm"
                    className="loom-chip"
                >
                    <TemplateGlyph kind={kind} />
                    {KIND_LABELS[kind]}
                    <span className="text-xs tabular-nums opacity-60">{derived.countsByKind.get(kind) ?? 0}</span>
                </ToggleGroupItem>
            ))}
            {state.kindFilter.length > 0 ? (
                <button
                    type="button"
                    onClick={actions.clearKinds}
                    className="cursor-pointer px-2 text-xs text-(--loom-muted) underline underline-offset-2 hover:text-(--loom-ink)"
                >
                    Show all
                </button>
            ) : null}
        </ToggleGroup>
    );
}

export function AtlasToggles() {
    const { state, derived, actions } = useWorldLoom();

    return (
        <div className="flex flex-wrap items-center gap-2">
            <Toggle
                size="sm"
                pressed={state.highlightOrphans}
                onPressedChange={actions.setHighlightOrphans}
                className="loom-chip"
            >
                <svg
                    viewBox="-10 -10 20 20"
                    aria-hidden="true"
                    className="size-3.5 fill-none stroke-current"
                    strokeWidth={1.4}
                >
                    <circle
                        r={7}
                        strokeDasharray="2 2.6"
                    />
                    <circle
                        r={2}
                        className="fill-current"
                    />
                </svg>
                <span className="sm:hidden">Orphans</span>
                <span className="hidden sm:inline">Highlight Orphans</span>
                <span className="text-xs tabular-nums opacity-60">{derived.orphanIds.size}</span>
            </Toggle>
            <Toggle
                size="sm"
                pressed={state.showGhosts}
                onPressedChange={actions.setShowGhosts}
                className="loom-chip"
            >
                <TemplateGlyph kind="ghost" />
                <span className="sm:hidden">Unwritten</span>
                <span className="hidden sm:inline">Unwritten Mentions</span>
                <span className="text-xs tabular-nums opacity-60">{derived.ghosts.length}</span>
            </Toggle>
        </div>
    );
}
