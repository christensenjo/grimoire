# World Loom: Constellation Atlas and Scratchpad-to-File loop

World Loom is a prototype of one signature loop for Grimoire. You see your World as a precise architectural diagram, notice what is missing, and write it into existence without leaving the diagram. It combines a **Constellation Atlas** of Files and Wiki-links, a **Peek Pane**, **Unwritten Mentions** that become real Files in one click, and **Scratchpad Triage**, which promotes a raw note into a linked File and draws its links live.

It is an exploration on the `explore/world-loom` branch. Nothing is saved; the page runs on a seeded sample World entirely in the browser.

![Constellation Atlas, Day](screenshots/world-loom/desktop-day-atlas.png)

## How to view it

The page is public at **`/explore/world-loom`** (route name `explore.world-loom`), with no login required.

```bash
composer install && pnpm install
cp -n .env.example .env && php artisan key:generate
touch database/database.sqlite && php artisan migrate
pnpm run build
php artisan serve   # then open http://127.0.0.1:8000/explore/world-loom
```

Things to try:

- Click any mark in the atlas. Its Wiki-links turn Blood and the Peek Pane opens the File, with clickable links in the prose.
- Click a dashed mark, such as *The Drowned Abbey*. Pick a Template and press **Create**. The mark becomes a real File and the Files that mentioned it now link to it.
- Open **Scratchpad Triage**, open the first fragment (*Captain Oduya*), pick **Character**, and press **Promote to File**. Before you promote, the atlas lights the Files the new one will link to. Afterwards the new File appears with its links drawn in, and the Unwritten Mention it resolves disappears.
- Toggle **Highlight Orphans** (Files with no links in either direction) and filter by Template.
- Switch **Day/Night** in the top right.

## What was built

| Piece | What it does |
| --- | --- |
| Constellation Atlas | An SVG astrolabe. Each Template owns a 60° sector, and each File sits on a ring by how many Files it connects to: hubs at ring I, sparse Files at ring III. Unwritten Mentions sit on a dashed outer ring near the Files that mention them. Fine monochrome hairlines, degree ticks, sector names set on the rim, and a squared-circle seal at the center. |
| Template glyphs | Character ◉, Location ⊟, Faction △, Lore ◎, Item ◈, Untyped ⌖, Unwritten (dashed circle). Shape carries the type, never color. |
| Peek Pane | Dutch Mediaeval title, a Template badge, the Folder path, and the File's prose with live Wiki-links and an LTC Goudy illuminated initial. Below that: "Links to", "Linked from", and that File's Unwritten Mentions. |
| Unwritten Mentions | `[[Name]]` written in prose for a File that does not exist yet. The ghost Peek quotes each sentence that mentions it and offers **Create File** with a Template and a suggested Folder. |
| Scratchpad Triage | Each paragraph of the World's Scratchpad is a fragment. A fragment suggests a File name (from a "Name — …" lead), lets you pick a Template and Folder, detects mentions of existing Files and offers each as a Wiki-link, previews the result, and promotes it. |
| Filters | Template chips with counts, **Highlight Orphans**, and **Unwritten Mentions**. |

![Peek Pane with Wiki-links and an Unwritten Mention](screenshots/world-loom/peek-and-ghost-links.png)

![Creating a File from an Unwritten Mention](screenshots/world-loom/ghost-create.png)

![Promoting a Scratchpad fragment, with mentions detected and previewed in the atlas](screenshots/world-loom/scratchpad-promote.png)

![After promotion: the new File and its links in the atlas](screenshots/world-loom/scratchpad-promoted.png)

![Constellation Atlas, Night](screenshots/world-loom/desktop-night-atlas.png)

| Mobile, Day | Mobile, Night |
| --- | --- |
| ![Mobile Day](screenshots/world-loom/mobile-day.png) | ![Mobile Night](screenshots/world-loom/mobile-night.png) |

## Why this loop sets Grimoire apart from Obsidian

Obsidian is excellent and general purpose, so this has to be specific about the difference. Obsidian already has a graph view, unresolved links, and an "unlinked mentions" list per note. World Loom's advantage comes from three things Grimoire knows that Obsidian does not.

