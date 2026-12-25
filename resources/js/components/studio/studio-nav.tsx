import { Link, usePage } from '@inertiajs/react';
import { Menu, Moon, Sun } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import AppLogoIcon from '@/components/app-logo-icon';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { useAppearance } from '@/hooks/use-appearance';
import { cn } from '@/lib/utils';
import type { SharedData } from '@/types';

const routeLinks = [
    { label: 'Features', name: 'features' },
    { label: 'Library', name: 'library' },
    { label: 'Pricing', name: 'pricing' },
];

export function StudioWordmark({ className }: { className?: string }) {
    return (
        <Link
            href={route('home')}
            className={cn('inline-flex items-center gap-2 font-serif text-[1.375rem] leading-none tracking-tight', className)}
        >
            <AppLogoIcon
                aria-hidden="true"
                className="size-6"
            />
            <span>Grimoire</span>
        </Link>
    );
}

export function DayNightToggle({ className }: { className?: string }) {
    const { isDark, updateAppearance } = useAppearance();
    const options = [
        { label: 'Day', value: 'light' as const, icon: Sun, active: !isDark },
        { label: 'Night', value: 'dark' as const, icon: Moon, active: isDark },
    ];

    return (
        <div
            role="radiogroup"
            aria-label="Edition"
            className={cn('inline-flex h-8 items-center rounded-full border border-(--s-line-strong) p-0.5', className)}
        >
            {options.map((option) => (
                <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={option.active}
                    onClick={() => updateAppearance(option.value)}
                    className={cn(
                        'inline-flex h-full items-center gap-1.5 rounded-full px-2.5 text-xs font-medium transition-colors',
                        option.active ? 'bg-(--s-ink) text-(--s-surface)' : 'text-(--s-ink-2) hover:text-(--s-ink)',
                    )}
                >
                    <option.icon
                        aria-hidden="true"
                        className="size-3.5"
                    />
                    {option.label}
                </button>
            ))}
        </div>
    );
}

export function StudioNav() {
    const { auth } = usePage<SharedData>().props;
    const sentinelRef = useRef<HTMLDivElement>(null);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const sentinel = sentinelRef.current;

        if (!sentinel) {
            return;
        }

        const observer = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting));
        observer.observe(sentinel);

        return () => observer.disconnect();
    }, []);

    return (
        <>
            <div
                ref={sentinelRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-6"
            />
            <header
                data-scrolled={scrolled}
                className="studio-nav fixed inset-x-0 top-0 z-50"
            >
                <nav
                    aria-label="Main"
                    className="mx-auto flex h-16 max-w-[90rem] items-center justify-between gap-4 px-5 sm:px-8"
                >
                    <div className="flex items-center gap-10">
                        <StudioWordmark />
                        <ul className="hidden items-center gap-7 text-[0.8125rem] font-medium text-(--s-ink-2) lg:flex">
                            <li>
                                <a
                                    href="#workspace"
                                    className="transition-colors hover:text-(--s-ink)"
                                >
                                    Workspace
                                </a>
                            </li>
                            {routeLinks.map((link) => (
                                <li key={link.name}>
                                    <Link
                                        href={route(link.name)}
                                        prefetch
                                        className="transition-colors hover:text-(--s-ink)"
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="flex items-center gap-2 sm:gap-3">
                        <DayNightToggle className="hidden sm:inline-flex" />
                        {auth.user ? (
                            <Link
                                href={route('dashboard')}
                                className="studio-cta inline-flex h-9 items-center rounded-md px-4 text-[0.8125rem] font-medium transition-colors"
                            >
                                Dashboard
                            </Link>
                        ) : (
                            <>
                                <Link
                                    href={route('login')}
                                    className="hidden h-9 items-center px-2 text-[0.8125rem] font-medium text-(--s-ink-2) transition-colors hover:text-(--s-ink) sm:inline-flex"
                                >
                                    Log in
                                </Link>
                                <Link
                                    href={route('register')}
                                    className="studio-cta inline-flex h-9 items-center rounded-md px-4 text-[0.8125rem] font-medium transition-colors"
                                >
                                    Get started
                                </Link>
                            </>
                        )}
                        <Sheet>
                            <SheetTrigger
                                render={
                                    <button
                                        type="button"
                                        aria-label="Open menu"
                                        className="inline-flex size-9 items-center justify-center rounded-md text-(--s-ink) lg:hidden"
                                    />
                                }
                            >
                                <Menu className="size-5" />
                            </SheetTrigger>
                            <SheetContent className="studio border-(--s-line)">
                                <SheetHeader>
                                    <SheetTitle className="font-serif text-2xl font-normal text-(--s-ink)">Grimoire</SheetTitle>
                                </SheetHeader>
                                <ul className="px-4">
                                    {[...routeLinks, ...(auth.user ? [] : [{ label: 'Log in', name: 'login' }])].map((link) => (
                                        <li
                                            key={link.name}
                                            className="border-b border-(--s-line)"
                                        >
                                            <Link
                                                href={route(link.name)}
                                                className="block py-3.5 font-serif text-2xl"
                                            >
                                                {link.label}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                                <div className="px-4 pt-2">
                                    <DayNightToggle />
                                </div>
                            </SheetContent>
                        </Sheet>
                    </div>
                </nav>
            </header>
        </>
    );
}
