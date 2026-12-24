import { describe, expect, it } from 'vite-plus/test';

import { constrainCorner, foldPage } from './page-fold';

const WIDTH = 600;
const HEIGHT = 700;

const applyMatrix = (transform: string, x: number, y: number) => {
    const [a, b, c, d, e, f] = transform.slice('matrix('.length, -1).split(',').map(Number);

    return { x: a * x + c * y + e, y: b * x + d * y + f };
};

describe('constrainCorner', () => {
    it('leaves a reachable corner alone', () => {
        expect(constrainCorner({ x: 500, y: 650 }, WIDTH, HEIGHT)).toEqual({ x: 500, y: 650 });
    });

    it('keeps the corner within reach of both ends of the spine', () => {
        const corner = constrainCorner({ x: 900, y: 1400 }, WIDTH, HEIGHT);

        expect(Math.hypot(corner.x, corner.y - HEIGHT)).toBeLessThanOrEqual(WIDTH + 0.001);
        expect(Math.hypot(corner.x, corner.y)).toBeLessThanOrEqual(Math.hypot(WIDTH, HEIGHT) + 0.001);
    });
});

describe('foldPage', () => {
    it('is flat when the corner is at rest', () => {
        expect(foldPage({ x: WIDTH, y: HEIGHT }, WIDTH, HEIGHT)).toBeNull();
    });

    it.each([
        { x: 520, y: 640 },
        { x: 100, y: 500 },
        { x: -300, y: 620 },
    ])('carries the reverse corner to the pointer at $x, $y', (corner) => {
        const fold = foldPage(corner, WIDTH, HEIGHT);
        const landed = applyMatrix(fold!.flapTransform, 0, HEIGHT);

        expect(landed.x).toBeCloseTo(corner.x, 0);
        expect(landed.y).toBeCloseTo(corner.y, 0);
    });

    it('lays the reverse side exactly over the left page once turned', () => {
        const fold = foldPage({ x: -WIDTH, y: HEIGHT }, WIDTH, HEIGHT);

        expect(applyMatrix(fold!.flapTransform, 0, 0)).toEqual({ x: -WIDTH, y: 0 });
        expect(applyMatrix(fold!.flapTransform, WIDTH, HEIGHT)).toEqual({ x: 0, y: HEIGHT });
    });
});
