import { Link } from '@inertiajs/react';

import { Button } from '@/components/ui/button';

import { landingLinks, LandingWordmark } from './landing-nav';
import { SquaredCircle, VineCorner } from './ornaments';

export function ClosingCall() {
    return (
        <section
            aria-labelledby="closing-heading"
            className="relative overflow-hidden px-5 py-28 text-center sm:px-8 md:py-44"
        >
            <VineCorner className="top-8 left-4 hidden h-96 w-auto md:block lg:left-[6%]" />
            <VineCorner className="right-4 bottom-8 hidden h-96 w-auto -scale-100 md:block lg:right-[6%]" />
            <SquaredCircle className="top-1/2 left-1/2 hidden size-176 -translate-1/2 text-(--landing-brass) opacity-[0.16] dark:block" />
            <div className="relative mx-auto max-w-[40rem]">
                <h2
                    id="closing-heading"
                    className="landing-heading font-serif text-balance"
                >
                    Your world has been waiting for its first page
                </h2>
                <p className="mx-auto mt-5 max-w-[30rem] text-pretty text-(--landing-muted) md:text-[1.05rem] md:leading-relaxed">
                    Name it, open a file, and write one true thing about it. Grimoire is in active development, and early worlds help shape it.
                </p>
                <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-4">
                    <Button
                        render={<Link href={route('register')} />}
                        nativeButton={false}
                        className="landing-cta h-12 rounded-full px-6 text-[0.95rem]"
                    >
                        Start your grimoire
                    </Button>
                    <Link
                        href={route('features')}
                        className="landing-link text-sm font-medium"
                    >
                        See every feature
                    </Link>
                </div>
            </div>
        </section>
    );
}

export function LandingFooter() {
    const links = [...landingLinks, { label: 'Login', name: 'login' }, { label: 'Get Started', name: 'register' }];

    return (
        <footer className="border-t border-(--landing-line) px-5 py-10 sm:px-8">
            <div className="mx-auto flex max-w-[78rem] flex-col gap-x-10 gap-y-7 lg:flex-row lg:items-center lg:justify-between">
                <LandingWordmark />
                <ul className="flex flex-wrap gap-x-7 gap-y-3 text-sm text-(--landing-muted)">
                    {links.map((link) => (
                        <li key={link.name}>
                            <Link
                                href={route(link.name)}
                                className="transition-colors hover:text-(--landing-ink)"
                            >
                                {link.label}
                            </Link>
                        </li>
                    ))}
                </ul>
                <p className="text-sm text-(--landing-muted)">© 2026 Grimoire</p>
            </div>
        </footer>
    );
}
