import type { LoomFile, LoomFolder, LoomTemplate, TemplateSlug, WorldLoomSeed } from './types';

const templates: LoomTemplate[] = [
    { id: 1, slug: 'world', name: 'World' },
    { id: 2, slug: 'character', name: 'Character' },
    { id: 3, slug: 'location', name: 'Location' },
    { id: 4, slug: 'faction', name: 'Faction' },
    { id: 5, slug: 'lore', name: 'Lore' },
    { id: 6, slug: 'item', name: 'Item' },
];

const templateBySlug = (slug: TemplateSlug): LoomTemplate => templates.find((template) => template.slug === slug) as LoomTemplate;

const folders: LoomFolder[] = [
    { id: 1, slug: 'images', name: 'images', parentId: null, isImagesFolder: true },
    { id: 2, slug: 'people', name: 'People', parentId: null, isImagesFolder: false },
    { id: 3, slug: 'places', name: 'Places', parentId: null, isImagesFolder: false },
    { id: 4, slug: 'powers', name: 'Powers', parentId: null, isImagesFolder: false },
    { id: 5, slug: 'histories', name: 'Histories', parentId: null, isImagesFolder: false },
    { id: 6, slug: 'relics', name: 'Relics', parentId: null, isImagesFolder: false },
    { id: 7, slug: 'sessions', name: 'Sessions', parentId: null, isImagesFolder: false },
];

type SeedFile = [id: number, name: string, folderId: number | null, template: TemplateSlug | null, content: string];

