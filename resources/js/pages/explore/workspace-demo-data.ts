import { type StudioTemplate, type StudioWorld } from '@/components/workspace-v3/types';

/**
 * Sample Worlds for the public /explore/workspace demo. Bodies use the
 * production storage format: Markdown with Wiki-links as `[[file:<id>]]`.
 */
const ago = (minutes: number): string => new Date(Date.now() - minutes * 60_000).toISOString();

export const DEMO_TEMPLATES: StudioTemplate[] = [
    { slug: 'world', name: 'World', availability: 'seeded' },
    { slug: 'character', name: 'Character', availability: 'seeded' },
    { slug: 'location', name: 'Location', availability: 'seeded' },
    { slug: 'faction', name: 'Faction', availability: 'demo' },
    { slug: 'lore', name: 'Lore', availability: 'demo' },
    { slug: 'item', name: 'Item', availability: 'demo' },
];

const saltglassReach: StudioWorld = {
    id: 1,
    name: 'The Saltglass Reach',
    tagline: 'A tidal coast after the year the sea stood still',
    folders: [
        { id: 1, name: 'Locations', parentId: null },
        { id: 2, name: 'Cities', parentId: 1 },
        { id: 3, name: 'Wilds', parentId: 1 },
        { id: 4, name: 'Characters', parentId: null },
        { id: 5, name: 'Factions', parentId: null },
        { id: 6, name: 'Lore', parentId: null },
        { id: 7, name: 'History', parentId: 6 },
        { id: 8, name: 'Cosmology', parentId: 6 },
        { id: 9, name: 'Items', parentId: null },
        { id: 10, name: 'Images', parentId: null, isImagesFolder: true },
    ],
    files: [
        {
            id: 101,
            name: 'Caer Lunet',
            folderId: 2,
            templateSlug: 'location',
            updatedAt: ago(4),
            content: `The capital of the Reach sits on a drowned headland, ringed by three walls that were built to hold back the sea and now hold back each other. Every street runs downhill to the water, and every argument in the city eventually runs down to [[file:102]].

![Plan of Caer Lunet](/images/explore/caer-lunet-plan.svg)

## Three walls, one tide

- **The Sea Wall** is the oldest and the lowest. Its gates open only at slack water, by order of [[file:105]].
- **The Lantern Wall** encloses the quarter [[file:108]] claims as holy ground.
- **The Crown Wall** guards nothing now; the crown it guarded was lost in [[file:110]].

## What the city remembers

> They say the tide came back on the third morning, and that it came back wrong.

Since then the harbor has kept two calendars: the civic one, and the one the fishers keep by [[file:112]]. Most quarrels in the council begin when the two disagree.

## Open threads

- Who paid to rebuild the Tide Gate after the founding? See [[file:111]].
- [[file:106]] is mapping the old sewers. What is she actually looking for?`,
        },
        {
            id: 102,
            name: 'The Brine Exchange',
            folderId: 2,
            templateSlug: 'location',
            updatedAt: ago(52),
            content: `A covered market built over the tidal channel, where salt, debt, and rumor change hands at the same counters. The floor is grated iron; at high water you can watch the sea move beneath the traders' feet.

The [[file:109]] keeps its scales here, and nothing weighs true without their seal. The rarest lot on any given day is a cask of [[file:114]], which the guild refuses to price in coin.

## Who you meet

- Clerks of [[file:105]], counting tariffs by lamplight.
- Pilgrims bound for [[file:104]], trading for passage.`,
        },
        {
            id: 103,
            name: 'The Glasswater Fens',
            folderId: 3,
            templateSlug: 'location',
            updatedAt: ago(60 * 26),
            content: `Salt marsh east of [[file:101]], where the standing sea of [[file:110]] left behind pools that never clouded. In still weather the pools show the sky so clearly that fen-folk walk them at night "on the stars."

Saltwrights cut [[file:114]] from the pool beds. [[file:107]] is said to walk here, and the fen-folk leave the brightest pool untouched for her.`,
        },
        {
            id: 104,
            name: "Saint Orrin's Light",
            folderId: 3,
            templateSlug: 'location',
            updatedAt: ago(60 * 50),
            content: `A lighthouse on a sea-stack beyond the harbor mouth, kept by [[file:108]]. Its lamp has burned without fuel since the year the tides stopped, which the Synod calls a miracle and the [[file:109]] calls a trade secret.

Pilgrims climb its 404 steps on the night of the returned tide.`,
        },
        {
            id: 105,
            name: 'Maren Vael',
            folderId: 4,
            templateSlug: 'character',
            updatedAt: ago(18),
            content: `Harbor Magistrate of [[file:101]], and the only official both [[file:108]] and the [[file:109]] will still meet in the same room.

## First impression

Ink on her cuffs, salt in her hair, and a ledger she never lets anyone else carry.

## Desire and cost

- She wants the Tide Gate under civic control, not Synod control.
- Getting it means admitting her family's debt to the [[file:109]].

## Contradiction

She enforces the old tide-laws to the letter, and she does not believe the tide will ever return to normal.`,
        },
        {
            id: 106,
            name: 'Ister Quill',
            folderId: 4,
            templateSlug: 'character',
            updatedAt: ago(60 * 3),
            content: `Cartographer, formerly of [[file:108]], now freelance. She carries [[file:113]], which she insists she found and everyone else insists she stole.

She is mapping the sewers under [[file:101]] because the astrolabe points down when it should point at the stars.`,
        },
        {
            id: 107,
            name: 'The Drowned Abbess',
            folderId: 4,
            templateSlug: 'character',
            updatedAt: ago(60 * 72),
            content: `Last abbess of the old sea-chapel, lost when the water stood still in [[file:110]]. Fen-folk in [[file:103]] say she still walks the pools at night with her lantern unlit.

[[file:108]] denies she ever existed. Its oldest hymn is addressed to her by name.`,
        },
        {
            id: 108,
            name: 'The Lantern Synod',
            folderId: 5,
            templateSlug: 'faction',
            updatedAt: ago(60 * 5),
            content: `A priesthood of lamp-keepers who hold that the sea is listening, and that the tide stopped because the coast stopped speaking to it.

## Holdings

- The Lantern Wall quarter of [[file:101]]
- [[file:104]]

## Wants

To be the only voice the sea hears. They read [[file:112]] as scripture and treat [[file:113]] as a relic that must be returned.`,
        },
        {
            id: 109,
            name: 'Saltwright Guild',
            folderId: 5,
            templateSlug: 'faction',
            updatedAt: ago(60 * 9),
            content: `The salt-cutters' guild that grew rich on [[file:114]]. They hold the scales at [[file:102]] and the debts of half the council, including the family of [[file:105]].

The guild's motto is carved over every counting-house door: *Weigh twice, believe once.*`,
        },
        {
            id: 110,
            name: 'The Year Without Tides',
            folderId: 7,
            templateSlug: 'lore',
            updatedAt: ago(60 * 30),
            content: `For one year, fourteen generations ago, the sea around the Reach did not move. Ships sat on glass. The fishers starved; the salt-cutters of [[file:103]] grew rich.

When the tide returned on the third morning of the next year, it ran an hour late and has never caught up. Every calendar in [[file:101]] still argues about that hour.

Accounts disagree on the cause. [[file:108]] blames silence; the [[file:109]] blames nothing at all; [[file:112]] offers a third answer.`,
        },
        {
            id: 111,
            name: 'Founding of Caer Lunet',
            folderId: 7,
            templateSlug: 'lore',
            updatedAt: ago(60 * 96),
            content: `The first wall of [[file:101]] was raised by salt-cutters and sea-chaplains working side by side, the last time the two ever agreed on anything.

The Tide Gate was paid for in [[file:114]], and the receipt is still held by the [[file:109]].`,
        },
        {
            id: 112,
            name: 'The Seven Undertows',
            folderId: 8,
            templateSlug: 'lore',
            updatedAt: ago(60 * 40),
            content: `The fishers' cosmology: the sea is not one water but seven, each pulling in its own direction, and the tide is what happens when they agree.

1. The Undertow of Salt
2. The Undertow of Iron
3. The Undertow of Lamps
4. The Undertow of Debt
5. The Undertow of the Drowned
6. The Undertow of Hours
7. The Undertow no one names

During [[file:110]], the fishers say, all seven pulled at once and cancelled out. [[file:113]] is engraved with seven rings.`,
        },
        {
            id: 113,
            name: 'The Meridian Astrolabe',
            folderId: 9,
            templateSlug: 'item',
            updatedAt: ago(60 * 7),
            content: `A brass astrolabe with seven engraved rings, one for each of [[file:112]]. It does not point at stars; it points at whatever the tide is waiting for.

Currently carried by [[file:106]]. Claimed by [[file:108]].`,
        },
        {
            id: 114,
            name: 'Glass Salt',
            folderId: 9,
            templateSlug: 'item',
            updatedAt: ago(60 * 20),
            content: `Clear salt cut from the pools of [[file:103]]. It never dissolves completely; a pinch in water leaves a single bright grain that turns slowly toward the sea.

The [[file:109]] trades it by weight and by oath, never by coin.`,
        },
        {
            id: 115,
            name: 'Open questions',
            folderId: null,
            templateSlug: null,
            updatedAt: ago(60 * 2),
            content: `Things to decide before the next session.

- Does [[file:105]] know where [[file:106]] got the astrolabe?
- Is the missing hour in [[file:110]] a mechanism or a metaphor?
- What does [[file:107]] want from the living?`,
        },
        {
            id: 199,
            name: 'Scratchpad',
            folderId: null,
            templateSlug: null,
            isScratchpad: true,
            updatedAt: ago(30),
            content: `- tide gate opens at slack water: what happens when slack water is an hour late?
- name for the fen-folk? "pool-walkers" feels too literal
- maybe the Synod and the Guild were one order before the founding
- session 4 hook: someone buys a whole cask of glass salt with coin`,
        },
    ],
};

