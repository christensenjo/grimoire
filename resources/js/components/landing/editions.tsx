import { useState } from 'react';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAppearance, type Appearance } from '@/hooks/use-appearance';
import { cn } from '@/lib/utils';

const worlds = [
    {
        id: 'republic',
        label: 'A maritime republic',
        title: 'The Harbour Council',
        type: 'Faction',
        body: 'Nine seats, eight of them bought. The ninth is drawn by lot from the crews in port on midwinter morning, and has overturned more laws than the rest combined.',
    },
    {
        id: 'archive',
        label: 'A sci-fi archive',
        title: 'Relay Station Orsk',
        type: 'Location',
        body: 'Built to hold one signal for ten thousand years. The caretakers stopped listening to it in the fourth generation, and started again in the ninth.',
    },
    {
        id: 'campaign',
        label: 'A tabletop campaign',
        title: 'Session 14: The Long Stair',
        type: 'Session',
        body: 'The party owes a favour to someone they have not met. If they take the lower door, the bell rings once. If they take the upper door, it has already rung.',
    },
];

type World = (typeof worlds)[number];

function Edition({ world, edition }: { world: World; edition: Extract<Appearance, 'light' | 'dark'> }) {
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const isCurrent = resolvedAppearance === edition;

    return (
        <div className={cn('landing-edition flex flex-col p-6 sm:p-9 lg:p-11', `landing-edition-${edition}`)}>
            <p className="text-[0.8rem] opacity-65">{world.type}</p>
            <h3 className="mt-1.5 font-serif text-[1.75rem] leading-tight md:text-4xl">{world.title}</h3>
            <p className="mt-4 max-w-[32rem] leading-[1.75] opacity-85">{world.body}</p>
            <button
                type="button"
                aria-pressed={isCurrent}
                onClick={() => updateAppearance(edition)}
                className="landing-link mt-auto cursor-pointer self-start pt-8 text-sm font-medium"
            >
                {isCurrent ? `You’re reading the ${edition} edition` : `Read this page in ${edition}`}
            </button>
        </div>
    );
}

export function Editions() {
    const [selected, setSelected] = useState(worlds[0].id);

    return (
        <section
            aria-labelledby="editions-heading"
            className="landing-oxblood mt-28 px-5 py-20 text-parchment sm:px-8 md:mt-40 md:py-28"
        >
            <Tabs
                value={selected}
                onValueChange={(value: string) => setSelected(value)}
                className="mx-auto block max-w-[78rem]"
            >
                <div className="grid gap-x-16 gap-y-5 md:grid-cols-[1.15fr_1fr] md:items-end">
                    <h2
                        id="editions-heading"
                        className="landing-heading font-serif text-balance"
                    >
                        Built for long evenings and every kind of world
                    </h2>
                    <p className="max-w-[34rem] text-pretty text-parchment/80 md:text-[1.05rem] md:leading-relaxed">
                        Quiet type, generous margins and two editions, one for daylight and one for lamplight. The page stays calm whatever you’re
                        writing on it.
                    </p>
                </div>
                <TabsList className="landing-tabs mt-10 h-auto flex-wrap justify-start gap-2 bg-transparent p-0 group-data-horizontal/tabs:h-auto">
                    {worlds.map((world) => (
                        <TabsTrigger
                            key={world.id}
                            value={world.id}
                            className="landing-tab h-10 flex-none rounded-full px-4 text-sm"
                        >
                            {world.label}
                        </TabsTrigger>
                    ))}
                </TabsList>
                {worlds.map((world) => (
                    <TabsContent
                        key={world.id}
                        value={world.id}
                        className="landing-appear mt-6 grid overflow-hidden rounded-xl text-base md:min-h-96 md:grid-cols-2"
                    >
                        <Edition
                            world={world}
                            edition="light"
                        />
                        <Edition
                            world={world}
                            edition="dark"
                        />
                    </TabsContent>
                ))}
            </Tabs>
        </section>
    );
}