const seedFiles: SeedFile[] = [
    [
        1,
        'Scratchpad',
        null,
        null,
        [
            'Captain Oduya — smuggler who runs lamp oil past the Ninefold Bank’s tollships. Owes Maren Hollis a favor from before the Long Ebb.',
            'The Drowned Abbey — what if the Choir of Low Tides first sang from an abbey the sea took back? Brother Aumery would know where the bells went.',
            'Idea: the Saltglass Astrolabe only reads true from the Lantern Spire, and only during spring tides.',
            'Tollships — flat-bottomed, lantern-hulled, crewed by debtors working off the Lantern Accord. Need a better name for the class.',
            'Ilse’s sister? A deserter from the Tidewright Guild who sold the Undertide Archive’s floor plans.',
        ].join('\n\n'),
    ],
    [
        2,
        'Ilse Varrow',
        2,
        'character',
        'Ilse charts the coast for the [[file:10]], redrawing every shoal the tide uncovers. She keeps the [[file:16]] wrapped in oilcloth and trusts it more than she trusts [[file:3]].\n\nShe was born in [[file:6]] the winter before [[file:13]], and still dreams of the bells of [[The Drowned Abbey]].',
    ],
    [
        3,
        'Brother Aumery',
        2,
        'character',
        'Senior archivist of the [[file:11]]. Aumery catalogues what the sea returns to [[file:8]] and is the only living reader of the tide-script written during [[file:13]].\n\nHe owes [[file:2]] a debt he will not name.',
    ],
    [
        4,
        'Maren Hollis',
        2,
        'character',
        'Harbormaster of [[file:6]]. Maren signed [[file:14]] on behalf of the dockside crews and has regretted the fourth clause ever since. She keeps a standing berth for [[Captain Oduya]] and pretends not to know why the [[file:10]] never inspects it.',
    ],
    [
        5,
        'The Pale Factor',
        2,
        'character',
        'Collector for [[file:12]]. Nobody has seen the Factor’s face in daylight. Wants the [[file:16]] as collateral against the debts of the harbor, and has begun asking [[file:4]] about berth records.',
    ],
    [
        6,
        'Port Caddow',
        3,
        'location',
        'A stair-stepped harbor town cut into the cliff beneath [[file:7]]. Its docks move twice a day with the tide. [[file:4]] runs the harbor; the [[file:10]] runs everything else.\n\nCaddow’s debts are held in full by [[file:12]] under the terms of [[file:14]].',
    ],
    [
        7,
        'The Lantern Spire',
        3,
        'location',
        'A drowned lighthouse that kept burning after the sea withdrew. During [[file:13]] the [[file:11]] moved its choir loft into the lamp room. It overlooks [[file:6]] and the flats beyond.',
    ],
    [
        8,
        'The Undertide Archive',
        3,
        'location',
        'Vaults beneath the old seawall where [[file:3]] shelves what the tide returns: ledgers, keels, a bell clapper from [[The Drowned Abbey]]. The archive’s oldest shelf dates from [[file:13]], and the [[file:16]] was found in its lowest vault.',
    ],
    [
        9,
        'Greywater Fens',
        3,
        'location',
        'Salt marsh north of the cliffs. Reed-cutters, eel traps, and a causeway that only appears at the lowest ebb. Unfinished: who lives here, and why does nobody from the harbor go?',
    ],
    [
        10,
        'Tidewright Guild',
        4,
        'faction',
        'Surveyors, pilots, and chartmakers who decide where it is safe to build in [[file:6]]. [[file:2]] is their best cartographer. The guild co-signed [[file:14]] and has never stopped arguing about it.',
    ],
    [
        11,
        'Choir of Low Tides',
        4,
        'faction',
        'An order that sings the tide in and out from [[file:7]]. [[file:3]] keeps their records. They claim [[file:13]] ended because they found the right note, which they call [[The Ninth Bell]].',
    ],
    [
        12,
        'The Ninefold Bank',
        4,
        'faction',
        'A lender with nine founding houses and one ledger. Holds the harbor debts of [[file:6]] and sends [[file:5]] to collect. Every loan is recorded in the [[Ledger of Debts]].',
    ],
    [
        13,
        'The Long Ebb',
        5,
        'lore',
        'Seven years when the sea withdrew from the coast and did not return. Ships sat on dry sand; towns walked out onto the seabed and built there. The [[file:11]] date the calendar from its end, and [[file:8]] keeps what was found on the exposed floor.',
    ],
    [
        14,
        'The Lantern Accord',
        5,
        'lore',
        'The treaty that rebuilt [[file:6]] after the water came back. The [[file:10]] got the right to survey, [[file:12]] got the debts, and [[file:4]] got a fourth clause she still reads aloud at every harbor meeting.',
    ],
    [
        15,
        'Tide-Reckoning',
        5,
        'lore',
        'The coastal calendar counts years from the end of [[file:13]] and months by spring tides. Dates written “ebb +12” mean twelve years after the water returned.',
    ],
    [
        16,
        'Saltglass Astrolabe',
        6,
        'item',
        'A brass astrolabe with a lens of fused sea-salt, recovered from [[file:8]]. Its rete shows the tides instead of the stars. [[file:2]] uses it to predict which shoals the next ebb will uncover. Made before [[file:13]], by no maker anyone can name.',
    ],
    [
        17,
        'The Brass Psalter',
        6,
        'item',
        'A hymnal with hinged brass pages, each etched with a tide table. Origin unknown. Possibly a sister object to something else in the archive.',
    ],
    [
        18,
        'Session 4 — The Toll at Caddow',
        7,
        null,
        'The party reached [[file:6]] at dusk and found the harbor closed by order of [[file:5]]. [[file:2]] traded a chart for passage on [[Captain Oduya]]’s boat. Loose thread: who tipped off the bank?',
    ],
];

const files: LoomFile[] = seedFiles.map(([id, name, folderId, template, content], index) => ({
    id,
    slug: name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, ''),
    name,
    folderId,
    content,
    isScratchpad: id === 1,
    template: template === null ? null : templateBySlug(template),
    updatedAt: new Date(Date.UTC(2026, 11, 20, 9, index * 7)).toISOString(),
}));

export const lanternCoastSeed: WorldLoomSeed = {
    world: {
        id: 1,
        slug: 'the-lantern-coast',
        name: 'The Lantern Coast',
        description: 'A coastline that lost its sea for seven years and is still paying for its return.',
    },
    folders,
    templates,
    files,
};
