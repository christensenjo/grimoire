# Exploration: v3 "Studio" design tokens and Base UI primitives

**Status:** exploration on `explore/design-system`, not wired into any shipped page.
**View it:** run the app and open [`/explore/design-system`](/explore/design-system). No login needed.

This branch restarts Grimoire's visual language from three colors: Blood `#5C1E27` for action, Jet `#13181B` for ink and Night surfaces, and Parchment `#F8F7F2` for paper and Day surfaces. It adds a scoped token layer, a set of accessible components built on `@base-ui/react`, and a public workbench page where every component can be tried in Day and Night with three heading fonts. Existing pages render exactly as before because nothing outside a `.gv3` element reads the new tokens.

![Desktop, Day](screenshots/design-system/desktop-day.png)

## What was built

| Piece | Where |
| --- | --- |
| Token layer | `resources/css/grimoire-v3.css` (imported by `app.css`, scoped to `.gv3`) |
| Theme scope and portal host | `resources/js/components/v3/theme.tsx` |
| Button, IconButton | `components/v3/button.tsx` |
| Input, Textarea | `components/v3/field.tsx` |
| Badge, TemplatePill, TemplateSigil | `components/v3/badge.tsx` |
| Surface, Card | `components/v3/surface.tsx` |
| Tabs | `components/v3/tabs.tsx` |
| Dialog | `components/v3/dialog.tsx` |
| Popover, Menu, Tooltip | `components/v3/popover.tsx`, `menu.tsx`, `tooltip.tsx` |
| Callout | `components/v3/callout.tsx` |
| FileTree, FileTreeRow | `components/v3/file-tree.tsx` |
| WikiLinkChip | `components/v3/wiki-link-chip.tsx` |
| CommandPalette, CommandRow, Kbd | `components/v3/command.tsx` |
| Workbench page | `resources/js/pages/explore/design-system.tsx` and `pages/explore/workbench/*` |
| Route and test | `routes/web.php` (`explore.design-system`), `tests/Feature/DesignSystemWorkbenchTest.php` |

The workbench has eleven sections. The first composes the primitives into the screen they exist for: a World's file tree beside an open File with Wiki-links, a broken link, and File menus. The rest cover palette, a live token and contrast table, typography, every control, overlays, and the worldbuilding primitives. A sticky bar switches Day and Night and the heading font (Dutch Mediaeval Pro, LTC Goudy Text Pro, Geist), and ⌘K or Ctrl K opens the command palette anywhere on the page.

## Token architecture

Tokens come in three tiers, and components only touch the last one.

1. **Raw scales** on `:root`: `--v3-blood-*`, `--v3-jet-*`, `--v3-parchment-*` (50 to 950), plus four status pigments with Day and Night variants. Each 500 step is the anchor hex exactly. The other steps are OKLCH lightness ramps around the anchor's hue and chroma, gamut-mapped to sRGB.
2. **Semantic tokens** on `.gv3[data-mode="day" | "night"]`: `--surface-canvas`, `--surface-panel`, `--surface-elevated`, `--surface-sunken`, `--ink-primary`, `--ink-secondary`, `--ink-muted`, `--border-hairline`, `--border-strong`, `--accent-blood`, `--accent-blood-hover`, `--accent-blood-subtle`, `--ring-focus`. Three more were needed in practice: `--accent-blood-ink` (Blood that is safe as text, which differs from the fill at Night), `--ink-on-accent`, and `--status-{success,warning,info,danger}` with `-subtle` and `-line` companions.
3. **Tailwind utilities** via `@theme inline`, all prefixed `v3-`: `bg-v3-canvas`, `text-v3-ink-muted`, `border-v3-hairline`, `bg-v3-accent`, `rounded-v3-sm`, `text-v3-small`, `font-v3-heading`, `shadow-v3-overlay`. The prefix avoids the legacy `blood`, `jet`, and `parchment` theme names that `app.css` still defines.

### Jet and Parchment split the value range between them

