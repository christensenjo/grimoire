import { TooltipProvider } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

import './studio.css';
import { ContextInspector } from './context-inspector';
import { QuickSwitcher } from './quick-switcher';
import { ScratchpadDrawer } from './scratchpad-drawer';
import { StudioProvider, useStudio, type StudioProviderProps } from './studio-context';
import { StudioTopBar } from './studio-top-bar';
import { WorldExplorer } from './world-explorer';
import { WritingCanvas } from './writing-canvas';

function StudioLayout() {
    const { isMobile, explorerOpen, setExplorerOpen, inspectorOpen, setInspectorOpen, focusMode, scratchpadOpen } = useStudio();

    return (
        <div
            className="studio-root flex h-dvh flex-col overflow-hidden"
            data-focus-mode={focusMode ? '' : undefined}
        >
            <StudioTopBar />
            <div className="relative flex min-h-0 flex-1">
                {isMobile && (explorerOpen || inspectorOpen) ? (
                    <button
                        type="button"
                        aria-label="Close panel"
                        className="absolute inset-0 z-20 bg-(--st-scrim)"
                        onClick={() => {
                            setExplorerOpen(false);
                            setInspectorOpen(false);
                        }}
                    />
                ) : null}

                <aside
                    aria-label="World Explorer"
                    hidden={!explorerOpen}
                    className={cn(
                        'shrink-0 border-r border-(--st-hairline) bg-(--st-rail)',
                        isMobile ? 'absolute inset-y-0 left-0 z-30 w-[85vw] max-w-80 shadow-(--st-shadow)' : 'w-[272px]',
                    )}
                >
                    <WorldExplorer />
                </aside>

                {/* On wide screens the canvas yields room to the Scratchpad instead of sliding under it. */}
                <main
                    className={cn(
                        'studio-scroll min-w-0 flex-1 overflow-y-auto',
                        scratchpadOpen && !isMobile && (inspectorOpen ? 'xl:pr-[112px]' : 'xl:pr-[400px]'),
                    )}
                >
                    <WritingCanvas />
                </main>

                <aside
                    aria-label="Context Inspector"
                    hidden={!inspectorOpen}
                    className={cn(
                        'shrink-0 border-l border-(--st-hairline) bg-(--st-rail)',
                        isMobile ? 'absolute inset-y-0 right-0 z-30 w-[85vw] max-w-80 shadow-(--st-shadow)' : 'w-[288px]',
                    )}
                >
                    <ContextInspector />
                </aside>

                <ScratchpadDrawer />
            </div>
            <QuickSwitcher />
        </div>
    );
}

/**
 * Grimoire's v3 workspace shell: Top Studio Bar, World Explorer, Writing
 * Canvas, Context Inspector, Scratchpad drawer, and Quick Switcher. It owns
 * only presentation state (rails, Focus Mode, filters); the caller owns the
 * World data and persists every change through `actions`.
 */
export function WorkspaceStudio(props: StudioProviderProps) {
    return (
        <StudioProvider {...props}>
            <TooltipProvider delay={400}>
                <StudioLayout />
            </TooltipProvider>
        </StudioProvider>
    );
}
