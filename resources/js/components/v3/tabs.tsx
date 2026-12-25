import { Tabs as TabsPrimitive } from '@base-ui/react/tabs';

import { cn } from '@/lib/utils';

export function Tabs({ className, ...props }: TabsPrimitive.Root.Props) {
    return (
        <TabsPrimitive.Root
            data-slot="v3-tabs"
            className={cn('flex flex-col gap-4', className)}
            {...props}
        />
    );
}

/** A hairline baseline with a 2px Blood rule that slides to the active tab. */
export function TabsList({ className, children, ...props }: TabsPrimitive.List.Props) {
    return (
        <TabsPrimitive.List
            data-slot="v3-tabs-list"
            className={cn('relative z-0 flex gap-5 border-b border-v3-hairline', className)}
            {...props}
        >
            {children}
            <TabsPrimitive.Indicator className="absolute bottom-[-1px] left-0 h-0.5 w-(--active-tab-width) translate-x-(--active-tab-left) bg-v3-accent-ink transition-[translate,width] duration-200 ease-out motion-reduce:transition-none" />
        </TabsPrimitive.List>
    );
}

export function Tab({ className, ...props }: TabsPrimitive.Tab.Props) {
    return (
        <TabsPrimitive.Tab
            data-slot="v3-tab"
            className={cn(
                'flex h-9 items-center gap-1.5 font-v3-sans text-v3-small font-medium text-v3-ink-muted outline-offset-[-2px] transition-colors select-none',
                'hover:text-v3-ink data-active:text-v3-ink data-disabled:cursor-not-allowed data-disabled:opacity-50',
                className,
            )}
            {...props}
        />
    );
}

export function TabsPanel({ className, ...props }: TabsPrimitive.Panel.Props) {
    return (
        <TabsPrimitive.Panel
            data-slot="v3-tabs-panel"
            className={cn('outline-offset-4', className)}
            {...props}
        />
    );
}