**Grimoire knows what each File is.** Templates give Files a type, so the atlas can give every type its own territory. Obsidian's graph is a force-directed cloud that looks different every time it settles; here the same World always draws the same plate. You learn where Characters live and where your sparse Lore sits, the way you learn a map.

**Links are stored by File id, so creating and renaming are safe.** An Unwritten Mention resolves into `[[file:42]]` the moment its File exists, and every mention across the World is rewritten at once. Later renames never touch other Files. In Obsidian a link is a filename, so a rename rewrites text across the vault.

**Writing the World and seeing the World are one loop.** In Obsidian, capture (a daily note or inbox) and the graph are separate places. Here the Scratchpad, the place for spur-of-the-moment notes, sits next to the atlas. Promoting a note shows where it will land before you commit and draws its links after. The Unwritten ring turns "things I have named but not written" into a visible to-do list for a worldbuilder.

## How it maps to Grimoire's existing schema

The TypeScript types in `resources/js/components/world-loom/types.ts` mirror the arrays the models already send to Inertia (`World::toInertiaArray`, `Folder::toInertiaArray`, `File::toInertiaArray`, `Template::toInertiaArray`). The seed in `seed.ts` uses exactly that shape, with File content stored as markdown containing `[[file:<id>]]` tokens, the format the TipTap wiki-link extension writes today.

| Atlas concept | Today's schema | What wiring it needs |
| --- | --- | --- |
| Marks | `files` rows (`world_id`, `folder_id`, `template_id`) | Nothing new. `File::toTreeArray()` already returns id, name, folder, and Template. |
| Edges | `file_links` (`source_file_id`, `target_file_id`), written by `SyncFileLinks` | Send the World's link pairs as a prop. `deriveWikiLinks` mirrors `SyncFileLinks` and `ExtractWikiLinkIds`: no self-links and no missing targets. |
| Sectors | `templates.slug` | **Only `world`, `character`, and `location` are seeded.** Faction, Lore, and Item need `TemplateSeeder` rows and bodies; the prototype labels them "Planned". |
| Orphans | Files with no `file_links` row in either direction | One query, or derive client-side from the link pairs. |
| "Linked from" | `file_links.target_file_id` (already indexed) | This is the backlinks view, which `CONTEXT.md` lists as a later feature. The prototype marks it "Backlinks · Planned". |
| Unwritten Mentions | Not stored today | **Proposal:** allow a plain `[[Name]]` token in content. `ExtractWikiLinkIds` already ignores it (its regex requires `file:`). Add a "Create *Name*" item to the editor's `[[` suggestion menu, and a `ResolveUnwrittenMentions` Action that, when a File is created, rewrites matching `[[Name]]` tokens in the World's Files to `[[file:<id>]]` and re-runs `SyncFileLinks` for each. |
| Scratchpad fragments | The World's `is_scratchpad` File content | Treat blank-line-separated paragraphs as fragments. Promotion is one transaction: `CreateFile` with the linked body, then `UpdateFile` on the Scratchpad without that paragraph. |

A real page needs one Action, for example `BuildWorldAtlasProps`, that returns the World, its Folders, Templates, tree Files, and link pairs, plus each File's Unwritten Mention names. To avoid sending every File's content, `SyncFileLinks` could record the `[[Name]]` tokens it sees in a small `unwritten_mentions` table while it already parses content. The client code would not change: `WorldLoomProvider` takes a `WorldLoomSeed` either way.

## Design decisions tied to the Studio direction

- **An architect's astrolabe, not physics.** Sectors, rings, a degree scale, and a squared-circle seal at the center make "an alchemist's diagram redrawn by an architect" literal without fake parchment or RPG ornament. Layout is a pure function of the data, so nothing bounces.
- **Labels behave like a technical drawing.** A small greedy placer tries four positions for each label and takes the first that clears every mark, the seal, and earlier labels. Labels knock out the hairlines behind them. Each sector reads as a short spiral from rim to hub, so Files on different rings never share a label line.
- **Blood means "this is what you touched".** Blood #5C1E27 appears only on the selection, its links, pressed controls, and primary actions. In Night, Blood is too dark to read as a hairline on Jet #13181B, so lines and text use a lifted Blood tint (#C98490) while fills and buttons keep true Blood.
- **Typography.** Dutch Mediaeval for titles and Unwritten names (italic signals "not yet written"), Geist 400/500 for prose and controls, and LTC Goudy only for the World's initial and each File's illuminated first letter, through the existing `Lombardic` component.
- **Scoped palette.** The Day/Night tokens live in `world-loom.css` under `.world-loom`, following the house rule not to edit `app.css` for exploratory polish. Controls reuse the shadcn/Base UI `Toggle`, `ToggleGroup`, `Tabs`, `Checkbox`, `Input`, `NativeSelect`, and `Button`.
- **Honest copy.** A "Prototype · Not shipped · Sample World" chip, "planned" tags on Faction, Lore, and Item, "Backlinks · Planned" on "Linked from", and a footer that names every proposal.

