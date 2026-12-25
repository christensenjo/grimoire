import { Menu as MenuPrimitive } from '@base-ui/react/menu';
import type { ReactNode } from 'react';

import { floatingSurface } from '@/components/v3/popover';
import { useV3PortalHost } from '@/components/v3/theme';
import { cn } from '@/lib/utils';

export const Menu = MenuPrimitive.Root;
export const MenuTrigger = MenuPrimitive.Trigger;

type MenuContentProps = MenuPrimitive.Popup.Props & {
    align?: MenuPrimitive.Positioner.Props['align'];
};

export function MenuContent({ align = 'start', className, ...props }: MenuContentProps) {
    const container = useV3PortalHost();

    return (
        <MenuPrimitive.Portal container={container}>
            <MenuPrimitive.Positioner
                align={align}
                sideOffset={6}
                className="z-50"
            >
                <MenuPrimitive.Popup
                    data-slot="v3-menu"
                    className={cn(floatingSurface, 'min-w-52 p-1', className)}
                    {...props}
                />
            </MenuPrimitive.Positioner>
        </MenuPrimitive.Portal>
    );
}

type MenuItemProps = MenuPrimitive.Item.Props & {
    icon?: ReactNode;
    shortcut?: string;
    tone?: 'default' | 'danger';
};

export function MenuItem({ icon, shortcut, tone = 'default', className, children, ...props }: MenuItemProps) {
    return (
        <MenuPrimitive.Item
            data-slot="v3-menu-item"
            className={cn(
                'relative flex h-8 cursor-default items-center gap-2.5 rounded-v3-xs pr-2 pl-2.5 text-v3-small outline-none select-none',
                'text-v3-ink data-disabled:opacity-50 data-highlighted:bg-v3-sunken',
                'before:absolute before:inset-y-1.5 before:left-0 before:w-0.5 before:bg-v3-accent-ink before:opacity-0 data-highlighted:before:opacity-100',
                tone === 'danger' && 'text-v3-danger',
                '[&_svg]:size-3.5 [&_svg]:shrink-0 [&_svg]:text-v3-ink-muted',
                className,
            )}
            {...props}
        >
            {icon}
            <span className="flex-1">{children}</span>
            {shortcut ? <kbd className="font-v3-sans text-v3-caption text-v3-ink-muted">{shortcut}</kbd> : null}
        </MenuPrimitive.Item>
    );
}

export function MenuSeparator() {
    return <MenuPrimitive.Separator className="mx-1 my-1 h-px bg-v3-hairline" />;
}

export function MenuGroupLabel({ children }: { children: ReactNode }) {
    return (
        <MenuPrimitive.GroupLabel className="px-2.5 pt-2 pb-1 text-v3-caption font-medium tracking-[0.1em] text-v3-ink-muted uppercase">
            {children}
        </MenuPrimitive.GroupLabel>
    );
}

export const MenuGroup = MenuPrimitive.Group;
