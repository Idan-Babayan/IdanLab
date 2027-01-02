---
paths:
  - "src/components/{PlatformIndex,WallCard,WriteupCard}.astro"
  - "src/components/{writeups,card-pictures}.ts"
  - "src/lib/{screenshot-crop,title-fit}.mjs"
  - "src/styles/{pages,overrides}.css"
  - "src/content/docs/*/index.mdx"
  - "src/assets/flag.svg"
  - "src/assets/picoctf/*/*/sticker.svg"
---

# Platform landings

`PlatformIndex` (hero, rail, filter, columns) renders in a Starlight doc under `not-content`. `WallCard` is the card, a picture on a wall with its words under it, and opens it in place; `WriteupCard` is a writeup's, and the landing writes a wargame's itself. `card-pictures.ts` finds each picture. A new writeup brings its card and its picture with it, so its platform's page is never edited. What other pages need too is in `design.md`, "Signature effects" (the glow's pools, the clip pairs), "Platform palette and inks", "Taxonomy palettes" and "Prose and chrome type" (letter case, the card blurb).

## Hero

- **The platform name** (`.pi-name`) grows with the screen between two limits, the same two on every platform. The lower one is the one display floor fitted to its word, as 2.2rem does not fit "OverTheWire" at 320 (`css.md`, "Display-type floors"; D119).
- **The name never breaks in two.** Beside the sidebar and the mark, or on a phone for a longer name than these, its column can hold less than that size asks for. So the build adds up the name's letters, as it does a page title's (D232), and caps it at its own column: a new platform's name needs no check.
- **The mark stacks above the words where the hero itself is narrow,** which a tablet upright beside the sidebar is as much as a phone: a container query, never the screen's width.
- The glow's pools are centred at one height above the hero, whatever the hero's own, so a longer tagline never moves the light.
- The hero holds no numbers: the total is on ALL.

## Rail

- **The rail is multi-select:** group pills are independent `aria-pressed` buttons, a card shows when it matches any pressed value, and ALL is the no-filter state (pressed exactly when no group pill is; pressing it releases them all). A visually hidden `, N writeups` in each pill and an `aria-live` status carry counts and results to a screen reader.
- A page enumerates its groups in one place, the pills, each with its count at every width. ALL means every writeup, so it carries the total, which nothing else on the page says.
- A pressed rail pill's focus ring sits 4px out (`PlatformIndex`), so it never merges with the 2px pressed ring into one band.

## What the page lists

- **The newest writeup comes first, in a row to itself:** its picture where the first column hangs it, every word beside it, and "Newest" in quiet grey. Newest means what home's log means, the commit that first added the file (D186), read through `writeups.ts` as home reads it. A platform's only writeup takes the same row without the label.
- **The rest follow in one grid,** by group in the axis's order, then by title.
- **On OverTheWire each wargame takes a row, then a card for each stretch of its levels.** A stretch is written once, on the wargame's hub, as a `LinkCard` whose description opens `Levels 0 to 4: `; the landing reads it from there, and a hub it cannot read fails the build. The stretches stay out of site search: the hub holds their words, and the landing would outrank the levels they name.

## Cards

- **Every card in the grid is one size at rest:** picture, facts, a title on one line, two lines of description, what the link does. The whole card is the link.
- **The facts:** the group (glyph and Title Case word), then the OS where present and the environment where it varies within the platform (`showEnv`); stacking is decided per platform, never per card, so titles align. The `aria-label` follows the same model, as it replaces the anchor's content in the accessible name. `data-difficulty` and `data-category` come from the directory, never frontmatter.
- **The title shrinks to stay on one line,** as a page's title shrinks to its longest word (D232): the build adds up its letters in Syne 700. At the smallest size the site sets text in (D225) it ends in an ellipsis instead. Where no card stands beside it, it may wrap, and its longest word is what has to fit.
- Titles are h2, the next level under the hero's `.pi-name` h1, as Starlight's `h1#_top` is hidden on a landing; a stretch's is h3, under the h2 before its cards.
- **The description is cut to two lines at every width** (D116). It is on the card twice: the whole of it, which is the one read aloud, indexed and copied, and a cut copy over it, `aria-hidden` and out of search.
- **The columns are spelled out as a number** (`--cols`), because the newest's row has to know how wide one is, and subgrid is above the browser floor (`infra.md`, "Toolchain and the browser floor").

