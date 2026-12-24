import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { flushSync } from 'react-dom';

import { constrainCorner, foldPage, type Point } from './page-fold';

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

const TURN_DURATION = 1150;
const BLOOM_DURATION = 1100;
const RESTING_PEEL = { x: 38, y: 32 };
const LIFTED_PEEL = { x: 104, y: 78 };
/** The share of the ink that has bloomed by the time a page lands. */
const BLOOM_AT_LANDING = 0.6;
/** How far over a leaf must be before its reverse stops being bare paper and shows its printed page. */
const PRINT_APPEARS_AT = 0.86;

const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const easeOut = (t: number) => 1 - (1 - t) ** 3;

interface Leaves {
    /** Page lying open, or landing when turning back. */
    lower: number;
    /** Page underneath, printed on the reverse of the turning leaf. */
    upper: number;
    /** Page whose ink is still blooming. */
    blooming: number | null;
}

interface Turn {
    from: Point;
    to: Point;
    startedAt: number;
    /** Ink already on the page when a drag hands over to the turn. */
    bloomFrom: number;
    onLanded: () => void;
}

export interface BookRefs {
    book: RefObject<HTMLDivElement | null>;
    leaf: RefObject<HTMLDivElement | null>;
    flat: RefObject<HTMLDivElement | null>;
    flap: RefObject<HTMLDivElement | null>;
    cast: RefObject<HTMLDivElement | null>;
    crease: RefObject<HTMLDivElement | null>;
    veil: RefObject<HTMLDivElement | null>;
}

/**
 * Drives the turning leaf. React owns which settings are printed on which page;
 * the fold itself is written straight to the DOM so a drag never re-renders.
 */
