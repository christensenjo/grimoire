import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

export function Kbd({ children, className }: { children: React.ReactNode; className?: string }) {
    return (
        <kbd
            className={cn(
                'inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-[3px] border border-(--st-hairline-strong) px-1 font-sans text-[10px] leading-none font-medium text-(--st-ink-muted)',
                className,
            )}
        >
            {children}
        </kbd>
    );
}

interface StudioIconButtonProps extends React.ComponentProps<'button'> {
    label: string;
    shortcut?: string;
    pressed?: boolean;
}

/** Square hairline control used across the shell; the tooltip carries its label and shortcut. */
export function StudioIconButton({ label, shortcut, pressed, className, children, ...props }: StudioIconButtonProps) {
    return (
        <Tooltip>
            <TooltipTrigger
                render={
                    <button
                        type="button"
                        aria-label={label}
                        aria-pressed={pressed}
                        className={cn(
                            'inline-flex size-8 shrink-0 items-center justify-center rounded-md text-(--st-ink-soft) transition-colors outline-none hover:bg-(--st-hover) hover:text-(--st-ink) focus-visible:ring-1 focus-visible:ring-(--st-accent-line) aria-pressed:bg-(--st-accent-soft) aria-pressed:text-(--st-accent-text) [&_svg]:size-4 [&_svg]:stroke-[1.5]',
                            className,
                        )}
                        {...props}
                    />
                }
            >
                {children}
            </TooltipTrigger>
            <TooltipContent className="flex items-center gap-2">
                {label}
                {shortcut ? <span className="opacity-70">{shortcut}</span> : null}
            </TooltipContent>
        </Tooltip>
    );
}

/** Small-caps section label used by the rails. */
export function RailLabel({ children, className }: { children: React.ReactNode; className?: string }) {
    return <p className={cn('text-[10.5px] font-medium tracking-[0.14em] text-(--st-ink-muted) uppercase', className)}>{children}</p>;
}
