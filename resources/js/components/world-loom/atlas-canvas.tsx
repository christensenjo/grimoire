import { useId, useMemo, type KeyboardEvent, type ReactNode } from 'react';

import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';

import {
    ATLAS_CENTER,
    ATLAS_SECTORS,
    ATLAS_SIZE,
    FRAME_RADIUS,
    GHOST_RADIUS,
    RING_RADII,
    atlasKindOf,
    atlasLabelRequests,
    edgePath,
    placeLabels,
    polar,
    sectorStartAngle,
    type AtlasPoint,
    type LabelPlacement,
} from './layout';
import { GlyphShape, KIND_LABELS } from './template-glyph';
import { useWorldLoom, type AtlasSelection } from './world-loom-context';

type Emphasis = 'selected' | 'neighbor' | 'normal' | 'dim';

const RING_NUMERALS = ['I', 'II', 'III'];
/** Matches the `.loom-label` font size on narrow screens in world-loom.css (28px vs 18px). */
const MOBILE_LABEL_SCALE = 28 / 18;

function arcPath(radius: number, startAngle: number, endAngle: number): string {
    const midAngle = (startAngle + endAngle) / 2;
    // Arcs on the lower half run counterclockwise so their labels stay upright.
    const [from, to, sweep] = midAngle > 90 && midAngle < 270 ? [endAngle, startAngle, 0] : [startAngle, endAngle, 1];
    const start = polar(radius, from);
    const end = polar(radius, to);

    return `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} A ${radius} ${radius} 0 0 ${sweep} ${end.x.toFixed(1)} ${end.y.toFixed(1)}`;
}

function activateOnKey(event: KeyboardEvent, onActivate: () => void) {
    if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        onActivate();
    }
}

/** Static drafting furniture: orbits, sector rules, degree ticks, and the World's seal at the center. */
function AtlasFurniture() {
    const arcId = useId();
    const ticks = Array.from({ length: 180 }, (_, index) => index * 2);

    return (
        <g aria-hidden="true">
            <circle
                cx={ATLAS_CENTER}
                cy={ATLAS_CENTER}
                r={FRAME_RADIUS}
                className="fill-none stroke-(--loom-rule-strong)"
                strokeWidth={1}
            />
            <circle
                cx={ATLAS_CENTER}
                cy={ATLAS_CENTER}
                r={FRAME_RADIUS - 22}
                className="fill-none stroke-(--loom-rule)"
                strokeWidth={0.75}
            />
            {ticks.map((angle) => {
                const length = angle % 30 === 0 ? 14 : angle % 10 === 0 ? 9 : 4;
                const outer = polar(FRAME_RADIUS, angle);
                const inner = polar(FRAME_RADIUS - length, angle);

                return (
                    <line
                        key={angle}
                        x1={outer.x}
                        y1={outer.y}
                        x2={inner.x}
                        y2={inner.y}
                        className={angle % 30 === 0 ? 'stroke-(--loom-rule-strong)' : 'stroke-(--loom-rule)'}
                        strokeWidth={0.75}
                    />
                );
            })}
            {RING_RADII.map((radius) => (
                <circle
                    key={radius}
                    cx={ATLAS_CENTER}
                    cy={ATLAS_CENTER}
                    r={radius}
                    className="fill-none stroke-(--loom-rule)"
                    strokeWidth={0.75}
                />
            ))}
            <circle
                cx={ATLAS_CENTER}
                cy={ATLAS_CENTER}
                r={GHOST_RADIUS}
                className="fill-none stroke-(--loom-rule-strong)"
                strokeWidth={0.75}
                strokeDasharray="1 5"
            />
            {ATLAS_SECTORS.map((kind) => {
                const angle = sectorStartAngle(kind);
                const inner = polar(64, angle);
                const outer = polar(FRAME_RADIUS - 22, angle);

                return (
                    <line
                        key={kind}
                        x1={inner.x}
                        y1={inner.y}
                        x2={outer.x}
                        y2={outer.y}
                        className="stroke-(--loom-rule)"
                        strokeWidth={0.75}
                        strokeDasharray="6 4"
                    />
                );
            })}
            {ATLAS_SECTORS.map((kind) => {
                const start = sectorStartAngle(kind);
                const id = `${arcId}-${kind}`;

                return (
                    <g key={kind}>
                        <path
                            id={id}
                            d={arcPath(FRAME_RADIUS + 18, start + 4, start + 56)}
                            className="fill-none"
                        />
                        <text
                            dominantBaseline="middle"
                            className="fill-(--loom-muted) font-sans text-[13px] font-medium tracking-[0.3em] uppercase"
                        >
                            <textPath
                                href={`#${id}`}
                                startOffset="50%"
                                textAnchor="middle"
                            >
                                {KIND_LABELS[kind]}
                            </textPath>
                        </text>
                    </g>
                );
            })}
            {RING_RADII.map((radius, index) => (
                <text
                    key={radius}
                    x={ATLAS_CENTER - 7}
                    y={ATLAS_CENTER - radius + 17}
                    textAnchor="end"
                    className="fill-(--loom-muted) font-serif text-[13px] italic"
                >
                    {RING_NUMERALS[index]}
                </text>
            ))}
            <g className="stroke-(--loom-rule-strong)">
                <circle
                    cx={ATLAS_CENTER}
                    cy={ATLAS_CENTER}
                    r={56}
                    className="fill-(--loom-surface)"
                    strokeWidth={0.9}
                />
                <rect
                    x={ATLAS_CENTER - 39.6}
                    y={ATLAS_CENTER - 39.6}
                    width={79.2}
                    height={79.2}
                    className="fill-none"
                    strokeWidth={0.75}
                    transform={`rotate(45 ${ATLAS_CENTER} ${ATLAS_CENTER})`}
                />
                <circle
                    cx={ATLAS_CENTER}
                    cy={ATLAS_CENTER}
                    r={28}
                    className="fill-none"
                    strokeWidth={0.75}
                />
                <path
                    d={`M ${ATLAS_CENTER - 56} ${ATLAS_CENTER} H ${ATLAS_CENTER + 56} M ${ATLAS_CENTER} ${ATLAS_CENTER - 56} V ${ATLAS_CENTER + 56}`}
                    strokeWidth={0.5}
                />
            </g>
            {[0, 180].map((angle) => {
                const point = polar(FRAME_RADIUS + 16, angle);

                return (
                    <text
                        key={angle}
                        x={point.x}
                        y={point.y + 4}
                        textAnchor="middle"
                        className="fill-(--loom-muted) font-sans text-[12px] tabular-nums"
                    >
                        {String(angle).padStart(3, '0')}°
                    </text>
                );
            })}
        </g>
    );
}

