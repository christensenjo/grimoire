export interface HeroSetting {
    folio: string;
    name: string;
    place: string;
    themes: string;
    image: string;
    /** Pigment for the wash that follows the pointer, as an RGB triplet. */
    pigment: string;
    /** Where the subject sits when the painting is cropped to a single page. */
    focus: string;
}

export const heroSettings: HeroSetting[] = [
    {
        folio: 'I',
        name: 'Salt-Spire Coast',
        place: 'Maritime Citadel',
        themes: 'Maps, ports & trade routes',
        image: '/images/hero/setting-coastal-citadel.jpg',
        pigment: '78, 104, 138',
        focus: '66% 50%',
    },
    {
        folio: 'II',
        name: 'The Mill-Valley of Canterlings',
        place: 'Pastoral Basin',
        themes: 'Linked notes & local lore',
        image: '/images/hero/setting-mill-valley.jpg',
        pigment: '104, 118, 78',
        focus: '78% 50%',
    },
    {
        folio: 'III',
        name: 'The Amber Reach',
        place: 'Astronomical Archive',
        themes: 'Timelines & dynasties',
        image: '/images/hero/setting-observatory-citadel.jpg',
        pigment: '176, 112, 72',
        focus: '70% 50%',
    },
    {
        folio: 'IV',
        name: 'Ash-Peak Sanctum',
        place: 'Alpine Cloister',
        themes: 'Factions & canon',
        image: '/images/hero/setting-alpine-archive.jpg',
        pigment: '88, 108, 142',
        focus: '72% 50%',
    },
];
