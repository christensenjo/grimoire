import { ChevronRightIcon, FileTextIcon, FolderClosedIcon, FolderOpenIcon } from 'lucide-react';
import type { ComponentProps, KeyboardEvent, ReactNode } from 'react';

import { TemplateSigil, type TemplateKind } from '@/components/v3/badge';
import { cn } from '@/lib/utils';

/**
 * A flat ARIA tree: rows carry aria-level instead of nesting, which keeps rendering a simple list.
 * Up and Down move between visible rows, Home and End jump, Left and Right collapse and expand
 * (or move to the parent and first child). Only the selected row is in the tab order.
 */
export function FileTree({ className, ...props }: ComponentProps<'ul'>) {
    function handleKeyDown(event: KeyboardEvent<HTMLUListElement>) {
        const rows = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('[role="treeitem"]'));
        const index = rows.indexOf(document.activeElement as HTMLElement);

        if (index === -1) {
            return;
        }

        const current = rows[index];
        const level = Number(current.getAttribute('aria-level'));
        const expanded = current.getAttribute('aria-expanded');
        let next: HTMLElement | undefined;

        switch (event.key) {
            case 'ArrowDown':
                next = rows[index + 1];
                break;
            case 'ArrowUp':
                next = rows[index - 1];
                break;
            case 'Home':
                next = rows[0];
                break;
            case 'End':
                next = rows.at(-1);
                break;
            case 'ArrowRight':
                if (expanded === 'false') {
                    current.click();
                } else if (expanded === 'true') {
                    next = rows[index + 1];
                }
                break;
            case 'ArrowLeft':
                if (expanded === 'true') {
                    current.click();
                } else {
                    next = rows.slice(0, index).findLast((row) => Number(row.getAttribute('aria-level')) < level);
                }
                break;
            default:
                return;
        }

        event.preventDefault();
        next?.focus();
    }

    return (
        <ul
            role="tree"
            data-slot="v3-file-tree"
            onKeyDown={handleKeyDown}
            className={cn('grid grid-cols-[minmax(0,1fr)] gap-px', className)}
            {...props}
        />
    );
}

type FileTreeRowProps = {
    name: string;
    /** 1 for World root items. */
    level: number;
    selected?: boolean;
    template?: TemplateKind;
    onSelect: () => void;
    /** Revealed on hover and focus. Rendered beside the tree item, not inside it, so it stays operable. */
    actions?: ReactNode;
} & ({ type: 'folder'; expanded: boolean } | { type: 'file'; expanded?: never });

export function FileTreeRow({ name, level, selected = false, template, onSelect, actions, type, expanded }: FileTreeRowProps) {
    const isFolder = type === 'folder';
    const FolderIcon = expanded ? FolderOpenIcon : FolderClosedIcon;

    return (
        <li
            role="none"
            className="group/row relative"
        >
            <div
                role="treeitem"
                aria-level={level}
                aria-selected={isFolder ? undefined : selected}
                aria-expanded={isFolder ? expanded : undefined}
                tabIndex={selected ? 0 : -1}
                onClick={onSelect}
                onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        onSelect();
                    }
                }}
                data-slot="v3-file-tree-row"
                data-selected={selected ? '' : undefined}
                style={{ paddingLeft: `calc(${level - 1} * 1rem + 0.5rem)` }}
                className={cn(
                    'relative flex h-8 cursor-default items-center gap-2 rounded-v3-xs pr-9 text-v3-small text-v3-ink-secondary outline-offset-[-2px] select-none',
                    'hover:bg-v3-sunken hover:text-v3-ink',
                    'data-selected:bg-v3-accent-subtle data-selected:font-medium data-selected:text-v3-ink',
                    'before:absolute before:inset-y-1 before:left-0 before:w-0.5 before:bg-v3-accent-ink before:opacity-0 data-selected:before:opacity-100',
                )}
            >
                <span
                    aria-hidden="true"
                    className="flex w-3 justify-center"
                >
                    {isFolder ? <ChevronRightIcon className={cn('size-3 text-v3-ink-muted transition-transform', expanded && 'rotate-90')} /> : null}
                </span>
                {isFolder ? (
                    <FolderIcon
                        aria-hidden="true"
                        className="size-3.5 shrink-0 text-v3-ink-muted"
                    />
                ) : template ? (
                    <TemplateSigil
                        kind={template}
                        className="text-v3-accent-ink"
                    />
                ) : (
                    <FileTextIcon
                        aria-hidden="true"
                        className="size-3.5 shrink-0 text-v3-ink-muted"
                    />
                )}
                <span className="truncate">{name}</span>
                {template ? <span className="sr-only">, {template} Template</span> : null}
            </div>
            {actions ? (
                <div className="absolute inset-y-0 right-1 flex items-center opacity-0 group-focus-within/row:opacity-100 group-hover/row:opacity-100 has-data-popup-open:opacity-100">
                    {actions}
                </div>
            ) : null}
        </li>
    );
}
