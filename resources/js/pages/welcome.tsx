import '@/components/landing/landing.css';
import { Head } from '@inertiajs/react';

import { BookHero } from '@/components/landing/book-hero';
import { ChartAndChronicle } from '@/components/landing/chart-and-chronicle';
import { ClosingCall, LandingFooter } from '@/components/landing/closing';
import { Editions } from '@/components/landing/editions';
import { LandingNav } from '@/components/landing/landing-nav';
import { Pillars } from '@/components/landing/pillars';
import { WorkspacePreview } from '@/components/landing/workspace-preview';

export default function Welcome() {
    return (
        <>
            <Head title="A home for your world">
                <meta
                    head-key="description"
                    name="description"
                    content="Grimoire is a calm, structured home for worldbuilders: linked files, folders, templates and lore in one place."
                />
            </Head>
            <div className="landing min-h-screen font-sans">
                <LandingNav />
                <main>
                    <BookHero />
                    <Pillars />
                    <WorkspacePreview />
                    <ChartAndChronicle />
                    <Editions />
                    <ClosingCall />
                </main>
                <LandingFooter />
            </div>
        </>
    );
}
