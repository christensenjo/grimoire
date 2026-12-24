export interface Point {
    x: number;
    y: number;
}

export interface PageFold {
    /** Clip for the part of the page that is still lying flat. */
    flatClip: string;
    /** Clip for the folded part, in the coordinates of the page's reverse side. */
    flapClip: string;
    /** Places the reverse side so it mirrors across the crease. */
    flapTransform: string;
    /** Places a shading strip along the crease, running outwards over the uncovered page. */
    castTransform: string;
    /** Places a shading strip along the crease, in the coordinates of the reverse side. */
    creaseTransform: string;
}

/** Shading strips are drawn at this width, then scaled to the depth of the fold. */
export const SHADE_WIDTH = 100;

/**
 * Paper cannot stretch, so the lifted corner stays within reach of both ends of the spine.
 * Coordinates start at the top of the spine, with the corner at rest on (width, height).
 */
export function constrainCorner(point: Point, width: number, height: number): Point {
    const withinReach = (from: Point, anchor: Point, reach: number): Point => {
        const dx = from.x - anchor.x;
        const dy = from.y - anchor.y;
        const distance = Math.hypot(dx, dy);

        return distance <= reach ? from : { x: anchor.x + (dx / distance) * reach, y: anchor.y + (dy / distance) * reach };
    };

    return withinReach(withinReach(point, { x: 0, y: height }, width), { x: 0, y: 0 }, Math.hypot(width, height));
}

function clipByCrease(polygon: Point[], middle: Point, normal: Point, side: 1 | -1): Point[] {
    const distanceTo = (point: Point) => side * ((point.x - middle.x) * normal.x + (point.y - middle.y) * normal.y);

    return polygon.flatMap((current, index) => {
        const next = polygon[(index + 1) % polygon.length];
        const currentDistance = distanceTo(current);
        const nextDistance = distanceTo(next);
        const kept = currentDistance >= 0 ? [current] : [];

        if (currentDistance >= 0 !== nextDistance >= 0) {
            const ratio = currentDistance / (currentDistance - nextDistance);
            kept.push({ x: current.x + (next.x - current.x) * ratio, y: current.y + (next.y - current.y) * ratio });
        }

        return kept;
    });
}

const toPolygon = (points: Point[]) =>
    points.length < 3 ? 'polygon(0 0, 0 0, 0 0)' : `polygon(${points.map(({ x, y }) => `${x.toFixed(2)}px ${y.toFixed(2)}px`).join(', ')})`;

/** Folds a page so its bottom outer corner lands on `corner`. Returns null when the page is flat. */
export function foldPage(corner: Point, width: number, height: number): PageFold | null {
    const dx = width - corner.x;
    const dy = height - corner.y;
    const distance = Math.hypot(dx, dy);

    if (distance < 1) {
        return null;
    }

    const normal = { x: dx / distance, y: dy / distance };
    const middle = { x: (width + corner.x) / 2, y: (height + corner.y) / 2 };
    const page = [
        { x: 0, y: 0 },
        { x: width, y: 0 },
        { x: width, y: height },
        { x: 0, y: height },
    ];
    const folded = clipByCrease(page, middle, normal, 1).map(({ x, y }) => ({ x: width - x, y }));
    const originDistance = (width - middle.x) * normal.x - middle.y * normal.y;
    const matrix = [
        2 * normal.x ** 2 - 1,
        2 * normal.x * normal.y,
        -2 * normal.x * normal.y,
        1 - 2 * normal.y ** 2,
        width - 2 * originDistance * normal.x,
        -2 * originDistance * normal.y,
    ];
    const depth = distance / 2 / SHADE_WIDTH;
    const strip = (x: number, y: number, angle: number) =>
        `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) rotate(${angle.toFixed(4)}rad) scaleX(${depth.toFixed(4)}) translateY(-50%)`;

    return {
        flatClip: toPolygon(clipByCrease(page, middle, normal, -1)),
        flapClip: toPolygon(folded),
        flapTransform: `matrix(${matrix.map((value) => value.toFixed(5)).join(', ')})`,
        castTransform: strip(middle.x, middle.y, Math.atan2(normal.y, normal.x)),
        creaseTransform: strip(width - middle.x, middle.y, Math.atan2(normal.y, -normal.x)),
    };
}
