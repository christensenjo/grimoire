import { Link, usePage } from '@inertiajs/react';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';

import { studioSettings } from '@/components/studio/studio-settings';
import { cn } from '@/lib/utils';
import type { SharedData } from '@/types';

const TOUR_MS = 7000;

export function StudioHero() {
    const { auth } = usePage<SharedData>().props;
    const [active, setActive] = useState(0);
    const [touring, setTouring] = useState(false);
    const [inView, setInView] = useState(true);
    const heroRef = useRef<HTMLElement>(null);
    const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
    const setting = studioSettings[active];
    const count = studioSettings.length;

    useEffect(() => {
        const hero = heroRef.current;

        if (!hero) {
            return;
        }

        const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.25 });
        observer.observe(hero);

        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (!touring || !inView) {
            return;
        }

        const timer = window.setTimeout(() => setActive((current) => (current + 1) % count), TOUR_MS);

        return () => window.clearTimeout(timer);
    }, [touring, inView, active, count]);

    const select = (index: number, focus = false) => {
        const next = (index + count) % count;
        setActive(next);

        if (focus) {
            tabRefs.current[next]?.focus();
        }
    };

    const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
        const moves: Record<string, number> = {
            ArrowRight: active + 1,
            ArrowLeft: active - 1,
            Home: 0,
            End: count - 1,
        };

        if (event.key in moves) {
            event.preventDefault();
            select(moves[event.key], true);
        }
    };

    return (
        <section
            ref={heroRef}
            aria-label="Grimoire"
            className="studio-hero relative isolate flex flex-col overflow-hidden lg:block"
        >
            <div
                id="studio-plate"
                role="tabpanel"
                aria-label={`${setting.name}, ${setting.place}`}
                className="relative -z-10 order-2 h-[clamp(17rem,60vw,28rem)] lg:absolute lg:inset-0 lg:h-auto"
            >
                {studioSettings.map((plate, index) => (
                    <div
                        key={plate.id}
                        data-active={index === active}
                        className="studio-plate absolute inset-0"
                        style={{ '--focus': plate.focus } as CSSProperties}
                    >
                        <img
                            src={plate.image}
                            alt={index === active ? `Watercolour plate of ${plate.name}, ${plate.place}` : ''}
                            aria-hidden={index !== active}
                            loading={index === 0 ? 'eager' : 'lazy'}
                            fetchPriority={index === 0 ? 'high' : 'auto'}
                            decoding="async"
                            className="size-full object-cover"
                        />
                    </div>
                ))}
                <div className="studio-hero-wash absolute inset-0" />
            </div>

            <div className="order-1 mx-auto flex w-full max-w-[90rem] flex-col px-5 sm:px-8 lg:h-full">
                <div className="studio-intro max-w-[36rem] pt-28 pb-10 lg:pt-[max(6.5rem,17vh)] lg:pb-0">
                    <p className="studio-eyebrow">
                        Worldbuilding software<span className="max-sm:hidden"> for writers &amp; game masters</span>
                    </p>
                    <h1 className="mt-5 font-serif text-[3.25rem] leading-[0.95] tracking-[-0.01em] text-balance sm:text-[4.5rem] lg:text-[5.75rem]">
                        A home for your world.
                    </h1>
                    <p className="mt-6 max-w-[26rem] text-[1.0625rem] leading-relaxed text-pretty text-(--s-ink-2)">
                        Grimoire keeps every Folder, File and <span className="whitespace-nowrap">[[Wiki-link]]</span> of your World in one calm,
                        structured workspace that is built to last a whole campaign.
                    </p>
                    <div className="mt-8 flex flex-wrap items-center gap-3">
                        <Link
                            href={auth.user ? route('dashboard') : route('register')}
                            className="studio-cta inline-flex h-11 items-center gap-2 rounded-md px-5 text-sm font-medium transition-colors"
                        >
                            {auth.user ? 'Open your Worlds' : 'Start your first World'}
                            <ArrowRight
                                aria-hidden="true"
                                className="size-4"
                            />
                        </Link>
                        <a
                            href="#workspace"
                            className="inline-flex h-11 items-center rounded-md border border-(--s-line-strong) bg-(--s-surface)/60 px-5 text-sm font-medium backdrop-blur-sm transition-colors hover:bg-(--s-surface)"
                        >
                            See the workspace
                        </a>
                    </div>
                </div>
            </div>

            <div className="relative order-3 border-t border-(--s-line) bg-(--s-surface)/92 backdrop-blur-md lg:absolute lg:inset-x-0 lg:bottom-0">
                <div className="mx-auto max-w-[90rem] px-5 sm:px-8">
                    <div className="flex h-11 items-center justify-between gap-4 border-b border-(--s-line)">
                        <p
                            aria-live={touring ? 'off' : 'polite'}
                            className="studio-eyebrow flex min-w-0 items-center gap-3 truncate"
                        >
                            <span className="text-(--s-ink)">Pl. {setting.folio} / IV</span>
                            <span
                                aria-hidden="true"
                                className="h-3 w-px bg-(--s-line-strong)"
                            />
                            <span className="truncate">
                                {setting.name} <span className="max-sm:hidden">· {setting.place}</span>
                            </span>
                            <span
                                aria-hidden="true"
                                className="h-3 w-px bg-(--s-line-strong) max-md:hidden"
                            />
                            <span className="max-md:hidden">{setting.coordinates}</span>
                        </p>
                        <div className="flex shrink-0 items-center gap-1">
                            <button
                                type="button"
                                aria-label="Previous World"
                                onClick={() => select(active - 1)}
                                className="inline-flex size-8 items-center justify-center rounded-md text-(--s-ink-2) transition-colors hover:bg-(--s-line) hover:text-(--s-ink)"
                            >
                                <ChevronLeft className="size-4" />
                            </button>
                            <button
                                type="button"
                                aria-label="Next World"
                                onClick={() => select(active + 1)}
                                className="inline-flex size-8 items-center justify-center rounded-md text-(--s-ink-2) transition-colors hover:bg-(--s-line) hover:text-(--s-ink)"
                            >
                                <ChevronRight className="size-4" />
                            </button>
                            <span
                                aria-hidden="true"
                                className="mx-1 h-4 w-px bg-(--s-line-strong)"
                            />
                            <button
                                type="button"
                                aria-pressed={touring}
                                onClick={() => setTouring((value) => !value)}
                                className="inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-(--s-ink-2) transition-colors hover:bg-(--s-line) hover:text-(--s-ink)"
                            >
                                {touring ? (
                                    <Pause
                                        aria-hidden="true"
                                        className="size-3.5"
                                    />
                                ) : (
                                    <Play
                                        aria-hidden="true"
                                        className="size-3.5"
                                    />
                                )}
                                <span className="max-sm:sr-only">{touring ? 'Pause tour' : 'Play tour'}</span>
                            </button>
                        </div>
                    </div>

                    <div
                        role="tablist"
                        aria-label="Example Worlds"
                        className="grid grid-cols-4"
                    >
                        {studioSettings.map((plate, index) => {
                            const selected = index === active;

                            return (
                                <button
                                    key={plate.id}
                                    ref={(node) => {
                                        tabRefs.current[index] = node;
                                    }}
                                    type="button"
                                    role="tab"
                                    aria-selected={selected}
                                    aria-controls="studio-plate"
                                    tabIndex={selected ? 0 : -1}
                                    data-touring={touring && inView}
                                    onClick={() => select(index)}
                                    onKeyDown={onTabKeyDown}
                                    style={{ '--tour-ms': `${TOUR_MS}ms` } as CSSProperties}
                                    className={cn(
                                        'studio-tab group relative flex items-center gap-3 py-3 text-left sm:py-4',
                                        index > 0 && 'border-l border-(--s-line) pl-2 sm:pl-4',
                                        index < count - 1 && 'pr-2 sm:pr-4',
                                    )}
                                >
                                    <span
                                        aria-hidden="true"
                                        className="absolute inset-x-0 -top-px h-px bg-transparent"
                                    >
                                        <span className="studio-tab-progress block h-0.5 bg-(--s-accent)" />
                                    </span>
                                    <img
                                        src={plate.image}
                                        alt=""
                                        loading="lazy"
                                        decoding="async"
                                        className={cn(
                                            'aspect-[16/10] w-full shrink-0 rounded-[3px] border border-(--s-line) object-cover transition-opacity sm:w-16',
                                            selected ? 'opacity-100' : 'opacity-60 group-hover:opacity-90',
                                        )}
                                    />
                                    <span className="hidden min-w-0 sm:block">
                                        <span
                                            className={cn(
                                                'block truncate text-[0.8125rem] font-medium transition-colors',
                                                selected ? 'text-(--s-ink)' : 'text-(--s-ink-2) group-hover:text-(--s-ink)',
                                            )}
                                        >
                                            {plate.name}
                                        </span>
                                        <span className="block truncate text-xs text-(--s-ink-3)">
                                            {plate.folio} · {plate.place}
                                        </span>
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>
        </section>
    );
}
