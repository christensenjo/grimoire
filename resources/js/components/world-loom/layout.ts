import type { AtlasKind, GhostMention, LoomFile } from './types';

export const ATLAS_SIZE = 1000;
export const ATLAS_CENTER = ATLAS_SIZE / 2;

/** Sectors run clockwise from twelve o'clock, one per Template type. */
export const ATLAS_SECTORS: AtlasKind[] = ['character', 'location', 'faction', 'lore', 'item', 'untyped'];

/** Ring radii: hubs sit closest to the World's center, sparse Files at the rim. */
export const RING_RADII = [138, 238, 328] as const;
export const GHOST_RADIUS = 408;
export const FRAME_RADIUS = 478;

const SECTOR_SPAN = 360 / ATLAS_SECTORS.length;
const SECTOR_PADDING = 7;
const MIN_GHOST_SEPARATION = 13;

export interface AtlasPoint {
    x: number;
    y: number;
    /** Degrees clockwise from twelve o'clock. */
    angle: number;
}

export interface AtlasNodePosition extends AtlasPoint {
    ring: number;
}

export function atlasKindOf(file: LoomFile): AtlasKind {
    const slug = file.template?.slug;

    return slug === undefined || slug === 'world' ? 'untyped' : slug;
}

export function sectorStartAngle(kind: AtlasKind): number {
    return ATLAS_SECTORS.indexOf(kind) * SECTOR_SPAN;
}

export function polar(radius: number, angle: number): AtlasPoint {
    const radians = ((angle - 90) * Math.PI) / 180;

    return {
        x: ATLAS_CENTER + radius * Math.cos(radians),
        y: ATLAS_CENTER + radius * Math.sin(radians),
        angle,
    };
}

export function ringForDegree(degree: number): number {
    if (degree >= 5) {
        return 0;
    }

    return degree >= 2 ? 1 : 2;
}

/**
 * Places every File deterministically: its sector comes from its Template and its ring from
 * how many Files it connects to. The same World always draws the same diagram.
 */
export function layoutFiles(files: LoomFile[], degreeById: Map<number, number>): Map<number, AtlasNodePosition> {
    const sectors = new Map<AtlasKind, { file: LoomFile; ring: number }[]>();

    for (const file of files) {
        const kind = atlasKindOf(file);
        sectors.set(kind, [...(sectors.get(kind) ?? []), { file, ring: ringForDegree(degreeById.get(file.id) ?? 0) }]);
    }

    const positions = new Map<number, AtlasNodePosition>();

    for (const [kind, members] of sectors) {
        const start = sectorStartAngle(kind) + SECTOR_PADDING;
        const span = SECTOR_SPAN - SECTOR_PADDING * 2;
        // Every File in a sector gets its own bearing, rim first and hubs last, so labels on
        // different rings never share a line. Each sector reads as a short spiral inward.
        const sorted = [...members].sort((a, b) => b.ring - a.ring || a.file.name.localeCompare(b.file.name));

        sorted.forEach(({ file, ring }, index) => {
            const angle = start + (span * (index + 0.5)) / sorted.length;
            positions.set(file.id, { ...polar(RING_RADII[ring], angle), ring });
        });
    }

    return positions;
}

function circularMean(angles: number[]): number {
    const sum = angles.reduce(
        (total, angle) => {
            const radians = (angle * Math.PI) / 180;

            return { x: total.x + Math.cos(radians), y: total.y + Math.sin(radians) };
        },
        { x: 0, y: 0 },
    );

    return ((Math.atan2(sum.y, sum.x) * 180) / Math.PI + 360) % 360;
}

/** Unwritten Mentions sit on the outer ring, near the Files that mention them. */
export function layoutGhosts(ghosts: GhostMention[], filePositions: Map<number, AtlasNodePosition>): Map<string, AtlasPoint> {
    const placed = ghosts
        .map((ghost) => {
            const sourceAngles = ghost.sourceFileIds.flatMap((id) => {
                const position = filePositions.get(id);

                return position ? [position.angle] : [];
            });

            return { key: ghost.key, angle: sourceAngles.length > 0 ? circularMean(sourceAngles) : 0 };
        })
        .sort((a, b) => a.angle - b.angle);

    for (let index = 1; index < placed.length; index++) {
        const previous = placed[index - 1].angle;

        if (placed[index].angle - previous < MIN_GHOST_SEPARATION) {
            placed[index].angle = previous + MIN_GHOST_SEPARATION;
        }
    }

    return new Map(placed.map(({ key, angle }) => [key, polar(GHOST_RADIUS, angle % 360)]));
}

/** A hairline that bows toward the World's center, like a chord on an astrolabe plate. */
export function edgePath(from: AtlasPoint, to: AtlasPoint, bow = 0.42): string {
    const midX = (from.x + to.x) / 2;
    const midY = (from.y + to.y) / 2;
    const controlX = ATLAS_CENTER + (midX - ATLAS_CENTER) * bow;
    const controlY = ATLAS_CENTER + (midY - ATLAS_CENTER) * bow;

    return `M ${from.x.toFixed(1)} ${from.y.toFixed(1)} Q ${controlX.toFixed(1)} ${controlY.toFixed(1)} ${to.x.toFixed(1)} ${to.y.toFixed(1)}`;
}