function AtlasNode({
    label,
    point,
    placement,
    emphasis,
    isOrphanHalo,
    isFresh,
    pressed,
    onSelect,
    labelClassName,
    children,
}: {
    label: string;
    labelClassName?: string;
    point: AtlasPoint;
    placement: LabelPlacement | undefined;
    emphasis: Emphasis;
    isOrphanHalo: boolean;
    isFresh: boolean;
    pressed: boolean;
    onSelect: () => void;
    children: ReactNode;
}) {
    const isActive = emphasis === 'selected' || emphasis === 'neighbor';

    return (
        <g
            role="button"
            tabIndex={0}
            aria-label={label}
            aria-pressed={pressed}
            data-emphasis={emphasis}
            className={cn(
                'group cursor-pointer transition-opacity duration-300 outline-none',
                emphasis === 'dim' ? 'opacity-25 hover:opacity-70 focus-visible:opacity-100' : 'opacity-100',
            )}
            onClick={(event) => {
                event.stopPropagation();
                onSelect();
            }}
            onKeyDown={(event) => activateOnKey(event, onSelect)}
        >
            <g transform={`translate(${point.x.toFixed(1)} ${point.y.toFixed(1)})`}>
                <g className={isFresh ? 'loom-inscribe' : undefined}>
                    <circle
                        r={20}
                        className="fill-transparent stroke-none"
                    />
                    <circle
                        r={17}
                        className="fill-none stroke-(--loom-accent) opacity-0 group-focus-visible:opacity-100"
                        strokeWidth={1.5}
                    />
                    {isOrphanHalo ? (
                        <circle
                            r={15}
                            className="fill-none stroke-(--loom-accent)"
                            strokeWidth={1}
                            strokeDasharray="2 3"
                        />
                    ) : null}
                    {emphasis === 'selected' ? (
                        <circle
                            r={14}
                            className="fill-none stroke-(--loom-accent)"
                            strokeWidth={0.75}
                        />
                    ) : null}
                    <g
                        className={cn(
                            'transition-colors duration-200',
                            emphasis === 'selected'
                                ? 'fill-(--loom-blood) stroke-(--loom-accent) text-(--loom-on-blood)'
                                : isActive || isOrphanHalo
                                  ? 'fill-(--loom-surface) stroke-(--loom-accent) text-(--loom-accent)'
                                  : 'fill-(--loom-surface) stroke-(--loom-ink) text-(--loom-ink) group-hover:stroke-(--loom-accent) group-hover:text-(--loom-accent)',
                        )}
                        strokeWidth={emphasis === 'selected' ? 1.6 : 1.25}
                    >
                        {children}
                    </g>
                </g>
            </g>
            <text
                x={placement?.x ?? point.x}
                y={placement?.y ?? point.y - 15}
                textAnchor={placement?.anchor ?? 'middle'}
                data-quiet={!isActive && !isOrphanHalo ? '' : undefined}
                className={cn(
                    'loom-label pointer-events-none font-sans text-[18px] transition-colors',
                    isActive || isOrphanHalo ? 'fill-(--loom-accent) font-medium' : 'fill-(--loom-ink)',
                    emphasis === 'selected' && 'text-[19px]',
                    labelClassName,
                )}
            >
                {label}
            </text>
        </g>
    );
}

