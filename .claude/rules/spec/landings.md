---
paths:
  - "src/components/{PlatformIndex,WriteupCard}.astro"
  - "src/components/writeups.ts"
  - "src/styles/{pages,overrides}.css"
  - "src/content/docs/*/index.mdx"
---

# Platform landings

`PlatformIndex` (hero, rail, grid) renders in a Starlight doc under `not-content`; `WriteupCard` is presentational, driven by `PlatformIndex`'s script. What other pages need too is in `design.md`, "Signature effects" (the glow's pools, the clip pairs), "Platform palette and inks", "Taxonomy palettes" and "Prose and chrome type" (letter case, the card blurb).

## Hero

- **The platform name's floor** (`.pi-name`) is the one display floor fitted to its word, as 2.2rem does not fit "OverTheWire" at 320 (`css.md`, "Display-type floors"). Check the longest name at 320 whenever a platform is added; eleven characters fit with about one to spare (D119).
- A landing's stat numbers rest at their final value in the HTML and count up only when motion is allowed (D067, D068).

## Rail

- **The rail is multi-select:** group pills are independent `aria-pressed` buttons, a card shows when it matches any pressed value, and ALL is the no-filter state (pressed exactly when no group pill is; pressing it releases them all). A visually hidden `, N writeups` in each pill and an `aria-live` status carry counts and results to a screen reader, so the visible counts can leave the pills on narrow screens.
- A page enumerates its groups in one place: the pills carry the counts, the hero no breakdown. A category-axis hero adds a stat, the number of categories present.
- A pressed rail pill's focus ring sits 4px out (`PlatformIndex`), so it never merges with the 2px pressed ring into one band.

## Cards

- **The card meta line:** the group (glyph and Title Case word), then the OS where present and the environment where it varies within the platform (`showEnv`); stacking is decided per platform, never per card, so titles align. The `aria-label` follows the same model, as it replaces the anchor's content in the accessible name. `data-difficulty` and `data-category` come from the directory, never frontmatter.
- Card titles are h2 (`.wc-name`, `.pi-wg-name`), the next level under the hero's `.pi-name` h1, as Starlight's `h1#_top` is hidden on a landing.
- The card description is clamped to two lines at every width (`.wc-desc`): cards in a row stay one height, and the card is a teaser (D116).

## Colour

- The ink's readers: `.pi-eyebrow` through `PlatformIndex`'s `--accent-ink` (falling back to the accent), and `.wc-platform` on a mixed grid. The eyebrow's `::before` line keeps the accent: it is a graphic. `.pi-name` and `.pi-num` read the accent as large text, OverTheWire's Canary included.
- On light the hero glow pools behind the platform mark, not the type (the light `.pi-glow` rule): the wash is the accent laid under its own text, and that position keeps the eyebrow's ink at AA at full wash strength.
- **Duotone** (D019): a landing is its platform colour plus the cyan `--pf-accent-2`: a platform-and-cyan glow, a cyan stat label and "Read writeup" affordance, the count-up number in the platform colour.
- **Where hue is spent:** rail pills and cards. A pill wears `--tx` in its label, border and fill (the border is decorative: fill and label identify it); pressed adds weight and a ring and glow in its own hue, and light keeps the resting fill, on which its values are solved. A card wears its group's hue: the root carries `.tx-<slug>`, so the bar, hover border, glare and ring read `--tx` with the pips or swatch, while every word stays text-coloured and the platform keeps the hero, name, stat, glow, wargame card and pagination ring. The description's text mix lifts under the glare (`.wc-card:hover .wc-desc`) to hold AA (D110).
- ALL is neutral (`--sl-color-gray-2`) and carries no count: the hero owns the total.

## Width and clipping

- **The landing caps at 80rem** through `--sl-content-width` on `body:has(.pi-index)` (`pages.css`; D117).
- **A landing keeps to its own pane on a desktop** (D133): from 50rem (`css.md`, "The query pair"), `.main-pane:has(.pi-index) { overflow: clip }` cuts the glow at the pane's edges, off the translucent header and the sidebar, stopping it at both hairlines by design. Below 50rem the glow under the header is part of the phone design. Everything else in the pane stays inside its gutter, clear of the cut.
- **Nothing in a landing's own content is cut down to a 180px viewport,** a 360 phone at 200 percent zoom: the clip pair (`design.md`, "Signature effects") hides whatever passes the screen, with no way to scroll to it. So a minimum width yields to its container (`min(280px, 100%)` on the grid's columns), the hero's text never passes the hero's width, and a card's facts wrap. After a change to the hero, the rail or a card, measure every box and every line of text at 288, 240 and 180.

## Settled, do not re-propose

- The platform accent as the landing card's lead colour, and a bar-only half measure: rejected, the card wears its group's hue, and the half measure snapped to the platform on hover. See D110.
- Platform colour on the ALL pill: rejected, ALL is a neutral control. See D110.
- Solving the platform eyebrow inks under the unmoved hero wash: rejected, the inks stop reading as platform colour. See D094.
- Dimming the hero wash: rejected, no alpha reaches AA on HackTheBox or VulnHub. See D094.
- An opaque header to hide the landing glow, or the glow clipped to the hero: rejected, the header stays translucent and a clip at the hero is a hard edge again. See D133.
- A fixed lower floor for the platform name, and `<wbr>` at its camel-case seams: rejected, the first moves the tablet band, the second splits and widens the wordmark. See D119.
- Three lines, no clamp, or a phone-specific clamp for the card description: rejected. See D116.
- A `max-width` on `.sl-container` for the landing cap, or a 60, 72 or 90rem cap: rejected. See D117.
