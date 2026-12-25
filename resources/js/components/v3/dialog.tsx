import { Dialog as DialogPrimitive } from '@base-ui/react/dialog';
import { XIcon } from 'lucide-react';
import type { ReactNode } from 'react';

import { IconButton } from '@/components/v3/button';
import { useV3PortalHost } from '@/components/v3/theme';
import { cn } from '@/lib/utils';

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

type DialogContentProps = DialogPrimitive.Popup.Props & {
    title: string;
    description?: ReactNode;
    /** Pinned to the bottom with a hairline rule; usually a Cancel and a primary action. */
    footer?: ReactNode;
    width?: 'sm' | 'md' | 'lg';
};

/**
 * Base UI traps focus, restores it to the trigger on close, closes on Escape and outside press,
 * and wires aria-labelledby and aria-describedby to Title and Description.
 */
export function DialogContent({ title, description, footer, width = 'md', className, children, ...props }: DialogContentProps) {
    const container = useV3PortalHost();

    return (
        <DialogPrimitive.Portal container={container}>
            <DialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-v3-scrim transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0" />
            <DialogPrimitive.Popup
                data-slot="v3-dialog"
                className={cn(
                    'fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col',
                    'rounded-v3-md border border-v3-hairline bg-v3-elevated text-v3-ink shadow-v3-overlay',
                    'transition-[opacity,scale] duration-150 ease-out data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0',
                    width === 'sm' && 'max-w-sm',
                    width === 'md' && 'max-w-lg',
                    width === 'lg' && 'max-w-2xl',
                    className,
                )}
                {...props}
            >
                <header className="flex items-start justify-between gap-4 border-b border-v3-hairline px-5 pt-5 pb-4">
                    <div className="grid gap-1">
                        <DialogPrimitive.Title className="font-v3-heading text-v3-h4 text-v3-ink">{title}</DialogPrimitive.Title>
                        {description ? (
                            <DialogPrimitive.Description className="text-v3-small text-v3-ink-secondary">{description}</DialogPrimitive.Description>
                        ) : null}
                    </div>
                    <DialogPrimitive.Close
                        render={
                            <IconButton
                                label="Close"
                                size="sm"
                            />
                        }
                    >
                        <XIcon />
                    </DialogPrimitive.Close>
                </header>
                <div className="min-h-0 overflow-y-auto px-5 py-4">{children}</div>
                {footer ? <footer className="flex justify-end gap-2 border-t border-v3-hairline px-5 py-3">{footer}</footer> : null}
            </DialogPrimitive.Popup>
        </DialogPrimitive.Portal>
    );
}
