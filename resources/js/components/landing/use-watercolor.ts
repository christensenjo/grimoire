import { useEffect, type RefObject } from 'react';

import { prefersReducedMotion } from './use-book-pages';

interface Drop {
    x: number;
    y: number;
    reach: number;
    bornAt: number;
    phase: number;
}

const CANVAS_SCALE = 0.5;
const DROP_LIFE = 1700;
const DROP_SPACING = 34;
const MAX_DROPS = 22;
const LOBES = 28;

function traceBlot(context: CanvasRenderingContext2D, drop: Drop, radius: number) {
    context.beginPath();

    for (let index = 0; index <= LOBES; index++) {
        const angle = (index / LOBES) * Math.PI * 2;
        const wobble = 1 + 0.09 * Math.sin(angle * 3 + drop.phase) + 0.05 * Math.sin(angle * 7 - drop.phase * 2);
        context.lineTo(drop.x + Math.cos(angle) * radius * wobble, drop.y + Math.sin(angle) * radius * wobble);
    }

    context.closePath();
}

/**
 * Moves the painting and mist with the pointer, and leaves a wet wash behind it.
 * The loop stops as soon as the page is dry and still.
 */
export function useWatercolor(book: RefObject<HTMLDivElement | null>, canvas: RefObject<HTMLCanvasElement | null>, pigment: string) {
    useEffect(() => {
        const element = book.current;
        const surface = canvas.current;
        const context = surface?.getContext('2d');

        if (!element || !surface || !context || prefersReducedMotion()) {
            return;
        }

        const drops: Drop[] = [];
        const pointer = { x: 0, y: 0 };
        const eased = { x: 0, y: 0 };
        const lastDrop = { x: -999, y: -999 };
        let bounds = surface.getBoundingClientRect();
        let frame = 0;
        let lastTime = 0;

        const resize = () => {
            surface.width = Math.round(surface.offsetWidth * CANVAS_SCALE);
            surface.height = Math.round(surface.offsetHeight * CANVAS_SCALE);
        };

        const render = (time: number) => {
            const follow = 1 - Math.exp(-Math.min(48, time - lastTime) / 220);
            lastTime = time;
            eased.x += (pointer.x - eased.x) * follow;
            eased.y += (pointer.y - eased.y) * follow;

            for (const layer of element.querySelectorAll<HTMLElement>('[data-depth]')) {
                const depth = Number(layer.dataset.depth);
                layer.style.transform = `translate3d(${(eased.x * depth).toFixed(2)}px, ${(eased.y * depth * 0.6).toFixed(2)}px, 0)`;
            }

            context.clearRect(0, 0, surface.width, surface.height);

            while (drops.length > 0 && time - drops[0].bornAt > DROP_LIFE) {
                drops.shift();
            }

            for (const drop of drops) {
                const age = Math.max(0, (time - drop.bornAt) / DROP_LIFE);
                const radius = drop.reach * (0.15 + 0.85 * (1 - (1 - age) ** 3));
                const strength = (1 - age) ** 1.6 * Math.min(1, age * 9);

                traceBlot(context, drop, radius);
                context.fillStyle = `rgba(${pigment}, ${(0.045 * strength).toFixed(4)})`;
                context.fill();
                // Pigment gathers at the rim as a wash dries.
                context.strokeStyle = `rgba(${pigment}, ${(0.16 * strength).toFixed(4)})`;
                context.lineWidth = 1.1;
                context.stroke();
            }

            const settled = Math.abs(pointer.x - eased.x) + Math.abs(pointer.y - eased.y) < 0.002;
            frame = drops.length > 0 || !settled ? requestAnimationFrame(render) : 0;
        };

        const wake = () => {
            if (frame === 0) {
                lastTime = performance.now();
                frame = requestAnimationFrame(render);
            }
        };

        const measure = () => {
            bounds = surface.getBoundingClientRect();
        };

        const move = (event: PointerEvent) => {
            if (event.pointerType !== 'mouse' || bounds.width === 0) {
                return;
            }

            const x = event.clientX - bounds.left;
            const y = event.clientY - bounds.top;
            pointer.x = x / bounds.width - 0.5;
            pointer.y = y / bounds.height - 0.5;

            if (Math.hypot(x - lastDrop.x, y - lastDrop.y) > DROP_SPACING) {
                lastDrop.x = x;
                lastDrop.y = y;
                drops.push({
                    x: x * CANVAS_SCALE,
                    y: y * CANVAS_SCALE,
                    reach: 22 + Math.random() * 30,
                    bornAt: performance.now(),
                    phase: Math.random() * Math.PI * 2,
                });

                if (drops.length > MAX_DROPS) {
                    drops.shift();
                }
            }

            wake();
        };

        const leave = () => {
            pointer.x = 0;
            pointer.y = 0;
            wake();
        };

        const observer = new ResizeObserver(resize);
        observer.observe(surface);
        element.addEventListener('pointerenter', measure);
        element.addEventListener('pointermove', move);
        element.addEventListener('pointerleave', leave);
        window.addEventListener('scroll', measure, { passive: true });

        return () => {
            cancelAnimationFrame(frame);
            observer.disconnect();
            element.removeEventListener('pointerenter', measure);
            element.removeEventListener('pointermove', move);
            element.removeEventListener('pointerleave', leave);
            window.removeEventListener('scroll', measure);
        };
    }, [book, canvas, pigment]);
}