export function useBookPages(count: number, refs: BookRefs) {
    const [leaves, setLeaves] = useState<Leaves>({ lower: 0, upper: 1 % count, blooming: null });
    const { book, leaf, flat, flap, cast, crease, veil } = refs;

    const current = useRef(0);
    const corner = useRef<Point | null>(null);
    const size = useRef({ width: 0, height: 0 });
    const turn = useRef<Turn | null>(null);
    const bloom = useRef(0);
    const bloomStart = useRef<number | null>(null);
    const dragPoint = useRef<Point | null>(null);
    const lifted = useRef(false);
    const queued = useRef<number | null>(null);
    const frame = useRef(0);
    const lastTime = useRef(0);

    const paint = useCallback(() => {
        const { width, height } = size.current;

        if (!corner.current || !flat.current || !flap.current || !cast.current || !crease.current || !veil.current || width === 0) {
            return;
        }

        const fold = foldPage(corner.current, width, height);
        const turned = Math.min(1, Math.max(0, (width - corner.current.x) / (2 * width)));

        flap.current.style.visibility = fold ? 'visible' : 'hidden';
        cast.current.style.visibility = fold ? 'visible' : 'hidden';
        flat.current.style.clipPath = fold?.flatClip ?? 'none';

        if (!fold) {
            return;
        }

        const shade = String(1 - turned ** 4);
        flap.current.style.clipPath = fold.flapClip;
        flap.current.style.transform = fold.flapTransform;
        cast.current.style.transform = fold.castTransform;
        cast.current.style.opacity = shade;
        crease.current.style.transform = fold.creaseTransform;
        crease.current.style.opacity = shade;
        veil.current.style.opacity = String(Math.min(1, (1 - turned) / (1 - PRINT_APPEARS_AT)));
    }, [cast, crease, flap, flat, veil]);

    const setBloom = useCallback(
        (value: number) => {
            bloom.current = value;
            book.current?.style.setProperty('--bloom', value.toFixed(3));
        },
        [book],
    );

    const step = useCallback(
        (time: number) => {
            const elapsed = Math.min(48, time - lastTime.current);
            lastTime.current = time;
            const { width, height } = size.current;
            let active = false;

            if (turn.current) {
                const { from, to, startedAt, bloomFrom, onLanded } = turn.current;
                const progress = Math.min(1, (time - startedAt) / TURN_DURATION);
                const eased = easeInOut(progress);

                corner.current = constrainCorner(
                    {
                        x: from.x + (to.x - from.x) * eased,
                        y: from.y + (to.y - from.y) * eased - Math.sin(eased * Math.PI) * height * 0.08,
                    },
                    width,
                    height,
                );
                setBloom(bloomFrom + (BLOOM_AT_LANDING - bloomFrom) * eased);
                active = true;

                if (progress === 1) {
                    turn.current = null;
                    onLanded();
                }
            } else {
                const peel = lifted.current ? LIFTED_PEEL : RESTING_PEEL;
                const target = dragPoint.current ?? { x: width - peel.x, y: height - peel.y };
                const position = corner.current ?? { x: width, y: height };
                const follow = 1 - Math.exp(-elapsed / (dragPoint.current ? 45 : 110));
                const reachable = constrainCorner(target, width, height);
                const remaining = Math.hypot(reachable.x - position.x, reachable.y - position.y);

                corner.current =
                    remaining < 0.3
                        ? reachable
                        : { x: position.x + (reachable.x - position.x) * follow, y: position.y + (reachable.y - position.y) * follow };
                active = remaining >= 0.3 || dragPoint.current !== null;

                if (dragPoint.current) {
                    setBloom(0.32 + ((width - corner.current.x) / (2 * width)) * (BLOOM_AT_LANDING - 0.32));
                } else if (!active && bloomStart.current === null) {
                    setLeaves((previous) => (previous.blooming === null ? previous : { ...previous, blooming: null }));
                }
            }

            if (bloomStart.current !== null) {
                const progress = Math.min(1, (time - bloomStart.current) / BLOOM_DURATION);
                setBloom(BLOOM_AT_LANDING + (1 - BLOOM_AT_LANDING) * easeOut(progress));

                if (progress === 1) {
                    bloomStart.current = null;
                    setLeaves((previous) => ({ ...previous, blooming: null }));
                }

                active = true;
            }

            paint();
            frame.current = active ? requestAnimationFrame(step) : 0;
        },
        [paint, setBloom],
    );

    const wake = useCallback(() => {
        if (frame.current === 0) {
            lastTime.current = performance.now();
            frame.current = requestAnimationFrame(step);
        }
    }, [step]);

    const goToRef = useRef<(target: number) => void>(() => undefined);

    const land = useCallback(
        (index: number) => {
            const { width, height } = size.current;
            current.current = index;
            corner.current = { x: width, y: height };
            bloomStart.current = performance.now();
            // Swap the pages in the same frame the fold resets, or the old folio flashes back.
            flushSync(() => setLeaves({ lower: index, upper: (index + 1) % count, blooming: index }));

            const next = queued.current;
            queued.current = null;

            if (next !== null && next !== index) {
                queueMicrotask(() => goToRef.current(next));
            }
        },
        [count],
    );

    const goTo = useCallback(
        (target: number, direction?: 1 | -1, bloomFrom = 0) => {
            const index = (target + count) % count;

            if (turn.current) {
                queued.current = index;
                return;
            }

            if (index === current.current) {
                return;
            }

            if (prefersReducedMotion()) {
                current.current = index;
                setLeaves({ lower: index, upper: (index + 1) % count, blooming: null });
                return;
            }

            const { width, height } = size.current;
            const forward = (direction ?? Math.sign(target - current.current)) > 0;
            const atRest = { x: width, y: height };
            const turnedOver = { x: -width, y: height };

            bloomStart.current = null;
            setBloom(bloomFrom);

            if (!forward) {
                corner.current = turnedOver;
            }

            // The leaf must carry its new pages before the first frame of the fold is painted.
            const previous = current.current;
            flushSync(() =>
                setLeaves(forward ? { lower: previous, upper: index, blooming: index } : { lower: index, upper: previous, blooming: index }),
            );
            turn.current = {
                from: corner.current ?? atRest,
                to: forward ? turnedOver : atRest,
                startedAt: performance.now(),
                bloomFrom,
                onLanded: () => land(index),
            };
            wake();
        },
        [count, land, setBloom, wake],
    );

    useEffect(() => {
        goToRef.current = goTo;
    }, [goTo]);

    const next = useCallback(() => goTo(current.current + 1, 1), [goTo]);
    const previous = useCallback(() => goTo(current.current - 1, -1), [goTo]);

    const setLifted = useCallback(
        (value: boolean) => {
            lifted.current = value;
            wake();
        },
        [wake],
    );

    /** Moves the grabbed corner. The point is in viewport coordinates. */
    const drag = useCallback(
        (clientX: number, clientY: number) => {
            if (turn.current || !leaf.current) {
                return;
            }

            const bounds = leaf.current.getBoundingClientRect();
            const starting = dragPoint.current === null;
            dragPoint.current = { x: clientX - bounds.left, y: clientY - bounds.top };

            if (starting) {
                bloomStart.current = null;
                setLeaves({ lower: current.current, upper: (current.current + 1) % count, blooming: (current.current + 1) % count });
            }

            wake();
        },
        [count, leaf, wake],
    );

    /** Lets go of the corner: past the middle the page falls open, otherwise it settles back. */
    const release = useCallback(
        (velocityX = 0) => {
            const point = dragPoint.current;
            dragPoint.current = null;
            lifted.current = false;

            if (point && (point.x < size.current.width * 0.4 || velocityX < -0.6)) {
                goTo(current.current + 1, 1, bloom.current);
            } else {
                wake();
            }
        },
        [goTo, wake],
    );

    useIsomorphicLayoutEffect(paint, [leaves, paint]);

    useIsomorphicLayoutEffect(() => {
        const element = leaf.current;

        if (!element) {
            return;
        }

        const measure = () => {
            size.current = { width: element.offsetWidth, height: element.offsetHeight };
            corner.current = null;
            paint();
            wake();
        };
        const observer = new ResizeObserver(measure);
        measure();
        observer.observe(element);

        return () => {
            observer.disconnect();
            cancelAnimationFrame(frame.current);
            frame.current = 0;
        };
    }, [leaf, paint, wake]);

    return { ...leaves, next, previous, goTo, setLifted, drag, release };
}
