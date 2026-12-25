# Workspace Studio Shell

A rethought workspace for writing inside a World: one calm writing column, with every World tool one keystroke away and none of them in the way. You can try it without logging in at **`/explore/workspace`**.

The authenticated World page today is the Laravel starter kit's app sidebar with a World header, a File tree, and a form-style editor beside it. That layout works, but it is built for a dashboard, not for writing. Joel wants Grimoire to replace Obsidian in his De Interregnis loop. To do that, the place where Files get written has to feel at least as fast and quiet as Obsidian, and more World-aware. This page covers what the exploration contains, why its layout fits Grimoire's vocabulary, where it beats both Obsidian and the current shell, what is weak, and how it could replace `worlds/show`.

![Day: Caer Lunet open, World Explorer on the left, Context Inspector on the right](screenshots/workspace-shell/desktop-day.png)

## Five surfaces, one job each

| Surface | Job | Keyboard |
| --- | --- | --- |
| Top Studio Bar | Where am I (World / Folder / File), what is this File (Template badge), and the shell toggles | `Ctrl/⌘ K`, `Ctrl/⌘ J`, `Ctrl/⌘ .` |
| World Explorer (left rail) | Find and organize: Folder tree, instant filter, Template filter chips, new File / Folder | `/` focuses the filter, arrows walk the tree |
| Writing Canvas (center) | Write: 70ch measure, Dutch Mediaeval title, Geist body, live `[[Wiki-link]]` chips, image blocks, autosave status | `Enter` in the title jumps to the body; `[[` links a File |
| Context Inspector (right rail) | Understand this File: Template, word count, last edited, outgoing links, incoming references | |
| Scratchpad drawer | Capture without leaving: the World's one Scratchpad slides over the canvas | `Ctrl/⌘ J`, `Esc` returns to the caret |

A Quick Switcher sits over all five. It is a Base UI Dialog that fuzzy-searches Files, Folders, Templates, and a few shell actions, and you drive it with the arrow keys and Enter.

![Night: the same shell with Day and Night exchanging Parchment and Jet](screenshots/workspace-shell/desktop-night.png)

## The layout follows the vocabulary

Every surface maps to one CONTEXT.md term, so the UI teaches the domain:

- **The World is the frame, not a page.** It lives in the top bar as a switcher, because you switch Worlds rarely and the World should never take room from the File. The current shell spends a full header row on the World name and its Edit and Delete buttons.
- **Folders and Files share one tree, and Templates mark it without taking it over.** Each Template gets a hairline glyph drawn on a 16-unit grid (circumpunct for Character, triangle on a ground line for Location, diamond with a horizon for Faction, and so on). The tree reads as an architect's legend instead of a column of identical document icons. Templates stay optional: untyped Files get a quiet dot, and "No Template" is a first-class menu choice.
- **The Scratchpad is a place you visit, not a File you open.** It is pinned above the tree and bound to `Ctrl/⌘ J`. It opens as a non-modal slide-over that stays mounted, so the File underneath keeps its scroll position and selection. `Esc` puts the caret back where you were writing. On wide screens the canvas re-centers beside the drawer instead of sliding under it.
- **A Wiki-link is a citation, so it looks like one.** Chips show faint `[[ ]]` brackets in Blood and click through to the target File. The Inspector lists the same links as a table of contents for the File's connections.

![Focus Mode with the Scratchpad open: rails gone, canvas re-centred beside the drawer](screenshots/workspace-shell/focus-mode-and-scratchpad.png)

## Where it beats Obsidian and the starter kit

**Against Obsidian**, the shell keeps what Joel relies on: a fast tree, `[[` linking, a quick switcher, a distraction-free mode, and backlinks next to the text. It adds what Obsidian can't know:

- Templates are first-class types. You can filter the whole tree to "only Factions" with one chip, or from `Ctrl/⌘ K` by typing "fac". Obsidian needs Dataview or tags for that.
- Wiki-links are stored by File id (`[[file:123]]`), so renaming a File rewrites every chip that points at it. The demo shows this live: rename "Caer Lunet" and its chips in other Files follow.
- The one Scratchpad per World is built into the shell. In Obsidian it is a daily-note or inbox convention you have to maintain yourself.
- There is no plugin chrome, ribbon, or settings sprawl. The shell has five surfaces and nothing else.

**Against the current Laravel starter-kit shell**, the change is mostly what the shell takes away:

- The app sidebar (Dashboard, Worlds, account) leaves the writing view. World navigation moves into the top bar, so the File gets the full width.
- The editor drops its form chrome: no bordered box, no always-on toolbar. Markdown shortcuts and `[[` do the work, and the title is the page heading instead of a "File name" input.
- Autosave status, Template, and breadcrumb move into consistent places instead of a form footer.

![Ctrl/⌘ K: fuzzy search across the World, with matched letters in Blood](screenshots/workspace-shell/quick-switcher.png)

## How it is built

