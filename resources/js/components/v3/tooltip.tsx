import { Tooltip as TooltipPrimitive } from '@base-ui/react/tooltip';
import type { ReactElement, ReactNode } from 'react';

import { useV3PortalHost } from '@/components/v3/theme';

export const TooltipProvider = TooltipPrimitive.Provider;

type TooltipProps = {
    /** The element that gets the tooltip. It must be focusable and have its own accessible name. */
    children: ReactElement;
    content: ReactNode;
    side?: TooltipPrimitive.Positioner.Props['side'];
};

/** Tooltips are supplementary: never put information here that is not also available elsewhere. */
export function Tooltip({ children, content, side = 'top' }: TooltipProps) {
    const container = useV3PortalHost();

    return (
        <TooltipPrimitive.Root>
            <TooltipPrimitive.Trigger render={children} />
            <TooltipPrimitive.Portal container={container}>
                <TooltipPrimitive.Positioner
                    side={side}
                    sideOffset={6}
                    className="z-50"
                >
                    <TooltipPrimitive.Popup
                        data-slot="v3-tooltip"
                        className="origin-(--transform-origin) rounded-v3-xs bg-v3-ink px-2 py-1 text-v3-caption font-medium text-v3-canvas transition-[opacity,scale] duration-100 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0"
                    >
                        {content}
                    </TooltipPrimitive.Popup>
                </TooltipPrimitive.Positioner>
            </TooltipPrimitive.Portal>
        </TooltipPrimitive.Root>
    );
}
