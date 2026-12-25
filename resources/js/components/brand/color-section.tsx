import { ramps, semanticRoles, semanticTokens, type BrandMode, type ContrastUse, type SemanticToken } from '@/components/brand/brand-tokens';
import { ContrastBadge, Eyebrow, ModeSurface, SectionHeader } from '@/components/brand/brand-ui';

const PARCHMENT = '#F8F7F2';
const JET = '#13181B';

function RampColumn({ ramp }: { ramp: (typeof ramps)[number] }) {
    return (
        <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
                <div className="flex items-baseline justify-between gap-3">
                    <h3 className="font-serif text-2xl">{ramp.name}</h3>
                    <span className="font-mono text-xs text-(--b-ink-muted)">{ramp.anchor}</span>
                </div>
                <p className="text-sm leading-relaxed text-(--b-ink-muted)">{ramp.summary}</p>
            </div>
            <ol className="flex flex-col overflow-hidden rounded-md border border-(--b-border)">
                {ramp.steps.map((tone) => (
                    <li
                        key={tone.step}
                        className="flex items-stretch border-t border-(--b-border) first:border-t-0"
                    >
                        <span
                            className="flex w-14 shrink-0 items-end p-1.5 font-sans text-[11px] font-medium tabular-nums sm:w-20 sm:p-2"
                            style={{ backgroundColor: tone.hex, color: ramp.name === 'Parchment' ? JET : PARCHMENT }}
                        >
                            {tone.step === 500 ? 'anchor' : null}
                        </span>
                        <div className="flex min-w-0 flex-1 flex-col gap-1.5 px-3 py-2.5">
                            <div className="flex items-baseline justify-between gap-2">
                                <span className="font-sans text-sm font-medium tabular-nums">
                                    {ramp.name} {tone.step}
                                </span>
                                <span className="font-mono text-[11px] text-(--b-ink-muted)">{tone.hex}</span>
                            </div>
                            <span className="text-xs text-(--b-ink-muted)">{tone.role}</span>
                            <span className="flex flex-wrap items-center gap-1.5 text-[11px] text-(--b-ink-muted)">
                                on Parchment
                                <ContrastBadge
                                    foreground={tone.hex}
                                    background={PARCHMENT}
                                />
                                on Jet
                                <ContrastBadge
                                    foreground={tone.hex}
                                    background={JET}
                                />
                            </span>
                        </div>
                    </li>
                ))}
            </ol>
        </div>
    );
}

const tokenOrder = Object.keys(semanticRoles) as SemanticToken[];

function TokenSwatch({ mode, token }: { mode: BrandMode; token: SemanticToken }) {
    const value = semanticTokens[mode][token];

    return (
        <div className="flex items-center gap-2.5">
            <span
                className="size-7 shrink-0 rounded-sm border border-(--b-border-strong)"
                style={{ backgroundColor: value.hex }}
            />
            <span className="flex min-w-0 flex-col">
                <span className="font-mono text-xs">{value.hex}</span>
                <span className="truncate text-[11px] text-(--b-ink-muted)">{value.source}</span>
            </span>
        </div>
    );
}

interface ContrastPair {
    label: string;
    foreground: SemanticToken;
    background: SemanticToken;
    use: ContrastUse;
    note?: string;
}

const contrastPairs: ContrastPair[] = [
    { label: 'Body ink on surface', foreground: 'ink', background: 'surface', use: 'text' },
    { label: 'Body ink on raised card', foreground: 'ink', background: 'raised', use: 'text' },
    { label: 'Muted metadata on surface', foreground: 'ink-muted', background: 'surface', use: 'text' },
    { label: 'Muted metadata in sidebar well', foreground: 'ink-muted', background: 'sunken', use: 'text' },
    { label: 'Wiki-link on surface', foreground: 'accent', background: 'surface', use: 'text' },
    { label: 'Active item on selection wash', foreground: 'accent', background: 'accent-wash', use: 'text' },
    { label: 'Primary button label', foreground: 'primary-ink', background: 'primary', use: 'text' },
    { label: 'Primary button edge vs surface', foreground: 'primary-edge', background: 'surface', use: 'non-text' },
    { label: 'Focus ring vs surface', foreground: 'focus', background: 'surface', use: 'non-text' },
    {
        label: 'Input outline vs surface',
        foreground: 'border-strong',
        background: 'surface',
        use: 'non-text',
        note: 'Below 3:1 by design. Inputs must also carry a visible label and a focus ring, or move to muted ink for outlines.',
    },
];

