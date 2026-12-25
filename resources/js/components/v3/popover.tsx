import { Popover as PopoverPrimitive } from '@base-ui/react/popover';
import type { ReactNode } from 'react';

import { useV3PortalHost } from '@/components/v3/theme';
import { cn } from '@/lib/utils';

/** Shared by every floating layer: elevated tone, hairline, the single overlay shadow. */
export const floatingSurface = [
    'rounded-v3-md border border-v3-hairline bg-v3-elevated text-v3-ink shadow-v3-overlay outline-none',
    'origin-(--transform-origin) transition-[opacity,scale] duration-120 ease-out',
    'data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-starting-style:scale-[0.97] data-starting-style:opacity-0',
].join(' ');

export const Popover = PopoverPrimitive.Root;
export const PopoverTrigger = PopoverPrimitive.Trigger;
export const PopoverClose = PopoverPrimitive.Close;

type PopoverContentProps = PopoverPrimitive.Popup.Props & {
    title?: string;
    side?: PopoverPrimitive.Positioner.Props['side'];
    align?: PopoverPrimitive.Positioner.Props['align'];
    children: ReactNode;
};

export function PopoverContent({ title, side = 'bottom', align = 'start', className, children, ...props }: PopoverContentProps) {
    const container = useV3PortalHost();

    return (
        <PopoverPrimitive.Portal container={container}>
            <PopoverPrimitive.Positioner
                side={side}
                align={align}
                sideOffset={6}
                className="z-50"
            >
                <PopoverPrimitive.Popup
                    data-slot="v3-popover"
                    className={cn(floatingSurface, 'w-72 p-4', className)}
                    {...props}
                >
                    {title ? <PopoverPrimitive.Title className="mb-1 text-v3-small font-medium text-v3-ink">{title}</PopoverPrimitive.Title> : null}
                    {children}
                </PopoverPrimitive.Popup>
            </PopoverPrimitive.Positioner>
        </PopoverPrimitive.Portal>
    );
}