A naive ramp anchored at `#13181B` spends Jet 50 to 400 on near-white greys that duplicate Parchment and leaves no near-black steps for Night surfaces. So Jet holds only ink tones (50 is a slate grey, 950 is black) and Parchment holds only paper tones (50 is near-white, 950 is a warm stone). Day borrows Parchment's dark side for hairlines; Night borrows Jet's light side for surfaces. Together the two scales cover the full value range with no overlap.

| Role | Day | Night |
| --- | --- | --- |
| Canvas | Parchment 500 `#F8F7F2` | Jet 500 `#13181B` |
| Panel | Parchment 200 | Jet 400 |
| Elevated | Parchment 50 | Jet 300 |
| Sunken | Parchment 600 | Jet 600 |
| Ink primary / secondary / muted | Jet 500 / 200 / 100 | Parchment 500 / 800 / 900 |
| Hairline / strong border | Parchment 700 / Jet 50 | Jet 200 / Jet 50 |
| Blood fill / hover | Blood 500 / 600 | Blood 400 / 500 |
| Blood as text, focus ring | Blood 500, Blood 400 | Blood 300, Blood 300 |

Night lifts the Blood fill one step to 400 because Blood 500 on Jet 500 is only 2.4:1, which makes primary buttons hard to find. Parchment on Blood 400 is still 7.0:1.

### Contrast, measured from the stylesheet

The workbench table reads every token from two hidden `.gv3` probes with `getComputedStyle`, so it reports what the CSS ships rather than a copy. Every text pairing passes AA in both modes; most pass AAA. Hairlines are decorative by design (1.3:1 Day, 1.7:1 Night); `--border-strong` carries the WCAG 1.4.11 non-text contrast for inputs (3.7:1 Day, 4.6:1 Night).

| Pairing | Day | Night |
| --- | --- | --- |
| Ink primary on canvas | 16.67 | 16.67 |
| Ink secondary on canvas | 9.68 | 10.65 |
| Ink muted on panel | 6.25 | 6.66 |
| On-accent on Blood fill | 11.72 | 6.98 |
| Blood as text on canvas | 11.72 | 7.28 |
| Focus ring on canvas | 6.98 | 7.28 |
| Strong border on canvas | 3.66 | 4.56 |

### Typography, spacing, radius, elevation

- **Type:** Geist 400 for reading and 500 for controls; Dutch Mediaeval Pro for headings and long-form File bodies; LTC Goudy Text Pro only for single illuminated initials. The workbench's Goudy toggle shows why: as a running heading it is striking but tiring after two lines (see `desktop-night-goudy.png`). The scale is 15px body on a 1.2 ratio (12, 13, 15, 18, 21, 26, 34, 46, 64), with line heights snapped to 4px. Font stacks fall back to Georgia-class serifs instead of the legacy `ui-sans-serif` fallback, which turned every missing Typekit font into a sans.
- **Spacing:** `.gv3` resets `--spacing` to `0.25rem`. Legacy `app.css` sets `0.26rem`, which puts every padding and gap 4% off the 4px grid.
- **Radius:** 2px (`v3-xs`) for chips and inputs, 4px (`v3-sm`) for buttons, 6px (`v3-md`) for surfaces and popups. Nothing is pill-shaped except status dots.
- **Elevation:** surfaces separate by tone step and 1px hairline. The only shadow in v3 is `--overlay-shadow`, used by Dialog, Menu, Popover, preview cards, and the palette, because floating layers sit over arbitrary content and need it.

## Legacy tokens eliminated, and why

Nothing was deleted from `app.css` on this branch. The table records what v3 replaces and why, so a migration can remove them in one pass.

