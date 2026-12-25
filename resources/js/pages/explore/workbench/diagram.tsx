/**
 * "An alchemist's diagram redrawn by an architect": the three anchors as nodes on a squared
 * circle, drawn in hairlines with construction lines left visible. Pure SVG, no texture.
 */
export function TriadDiagram() {
    return (
        <svg
            viewBox="0 0 320 320"
            role="img"
            aria-labelledby="triad-title"
            className="mx-auto h-auto w-full max-w-[15rem] text-v3-ink md:max-w-[20rem]"
        >
            <title id="triad-title">Diagram of the three v3 anchors: Blood, Jet, and Parchment, inscribed in a circle and square</title>
            <g
                fill="none"
                stroke="currentColor"
                strokeWidth="0.75"
            >
                <g
                    className="text-v3-hairline"
                    stroke="currentColor"
                >
                    <path d="M160 8v304M8 160h304" />
                    <circle
                        cx="160"
                        cy="160"
                        r="150"
                        strokeDasharray="2 4"
                    />
                </g>
                <rect
                    x="54"
                    y="54"
                    width="212"
                    height="212"
                />
                <circle
                    cx="160"
                    cy="160"
                    r="106"
                />
                <path d="M160 54 251.8 213H68.2Z" />
                <circle
                    cx="160"
                    cy="160"
                    r="53"
                    className="text-v3-ink-muted"
                    stroke="currentColor"
                />
            </g>
            <g className="font-v3-sans text-[9px] tracking-[0.14em] uppercase">
                <circle
                    cx="160"
                    cy="54"
                    r="9"
                    fill="var(--v3-blood-500)"
                    stroke="var(--border-strong)"
                    strokeWidth="0.75"
                />
                <text
                    x="174"
                    y="36"
                    className="fill-v3-ink-secondary"
                >
                    Blood 500
                </text>
                <circle
                    cx="68.2"
                    cy="213"
                    r="9"
                    fill="var(--v3-jet-500)"
                    stroke="var(--border-strong)"
                    strokeWidth="0.75"
                />
                <path
                    d="M68.2 222v58"
                    stroke="var(--border-hairline)"
                    strokeWidth="0.75"
                />
                <text
                    x="74"
                    y="292"
                    className="fill-v3-ink-secondary"
                >
                    Jet 500
                </text>
                <circle
                    cx="251.8"
                    cy="213"
                    r="9"
                    fill="var(--v3-parchment-500)"
                    stroke="var(--border-strong)"
                    strokeWidth="0.75"
                />
                <path
                    d="M251.8 222v58"
                    stroke="var(--border-hairline)"
                    strokeWidth="0.75"
                />
                <text
                    x="246"
                    y="292"
                    textAnchor="end"
                    className="fill-v3-ink-secondary"
                >
                    Parchment 500
                </text>
            </g>
        </svg>
    );
}
