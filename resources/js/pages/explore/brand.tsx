import { Head } from '@inertiajs/react';
import { Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';

import { BrandLockup, directions, type DirectionId } from '@/components/brand/brand-marks';
import { semanticTokens, type BrandMode } from '@/components/brand/brand-tokens';
import { Eyebrow, ModeSurface, Segmented } from '@/components/brand/brand-ui';
import { ColorSection } from '@/components/brand/color-section';
import { LogoSection } from '@/components/brand/logo-section';
import { TypeSection } from '@/components/brand/type-section';
import { VoiceSection } from '@/components/brand/voice-section';

const RECOMMENDED: DirectionId = 'a';

const sections = [
    { id: 'marks', label: 'Marks' },
    { id: 'color', label: 'Colour' },
    { id: 'type', label: 'Type' },
    { id: 'voice', label: 'Voice' },
];

interface BrandFoundationProps {
    mode: BrandMode;
    direction: DirectionId;
}

/** Mirrors the specimen's state into the query string so a review link reopens the same view. */
function writeParams(mode: BrandMode, direction: DirectionId) {
    const url = new URL(window.location.href);
    url.searchParams.set('mode', mode);
    url.searchParams.set('direction', direction);
    window.history.replaceState(window.history.state, '', url);
}

export default function BrandFoundation({ mode: initialMode, direction: initialDirection }: BrandFoundationProps) {
    const [mode, setMode] = useState<BrandMode>(initialMode);
    const [direction, setDirection] = useState<DirectionId>(initialDirection);
    const recommended = directions.find((candidate) => candidate.id === RECOMMENDED);

    useEffect(() => {
        writeParams(mode, direction);
    }, [mode, direction]);

    useEffect(() => {
        const root = document.documentElement;
        const previous = root.style.backgroundColor;
        root.style.backgroundColor = semanticTokens[mode].surface.hex;

        return () => {
            root.style.backgroundColor = previous;
        };
    }, [mode]);

    return (
        <>
            <Head title="Brand Foundation" />
            <ModeSurface
                mode={mode}
                className="min-h-screen font-sans antialiased"
            >
                <div className="sticky top-0 z-20 border-b border-(--b-border) bg-(--b-surface)/92 backdrop-blur-sm">
                    <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-4 px-5 py-3 md:px-8">
                        <div className="flex min-w-0 items-center gap-4">
                            <BrandLockup
                                direction={direction}
                                size={24}
                            />
                            <span className="hidden h-5 w-px bg-(--b-border-strong) sm:block" />
                            <span className="hidden truncate text-sm text-(--b-ink-muted) sm:block">Brand Foundation · Exploration 1</span>
                        </div>
                        <nav
                            aria-label="Specimen sections"
                            className="hidden items-center gap-6 text-sm text-(--b-ink-muted) lg:flex"
                        >
                            {sections.map((section) => (
                                <a
                                    key={section.id}
                                    href={`#${section.id}`}
                                    className="transition-colors hover:text-(--b-ink)"
                                >
                                    {section.label}
                                </a>
                            ))}
                        </nav>
                        <Segmented
                            label="Surface mode"
                            value={mode}
                            onChange={setMode}
                            options={[
                                {
                                    value: 'day',
                                    label: (
                                        <>
                                            <Sun className="size-3.5" />
                                            Day
                                        </>
                                    ),
                                },
                                {
                                    value: 'night',
                                    label: (
                                        <>
                                            <Moon className="size-3.5" />
                                            Night
                                        </>
                                    ),
                                },
                            ]}
                        />
                    </div>
                </div>

                <main className="mx-auto flex max-w-[1240px] flex-col gap-20 px-5 pt-14 pb-24 md:gap-28 md:px-8 md:pt-20">
                    <section className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-end">
                        <div className="flex flex-col gap-6">
                            <Eyebrow>Grimoire · v3 “Studio” · Brand specimen</Eyebrow>
                            <h1 className="max-w-3xl font-serif text-5xl leading-[1.04] text-balance md:text-7xl">
                                An alchemist’s diagram, redrawn by an architect.
                            </h1>
                            <p className="max-w-2xl text-[17px] leading-relaxed text-pretty text-(--b-ink-muted)">
                                One page to settle Grimoire’s mark, colour, type, and voice before more product gets built on top of them. Everything
                                here is live: switch Day and Night, preview each mark in the navbar, and set your own text in the type lab.
                            </p>
                        </div>
                        <aside className="flex flex-col gap-3 rounded-lg border border-(--b-accent) bg-(--b-accent-wash) p-5">
                            <Eyebrow className="text-(--b-accent)">Recommendation</Eyebrow>
                            <p className="font-serif text-2xl leading-snug">
                                Direction {recommended?.letter}: {recommended?.name}
                            </p>
                            <p className="text-sm leading-relaxed text-(--b-ink-muted)">
                                It is the only mark that draws the brief itself, and it keeps one construction from the 16px tab to the hero. Set its
                                wordmark in Dutch Mediaeval rather than Geist: switch the wordmark to Dutch under In context to compare. The full
                                reasoning is in docs/explorations/brand-foundation.md.
                            </p>
                        </aside>
                    </section>

                    <LogoSection
                        selected={direction}
                        onSelect={setDirection}
                        mode={mode}
                    />
                    <ColorSection />
                    <TypeSection />
                    <VoiceSection />
                </main>
            </ModeSurface>
        </>
    );
}
