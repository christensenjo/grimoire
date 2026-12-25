import { Check, ChevronDown, Maximize2, Menu, Minimize2, Moon, NotebookPen, PanelLeft, PanelRight, Search, Sun } from 'lucide-react';

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useAppearance } from '@/hooks/use-appearance';
import { cn } from '@/lib/utils';

import { useStudio } from './studio-context';
import { Kbd, StudioIconButton } from './studio-controls';
import { folderPath, modKey } from './studio-lib';
import { TemplateBadge } from './template-badge';

function WorldSwitcher() {
    const { worlds, world, actions } = useStudio();

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                className="inline-flex h-8 max-w-48 min-w-0 items-center gap-1.5 rounded-md px-2 font-serif text-[15px] text-(--st-ink) outline-none hover:bg-(--st-hover) focus-visible:ring-1 focus-visible:ring-(--st-accent-line) md:max-w-64"
                aria-label={`World: ${world.name}. Switch World`}
            >
                <span className="truncate">{world.name}</span>
                <ChevronDown
                    className="size-3.5 shrink-0 text-(--st-ink-muted)"
                    aria-hidden="true"
                />
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-72">
                <DropdownMenuGroup>
                    <DropdownMenuLabel>Worlds</DropdownMenuLabel>
                    {worlds.map((candidate) => (
                        <DropdownMenuItem
                            key={candidate.id}
                            onClick={() => actions.selectWorld(candidate.id)}
                            className="items-start py-2"
                        >
                            <span className="grid min-w-0 flex-1 gap-0.5">
                                <span className="truncate font-serif text-[15px]">{candidate.name}</span>
                                <span className="truncate text-xs text-muted-foreground">
                                    {candidate.files.filter((file) => !file.isScratchpad).length} Files · {candidate.tagline}
                                </span>
                            </span>
                            {candidate.id === world.id ? (
                                <Check
                                    className="mt-1 size-3.5"
                                    aria-hidden="true"
                                />
                            ) : null}
                        </DropdownMenuItem>
                    ))}
                </DropdownMenuGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

function Breadcrumb() {
    const { world, activeFile, revealFolder } = useStudio();

    if (!activeFile) {
        return null;
    }

    const path = folderPath(world.folders, activeFile.folderId);
    const folder = path.at(-1);

    return (
        <nav
            aria-label="Breadcrumb"
            className="hidden min-w-0 items-center gap-1 text-[13px] text-(--st-ink-muted) md:flex"
        >
            {folder ? (
                <>
                    <span
                        aria-hidden="true"
                        className="text-(--st-hairline-strong)"
                    >
                        /
                    </span>
                    <button
                        type="button"
                        onClick={() => revealFolder(folder.id)}
                        title={path.map((segment) => segment.name).join(' / ')}
                        className="max-w-40 truncate rounded px-1 outline-none hover:text-(--st-ink) focus-visible:ring-1 focus-visible:ring-(--st-accent-line)"
                    >
                        {path.length > 1 ? '… / ' : ''}
                        {folder.name}
                    </button>
                </>
            ) : null}
            <span
                aria-hidden="true"
                className="text-(--st-hairline-strong)"
            >
                /
            </span>
            <span
                aria-current="page"
                className="truncate px-1 text-(--st-ink-soft)"
            >
                {activeFile.name || 'Untitled'}
            </span>
        </nav>
    );
}

export function StudioTopBar() {
    const {
        isMobile,
        focusMode,
        toggleFocusMode,
        explorerOpen,
        setExplorerOpen,
        inspectorOpen,
        setInspectorOpen,
        scratchpadOpen,
        setScratchpadOpen,
        setSwitcherOpen,
    } = useStudio();
    const { isDark, updateAppearance } = useAppearance();

    return (
        <header
            className={cn(
                'relative z-30 flex h-12 shrink-0 items-center gap-1 border-b border-(--st-hairline) bg-(--st-surface) px-2 md:gap-2 md:px-3',
                focusMode && 'border-transparent',
            )}
        >
            <div className="flex min-w-0 flex-1 items-center gap-1">
                <StudioIconButton
                    label={explorerOpen ? 'Hide World Explorer' : 'Show World Explorer'}
                    pressed={explorerOpen}
                    onClick={() => setExplorerOpen(!explorerOpen)}
                >
                    {isMobile ? <Menu /> : <PanelLeft />}
                </StudioIconButton>
                <Tooltip>
                    <TooltipTrigger
                        render={
                            <span
                                className="hidden size-8 shrink-0 items-center justify-center font-title text-[22px] leading-none text-(--st-accent-text) md:inline-flex"
                                aria-label="Grimoire"
                            />
                        }
                    >
                        G
                    </TooltipTrigger>
                    <TooltipContent>Grimoire · interactive demo, nothing leaves this tab</TooltipContent>
                </Tooltip>
                <WorldSwitcher />
                <Breadcrumb />
            </div>

            <div className="flex shrink-0 items-center gap-0.5 md:gap-1">
                <span className="mr-1 hidden rounded-full border border-(--st-hairline-strong) px-2 py-0.5 text-[10px] font-medium tracking-[0.12em] text-(--st-ink-muted) uppercase lg:inline">
                    Demo
                </span>
                <TemplateBadge className="mr-1 hidden md:inline-flex" />
                <button
                    type="button"
                    onClick={() => setSwitcherOpen(true)}
                    className="hidden h-8 items-center gap-2 rounded-md border border-(--st-hairline) pr-1.5 pl-2.5 text-[13px] text-(--st-ink-muted) transition-colors outline-none hover:border-(--st-hairline-strong) hover:text-(--st-ink) focus-visible:ring-1 focus-visible:ring-(--st-accent-line) md:inline-flex"
                >
                    <Search
                        className="size-3.5 stroke-[1.5]"
                        aria-hidden="true"
                    />
                    <span className="lg:w-28 lg:text-left">Jump to…</span>
                    <Kbd>{modKey} K</Kbd>
                </button>
                {isMobile ? (
                    <StudioIconButton
                        label="Quick Switcher"
                        onClick={() => setSwitcherOpen(true)}
                    >
                        <Search />
                    </StudioIconButton>
                ) : null}
                <button
                    type="button"
                    onClick={() => setScratchpadOpen(!scratchpadOpen)}
                    aria-pressed={scratchpadOpen}
                    aria-label="Scratchpad"
                    className="inline-flex h-8 items-center gap-2 rounded-md px-2 text-[13px] text-(--st-ink-soft) transition-colors outline-none hover:bg-(--st-hover) hover:text-(--st-ink) focus-visible:ring-1 focus-visible:ring-(--st-accent-line) aria-pressed:bg-(--st-accent-soft) aria-pressed:text-(--st-accent-text)"
                >
                    <NotebookPen
                        className="size-4 stroke-[1.5]"
                        aria-hidden="true"
                    />
                    <span className="hidden lg:inline">Scratchpad</span>
                    <Kbd className="hidden md:inline-flex">{modKey} J</Kbd>
                </button>
                {isMobile ? null : (
                    <StudioIconButton
                        label={focusMode ? 'Leave Focus Mode' : 'Focus Mode'}
                        shortcut={`${modKey} .`}
                        pressed={focusMode}
                        onClick={toggleFocusMode}
                    >
                        {focusMode ? <Minimize2 /> : <Maximize2 />}
                    </StudioIconButton>
                )}
                <StudioIconButton
                    label={inspectorOpen ? 'Hide Inspector' : 'Show Inspector'}
                    pressed={inspectorOpen}
                    onClick={() => setInspectorOpen(!inspectorOpen)}
                >
                    <PanelRight />
                </StudioIconButton>
                <StudioIconButton
                    label={isDark ? 'Switch to Day' : 'Switch to Night'}
                    onClick={() => updateAppearance(isDark ? 'light' : 'dark')}
                >
                    {isDark ? <Sun /> : <Moon />}
                </StudioIconButton>
            </div>
        </header>
    );
}