export interface LabelPlacement {
    x: number;
    y: number;
    anchor: 'start' | 'middle' | 'end';
}

export interface LabelRequest {
    key: string;
    point: AtlasPoint & { ring?: number };
    text: string;
    fontSize: number;
    /** Average glyph width as a fraction of the font size. */
    widthFactor: number;
}

interface Box {
    left: number;
    right: number;
    top: number;
    bottom: number;
}

const LABEL_GAP = 15;
const MARK_HALF = 12;
const SEAL_HALF = 60;

function overlapArea(a: Box, b: Box): number {
    const width = Math.min(a.right, b.right) - Math.max(a.left, b.left);
    const height = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);

    return width > 0 && height > 0 ? width * height : 0;
}

function labelBox(placement: LabelPlacement, request: LabelRequest): Box {
    const width = request.text.length * request.fontSize * request.widthFactor + 6;
    const left = placement.anchor === 'start' ? placement.x - 3 : placement.anchor === 'end' ? placement.x - width + 3 : placement.x - width / 2;

    return { left, right: left + width, top: placement.y - request.fontSize * 0.78, bottom: placement.y + request.fontSize * 0.26 };
}

function candidatesFor({ point }: LabelRequest): LabelPlacement[] {
    const radians = ((point.angle - 90) * Math.PI) / 180;
    const cos = Math.cos(radians);
    const sin = Math.sin(radians);
    const outward = cos >= 0 ? 1 : -1;
    const side = (direction: number): LabelPlacement => ({
        x: point.x + direction * LABEL_GAP,
        y: point.y + 6,
        anchor: direction > 0 ? 'start' : 'end',
    });
    const above: LabelPlacement = { x: point.x, y: point.y - LABEL_GAP, anchor: 'middle' };
    const below: LabelPlacement = { x: point.x, y: point.y + LABEL_GAP + 14, anchor: 'middle' };
    const vertical = sin > 0 ? [below, above] : [above, below];

    // Hubs and Files near twelve or six o'clock prefer a centered label; the rest read outward.
    return point.ring === 0 || Math.abs(cos) <= 0.25 ? [...vertical, side(outward), side(-outward)] : [side(outward), ...vertical, side(-outward)];
}

/**
 * Places atlas labels greedily, in request order: each label takes the first candidate position
 * that clears every mark, the World's seal, and the labels already placed, or else the
 * position that overlaps least. Deterministic, so the drawing never jitters.
 */
export function placeLabels(requests: LabelRequest[]): Map<string, LabelPlacement> {
    const seal: Box = {
        left: ATLAS_CENTER - SEAL_HALF,
        right: ATLAS_CENTER + SEAL_HALF,
        top: ATLAS_CENTER - SEAL_HALF,
        bottom: ATLAS_CENTER + SEAL_HALF,
    };
    const marks = requests.map(({ key, point }) => ({
        key,
        box: { left: point.x - MARK_HALF, right: point.x + MARK_HALF, top: point.y - MARK_HALF, bottom: point.y + MARK_HALF },
    }));
    const placedBoxes: Box[] = [];
    const placements = new Map<string, LabelPlacement>();

    for (const request of requests) {
        const obstacles = [seal, ...placedBoxes, ...marks.filter((mark) => mark.key !== request.key).map((mark) => mark.box)];
        let best: { placement: LabelPlacement; box: Box; cost: number } | null = null;

        for (const [index, placement] of candidatesFor(request).entries()) {
            const box = labelBox(placement, request);
            const cost = obstacles.reduce((total, obstacle) => total + overlapArea(box, obstacle), 0) + index * 0.5;

            if (best === null || cost < best.cost) {
                best = { placement, box, cost };
            }

            if (cost === index * 0.5) {
                break;
            }
        }

        if (best !== null) {
            placements.set(request.key, best.placement);
            placedBoxes.push(best.box);
        }
    }

    return placements;
}

/**
 * Label requests for the atlas, hubs first so the busiest Files get the best positions.
 * `scale` enlarges labels on small screens; `visibleKeys` limits placement to shown labels.
 */
export function atlasLabelRequests(
    files: LoomFile[],
    positions: Map<number, AtlasNodePosition>,
    ghosts: GhostMention[],
    ghostPositions: Map<string, AtlasPoint>,
    scale = 1,
): LabelRequest[] {
    const fileRequests = files
        .flatMap((file) => {
            const point = positions.get(file.id);

            return point ? [{ file, point }] : [];
        })
        .sort((a, b) => a.point.ring - b.point.ring || a.point.angle - b.point.angle)
        .map(({ file, point }) => ({ key: `file:${file.id}`, point, text: file.name, fontSize: 18 * scale, widthFactor: 0.54 }));
    const ghostRequests = ghosts.flatMap((ghost) => {
        const point = ghostPositions.get(ghost.key);

        return point ? [{ key: `ghost:${ghost.key}`, point, text: ghost.name, fontSize: 20 * scale, widthFactor: 0.44 }] : [];
    });

    return [...fileRequests, ...ghostRequests];
}