const hollowMeridian: StudioWorld = {
    id: 2,
    name: 'Hollow Meridian',
    tagline: 'A clockwork pilgrimage under a stopped sun',
    folders: [
        { id: 21, name: 'Characters', parentId: null },
        { id: 22, name: 'Locations', parentId: null },
        { id: 23, name: 'Images', parentId: null, isImagesFolder: true },
    ],
    files: [
        {
            id: 201,
            name: 'The Clockwork Pilgrim',
            folderId: 21,
            templateSlug: 'character',
            updatedAt: ago(60 * 12),
            content: `A pilgrim of brass and rope who has walked toward [[file:202]] for three hundred years and has not yet arrived.

It pays for every step in hours it borrowed. See [[file:203]].`,
        },
        {
            id: 202,
            name: 'Meridian Station',
            folderId: 22,
            templateSlug: 'location',
            updatedAt: ago(60 * 30),
            content: `The last stop under the stopped sun. Nobody has seen it, but everyone has a ticket.`,
        },
        {
            id: 203,
            name: 'Notes on Time Debt',
            folderId: null,
            templateSlug: null,
            updatedAt: ago(60 * 48),
            content: `Hours can be borrowed, but they are repaid with interest. [[file:201]] owes more hours than the world has left.`,
        },
        {
            id: 299,
            name: 'Scratchpad',
            folderId: null,
            templateSlug: null,
            isScratchpad: true,
            updatedAt: ago(60 * 6),
            content: '- what does the sun look like when it is stopped? brass? paper?',
        },
    ],
};

export const DEMO_WORLDS: StudioWorld[] = [saltglassReach, hollowMeridian];

export const DEMO_START_FILE_IDS: Record<number, number> = { 1: 101, 2: 201 };