function ContrastSpecimen({ mode }: { mode: BrandMode }) {
    const tokens = semanticTokens[mode];

    return (
        <ModeSurface
            mode={mode}
            className="flex flex-col gap-3 rounded-lg border border-(--b-border) p-4 md:p-5"
        >
            <Eyebrow>{mode === 'day' ? 'Day' : 'Night'} · contrast pairs</Eyebrow>
            <ul className="flex flex-col gap-2">
                {contrastPairs.map((pair) => (
                    <li
                        key={pair.label}
                        className="flex flex-col gap-1.5"
                    >
                        <div
                            className="flex items-center justify-between gap-3 rounded-md px-3 py-2.5"
                            style={{
                                backgroundColor: tokens[pair.background].hex,
                                color: pair.use === 'non-text' ? tokens.ink.hex : tokens[pair.foreground].hex,
                                boxShadow: pair.use === 'non-text' ? `inset 0 0 0 1.5px ${tokens[pair.foreground].hex}` : undefined,
                            }}
                        >
                            <span className="text-sm">{pair.label}</span>
                            <ContrastBadge
                                foreground={tokens[pair.foreground].hex}
                                background={tokens[pair.background].hex}
                                use={pair.use}
                            />
                        </div>
                        {pair.note ? <p className="px-1 text-xs leading-relaxed text-(--b-ink-muted)">{pair.note}</p> : null}
                    </li>
                ))}
            </ul>
        </ModeSurface>
    );
}

export function ColorSection() {
    return (
        <section
            aria-labelledby="color"
            className="flex flex-col gap-8"
        >
            <SectionHeader
                id="color"
                index="02 · Colour"
                title="Three colours, each with a job"
            >
                Blood is for action and state, Jet and Parchment trade places between Day and Night. Each brand hex is pinned at step 500; the other
                steps come from fixed OKLCH lightness targets, and only steps with an assigned job appear. Night elevations are Parchment laid over
                Jet at 5–20%, because Jet has almost no room to go darker.
            </SectionHeader>

            <div className="grid gap-8 lg:grid-cols-3">
                {ramps.map((ramp) => (
                    <RampColumn
                        key={ramp.name}
                        ramp={ramp}
                    />
                ))}
            </div>

            <div className="flex flex-col gap-3">
                <h3 className="font-serif text-2xl">Semantic assignments</h3>
                <div className="overflow-x-auto rounded-md border border-(--b-border)">
                    <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                        <thead className="bg-(--b-sunken) font-sans text-xs text-(--b-ink-muted)">
                            <tr>
                                <th className="px-3 py-2 font-medium">Token</th>
                                <th className="px-3 py-2 font-medium">Used for</th>
                                <th className="px-3 py-2 font-medium">Day</th>
                                <th className="px-3 py-2 font-medium">Night</th>
                            </tr>
                        </thead>
                        <tbody>
                            {tokenOrder.map((token) => (
                                <tr
                                    key={token}
                                    className="border-t border-(--b-border)"
                                >
                                    <td className="px-3 py-2 font-mono text-xs">{token}</td>
                                    <td className="px-3 py-2 text-(--b-ink-muted)">{semanticRoles[token]}</td>
                                    <td className="px-3 py-2">
                                        <TokenSwatch
                                            mode="day"
                                            token={token}
                                        />
                                    </td>
                                    <td className="px-3 py-2">
                                        <TokenSwatch
                                            mode="night"
                                            token={token}
                                        />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
                <ContrastSpecimen mode="day" />
                <ContrastSpecimen mode="night" />
            </div>
        </section>
    );
}
