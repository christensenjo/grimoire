import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useRef, type KeyboardEvent, type PointerEvent } from 'react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

import { BookPage, LeafReverse } from './book-page';
import { heroSettings } from './hero-settings';
import { useBookPages } from './use-book-pages';
import { useWatercolor } from './use-watercolor';

const CLICK_SLOP = 6;
const SWIPE_DISTANCE = 44;

interface Grab {
    x: number;
    y: number;
    lastX: number;
    lastTime: number;
    velocity: number;
    dragging: boolean;
}

function Bookmark() {
    return (
        <a
            href="#pillars"
            aria-label="Skip ahead to what Grimoire does"
            className="landing-bookmark absolute bottom-0 left-8 h-24 w-13 md:left-16 lg:left-36"
        >
            <span className="landing-ribbon flex size-full items-end justify-center pb-7">
                <svg
                    viewBox="0 0 179 192"
                    aria-hidden="true"
                    className="landing-emboss w-5.5"
                >
                    <path
                        fillRule="evenodd"
                        d="M0 183.8V2.9h21.7l.2 15.5h91.8V2.6h21.7v20h21.8v-20H179l-.4 177c0-45.4-143.1 4.2-178.6 4.2zM49.8 8.9v167l17.6-12.3 17.9 12.3v-167z"
                    />
                </svg>
            </span>
        </a>
    );
}

