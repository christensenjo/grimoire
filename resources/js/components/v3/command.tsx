import { Autocomplete } from '@base-ui/react/autocomplete';
import { Dialog as DialogPrimitive } from '@base-ui/react/dialog';
import { SearchIcon } from 'lucide-react';
import { useId, type ReactNode } from 'react';

import { TemplateSigil, type TemplateKind } from '@/components/v3/badge';
import { floatingSurface } from '@/components/v3/popover';
import { useV3PortalHost } from '@/components/v3/theme';
import { cn } from '@/lib/utils';

export type CommandItem = {
    value: string;
    label: string;
    /** A File's Template kind draws its sigil; plain commands pass an icon instead. */
    kind?: TemplateKind;
    icon?: ReactNode;
    meta?: string;
    shortcut?: string;
};

export type CommandGroup = { value: string; items: CommandItem[] };

/**
 * One keyboard-navigable row. Base UI moves the highlight with the arrow keys while focus stays
 * in the search input (aria-activedescendant), and Enter activates the highlighted row.
 */
export function CommandRow({ item, onRun }: { item: CommandItem; onRun: (item: CommandItem) => void }) {
    return (
        <Autocomplete.Item
            value={item}
            onClick={() => onRun(item)}
            data-slot="v3-command-row"
            className={cn(
                'group relative grid min-h-9 cursor-default [scroll-margin-block:0.25rem] grid-cols-[1rem_minmax(0,1fr)_auto] items-center gap-3 rounded-v3-xs px-3 text-v3-small text-v3-ink outline-none select-none',
                'data-highlighted:bg-v3-sunken',
                'before:absolute before:inset-y-2 before:left-0 before:w-0.5 before:bg-v3-accent-ink before:opacity-0 data-highlighted:before:opacity-100',
            )}
        >
            <span className="flex justify-center text-v3-ink-muted group-data-highlighted:text-v3-accent-ink [&_svg]:size-3.5">
                {item.kind ? <TemplateSigil kind={item.kind} /> : item.icon}
            </span>
            <span className="min-w-0 truncate">
                {item.label}
                {item.meta ? <span className="ml-2 text-v3-ink-muted">{item.meta}</span> : null}
            </span>
            {item.shortcut ? <Kbd>{item.shortcut}</Kbd> : null}
        </Autocomplete.Item>
    );
}

export function Kbd({ children }: { children: ReactNode }) {
    return (
        <kbd className="inline-flex h-5 min-w-5 items-center justify-center rounded-v3-xs border border-v3-hairline bg-v3-panel px-1 font-v3-sans text-[0.6875rem] text-v3-ink-muted">
            {children}
        </kbd>
    );
}

type CommandPaletteProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    groups: CommandGroup[];
    onRun: (item: CommandItem) => void;
    placeholder?: string;
};

export function CommandPalette({ open, onOpenChange, groups, onRun, placeholder = 'Jump to a File or run a command…' }: CommandPaletteProps) {
    const container = useV3PortalHost();
    const hintId = useId();

    function run(item: CommandItem) {
        onRun(item);
        onOpenChange(false);
    }

    return (
        <DialogPrimitive.Root
            open={open}
            onOpenChange={onOpenChange}
        >
            <DialogPrimitive.Portal container={container}>
                <DialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-v3-scrim transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0" />
                <DialogPrimitive.Viewport className="fixed inset-0 z-50 flex items-start justify-center px-3 pt-[12vh]">
                    <DialogPrimitive.Popup
                        aria-label="Command palette"
                        data-slot="v3-command-palette"
                        className={cn(floatingSurface, 'flex max-h-[min(32rem,80dvh)] w-full max-w-lg flex-col overflow-hidden')}
                    >
                        <Autocomplete.Root
                            open
                            inline
                            items={groups}
                            autoHighlight="always"
                            keepHighlight
                            itemToStringValue={(item: CommandItem) => item.label}
                        >
                            <div className="flex items-center gap-2.5 border-b border-v3-hairline px-4">
                                <SearchIcon
                                    aria-hidden="true"
                                    className="size-4 shrink-0 text-v3-ink-muted"
                                />
                                <Autocomplete.Input
                                    aria-label="Search Files and commands"
                                    aria-describedby={hintId}
                                    placeholder={placeholder}
                                    className="h-12 w-full bg-transparent text-v3-body text-v3-ink outline-none placeholder:text-v3-ink-muted focus-visible:outline-none"
                                />
                                <Kbd>Esc</Kbd>
                            </div>
                            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-1.5">
                                <Autocomplete.Empty>
                                    <p className="px-3 py-6 text-v3-small text-v3-ink-muted">No Files or commands match.</p>
                                </Autocomplete.Empty>
                                <Autocomplete.List>
                                    {(group: CommandGroup) => (
                                        <Autocomplete.Group
                                            key={group.value}
                                            items={group.items}
                                            className="not-last:mb-1.5"
                                        >
                                            <Autocomplete.GroupLabel className="px-3 pt-2 pb-1 text-v3-caption font-medium tracking-[0.12em] text-v3-ink-muted uppercase">
                                                {group.value}
                                            </Autocomplete.GroupLabel>
                                            <Autocomplete.Collection>
                                                {(item: CommandItem) => (
                                                    <CommandRow
                                                        key={item.value}
                                                        item={item}
                                                        onRun={run}
                                                    />
                                                )}
                                            </Autocomplete.Collection>
                                        </Autocomplete.Group>
                                    )}
                                </Autocomplete.List>
                            </div>
                            <footer className="flex items-center gap-4 border-t border-v3-hairline bg-v3-panel px-4 py-2 text-v3-caption text-v3-ink-muted">
                                <span id={hintId}>Arrow keys to move, Enter to open</span>
                                <span className="ml-auto flex items-center gap-1.5">
                                    <Kbd>↑</Kbd>
                                    <Kbd>↓</Kbd>
                                    <Kbd>↵</Kbd>
                                </span>
                            </footer>
                        </Autocomplete.Root>
                    </DialogPrimitive.Popup>
                </DialogPrimitive.Viewport>
            </DialogPrimitive.Portal>
        </DialogPrimitive.Root>
    );
}