| Legacy token | Finding | v3 replacement |
| --- | --- | --- |
| `parchment-*` | Ten near-identical cream steps; no dark side for hairlines or Night ink. | Rebuilt `--v3-parchment-*` with 500 = `#F8F7F2`. |
| `scroll-*` | Another cream ramp (L 0.82 to 0.95) that overlaps Parchment. | Removed. Parchment 600 to 800 covers it. |
| `ghost-*` | A beige-grey ramp with no defined role. | Removed. Hairlines use Parchment 700. |
| `tome-*` and `leather-*` | The two scales have **identical values**. Brown has no role in the triad. | Removed. |
| `blood-*` | Legacy `blood-500` is `oklch(0.63 0.153 22.5)`, a bright red, not `#5C1E27`. | Rebuilt `--v3-blood-*` with 500 = `#5C1E27`. |
| `magic-*` and `armor-*` | **Identical values**, and both are saturated reds that compete with Blood. | Removed. Errors use the low-chroma Cinnabar pigment. |
| `fortress-*` | A blue scale with no role. | Removed. Lapis covers info states. |
| `jet-*` | Legacy `jet-500` is `oklch(0.554 0.043 219)`, a mid slate, not `#13181B`. | Rebuilt `--v3-jet-*` with 500 = `#13181B`. |
| shadcn `--primary`, `--secondary`, `--accent`, `--muted`, `--card`, `--popover`, `--sidebar-*` | Twenty-plus overlapping names; `--primary` is Jet while `--secondary` flips to Blood in dark mode. | Thirteen role-named semantic tokens. |
| `--chart-1` to `--chart-5` | No charts ship. | Removed until a chart needs them. |
| `--shadow-2xs` to `--shadow-2xl` | Eight levels, all variations of one blurry drop shadow. | One `--overlay-shadow`. |
| `--radius: 0.475rem` with `calc()` offsets | Produces 3.6px, 5.6px, 7.6px. | 2, 4, 6px. |
| `--spacing: 0.26rem` | Breaks the 4px grid. | 0.25rem inside `.gv3`. |
| `.dark { --destructive-foreground: #fffff }` | Five-digit hex, so the declaration is invalid and silently ignored. | `--ink-on-accent`, `--status-danger`. |

## How the Base UI primitives map to other stacks

Each v3 component has the same shape: a headless Base UI part supplies behavior and ARIA, and token utility classes supply the look. That is the same shape as shadcn/ui's Base UI flavor, which is also what Vercel's v0 and AI Elements build on, so components from that ecosystem can be restyled to v3 by swapping their class strings for `v3-*` utilities without rewriting behavior.

None of the primitives import from `@inertiajs/react` or know about Laravel. They take plain props (names, hrefs, Template kinds, callbacks). That matters for a future Rust or Go backend: Inertia's protocol is server-agnostic and community server adapters exist for both languages, so the React page layer and these components would move over unchanged. Only the app layer touches Inertia, for example by rendering a WikiLinkChip trigger as `render={<Link href={...} />}` so navigation stays client-side.

| v3 primitive | Base UI parts | Behavior it gets for free |
| --- | --- | --- |
| Button, IconButton | `Button` | `focusableWhenDisabled` keeps focus during loading; label swaps via `aria-labelledby`. |
| Input, Textarea | `Field.Root/Label/Control/Description/Error` | Label, hint, and error wired with ids; `data-invalid` styling. |
| Tabs | `Tabs.Root/List/Tab/Indicator/Panel` | Arrow-key roving focus; `--active-tab-left/width` drive the Blood rule. |
| Dialog | `Dialog.*` | Focus trap and restore, Escape, outside press, labelled by Title. |
| Menu | `Menu.*` | Typeahead, arrow keys, `data-highlighted`, submenu-ready. |
| Popover, Tooltip | `Popover.*`, `Tooltip.*` | Floating UI positioning, collision handling, delay groups. |
| WikiLinkChip | `PreviewCard.*` | Hover and focus preview with open and close delays; the link still navigates. |
| CommandPalette, CommandRow | `Dialog` + `Autocomplete` (inline) | Filtering, `aria-activedescendant` highlight, Enter to run. |
| FileTree, FileTreeRow | none (Base UI has no tree) | Hand-written flat ARIA tree: arrows, Home, End, Left and Right expand and collapse. |

Popups portal into a host element inside the `.gv3` scope (`V3Root` provides it through context), so Dialogs and Menus follow the Day / Night toggle instead of falling back to the body's legacy theme.

## Strongest ideas

