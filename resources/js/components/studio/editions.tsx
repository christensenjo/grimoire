import { Link, usePage } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';

import { StudioWordmark } from '@/components/studio/studio-nav';
import type { SharedData } from '@/types';

const editions = [
    { name: 'Day', className: 'studio-day', surface: 'Parchment 500', hex: '#F8F7F2' },
    { name: 'Night', className: 'studio-night', surface: 'Jet 500', hex: '#13181B' },
];

const swatches = [
    { name: 'Blood', hex: '#5C1E27' },
    { name: 'Jet', hex: '#13181B' },
    { name: 'Parchment', hex: '#F8F7F2' },
];

export function Editions() {
    return (
        <section
            aria-labelledby="editions-heading"
            className="border-t border-(--s-line) px-5 py-24 sm:px-8 lg:py-32"
        >
            <div className="mx-auto max-w-[90rem]">
                <p className="studio-eyebrow">04 · Day &amp; Night</p>
                <h2
                    id="editions-heading"
                    className="mt-4 max-w-[40rem] font-serif text-[2.5rem] leading-[1.02] text-balance sm:text-[3.25rem]"
                >
                    Two editions of the same quiet page.
                </h2>

                <div className="mt-14 grid overflow-hidden rounded-xl border border-(--s-line-strong) md:grid-cols-2">
                    {editions.map((edition) => (
                        <div
                            key={edition.name}
                            className={`${edition.className} flex flex-col gap-10 bg-(--s-surface) p-6 text-(--s-ink) sm:p-10`}
                        >
                            <div className="flex items-baseline justify-between">
                                <span className="font-serif text-2xl">{edition.name}</span>
                                <span className="studio-eyebrow">
                                    {edition.surface} · {edition.hex}
                                </span>
                            </div>

                            <div className="rounded-lg border border-(--s-line) bg-(--s-raised) p-6">
                                <span className="rounded-[3px] border border-(--s-line) px-1.5 py-px text-[0.625rem] font-medium tracking-wide text-(--s-ink-3) uppercase">
                                    Character
                                </span>
                                <p className="mt-3 font-serif text-[1.75rem] leading-tight">Archivist Maren Vell</p>
                                <p className="mt-3 text-[0.875rem] leading-relaxed text-(--s-ink-2)">
                                    Keeper of <span className="studio-wikilink">The Alpine Archive</span> for thirty winters, and quietly certain that{' '}
                                    <span className="studio-wikilink">Brother Osk</span> reads what he should not.
                                </p>
                                <div className="mt-5 flex items-center gap-2">
                                    <span className="studio-cta inline-flex h-8 items-center rounded-md px-3 text-xs font-medium">New File</span>
                                    <span className="inline-flex h-8 items-center rounded-md border border-(--s-line) px-3 text-xs font-medium text-(--s-ink-2)">
                                        Apply Template
                                    </span>
                                </div>
                            </div>

                            <div className="flex items-end justify-between gap-6">
                                <div>
                                    <p className="font-serif text-5xl leading-none">Aa</p>
                                    <p className="mt-2 text-xs text-(--s-ink-3)">Dutch Mediaeval Pro · Geist</p>
                                </div>
                                <ul className="flex gap-2">
                                    {swatches.map((swatch) => (
                                        <li
                                            key={swatch.name}
                                            className="flex flex-col items-center gap-1.5"
                                        >
                                            <span
                                                aria-hidden="true"
                                                className="size-8 rounded-full border border-(--s-line-strong)"
                                                style={{ background: swatch.hex }}
                                            />
                                            <span className="text-[0.625rem] text-(--s-ink-3)">{swatch.name}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

export function ClosingCall() {
    const { auth } = usePage<SharedData>().props;

    return (
        <section
            aria-labelledby="closing-heading"
            className="border-t border-(--s-line) px-5 py-28 text-center sm:px-8 lg:py-36"
        >
            <h2
                id="closing-heading"
                className="font-serif text-[2.75rem] leading-none sm:text-[4rem]"
            >
                Begin with one World.
            </h2>
            <p className="mx-auto mt-5 max-w-[28rem] text-[0.9375rem] leading-relaxed text-balance text-(--s-ink-2)">
                Name it, add a Folder, write the first File. The rest grows from there.
            </p>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
                <Link
                    href={auth.user ? route('dashboard') : route('register')}
                    className="studio-cta inline-flex h-11 items-center gap-2 rounded-md px-5 text-sm font-medium transition-colors"
                >
                    {auth.user ? 'Open your Worlds' : 'Get started'}
                    <ArrowRight
                        aria-hidden="true"
                        className="size-4"
                    />
                </Link>
                {auth.user ? null : (
                    <Link
                        href={route('login')}
                        className="inline-flex h-11 items-center rounded-md border border-(--s-line-strong) px-5 text-sm font-medium transition-colors hover:bg-(--s-surface-2)"
                    >
                        Log in
                    </Link>
                )}
            </div>
        </section>
    );
}

const footerColumns = [
    {
        title: 'Product',
        links: [
            { label: 'Features', name: 'features' },
            { label: 'Library', name: 'library' },
            { label: 'Integrations', name: 'integrations' },
            { label: 'Pricing', name: 'pricing' },
        ],
    },
    {
        title: 'Account',
        links: [
            { label: 'Log in', name: 'login' },
            { label: 'Get started', name: 'register' },
        ],
    },
];

export function StudioFooter() {
    return (
        <footer className="border-t border-(--s-line) px-5 pt-16 pb-10 sm:px-8">
            <div className="mx-auto flex max-w-[90rem] flex-col gap-12 md:flex-row md:justify-between">
                <div className="max-w-[18rem]">
                    <StudioWordmark />
                    <p className="mt-4 text-[0.8125rem] leading-relaxed text-(--s-ink-3)">
                        A calm, structured home for worldbuilders, writers and game masters.
                    </p>
                </div>
                <div className="grid grid-cols-2 gap-12 sm:gap-20">
                    {footerColumns.map((column) => (
                        <div key={column.title}>
                            <p className="studio-eyebrow">{column.title}</p>
                            <ul className="mt-4 flex flex-col gap-2.5 text-[0.8125rem] text-(--s-ink-2)">
                                {column.links.map((link) => (
                                    <li key={link.name}>
                                        <Link
                                            href={route(link.name)}
                                            className="transition-colors hover:text-(--s-ink)"
                                        >
                                            {link.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </div>
            <div className="mx-auto mt-16 flex max-w-[90rem] flex-wrap justify-between gap-3 border-t border-(--s-line) pt-6 text-xs text-(--s-ink-3)">
                <span>© {new Date().getFullYear()} Grimoire</span>
                <span>Made for people who build worlds.</span>
            </div>
        </footer>
    );
}
