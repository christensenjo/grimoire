import { X } from 'lucide-react';
import { useEffect, useRef } from 'react';

import { cn } from '@/lib/utils';

import { useStudio } from './studio-context';
import { Kbd, RailLabel, StudioIconButton } from './studio-controls';
import { modKey } from './studio-lib';

/**
 * The World's one Scratchpad as a non-modal slide-over. It stays mounted while
 * closed, so its text and caret survive, and the File underneath keeps its
 * scroll position and selection: open, jot, close, keep writing.
 */
export function ScratchpadDrawer() {
    const { world, scratchpad, scratchpadOpen, setScratchpadOpen, actions, saveStatus } = useStudio();
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const returnFocusRef = useRef<HTMLElement | null>(null);
    const asideRef = useRef<HTMLElement>(null);

    useEffect(() => {
        if (scratchpadOpen) {
            returnFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
            const textarea = textareaRef.current;

            // Jots append: put the caret after the last note.
            if (textarea) {
                textarea.focus({ preventScroll: true });
                textarea.setSelectionRange(textarea.value.length, textarea.value.length);
                textarea.scrollTop = textarea.scrollHeight;
            }

            return;
        }

        // Hand focus back to where the writer was, unless they already moved on to something else.
        const active = document.activeElement;

        if (returnFocusRef.current && (active === null || active === document.body || asideRef.current?.contains(active))) {
            returnFocusRef.current.focus({ preventScroll: true });
        }

        returnFocusRef.current = null;
    }, [scratchpadOpen]);

    if (!scratchpad) {
        return null;
    }

    return (
        <aside
            ref={asideRef}
            aria-label={`${world.name} Scratchpad`}
            aria-hidden={!scratchpadOpen}
            inert={!scratchpadOpen}
            onKeyDown={(event) => {
                if (event.key === 'Escape') {
                    event.stopPropagation();
                    setScratchpadOpen(false);
                }
            }}
            className={cn(
                'studio-overlay absolute inset-y-0 right-0 z-30 flex w-full flex-col border-l border-(--st-hairline-strong) bg-(--st-raised) shadow-(--st-shadow) transition-transform duration-200 ease-out sm:w-[400px]',
                scratchpadOpen ? 'translate-x-0' : 'pointer-events-none translate-x-full',
            )}
        >
            <div className="flex items-start justify-between gap-3 border-b border-(--st-hairline) px-5 pt-4 pb-3">
                <div className="grid gap-1">
                    <RailLabel>Scratchpad</RailLabel>
                    <p className="font-serif text-xl leading-tight">{world.name}</p>
                </div>
                <StudioIconButton
                    label="Close Scratchpad"
                    shortcut={`${modKey} J`}
                    onClick={() => setScratchpadOpen(false)}
                >
                    <X />
                </StudioIconButton>
            </div>
            <label
                htmlFor="studio-scratchpad"
                className="sr-only"
            >
                Scratchpad notes
            </label>
            <textarea
                id="studio-scratchpad"
                ref={textareaRef}
                value={scratchpad.content}
                onChange={(event) => actions.changeFileContent(scratchpad.id, event.target.value)}
                placeholder="Anything, unsorted. Sort it into Files later."
                className="studio-scroll min-h-0 flex-1 resize-none bg-transparent px-5 py-4 text-[14.5px] leading-[1.7] text-(--st-ink) outline-none placeholder:text-(--st-ink-muted)"
            />
            <div className="flex items-center justify-between gap-3 border-t border-(--st-hairline) px-5 py-2.5 text-[11.5px] text-(--st-ink-muted)">
                <span>One per World · {saveStatus === 'saving' ? 'Saving…' : 'Saved'}</span>
                <span className="flex items-center gap-1.5">
                    <Kbd>Esc</Kbd> back to your File
                </span>
            </div>
        </aside>
    );
}
