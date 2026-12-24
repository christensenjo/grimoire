import { Link } from '@inertiajs/react';
import type { Ref } from 'react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

import type { HeroSetting } from './hero-settings';
import { SquaredCircle } from './ornaments';

function HeroCopy({ setting, live }: { setting: HeroSetting; live: boolean }) {
    const Heading = live ? 'h1' : 'div';

    return (
        <div className="relative z-10 flex flex-col items-start p-6 pt-7 sm:p-10 md:p-[clamp(1.75rem,4.2vw,4rem)]">
            <div className="landing-reserve pointer-events-none absolute -inset-x-10 -top-10 -bottom-14 -z-10" />
            <Heading className="landing-title flex items-center gap-[0.26em] font-serif text-(--landing-ink)">
                <span className="landing-initial grid shrink-0 place-items-center bg-blood font-title text-parchment">
                    <span>A</span>
                </span>{' '}
                <span>
                    home for <br />
                    your world…
                </span>
            </Heading>
            <p className="mt-5 max-w-[24rem] text-[0.95rem] leading-relaxed text-pretty text-(--landing-muted) md:mt-6 md:text-base">
                A calm, structured place for your maps, lore, timelines and the notes that tie them together.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
                <Button
                    render={<Link href={route('register')} />}
                    nativeButton={false}
                    className="landing-cta h-11 rounded-full px-5"
                >
                    Start your grimoire
                </Button>
                <a
                    href="#workspace"
                    className="landing-link text-sm font-medium"
                >
                    Explore a sample world
                </a>
            </div>
            <p className="mt-6 hidden font-serif text-[0.95rem] text-(--landing-muted) italic md:block">
                Folio {setting.folio} · {setting.name}
            </p>
        </div>
    );
}

function Painting({ setting, blooming, className }: { setting: HeroSetting; blooming: boolean; className: string }) {
    return (
        <div className={cn('absolute', blooming && 'landing-bloom', className)}>
            <div className="landing-painting-edge absolute inset-0">
                <div
                    data-depth="-14"
                    className="absolute -inset-4"
                >
                    <img
                        src={setting.image}
                        alt=""
                        width={1280}
                        height={720}
                        decoding="sync"
                        draggable={false}
                        className="landing-paint size-full object-cover select-none"
                        style={{ objectPosition: setting.focus }}
                    />
                </div>
            </div>
            <div
                data-depth="26"
                className="absolute inset-0"
            >
                <div className="landing-mist absolute inset-0" />
            </div>
        </div>
    );
}

interface BookPageProps {
    setting: HeroSetting;
    /** Which half of the spread this page shows. On phones the right page carries the whole folio. */
    side: 'left' | 'right';
    /** False for the copies of a page that only exist while a leaf turns. */
    live?: boolean;
    blooming: boolean;
}

export function BookPage({ setting, side, live = false, blooming }: BookPageProps) {
    return (
        <div
            className={cn('landing-page absolute inset-0 overflow-hidden', side === 'left' ? 'landing-page-left' : 'landing-page-right')}
            inert={!live}
            aria-hidden={!live}
        >
            {side === 'left' ? <SquaredCircle className="-top-40 -left-44 hidden size-150 text-(--landing-brass) opacity-[0.15] dark:block" /> : null}
            <Painting
                setting={setting}
                blooming={blooming}
                className={cn(
                    side === 'left' ? 'left-0' : 'right-0',
                    'inset-y-0 w-[200%] max-md:top-auto max-md:right-0 max-md:bottom-0 max-md:left-0 max-md:h-[54%] max-md:w-full max-[22.4rem]:h-[42%]',
                )}
            />
            <div className="landing-gutter absolute inset-0" />
            <div className={side === 'left' ? 'hidden md:block' : 'md:hidden'}>
                <HeroCopy
                    setting={setting}
                    live={live}
                />
            </div>
        </div>
    );
}

/**
 * Bare paper laid over the reverse of a turning leaf, so nothing competes with the curl.
 * It fades to reveal the page beneath, which is far cheaper than fading that page in.
 */
export function LeafReverse({ setting, ref }: { setting: HeroSetting; ref: Ref<HTMLDivElement> }) {
    return (
        <div
            ref={ref}
            aria-hidden="true"
            className="landing-reverse absolute inset-0 z-20"
        >
            <p className="absolute bottom-[11%] left-[13%] flex items-center gap-3 font-serif text-lg text-(--landing-muted) opacity-55">
                {setting.folio}
                <span className="h-px w-16 bg-current opacity-50" />
            </p>
        </div>
    );
}