- **Two scales that divide the value range.** Jet and Parchment stop competing for the middle and each owns one end, which makes Day and Night a clean role swap.
- **Template sigils instead of Template colors.** Each Template gets a 12px hairline diagram (quartered circle for World, triangle for Character, crossed square for Location). A tree full of typed Files stays calm, and the sigils carry the "alchemist's diagram redrawn by an architect" idea without textures or RPG tropes.
- **Honest states built into the components.** Faction, Lore, and Item are not seeded Templates, so their pills render dashed with "Planned". Backlinks appears as a disabled tab marked Planned. Broken Wiki-links get their own dashed Cinnabar state, matching the shipped `brokenWikiLinkTargetIds`.
- **A contrast table that cannot drift.** It reads computed values from the stylesheet itself.
- **One accent mark.** The 2px Blood rule shows up as the selected tree row bar, the highlighted menu and palette row, the tab indicator, and the eyebrow rule, so "active" looks the same everywhere.

## Weak spots and tradeoffs

- **It runs in parallel with shadcn.** `AGENTS.md` says to extend the stock shadcn components rather than build parallel ones, and to stay with stock styling until the product is closer to complete. This exploration builds `components/v3` alongside `components/ui` because that was the brief. Adopting it means deciding which set survives.
- **`cn()` changed app-wide.** `lib/utils.ts` now registers the v3 sizes, radii, shadow, and fonts with `extendTailwindMerge`. Without it, `cn('text-v3-small text-v3-ink')` drops the size because tailwind-merge reads unknown `text-*` classes as colors. The change is additive, but it touches every component.
- **Scale steps are not comparable across scales.** Jet 300 and Parchment 300 have unrelated lightness, and Parchment 50 to 400 differ by under 2% lightness. They exist mainly to keep numbering symmetric.
- **Night selection is heavy.** `--accent-blood-subtle` at Night is Blood 900, a saturated maroon. It reads well (17.9:1) but is louder than the Day tint. A desaturated Jet-Blood mix may be better.
- **The file tree is partial.** No typeahead, no `aria-setsize` or `aria-posinset`, and if no File is selected nothing in the tree is tabbable.
- **Preview cards need data the app does not send.** WikiLinkChip previews show an excerpt and folder; today's File props include neither for link targets.
- **Typekit is domain-bound.** Fonts loaded in local testing, but the fallbacks were chosen so the page degrades to Georgia-class serifs, not sans, if the kit does not serve a domain.
- **`v3-` prefixes are verbose.** They should drop once legacy names are removed.

## Suggested next steps

1. Decide between replacing `components/ui` with `components/v3` and restyling `components/ui` with v3 tokens.
2. Remove the eliminated legacy scales and shadcn variables, then drop the `v3-` prefix and map `.dark` to `data-mode="night"`.
3. Restyle one real screen (the World tree and File editor) with the v3 primitives and send link-target excerpts from the server for WikiLinkChip.
4. Finish the tree: typeahead, set size and position, and a roving tab stop when nothing is selected.
5. Try a softer Night `--accent-blood-subtle` and recheck contrast in the workbench table.

## Verification

- `pnpm run build`, `pnpm run types`, `pnpm run lint`, `vp fmt --check`, and `vendor/bin/pint --dirty` pass.
- `php artisan test`: 123 passed, including the new workbench route test. The orb needed `php-gd` for the existing image tests.
- The route returns 200 to a guest. Browser checks at 1440×900 and 390×844 in Day and Night showed no console errors and no horizontal overflow. Keyboard checks: tree arrows and expand/collapse, palette filter plus Enter, Dialog focus trap and Escape restoring focus to its trigger.

## Screenshots

| File | Shows |
| --- | --- |
| `desktop-day.png`, `desktop-night.png` | 1440×900 viewport, first screen |
| `desktop-day-full.png`, `desktop-night-full.png` | Whole workbench |
| `desktop-night-goudy.png` | Goudy Text heading toggle at Night |
| `mobile-day.png`, `mobile-night.png` | 390×844 |
| `dialog-and-primitives.png` | New File dialog, command palette, Wiki-link preview, File menu |

![Desktop, Night](screenshots/design-system/desktop-night.png)
![Dialog and overlays](screenshots/design-system/dialog-and-primitives.png)