The shell lives in `resources/js/components/workspace-v3/`. `WorkspaceStudio` takes `worlds`, `activeWorldId`, `activeFileId`, `templates`, `saveStatus`, and an `actions` object. Its only internal state is presentation: which rails are open, Focus Mode, filters, and the Scratchpad and switcher. The caller owns the data and persists every change through `actions`, so the same shell can run on demo memory or Inertia props. Each surface is its own file and reads shared state through one `useStudio()` context.

- The canvas uses the production editor's own stack: TipTap 3, Markdown storage, and the existing `createWikiLinkExtension`, imported from `pages/worlds/wiki-link-extension.ts`. Only the chrome is new.
- The v3 palette is scoped to `--st-*` custom properties in `studio.css` (Blood `#5C1E27`, Jet `#13181B`, Parchment `#F8F7F2`), so `app.css` and the rest of the app are untouched. Night lifts Blood to a lighter tint for text and lines only, because Blood 500 on Jet fails contrast.
- Menus and tooltips reuse the existing shadcn Base UI components. The switcher uses the `@base-ui/react` Dialog directly, so it can carry its own studio styling.
- The demo page `pages/explore/workspace.tsx` holds two sample Worlds in memory: *The Saltglass Reach* (15 interlinked Files across Locations, Characters, Factions, Lore, and Items, plus a Scratchpad and an image block) and *Hollow Meridian* (3 Files), for World switching. Nothing is sent to the server. The top bar says "Demo", and the saved state means saved in this tab.

![Phone (Day): the rails become overlays and the canvas keeps the full width](screenshots/workspace-shell/mobile-day.png)

## Honest weak spots

- **Two Templates in the demo don't exist yet.** Grimoire seeds World, Character, and Location. The demo's Faction, Lore, and Item Templates are labeled "Demo" in the Template menu and the Inspector. Shipping them means adding rows to `TemplateSeeder`.
- **Incoming references are a preview.** The backlinks view is unshipped, so the panel is labeled "Preview" and computed in the browser. In production, `file_links` already indexes `target_file_id`, so an `incomingWikiLinks()` relation could back it without new schema.
- **Some actions are deferred.** File move, delete, and rename-from-tree, drag and drop, and creating a World have no UI in the demo. The shell needs a context menu on tree rows before it can fully replace `worlds/show`.
- **The image is a static block.** The canvas shows Markdown images but has no upload button. Production's toolbar upload would need a calmer home, such as a `/` command or a drop target.
- **The demo hit an editor bug that production also has.** In the production `FileContentEditor`, `Image` is configured `inline: true`. A Markdown image on its own line then parses to a top-level `image` node, which leaves the document invalid. I reproduced this locally in the authenticated editor: a File whose stored content is `Intro\n\n![Plan](…)\n\nAfter` loads as `paragraph, image, paragraph`, and `doc.check()` fails. When that document also ends in a list or heading, every keystroke throws `Called contentMatchAt on a node with invalid content`, because TipTap's trailing-node plugin can't append a paragraph. The demo canvas uses `inline: false` to avoid it. Production probably wants the same change, or a parse rule that wraps standalone images in a paragraph.
- **Some shortcuts collide with browsers.** `Ctrl/⌘ J` overrides the browser's Downloads shortcut while the page has focus, and Firefox reserves a few combinations. The bindings are easy to change, but they should be decided once, app-wide.
- **The fuzzy matcher is deliberately simple.** It prefers contiguous and word-start matches and rejects scattered letters ("undert" no longer finds "Founding of Caer Lunet"). It is greedy, though, so some acronym-style queries miss.

## Swapping it into `worlds/show`

1. Make `WorldController@show` and `FileController@show` also pass `worlds` (id, slug, name, file count) for the switcher. Include file `content` for the active File only.
2. Back the Inspector's incoming list with a server prop built from `file_links` (target = active File) instead of scanning bodies in the browser.
3. In `pages/worlds/show.tsx`, render `WorkspaceStudio` without `AppLayout`, and map `actions` onto the existing routes:
   - `openFile` → `router.visit(route('worlds.files.show', …))`
   - `changeFileContent` and `renameFile` → the debounced PATCH that `FileEditor` already uses
   - `changeFileTemplate` → `worlds.files.template.update`
   - `createFile` and `createFolder` → `worlds.files.store` and `worlds.folders.store`
   - `selectWorld` → `worlds.show`
   - the Scratchpad → its File's update route
4. Map File ids to `worlds.files.show` URLs instead of `#file-<id>` in `writing-canvas.tsx`, and pass `brokenWikiLinkTargetIds` through to the extension.
5. Move `wiki-link-extension.ts` from `pages/worlds/` to `lib/`, since a component now imports it.

## Next steps

1. Ask Joel to try `/explore/workspace` for a writing session and note the first three things he reaches for that are missing (likely the tree context menu, image upload, and moving Files).
2. Fix the inline-image document bug in `FileContentEditor`. It is independent of this shell.
3. Decide the app-wide shortcut map, then swap the shell into `worlds/show` behind a flag and keep the current page as a fallback until the deferred actions land.
