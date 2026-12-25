# Exploration: Studio landing page

The "modern software" alternative to the open-book hero on `landing/book-hero`. It uses the v3 Studio palette Joel picked on Dec 12 (Blood 500 `#5C1E27`, Jet 500 `#13181B`, Parchment 500 `#F8F7F2`, Dutch Mediaeval Pro headings, Geist body, Day surface) and builds a full landing page around the Gatefold full-bleed hero, following the Inspora notes.

| Day hero | Night hero |
| --- | --- |
| ![Day hero](screenshots/landing-studio/desktop-day-hero.png) | ![Night hero](screenshots/landing-studio/desktop-night-hero.png) |
| ![Workspace preview, Day](screenshots/landing-studio/desktop-day-below.png) | ![Workspace preview, Night](screenshots/landing-studio/desktop-night-below.png) |

![Mobile, Day](screenshots/landing-studio/mobile-day.png)

## How to view it

- Branch `explore/landing-studio`. The page replaces `/` and is also served at `/explore/landing-studio` (route `explore.landing-studio`).
- Run `pnpm run build` and `php artisan serve` (or `composer run dev`), then open either URL. Switch between Day and Night with the control in the nav.

## What was built

The page lives in `resources/js/components/studio/`, with its styles scoped to a `.studio` wrapper in `studio.css`, so `resources/css/app.css` is untouched.

1. **Navigation.** Wordmark, Workspace / Features / Library / Pricing, a Day/Night segmented control, Log in, and a Blood "Get started" button. It sits transparent over the hero and becomes a solid surface with a 1px hairline once the page scrolls. An `IntersectionObserver` on a sentinel drives the change, with no scroll listeners. Below `lg` the links move into a sheet.
2. **Multi-setting hero.** All four paintings are stacked and crossfade (1.1s, opacity only). The headline "A home for your world." sits in the empty upper-left sky of every plate, on a wash of the page surface that guarantees contrast whichever plate is showing. The lower edge is a solid bar that does not depend on the painting. It holds a folio and coordinate caption ("Pl. III / IV · Mill Valley · Pastoral Basin · 45°58′N · 07°39′E"), previous and next buttons, an opt-in **Play tour** toggle, and a tablist of the four Worlds with thumbnails.
   - Arrow keys, Home and End move between tabs with a roving tabindex.
   - The tour is **off by default**. It advances every 7s with a thin Blood progress line, pauses while the hero is off screen, and never touches scrolling.
   - Night dims the plates (`brightness .58`) and swaps the wash to Jet, which gives a moody nocturne without separate artwork.
   - Below `lg` the hero stacks: the headline on plain surface, then a full-bleed painting band, then the switcher. Painted text over a castle on a 390px screen was not legible.
3. **01 · Workspace preview.** A working model of v1. It has a World tree with three Folders of typed Files and the default Images folder, a static TipTap-style toolbar, prose with clickable Wiki-links that open the linked File (and expand its Folder), an inline image, a "Saved" autosave cue, and a Scratchpad toggle. The Scratchpad is a third column on desktop and an overlay on smaller screens, and its note is editable.
4. **02 · Shipped in v1.** Four hairline cards, each marked "Shipped": Structured Worlds & Folders (with the Dashboard), the autosaving TipTap editor, optional Templates & inline images, and Wiki-links by File ID with the Scratchpad.
5. **03 · Built for long-form worlds.** A monochrome drafting diagram on a hairline grid: a compass ring with ticks, a hexagon of World concepts, and one Blood triangle joining Folders, Files and Images as the structure. Next to it are four facts drawn from the ADRs: links by ID, Files as database rows, slug redirects after renames, and optional typing. Below sits an **On the horizon** strip: Backlinks view, Maps and Timelines marked *In progress*, and Desktop app marked *Planned*.
6. **04 · Day & Night.** The same Character File card rendered on both surfaces side by side, with swatches and a type specimen. Then a closing CTA ("Begin with one World.") and a plain SaaS footer.

Reduced motion turns the crossfade into a cut and removes the intro and file-switch fades. The tour still works if someone asks for it.

