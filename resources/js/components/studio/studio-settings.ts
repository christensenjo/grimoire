export interface StudioSetting {
    id: string;
    folio: string;
    name: string;
    place: string;
    coordinates: string;
    image: string;
    /** Where the subject sits when a narrow viewport crops the plate. */
    focus: string;
}

/** Example Worlds shown in the hero. Each is fictional and painted for the landing page. */
export const studioSettings: StudioSetting[] = [
    {
        id: 'bastrecht',
        folio: 'I',
        name: 'Bastrecht',
        place: 'Alpine Archive',
        coordinates: '47°12′N · 11°03′E',
        image: '/images/hero/setting-alpine-archive.jpg',
        focus: '64% 50%',
    },
    {
        id: 'three-isles',
        folio: 'II',
        name: 'The Three Isles',
        place: 'Coastal Citadel',
        coordinates: '38°41′N · 20°36′E',
        image: '/images/hero/setting-coastal-citadel.jpg',
        focus: '78% 50%',
    },
    {
        id: 'mill-valley',
        folio: 'III',
        name: 'Mill Valley',
        place: 'Pastoral Basin',
        coordinates: '45°58′N · 07°39′E',
        image: '/images/hero/setting-mill-valley.jpg',
        focus: '72% 50%',
    },
    {
        id: 'amber-reach',
        folio: 'IV',
        name: 'The Amber Reach',
        place: 'Observatory Citadel',
        coordinates: '24°28′N · 32°54′E',
        image: '/images/hero/setting-observatory-citadel.jpg',
        focus: '76% 50%',
    },
];