## Strongest ideas

1. **Unwritten Mentions as a first-class ring.** A worldbuilder's real backlog is the names they dropped into prose. Making them visible and one click from existence is the most Grimoire-specific idea here, and it needs no schema migration.
2. **Preview before promotion.** While a fragment is open, the atlas lights the Files it will link to, including Files whose Unwritten Mention it resolves. You see the consequence before you commit.
3. **Deterministic, typed layout.** The same World always draws the same plate, so spatial memory works.

## Weak spots and tradeoffs

- **Scale.** Angular slots per sector work well up to roughly 15 Files per sector. A World with 300 Characters needs zoom and pan, clustering by Folder, or a sector that pages. None of that is built.
- **Positions shift when degrees change.** Creating a File can move a neighbor to another ring. Marks jump instead of gliding; edges are drawn as paths, so smooth motion would need FLIP-style animation of the whole plate.
- **Mention detection is exact-name.** It matches full names, with or without a leading "The", on word boundaries. "Ilse" does not match "Ilse Varrow", and there are no aliases. Aliases would be a natural Template field.
- **The label placer is greedy.** It is deterministic and cheap but can still overlap in dense corners, especially after Files are added at runtime. Mobile shows only highlighted labels for this reason.
- **Fragment boundaries are guessed.** Paragraph equals fragment matches how people jot notes, but a long Scratchpad entry with several paragraphs would split.
- **Night accent.** Night draws selection lines in a lifted tint rather than exact Blood #5C1E27. This keeps contrast, but it is a second accent value the system would have to own.
- **Keyboard order.** Marks are focusable buttons with labels, but Tab moves in data order, not spatial order, and there is no arrow-key navigation around the dial yet.
- **No persistence.** Every create and promote lives in React state, and a reload resets the World.

## Suggested next steps

1. Decide whether `[[Name]]` Unwritten Mentions belong in the editor, then add the suggestion-menu item and `ResolveUnwrittenMentions` with Pest coverage.
2. Seed Faction, Lore, and Item Templates if the sector model holds up with real Worlds.
3. Build `BuildWorldAtlasProps` and mount the atlas on the World page behind a toggle; try it with Joel's own Worlds to find the real density limits.
4. Wire Scratchpad promotion to `CreateFile` + `UpdateFile` in one transaction.
5. Add zoom/pan and arrow-key navigation before Worlds grow past a few dozen Files per Template.

## Code map

| File | Role |
| --- | --- |
| `routes/web.php` | Public `explore.world-loom` route |
| `resources/js/pages/explore/world-loom.tsx` | Inertia page; passes the seed |
| `resources/js/components/world-loom/types.ts` | Types mirroring the Laravel models' Inertia arrays |
| `resources/js/components/world-loom/seed.ts` | *The Lantern Coast*: 17 Files, 6 Folders, a five-fragment Scratchpad |
| `resources/js/components/world-loom/wiki-links.ts` | Link extraction, Unwritten Mentions, mention detection, fragment helpers |
| `resources/js/components/world-loom/layout.ts` | Astrolabe layout and label placement |
| `resources/js/components/world-loom/world-loom-context.tsx` | State, actions, and derived graph |
| `resources/js/components/world-loom/atlas-canvas.tsx` | The SVG atlas |
| `resources/js/components/world-loom/peek-pane.tsx` | File and Unwritten Mention Peek |
| `resources/js/components/world-loom/scratchpad-triage.tsx` | Fragment list and promotion form |
| `resources/js/components/world-loom/wiki-links.test.ts` | Tests for mention detection, ghost resolution, and link derivation |
| `tests/Feature/WorldLoomExplorationTest.php` | Guests can open the page |
