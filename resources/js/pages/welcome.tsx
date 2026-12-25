import '@/components/studio/studio.css';
import { Head } from '@inertiajs/react';

import { Drafting } from '@/components/studio/drafting';
import { ClosingCall, Editions, StudioFooter } from '@/components/studio/editions';
import { Pillars } from '@/components/studio/pillars';
import { StudioHero } from '@/components/studio/studio-hero';
import { StudioNav } from '@/components/studio/studio-nav';
import { WorkspacePreview } from '@/components/studio/workspace-preview';

export default function Welcome() {
    return (
        <>
            <Head title="A home for your world">
                <meta
                    head-key="description"
                    name="description"
                    content="Grimoire is a calm, structured workspace for worldbuilders: Worlds, Folders, Files, Templates and Wiki-links in one place."
                />
            </Head>
            <div className="studio relative min-h-screen font-sans antialiased">
                <StudioNav />
                <main>
                    <StudioHero />
                    <WorkspacePreview />
                    <Pillars />
                    <Drafting />
                    <Editions />
                    <ClosingCall />
                </main>
                <StudioFooter />
            </div>
        </>
    );
}
