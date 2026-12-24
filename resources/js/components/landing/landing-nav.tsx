import { Link, usePage } from '@inertiajs/react';
import { Menu, Moon, Sun } from 'lucide-react';

import AppLogoIcon from '@/components/app-logo-icon';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { useAppearance } from '@/hooks/use-appearance';
import { cn } from '@/lib/utils';
import type { SharedData } from '@/types';

export const landingLinks = [
    { label: 'Features', name: 'features' },
    { label: 'Library', name: 'library' },
    { label: 'Integrations', name: 'integrations' },
    { label: 'Pricing', name: 'pricing' },
];

export function LandingWordmark({ className }: { className?: string }) {
    return (
        <Link
            href={route('home')}
            className={cn('inline-flex items-center gap-2.5 font-title text-[1.7rem] leading-none', className)}
        >
            <AppLogoIcon
                aria-hidden="true"
                className="size-7"
            />
            <span className="translate-y-0.5">Grimoire</span>
        </Link>
    );
}

function ThemeToggle() {
    const { isDark, updateAppearance } = useAppearance();

    return (
        <Button
            variant="ghost"
            size="icon-lg"
            role="switch"
            aria-checked={isDark}
            aria-label="Dark mode"
            className="landing-ghost rounded-full"
            onClick={() => updateAppearance(isDark ? 'light' : 'dark')}
        >
            <Sun className="dark:hidden" />
            <Moon className="hidden dark:block" />
        </Button>
    );
}

export function LandingNav() {
    const { auth } = usePage<SharedData>().props;

    return (
        <header className="px-4 sm:px-8">
            <nav
                aria-label="Main"
                className="mx-auto flex h-17 max-w-[86rem] items-center justify-between gap-4 lg:grid lg:grid-cols-[1fr_auto_1fr]"
            >
                <LandingWordmark className="justify-self-start" />

                <ul className="hidden items-center gap-1 lg:flex">
                    {landingLinks.map((link) => (
                        <li key={link.name}>
                            <Link
                                href={route(link.name)}
                                prefetch
                                className="landing-folio rounded-full px-3.5 py-2 text-sm font-medium hover:text-(--landing-ink)"
                            >
                                {link.label}
                            </Link>
                        </li>
                    ))}
                </ul>

                <div className="flex items-center gap-1 justify-self-end">
                    <ThemeToggle />
                    {auth.user ? (
                        <Button
                            render={<Link href={route('dashboard')} />}
                            nativeButton={false}
                            className="landing-cta ml-1 h-10 rounded-full px-4.5"
                        >
                            Dashboard
                        </Button>
                    ) : (
                        <>
                            <Button
                                render={<Link href={route('login')} />}
                                nativeButton={false}
                                variant="ghost"
                                className="landing-ghost hidden h-10 rounded-full px-4 sm:inline-flex"
                            >
                                Login
                            </Button>
                            <Button
                                render={<Link href={route('register')} />}
                                nativeButton={false}
                                className="landing-cta ml-1 h-10 rounded-full px-4.5 max-[23.4rem]:hidden"
                            >
                                Get Started
                            </Button>
                        </>
                    )}
                    <Sheet>
                        <SheetTrigger
                            render={
                                <Button
                                    variant="ghost"
                                    size="icon-lg"
                                    aria-label="Open menu"
                                    className="landing-ghost rounded-full lg:hidden"
                                />
                            }
                        >
                            <Menu />
                        </SheetTrigger>
                        <SheetContent className="landing">
                            <SheetHeader>
                                <SheetTitle className="font-serif text-xl font-normal">Grimoire</SheetTitle>
                            </SheetHeader>
                            <ul className="px-4">
                                {[
                                    ...landingLinks,
                                    ...(auth.user
                                        ? []
                                        : [
                                              { label: 'Login', name: 'login' },
                                              { label: 'Get Started', name: 'register' },
                                          ]),
                                ].map((link) => (
                                    <li
                                        key={link.name}
                                        className="border-b border-(--landing-line)"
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
                        </SheetContent>
                    </Sheet>
                </div>
            </nav>
        </header>
    );
}
