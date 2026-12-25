import { Head } from '@inertiajs/react';

import { lanternCoastSeed } from '@/components/world-loom/seed';
import { WorldLoom } from '@/components/world-loom/world-loom';

export default function WorldLoomExploration() {
    return (
        <>
            <Head title="World Loom · Exploration" />
            <WorldLoom seed={lanternCoastSeed} />
        </>
    );
}