export function BookHero() {
    const book = useRef<HTMLDivElement>(null);
    const leaf = useRef<HTMLDivElement>(null);
    const flat = useRef<HTMLDivElement>(null);
    const flap = useRef<HTMLDivElement>(null);
    const cast = useRef<HTMLDivElement>(null);
    const crease = useRef<HTMLDivElement>(null);
    const veil = useRef<HTMLDivElement>(null);
    const canvas = useRef<HTMLCanvasElement>(null);
    const grab = useRef<Grab | null>(null);
    const suppressClick = useRef(false);
    const swipe = useRef<{ x: number; y: number } | null>(null);

    const { lower, upper, blooming, next, previous, goTo, setLifted, drag, release } = useBookPages(heroSettings.length, {
        book,
        leaf,
        flat,
        flap,
        cast,
        crease,
        veil,
    });
    const shown = blooming ?? lower;
    const current = heroSettings[shown];
    const following = heroSettings[(shown + 1) % heroSettings.length];

    useWatercolor(book, canvas, current.pigment);

    useEffect(() => {
        for (const setting of heroSettings) {
            // Decoded ahead of time, so the first turn to each folio does not stutter.
            const painting = new Image();
            painting.src = setting.image;
            painting.decode().catch(() => undefined);
        }
    }, []);

    // Drifting mist rests while the book is scrolled out of view.
    useEffect(() => {
        const element = book.current;

        if (!element) {
            return;
        }

        const observer = new IntersectionObserver(([entry]) => element.toggleAttribute('data-resting', !entry.isIntersecting));
        observer.observe(element);

        return () => observer.disconnect();
    }, []);

    const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'ArrowRight') {
            event.preventDefault();
            next();
        } else if (event.key === 'ArrowLeft') {
            event.preventDefault();
            previous();
        }
    };

    const handleCornerDown = (event: PointerEvent<HTMLButtonElement>) => {
        if (event.button !== 0) {
            return;
        }

        event.stopPropagation();
        event.currentTarget.setPointerCapture(event.pointerId);
        suppressClick.current = false;
        grab.current = {
            x: event.clientX,
            y: event.clientY,
            lastX: event.clientX,
            lastTime: event.timeStamp,
            velocity: 0,
            dragging: false,
        };
    };

    const handleCornerMove = (event: PointerEvent<HTMLButtonElement>) => {
        const held = grab.current;

        if (!held) {
            return;
        }

        held.dragging ||= Math.hypot(event.clientX - held.x, event.clientY - held.y) > CLICK_SLOP;
        held.velocity = (event.clientX - held.lastX) / Math.max(1, event.timeStamp - held.lastTime);
        held.lastX = event.clientX;
        held.lastTime = event.timeStamp;

        if (held.dragging) {
            drag(event.clientX, event.clientY);
        }
    };

    const handleCornerUp = (event: PointerEvent<HTMLButtonElement>) => {
        const held = grab.current;
        grab.current = null;

        if (held?.dragging) {
            suppressClick.current = event.type !== 'pointercancel';
            release(event.type === 'pointercancel' ? 0 : held.velocity);
        }
    };

    const handleCornerClick = () => {
        if (suppressClick.current) {
            suppressClick.current = false;
            return;
        }

        next();
    };

    const handleSwipeStart = (event: PointerEvent) => {
        swipe.current = event.pointerType === 'mouse' ? null : { x: event.clientX, y: event.clientY };
    };

    const handleSwipeEnd = (event: PointerEvent) => {
        const start = swipe.current;
        swipe.current = null;

        if (!start) {
            return;
        }

        const distance = event.clientX - start.x;

        if (Math.abs(distance) > SWIPE_DISTANCE && Math.abs(distance) > Math.abs(event.clientY - start.y)) {
            if (distance < 0) {
                next();
            } else {
                previous();
            }
        }
    };

    return (
        <section
            aria-label="Introduction"
            className="landing-desk relative z-10 px-3 pt-1 pb-8 sm:px-6"
            onKeyDown={handleKeyDown}
        >
            <div
                ref={book}
                role="group"
                aria-label="Open grimoire. Use the left and right arrow keys to turn the page."
                tabIndex={0}
                className="landing-book relative mx-auto"
                onPointerDown={handleSwipeStart}
                onPointerUp={handleSwipeEnd}
                onPointerCancel={() => {
                    swipe.current = null;
                }}
            >
                <Bookmark />
                <div className="landing-cover absolute inset-0" />
                <div className="landing-stack absolute" />
                <div className="landing-spread absolute">
                    <div className="absolute inset-y-0 left-0 hidden w-1/2 md:block">
                        <BookPage
                            setting={heroSettings[lower]}
                            side="left"
                            live
                            blooming={blooming === lower}
                        />
                    </div>
                    <div
                        ref={leaf}
                        className="absolute inset-y-0 right-0 w-full md:w-1/2"
                    >
                        <div className="absolute inset-0 overflow-hidden">
                            <BookPage
                                setting={heroSettings[upper]}
                                side="right"
                                blooming={blooming === upper}
                            />
                            <div
                                ref={cast}
                                className="landing-shade landing-shade-cast"
                            />
                        </div>
                        <div
                            ref={flat}
                            className="absolute inset-0"
                        >
                            <BookPage
                                setting={heroSettings[lower]}
                                side="right"
                                live
                                blooming={blooming === lower}
                            />
                        </div>
                        {/* As wide as the open spread, so a lifted leaf never strays past the cover. */}
                        <div className="pointer-events-none absolute inset-y-0 right-0 z-20 w-full overflow-hidden md:w-[200%]">
                            <div className="landing-flap absolute inset-y-0 right-0 w-full md:w-1/2">
                                <div
                                    ref={flap}
                                    className="invisible absolute inset-0 origin-top-left overflow-hidden"
                                >
                                    <BookPage
                                        setting={heroSettings[upper]}
                                        side="left"
                                        blooming={blooming === upper}
                                    />
                                    <LeafReverse
                                        ref={veil}
                                        setting={heroSettings[upper]}
                                    />
                                    <div
                                        ref={crease}
                                        className="landing-shade landing-shade-crease z-30"
                                    />
                                </div>
                            </div>
                        </div>
                        <div className="absolute right-0 bottom-0 z-30">
                            <button
                                type="button"
                                aria-label={`Turn page to ${following.name}`}
                                className="landing-corner peer size-24 cursor-grab touch-none rounded-tl-full active:cursor-grabbing md:size-32"
                                onPointerEnter={() => setLifted(true)}
                                onPointerLeave={() => setLifted(false)}
                                onFocus={(event) => setLifted(event.currentTarget.matches(':focus-visible'))}
                                onBlur={() => setLifted(false)}
                                onPointerDown={handleCornerDown}
                                onPointerMove={handleCornerMove}
                                onPointerUp={handleCornerUp}
                                onPointerCancel={handleCornerUp}
                                onClick={handleCornerClick}
                            />
                            <span
                                aria-hidden="true"
                                hidden={blooming !== null}
                                className="landing-hint pointer-events-none absolute right-34 bottom-6 hidden translate-x-2 rounded-full px-3.5 py-1.5 text-[0.8rem] whitespace-nowrap opacity-0 transition duration-200 ease-out peer-hover:translate-x-0 peer-hover:opacity-100 peer-focus-visible:translate-x-0 peer-focus-visible:opacity-100 md:block"
                            >
                                Turn to folio {following.folio}
                            </span>
                        </div>
                    </div>
                    <canvas
                        ref={canvas}
                        aria-hidden="true"
                        className="landing-wash pointer-events-none absolute inset-0 z-10 hidden size-full md:block"
                    />
                </div>
            </div>

            <div className="landing-caption relative mx-auto mt-4 flex items-start justify-between gap-6 pl-26 md:mt-5 md:items-center md:pl-34 lg:pl-54">
                <p
                    aria-live="polite"
                    className="min-w-0 text-sm text-(--landing-muted)"
                >
                    <span className="block font-serif text-lg leading-snug text-balance text-(--landing-ink) lg:inline">{current.name}</span>
                    <span className="hidden md:inline">
                        <span className="mx-2.5 hidden opacity-40 lg:inline">/</span>
                        {current.place}
                        <span className="mx-2.5 opacity-40">/</span>
                    </span>
                    <span>{current.themes}</span>
                </p>
                <div className="flex shrink-0 items-center">
                    <Button
                        variant="ghost"
                        size="icon-lg"
                        aria-label="Previous folio"
                        className="landing-ghost rounded-full"
                        onClick={previous}
                    >
                        <ChevronLeft />
                    </Button>
                    <div className="hidden sm:flex">
                        {heroSettings.map((setting, index) => (
                            <button
                                key={setting.folio}
                                type="button"
                                aria-label={`Folio ${setting.folio}, ${setting.name}`}
                                aria-current={index === shown}
                                onClick={() => goTo(index)}
                                className={cn(
                                    'landing-folio grid h-10 w-9 place-items-center rounded-full font-serif text-[0.95rem]',
                                    index === shown && 'landing-folio-current',
                                )}
                            >
                                {setting.folio}
                            </button>
                        ))}
                    </div>
                    <Button
                        variant="ghost"
                        size="icon-lg"
                        aria-label="Next folio"
                        className="landing-ghost rounded-full"
                        onClick={next}
                    >
                        <ChevronRight />
                    </Button>
                </div>
            </div>
        </section>
    );
}
