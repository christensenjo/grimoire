import { createContext, use, useState, type ComponentProps, type ReactNode } from 'react';

import { cn } from '@/lib/utils';

export type V3Mode = 'day' | 'night';
export type V3HeadingFont = 'dutch' | 'goudy' | 'geist';

/**
 * Popups (Dialog, Menu, Popover, Tooltip, PreviewCard) portal out of the tree. They portal
 * into this host, which sits inside the `.gv3` scope, so they inherit the current mode's tokens.
 */
const PortalHostContext = createContext<HTMLElement | null>(null);

export function useV3PortalHost(): HTMLElement | undefined {
    return use(PortalHostContext) ?? undefined;
}

type V3RootProps = ComponentProps<'div'> & {
    mode: V3Mode;
    heading?: V3HeadingFont;
    children: ReactNode;
};

export function V3Root({ mode, heading = 'dutch', className, children, ...props }: V3RootProps) {
    const [portalHost, setPortalHost] = useState<HTMLElement | null>(null);

    return (
        <div
            className={cn('gv3', className)}
            data-mode={mode}
            data-heading={heading}
            {...props}
        >
            <PortalHostContext value={portalHost}>{children}</PortalHostContext>
            <div
                ref={setPortalHost}
                className="gv3-portal-host"
            />
        </div>
    );
}