export function AtlasCanvas({ className }: { className?: string }) {
    const { state, derived, actions } = useWorldLoom();
    const { selection, kindFilter, highlightOrphans, showGhosts, freshFileId } = state;
    const isMobile = useIsMobile();
    const { atlasFiles, links, ghosts, neighborsById, orphanIds, positions, ghostPositions } = derived;

    // While a Scratchpad fragment is open, the atlas previews the Files it will link to.
    const previewIds = state.panel === 'triage' ? state.previewFileIds : [];
    const isPreviewing = previewIds.length > 0;
    const selectedFileId = !isPreviewing && selection?.kind === 'file' ? selection.fileId : null;
    const selectedGhost = !isPreviewing && selection?.kind === 'ghost' ? ghosts.find((ghost) => ghost.key === selection.key) : undefined;
    const activeIds = new Set<number>(
        isPreviewing
            ? previewIds
            : selectedFileId !== null
              ? [selectedFileId, ...(neighborsById.get(selectedFileId) ?? [])]
              : (selectedGhost?.sourceFileIds ?? []),
    );
    const hasSelection = isPreviewing || selectedFileId !== null || selectedGhost !== undefined;
    const matchesFilter = (fileId: number) => {
        const file = derived.fileById.get(fileId);

        return kindFilter.length === 0 || (file !== undefined && kindFilter.includes(atlasKindOf(file)));
    };

    const emphasisFor = (fileId: number): Emphasis => {
        if (fileId === selectedFileId) {
            return 'selected';
        }

        if (activeIds.has(fileId)) {
            return 'neighbor';
        }

        if (!matchesFilter(fileId) || (highlightOrphans && !orphanIds.has(fileId)) || hasSelection) {
            return 'dim';
        }

        return 'normal';
    };

    const pairs = new Map<string, { a: number; b: number }>();

    for (const link of links) {
        const [a, b] = link.sourceFileId < link.targetFileId ? [link.sourceFileId, link.targetFileId] : [link.targetFileId, link.sourceFileId];
        pairs.set(`${a}-${b}`, { a, b });
    }

    const select = (next: AtlasSelection) => actions.select(next);

    // Phones show only highlighted labels, larger, so place just those at their real size.
    const shownKeys = isMobile
        ? [
              ...atlasFiles
                  .filter((file) => {
                      const emphasis = emphasisFor(file.id);

                      return emphasis === 'selected' || emphasis === 'neighbor' || (highlightOrphans && orphanIds.has(file.id));
                  })
                  .map((file) => `file:${file.id}`),
              ...(showGhosts
                  ? ghosts
                        .filter(
                            (ghost) => selectedGhost?.key === ghost.key || (selectedFileId !== null && ghost.sourceFileIds.includes(selectedFileId)),
                        )
                        .map((ghost) => `ghost:${ghost.key}`)
                  : []),
          ].join()
        : null;
    const labelPlacements = useMemo(() => {
        const requests = atlasLabelRequests(
            atlasFiles,
            positions,
            showGhosts ? ghosts : [],
            ghostPositions,
            shownKeys === null ? 1 : MOBILE_LABEL_SCALE,
        );
        const shown = shownKeys === null ? null : new Set(shownKeys.split(','));

        return placeLabels(shown === null ? requests : requests.filter((request) => shown.has(request.key)));
    }, [atlasFiles, positions, ghosts, ghostPositions, showGhosts, shownKeys]);

    return (
        <svg
            viewBox={`-44 -44 ${ATLAS_SIZE + 88} ${ATLAS_SIZE + 88}`}
            role="group"
            aria-label={`Constellation Atlas of ${state.world.name}`}
            className={cn('loom-atlas block h-auto w-full select-none', className)}
            onClick={() => select(null)}
        >
            <AtlasFurniture />

            <g
                className="fill-none"
                strokeLinecap="round"
            >
                {[...pairs].map(([key, { a, b }]) => {
                    const from = positions.get(a);
                    const to = positions.get(b);

                    if (!from || !to) {
                        return null;
                    }

                    const isActive = selectedFileId !== null && (a === selectedFileId || b === selectedFileId);
                    const isDim = (hasSelection && !isActive) || !matchesFilter(a) || !matchesFilter(b) || highlightOrphans;
                    const isFresh = freshFileId !== null && (a === freshFileId || b === freshFileId);

                    return (
                        <path
                            key={key}
                            d={edgePath(from, to)}
                            pathLength={isFresh ? 1 : undefined}
                            className={cn(
                                'transition-[opacity,stroke] duration-300',
                                isActive ? 'stroke-(--loom-accent) opacity-100' : 'stroke-(--loom-ink)',
                                !isActive && (isDim ? 'opacity-[0.07]' : 'opacity-30'),
                                isFresh && 'loom-draw',
                            )}
                            strokeWidth={isActive ? 1.5 : 0.85}
                        />
                    );
                })}

                {showGhosts
                    ? ghosts.flatMap((ghost) => {
                          const to = ghostPositions.get(ghost.key);

                          return ghost.sourceFileIds.map((sourceId) => {
                              const from = positions.get(sourceId);

                              if (!from || !to) {
                                  return null;
                              }

                              const isActive = selectedGhost?.key === ghost.key || sourceId === selectedFileId;

                              return (
                                  <path
                                      key={`${ghost.key}-${sourceId}`}
                                      d={edgePath(from, to, 0.82)}
                                      strokeDasharray="3 4"
                                      className={cn(
                                          'transition-opacity duration-300',
                                          isActive ? 'stroke-(--loom-accent) opacity-90' : 'stroke-(--loom-ink)',
                                          !isActive && (hasSelection || highlightOrphans || kindFilter.length > 0 ? 'opacity-[0.08]' : 'opacity-35'),
                                      )}
                                      strokeWidth={isActive ? 1.2 : 0.8}
                                  />
                              );
                          });
                      })
                    : null}
            </g>

            {atlasFiles.map((file) => {
                const point = positions.get(file.id);

                if (!point) {
                    return null;
                }

                return (
                    <AtlasNode
                        key={file.id}
                        label={file.name}
                        point={point}
                        placement={labelPlacements.get(`file:${file.id}`)}
                        emphasis={emphasisFor(file.id)}
                        isOrphanHalo={highlightOrphans && orphanIds.has(file.id)}
                        isFresh={file.id === freshFileId}
                        pressed={file.id === selectedFileId}
                        onSelect={() => select({ kind: 'file', fileId: file.id })}
                    >
                        <GlyphShape
                            kind={atlasKindOf(file)}
                            radius={9}
                        />
                    </AtlasNode>
                );
            })}

            {showGhosts
                ? ghosts.map((ghost) => {
                      const point = ghostPositions.get(ghost.key);

                      if (!point) {
                          return null;
                      }

                      const isSelected = selectedGhost?.key === ghost.key;
                      const isNeighbor = selectedFileId !== null && ghost.sourceFileIds.includes(selectedFileId);

                      return (
                          <AtlasNode
                              key={`ghost-${ghost.key}`}
                              label={ghost.name}
                              placement={labelPlacements.get(`ghost:${ghost.key}`)}
                              labelClassName="font-serif text-[20px] italic"
                              point={point}
                              emphasis={
                                  isSelected
                                      ? 'selected'
                                      : isNeighbor
                                        ? 'neighbor'
                                        : hasSelection || highlightOrphans || kindFilter.length > 0
                                          ? 'dim'
                                          : 'normal'
                              }
                              isOrphanHalo={false}
                              isFresh={false}
                              pressed={isSelected}
                              onSelect={() => select({ kind: 'ghost', key: ghost.key })}
                          >
                              <GlyphShape
                                  kind="ghost"
                                  radius={9}
                              />
                          </AtlasNode>
                      );
                  })
                : null}
        </svg>
    );
}