## The picture on a card

What a platform hangs is its row's `picture` in `src/lib/taxonomy.mjs`. Every picture is decoration, kept from a screen reader and from site search, because stickers have letters in them.

- **A screenshot** is the first one the writeup shows. `screenshot-crop.mjs` works out from its pixels which part of it a card shows, so no one frames a picture by hand and the rule is never tuned to one. The file is served whole, as every other image is, at the card's size and at twice it, and CSS lays that part over the frame, whatever shape the frame takes. The first on the page loads at once, the rest as they come near. It takes a light wash of its group's hue (`--tint`), never so much that it stops looking like itself, and no shadow over it. On dark it stands slightly dimmed until its card opens, because here it is decoration. A screenshot inside a writeup is evidence and is never dimmed (D140).
- **A sticker** is `sticker.svg` in the writeup's image folder (next section). **Level numbers** are set straight on the wall.
- **A writeup with no picture wears the plain flag,** `src/assets/flag.svg`, in its group's hue, and the build log names it: no writeup waits for a picture, and the build never fails for a missing one.
- On a phone a sticker or a level range hangs beside the name, so it adds no height. A screenshot stays above it: smaller, it is unreadable.

## Stickers

A PicoCTF challenge is known by a small die-cut drawing of its own.

- **It draws the one thing the challenge turns on,** never its category, its tool or its answer.
- **The square is 120 by 120,** the drawing centred in it and about 100 on its longer side, which leaves room for the paper edge. The build refuses another square, and an id, since a page inlines every drawing on it.
- **Flat shapes, with no gradient and no outline.** The page adds the edge: the same drawing once more underneath, in paper and fatter.
- **The inks** are `--ink-light`, `--ink-soft`, `--ink-hue`, `--ink-shade` and `--ink-deep`, each written with its colour as the fallback, so the file also opens on its own, plus near-black `#12181c` and paper `#f4f2ec`. The page mixes them from the category's dark hue in both themes, as print has one colour in any light. Another colour only where the challenge is about that colour, as RED's is.
- **It reads at 84px tall,** so whatever matters is at least 2.5 units thick and a letter at least 14. Letters only where the challenge is about them, and in JetBrains Mono: Syne's `;`, `&` and `{}` are hard to read.
- **Judge it on its card,** at both sizes, in both themes, next to its neighbours.

## Opening a card

- **Resting on a card for a moment (`REST`), or focusing it with a key, opens its description in full.** The later of the two wins. A key that moves the focus scrolls the page under a pointer that lies still, so until the pointer moves only the focus opens a card.
- **Beside other cards it grows past its own place.** Its cell keeps its height, the cards under it in its column slide down by exactly what it grew, and what follows the grid, the next wargames and the pager, gives way only by what it has to. So no neighbour moves, nothing is covered, and the page's height never changes: the room the pager goes down into is measured up front (`reserve()`). One card is open at a time.
- **In one column it grows in place,** and the page with it.
- **When one column is left,** as a phone turned upright or page zoom leaves it, an open card stays open in place and everything else is as if the page had loaded that way. What opening a card beside others wrote goes at once, with no slide, or the cards would lie over each other on their way home. The number of columns is the sign, never a card's width, which a turn can leave as it was.
- **Where nothing hovers an arrow does it,** built as the chevron in home's log is (D218), a button beside the link, and only on a card whose description is cut. A tap anywhere else opens the writeup. In one column each card opens and closes by itself.
- **A card is marked cut once the description's font is in,** and again when its width changes, as it also does when a filter brings it back. Beside other cards an open one closes then, and opens again where the focus or the pointer still is.
- **Measure where a card lies, never where it is:** `offsetTop` leaves a slide out, a client rect does not, and a pointer moving down a column would throw every sum off.
- **What comes back waits `--pi-lag` first:** a browser starts a slide a frame before the shrinking of the card above it, which would otherwise be run into. Everything else shares one clock, `--pi-slide` (`pages.css`), which reduced motion sets to nothing.
- Opening and closing write a few styles, once each. No frame writes one (`css.md`, "No frame writes an attribute").

## Colour