## Studio vs. the open book

I compared against `landing/book-hero` by reading its code and commit history, not by running both side by side, so treat the feel of the open book as second-hand.

| | Studio (this branch) | Open book (`landing/book-hero`) |
| --- | --- | --- |
| First impression | Software company with taste. The painting is the backdrop, the product is the subject. | An object: you are holding a grimoire. Memorable and singular. |
| Hero mechanics | Crossfade plus a tablist. Around 250 lines, no canvas, no physics. | Page curl with drag, swipe and click, plus a watercolor wash that follows the pointer. Around 1,000 lines across `use-book-pages`, `page-fold` and `use-watercolor`. |
| Motion | Opt-in only (Play tour). Nothing moves on its own. | Rich, tactile and interaction-driven. The resting page corner invites a turn. |
| Legibility | Surface wash plus a solid control bar, so it holds on every plate and in both themes. | Text lives on the page spread, so legibility comes from the book itself. |
| Product clarity | High: the workspace sits right after the fold and the copy names real features. | Lower in the hero. The metaphor carries the brand and the product arrives later. |
| Ornament | None. Geometry and hairlines only. | Vines, ribbon bookmark, engraved marks. |
| Mobile | Stacks cleanly. The plate becomes a band. | A two-page spread on a phone is a harder layout problem. |
| Risk | Can read as "nice SaaS template" if the paintings and serif are not doing their work. | Leans toward the RPG-parchment territory Joel wants to leave behind. Heavy to maintain. |

**What to steal from the open book:** the folio language (Roman numerals and the plate idea already came across), the moment of delight when you turn to a new World, and the bookmark as a quiet "skip ahead" affordance. A small, opt-in page-turn could replace the crossfade on desktop only.

**What the open book could steal from Studio:** the solid lower control bar, which keeps controls crisp whatever the painting does; opt-in motion; and the interactive workspace with its honest "Shipped" and "On the horizon" split.

## Strongest ideas

- **Controls never sit on the painting.** The switcher is a solid bar, so it reads the same on every plate and in both themes. That is the Inspora rule made literal.
- **The workspace preview is the pitch.** Following a Wiki-link in the preview shows what makes Grimoire different faster than any feature copy.
- **Honesty as a design element.** "Shipped" check marks and a dashed "On the horizon" strip make the roadmap a trust signal instead of a liability.
- **Night for free.** Dimming the watercolours gives a convincing night edition with no extra artwork.

## Weak spots and tradeoffs

- **The paintings are light.** Inspora's "use the darkest part of the painting for controls" does not apply to watercolours on paper, so the bar is a solid surface instead. It works, but it is less dramatic than controls floating over dark paint.
- **The hero images are 1280×720.** At 1440px and wider they are upscaled slightly. Watercolour hides it, but 2560px exports would sharpen the first impression.
- **Mobile loses the full-screen hero.** The stacked layout is the honest fix for legibility, but the first phone screen is mostly text.
- **Horizon statuses are my best guess.** The repo does not record whether Maps, Timelines or Backlinks are in active development. I followed the brief and marked them *In progress*, and marked Desktop app *Planned* because the maybeboard lists it only as a possible future feature. Please correct these before anything ships.
- **The editor is a static model, not real TipTap.** That keeps the bundle small and the demo predictable, but nobody can type into the prose.
- **The diagram labels are SVG text,** so they scale down to around 7px on a phone. They are readable, but small.
- `AGENTS.md` asks for stock shadcn and a minimal landing page while the product is incomplete. This exploration deliberately goes past that so Joel can judge the direction. The styles are scoped so it can be dropped without side effects.

## Suggested next steps

1. Open both branches side by side at 1440px and 390px and pick a hero mechanic. The sections below the fold are close to interchangeable between the two.
2. Export the four plates at 2560px, add `srcset`, and consider a fifth World.
3. If Studio wins, promote the `--s-*` tokens into `app.css` as the real v3 theme and retire the shader background layout.
4. Confirm the horizon statuses and the hero copy with Joel.
5. Consider driving the workspace preview's World from the hero selection, so choosing The Three Isles shows its Files.
