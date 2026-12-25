# Brand Foundation: Exploration 1

**Recommendation: adopt Direction A, the Architectural Squared-Circle, with its wordmark set in Dutch Mediaeval Pro instead of Geist.** It is the only mark that draws the brief itself ("an alchemist's diagram redrawn by an architect"), and it keeps one construction from the 16px browser tab to the 72px hero.

This exploration settles Grimoire's mark, colour, type, and voice on one live page before more product is built on them. The sections below cover how to view it, the case for A against the other three directions, the colour and type systems, and the open decisions.

## How to view it

The specimen is a public Inertia page at **`/explore/brand`**; no login is needed. Nothing links to it yet.

- `?mode=night` opens Night, and `?direction=b` opens a direction in the context preview. The page writes both back to the URL as you click, so a link reopens the same view.
- The Day/Night switch is scoped to the page. It doesn't change your account appearance, because the page uses its own v3 tokens rather than `app.css`.

Screenshots are in [`screenshots/brand-foundation/`](screenshots/brand-foundation/): `desktop-day.png`, `desktop-night.png`, `mobile-day.png` (390px), and `logo-grid.png`.

## What the page contains

1. **Marks.** Four SVG directions, each shown at 16px (in a tab chip), 28px (navbar lockup), and 72px (hero lockup), on Day and Night surfaces side by side. A selector previews any direction in a mock browser tab, marketing navbar, and app sidebar with a File header. A second toggle swaps the wordmark face, so the recommendation can be checked rather than taken on trust.
2. **Colour.** Blood, Jet, and Parchment ramps with every step's job and its contrast against both surfaces; a semantic token table (surface, raised, sunken, border, ink, accent, primary, focus…) for Day and Night; and ten contrast pairs rendered on their real colours with WCAG badges.
3. **Type.** A lab with face pickers, editable headline and title text, a size slider, and a body-face switch, applied to a marketing headline and a File page. Below it, a matrix records a verdict for each face in each role.
4. **Voice.** Four principles with say/not-say pairs, one message written in three registers, the canonical terms from `CONTEXT.md`, microcopy shown in place, and a shipped-versus-planned ledger.

## Why Direction A

| | A · Squared-Circle | B · Folio Monogram | C · Split-Spine Codex | D · Editorial Seal |
|---|---|---|---|---|
| Says "alchemy, drawn by an architect" | Directly: squaring the circle as a construction | Partly, via the frame | Barely; reads "book" | Through one small symbol |
| 16px favicon | Legible but busy (three nested shapes) | **Best**: solid Blood tile, knocked-out G | Clear book silhouette | Clean ring and dot |
| Ownability | **High** | Medium; framed monograms are a common premium trope | Low; open books are everywhere in writing apps | Low as a mark; carried by the wordmark |
| Fit with Geist product UI | **High** | Medium | Medium | High |

A wins on the two things that are hardest to fix later: it is distinctive, and it expresses the brief without costume. Its weakness is the favicon. The first drawing (square, circle, dot) read as a generic "target in a box" and was nearly identical to D's. The current favicon keeps the full construction: square, circle, a Blood diamond, and a centre point. That reads as the same sigil at 16px but sits at the edge of legibility.

**Pair A's sigil with Dutch Mediaeval, not Geist.** The brief specifies Geist 500 for A's wordmark. In context, Geist makes the lockup look like any developer tool, while Dutch Mediaeval gives the sigil a literary counterweight. Switch the wordmark to Dutch under "In context" to compare. The page still shows A "as drawn" by default.

**Keep B's tile idea in reserve.** If A's favicon proves too busy in real browser tabs, put the A sigil on a solid Blood tile, as B does with its G. B's tile was the most legible favicon in this exploration.

## Colour system

Each brand hex is pinned at step 500. The other steps come from fixed OKLCH lightness targets on the same hue, with chroma easing toward the ends. **Only steps with an assigned job are listed**: seven for Blood, six for Jet, six for Parchment.