- The ink's readers: `.pi-eyebrow` through `PlatformIndex`'s `--accent-ink` (falling back to the accent), a wargame's cards (`.tx-wargame`), and `.wc-platform` on a mixed grid. The eyebrow's `::before` line keeps the accent: it is a graphic. `.pi-name` reads the accent as large text, OverTheWire's Canary included.
- On light the hero glow pools behind the platform mark, not the type (the light `.pi-glow` rule): the wash is the accent laid under its own text, and that position keeps the eyebrow's ink at AA at full wash strength.
- **Duotone** (D019): a landing is its platform colour plus the cyan `--pf-accent-2`: a platform-and-cyan glow and a cyan last line on every card.
- **Where hue is spent:** rail pills and cards. A pill wears `--tx` in its label, border and fill (the border is decorative: fill and label identify it); pressed adds weight and a ring and glow in its own hue, and light keeps the resting fill, on which its values are solved. A card wears its group's hue, through the `.tx-<slug>` on its root, on the wall, the open card's border, its still light and its ring, with the pips or swatch, while every word stays text-coloured and the platform keeps the hero, the name, the glow and the pagination ring (D110). A wargame is no group, so its cards wear the platform.
- Under the pointer a card takes a light that stays where it is: it never follows the pointer.
- ALL is neutral (`--sl-color-gray-2`).
- **Under forced colours** the wash over a screenshot steps aside, or the theme paints it over the picture, and the swatch steps out of the forcing as the pips do (D216). A card's border is its edge.

## Width and clipping

- **The landing caps at 80rem** through `--sl-content-width` on `body:has(.pi-index)` (`pages.css`; D117).
- **A landing keeps to its own pane on a desktop** (D133): from 50rem (`css.md`, "The query pair"), `.main-pane:has(.pi-index) { overflow: clip }` cuts the glow at the pane's edges, off the translucent header and the sidebar, stopping it at both hairlines by design. Below 50rem the glow under the header is part of the phone design. Everything else in the pane stays inside its gutter, clear of the cut, and the pager inside its foot however far a card pushes it.
- **Nothing in a landing's own content is cut down to a 180px viewport,** a 360 phone at 200 percent zoom: the clip pair (`design.md`, "Signature effects") hides whatever passes the screen, with no way to scroll to it. So the grid falls to one column before a card is too narrow, the hero's text never passes the hero's width, and in the narrowest card the picture goes back above the words and everything may wrap. After a change to the hero, the rail or a card, measure every box and every line of text at 288, 240 and 180.

## Settled, do not re-propose

- The platform accent as the landing card's lead colour, and a bar-only half measure: rejected, the card wears its group's hue, and the half measure snapped to the platform on hover. See D110.
- Platform colour on the ALL pill: rejected, ALL is a neutral control. See D110.
- Solving the platform eyebrow inks under the unmoved hero wash: rejected, the inks stop reading as platform colour. See D094.
- Dimming the hero wash: rejected, no alpha reaches AA on HackTheBox or VulnHub. See D094.
- An opaque header to hide the landing glow, or the glow clipped to the hero: rejected, the header stays translucent and a clip at the hero is a hard edge again. See D133.
- A fixed lower floor for the platform name, and `<wbr>` at its camel-case seams: rejected, the first moves the tablet band, the second splits and widens the wordmark. See D119.
- Three lines, no clamp, or a phone-specific clamp for the card description: rejected. See D116.
- A `max-width` on `.sl-container` for the landing cap, or a 60, 72 or 90rem cap: rejected. See D117.
- A plain list or an index in place of the cards: rejected, it loses the warmth that makes someone open a writeup. See D243.
- Shelves by theme, or picks: rejected, every new writeup would want an edit. See D243.
- Publication dates on a landing: rejected, too much for a one-person site. See D243.
- The Principle in place of a card's description: rejected, only HackTheBox has one. See D243.
- Screenshots tinted in the platform's colour: rejected, they stop looking like themselves. See D243.
- An open card lying over the one below it: rejected, it hides what the reader looks at next. See D243.
- Every word at rest on touch: rejected, the page would grow with every writeup. See D243.
- A PicoCTF card that hangs its first command, a fingerprint, a line of the writeup, a sign for its category, words alone or its title in signal flags: rejected, each is vague, uneven, shared or read by few. See D244.