- **Day and Night swap Jet and Parchment** as surface and ink, which gives 16.67:1 body text in both modes.
- **Night elevations are Parchment over Jet** at 5%, 10%, and 20% (`#1E2326`, `#2A2E31`, `#414546`). Jet `#13181B` is already near black, so darker Jet steps are almost indistinguishable (Jet 600–950 all fall within 1.16:1 of Jet 500).
- **Blood changes role between modes.** On Day it is both fill and accent ink (11.72:1 on Parchment). On Night, Blood 500 against Jet is only 1.42:1, so primary buttons keep the Blood 500 fill but gain a Blood 400 edge (3.69:1), and accent text moves to Blood 300 (7.56:1).

**Weak spots, stated plainly:**

- **Input outlines fail 3:1 in both modes** (1.50 Day, 1.84 Night). This keeps forms quiet, but WCAG 1.4.11 expects 3:1 for the boundary of a control that has no other visible cue. Either inputs always carry a visible label plus the Blood focus ring, or outlines move to muted ink (Jet 400 Day / Jet 300 Night). This needs your call.
- **Day muted ink in sidebar wells is 4.68:1.** That passes AA with little margin; don't lighten Jet 400 or darken Parchment 600.
- **`app.css` still holds the old scales.** For example, its `blood-500` is a bright red (`oklch(0.63 0.153 22.5)`), not `#5C1E27`. This page doesn't touch `app.css` (per the interim design rule in `AGENTS.md`), so adopting v3 is a separate migration of the shadcn variables.

## Typography

- **Geist runs the product:** 400 for body and editor text at 15–16px, 500 for controls, and 500 tracked caps at 11px for metadata.
- **Dutch Mediaeval Pro carries the voice:** marketing headlines, File titles, section headings, and wordmarks. It looks good as body text, but as an editor default it is less neutral than Geist; offer it, if at all, as a reading preference.
- **LTC Goudy Text Pro is one illuminated initial at most.** The lab sets it through the existing `Lombardic` component. Use it for a marketing hero initial or a long-form drop cap, never for File titles: on every File it turns lists into noise. Full Goudy settings read as tavern-fantasy at any length.
- **Dutch Mediaeval only ships 400 and 700** (plus italics) in the kit. Nothing in this system needs a 500.

## Voice

**Calm, literary, architectural: never tavern-fantasy, never sterile enterprise SaaS.** The page has four principles (Calm, Literary, Architectural, Honest), each with a say/not-say pair, and an empty-World message written in all three registers.

Every microcopy sample was checked against shipped behaviour. For example, the image tooltip says "Insert an image into this File" because uploads go through a file picker, not drag-and-drop, and the Wiki-link tooltip names the real `[[` trigger. Unshipped features (maps, timelines, backlinks view, soundscapes, sandbox, community library, local-first and desktop sync, AI assistant) are all labelled **Planned**. If any of them is actively in progress, relabel it.

## Implementation notes

- The marks are hand-drawn SVG on a 32-unit grid with two optical sizes: a favicon drawing at 20px and below, snapped so that 2 units = 1px at 16px, and a hairline drawing above that whose strokes are set in screen pixels (1–1.75px) at any size. Hero-only detail (A's construction ticks, B's inner frame, C's page lines) appears from 48px.
- **Wordmarks are live type.** Final wordmarks should be outlined and hand-kerned so they render the same everywhere, including where Typekit doesn't load.
- New code: `resources/js/components/brand/` (tokens, marks, sections) and `resources/js/pages/explore/brand.tsx`. The route passes the whitelisted `mode` and `direction` as Inertia props so that SSR and the client agree. `tests/Feature/ExploreBrandTest.php` covers guest access, the props, and fallback for unknown values.
- The Typekit kit loaded on `127.0.0.1` in the sandbox, so the screenshots show the real faces.

## Next steps

1. Decide on A with a Dutch Mediaeval wordmark (or pick another direction), then export a real `favicon.svg`, `favicon.ico`, and touch icons and check them in actual browser tabs.
2. Outline and kern the wordmark.
3. Decide the input-outline contrast question above.
4. Migrate `app.css` to the v3 ramps and semantic tokens, mapping them onto the shadcn variables, and replace the Castlebooks logo in `app-logo.tsx`, `app-logo-icon.tsx`, and `public-nav.tsx`.
5. Decide whether `/explore/brand` stays public in production or moves behind auth.
