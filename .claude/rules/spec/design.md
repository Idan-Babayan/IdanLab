---
paths:
  - "src/styles/**"
  - "src/components/**"
  - "src/pages/**"
  - "public/fonts/**"
---

# Design system

## Tokens: where the values live

- The theme pass's tokens live in `src/styles/tokens.css` (dark on `:root`, light under `:root[data-theme='light']`, all in `@layer tokens`): read values there. Starlight is themed through its own tokens, set there too; headings take Syne (`--tp-display`) in `prose.css`.
- **The raised panel on paper is the literal `#f2ede0`, with no token:** the Toggle card (`prose.css`), FlagCapture (`components.css`) and AttackPath's container (`--ap-surface` in `AttackPath.astro`) paint it, each with the same shadow, so a change edits every copy.
- The marketing token block is duplicated in `src/pages/index.astro` and `src/pages/about.astro`: edit both copies together.
- The bar's tokens in `tokens.css` (`--tp-glass-*`, `--tp-divider`, `--tp-hud-ink`, `--tp-name-*`) answer to `chrome.md`, "The quiet bar". `ThemeColor.astro` copies the page colour (`--sl-color-bg`, and `--ink` on home and About) as literals: a change to either changes it too.
- About's light block alone declares `--lime-ink`, read as `var(--lime-ink, var(--lime))`, so dark and the homepage's dark-only copy need nothing. Its light `--lime-ink` and `--cyan` equal `--tp-lime-ink` and `--tp-cyan-ink`: keep each pair equal. About's light inks are solved on its glows, which tint the paper under its text (model C; see `css.md`, "Contrast models"), and its light `--muted` against the HUD's "SECURITY NOTES" on the blue glow: never retune them on bare paper.
- **Two callouts copy tokens as literals** in `components.css`: recon wears `--tp-cyan` and, on paper, `--tp-cyan-ink`, and loot `--flag-gold` and `--flag-gold-val`, the same meaning in the same colour, so keep each copy equal to its token.

## What the colours mean

- **Lime**, the site accent: the default focus ring, the h2 marker and rule, the lead label, a link under the pointer, the current h2 in the TOC. HackTheBox's hue shares its hex but never its token (a coincidence, not a coupling).
- **Cyan**, the universal secondary (`--tp-cyan`, `--pf-accent-2`, marketing `--cyan`): prose links and their rings, the h3 (in the softer `--tp-h3-ink`), the landing duotone's partner, and recon in a writeup (the recon callout, the port label). Toggle titles stay text-coloured so cyan stays the link colour.
- **Magenta** (marketing `--magenta`): the marketing pages' third accent and glow; in a writeup, the vuln callout's voice and privilege in code (see `components.md`, "Callout", and `chrome.md`, "Code-block colour roles").
- **Flag gold** (`--flag-gold` and its `-val`, `-display`, `-root`, `-current` tokens): the loot signal, a reward the reader captures (flag headings and TOC entries, FlagCapture, the loot callout, AttackPath's goal; `components.md`, "FlagCapture and the flag gold").
- **Waypoint amber** (`--pw-amber` and its `-ink`, `-rgb` tokens): PasswordReveal's alone, a secret captured on the way (`components.md`, "PasswordReveal and the waypoint amber"). Gold and amber share one idea, so neither ever names a platform, a rating or a category. The amber's values are literals, never a `color-mix()` over other custom properties or the gold's tokens (D041), and `--pw-amber-rgb` sits on the bare `:root`, because under a theme selector alone a page with no `data-theme` would leave it undefined and void every `rgba()` that reads it.
- **Platforms:** HackTheBox lime, VulnHub red, PicoCTF purple, OverTheWire Canary yellow, a cool yellow that sits apart from the flag gold and from HackTheBox's lime (D127).
- **Difficulty** (HackTheBox and VulnHub, ordinal): sky, violet, magenta, orange, cold to hot, saturation rising with the rating; the pips carry the order for anyone who cannot read hue. **Categories** (PicoCTF, nominal): General Skills teal, Cryptography violet, Web Exploitation blue, Forensics coral, Reverse Engineering orange, Binary Exploitation rose.
- **Light decorative accents** `--tp-deco-lime` and `--tp-deco-cyan`: vivid and never text (the h2 marker and rule, the sidebar's current-page bar, the reading hairline on paper).

## Light mode: paper and text inks

- Light is art-directed as paper (D017): rules under `[data-theme='light']`, spread by concern across the modules. The near-black editorial ink (`--sl-color-text`) sits on warm paper, and texture replaces glow: a faint, static dot grid (`body::before` in `chrome.css`).
- **Coloured text on paper reads an ink, never the accent.** The light accents miss the small-text bar, so they paint display type, rings, bars and fills only. Cyan text reads `--tp-cyan-ink` (the h3, large text, `--tp-h3-ink`); lime text `--tp-lime-ink`, or `--sl-color-accent-high` on a lime tint and in its carve-outs (the sidebar's current page, AttackPath's labels); gold text `--flag-gold-val` (the flag headings, large text, `--flag-gold-display`); amber text `--pw-amber-ink`; platform text `--pf-ink`; badge labels per `components.md`, "Badge system (WriteupMeta)".
- Each ink is solved where it lands, against the bars and models in `css.md`, "Contrast models", in OKLCH: hold the hue, drop the lightness, let chroma clamp, never shift the hue. A dimmed text-colour mix is set per theme too, and paper takes the larger share (the 404 crumb, the `/secret/` hint). Dark needs no inks: its accents clear the bars where they land.

## Focus rings, the skip link and the main landmark

The focus ring is an accessibility feature first: never removed, only aimed. One token sets every ring's colour, one rule draws every ring (D064).

- `--focus-ring` defaults on `:root` to `var(--sl-color-text-accent)`. The shared rule is the only rule in `base.css`: 2px solid at a 2px offset, on `:focus-visible` for the controls it lists.
  - `:focus-visible`, never `:focus`: keyboard only.
  - `:where()` holds it at specificity 0 so an element with a real geometric need out-ranks it without `!important`. Never add specificity to it.
  - Starlight ships no `:focus-visible` outline, so this is every content-page control's ring.
  - Always 2px: a contrast problem is fixed with an AA-grade colour, never a thicker line.
- **Identity where it exists:** an element that already wears a colour sets `--focus-ring` to it, and everything else inherits lime (grep `--focus-ring` for the setters). A ring is non-text, so it reads an accent, not an ink: PasswordReveal rings in `--pw-amber`.
- **Pointer targets are at least 24px** (WCAG 2.2): a small control grows its target with transparent padding and an equal negative margin (About's HUD, `.term-input`, PlatformIndex's controls), so those padding pairs are never no-ops.
- **The one carve-out:** the decorative `--flag-gold` misses the non-text bar on paper, so light flag rings read the AA golds (`--flag-gold-val`, FlagCapture's `--fc-val`). Identity kept, ratio fixed, width untouched (D126).
- **Geometry exceptions:** a content toggle's summary re-declares Starlight's marker pair (a negative `margin-inline-start`, an equal `padding-inline-start`) inset by the card's inline padding minus its block padding, written as a literal in `prose.css`: a change to the card's padding changes the inset by hand (D070). An overflowing Expressive Code `<pre>` takes focus, but the frame's header paints over its ring, so the ring is drawn on the frame by `.expressive-code .frame:has(> pre:focus-visible)` in `chrome.css`: `:has()`, never `:focus-within`, which fires on clicks (D071). A pressed rail pill's ring sits 4px out (`PlatformIndex`), so it never merges with the 2px pressed ring into one band.
- **The image-zoom control** keeps the shared ring and, while focused, a 6px collar in `--sl-color-bg` (`components.css`), so the ring sits on page, not on the screenshot. 6px is the offset plus the ring plus 2px, a literal: a change to the ring's width or offset changes it by hand (D126).
- A clicked wide code block shows the ring: Chromium matches `:focus-visible` on a keyboard-scrollable region even for pointer focus. Correct, not a bug.
- **The one suppression:** `SecretTerminal`'s `.term-input` sets `outline: none`, because a terminal's indicator is its caret (`caret-color`), and it is the terminal's only, auto-focused control. Nowhere else is a focus indicator removed.
- The marketing pages draw their own equivalent rings inline; folding them into `--focus-ring` is a ROADMAP item.
- **Skip link and main landmark.** Starlight gives every doc both, so home and About carry their own, in both files: a "Skip to content" link first in `<body>`, clipped except while focused, landing on `<main id="main">` (everything between the HUD and the footer). Home's HUD holds no link; the skip link stays so the first Tab stop is the same on every page.
- On focus the skip link is one of the bar's words, on every page: the HUD's capitals in the primary button's colours, in a box the search box's height, ending with its ring above the hairline. On a Starlight page it covers the name, its top computed from `--sl-nav-height` (`.sl-skip-link` in `chrome.css`). On home and About it covers the HUD's first item, coupled to `.hud`'s padding and max-width, and that item steps aside through `.skip-link:focus ~ .hud` (below 30rem the whole row), with `opacity`, never `visibility` or `display`, which would drop About's links from the tab order.
- The capitals reach the accessible name ("SKIP TO CONTENT"): keeping Starlight's case would take an `aria-label`, which means forking `SkipLink`.

## Type: faces and the font files

- Display **Syne**; code, chrome and UI **JetBrains Mono**, with an italic for the Principle maxim; writeup prose **Geist**, with a drawn italic (D084). The weights are in `fonts.css`.
- Self-hosted subset WOFF2 in `public/fonts/`, declared in `src/styles/fonts.css`, each family with a metric-matched fallback face; no Google Fonts origin, no font `<link rel="preload">` (D040, D047). JetBrains Mono is subset broad, because a glyph missing from terminal output reads as broken; Syne and Geist are subset narrow.
- **Syne's fallback is one face per weight** (D131): `Syne Fallback` declares 600, 700 and 800 over Arial Bold, each with its own size-adjust, Syne's ascent and descent carried through it and Syne's unicode-range. CSS forces this: a 600 or 700 request takes the nearest declared face at or above it, and a face declared at 600 or more is never synthesized bold.
- `Syne Glyph Fallback`, third in every Syne stack, draws what Syne's subset lacks (the "→" in Bandit titles). Its three stacks, `--tp-display` in `tokens.css` and `--display` in both marketing token blocks, change together.
- **`fonts.css` ships as its own stylesheet:** minified it is just over Vite's 4,096-byte inline limit, so it is one cached file, not inlined into every page; trimming faces can push it under the limit and inline it again. The built file takes the name of a module sharing its chunk, not of `fonts.css`.
- A re-subset or replaced font takes a new filename in `public/fonts/`, and its `src:` in `fonts.css` changes with it, because of the immutable cache on `/fonts/*` (`infra.md`, "Security headers and the CSP").
- **A digit column is set in JetBrains Mono**, whose digits share one advance, so a counting number (stats, hero numbers, pill counts) does not jitter. `font-variant-numeric: tabular-nums` does nothing here: the mono digits are already equal and the Geist subset has no tabular figures.

## Prose and chrome type

Writeup prose is Geist; everything else on a content page stays JetBrains Mono (D084).

- **`--sl-font` and `--sl-font-mono` stay JetBrains Mono, never the prose face,** so Starlight's chrome stays mono. Geist comes from one scoped rule in `prose.css` on `.sl-markdown-content` running prose (`p`, `li`, `blockquote`, `td`, `dd`, `strong`, `em`), guarded off `.cl-header` and `.not-content`, so every surface it does not name is unchanged by construction. A new prose container joins both that rule and the leading rule beside it. `.cl-header` (the callout label row, a `<p>`) and `figcaption` (Expressive Code's frame title; image captions are `em`) stay out on purpose.
- **Chrome does not track the prose body:** inline code, `.port-label` and component titles (toggle summaries, FlagCapture's button base, the Principle maxim) are pinned to fixed rem tokens (`--mono-chrome-size`, `--component-title-size`, `--principle-maxim-size`), so they hold when `--prose-size` moves; inline code re-declares its `font-family`, or it inherits Geist.
- The prose dials are tokens at the top of `tokens.css`; `--prose-measure` aliases `--sl-content-width`, one edge for prose and components. The column, `--prose-size`, `--prose-leading` and `--prose-paragraph-gap` are locked by the characters-per-line derivation on `--sl-content-width`: recompute from it, never nudge one alone, and recompute the column if the body face or the prose size changes.
- `--heading-space-above` and `--heading-space-below` are em and valid only on `.sl-heading-wrapper`, where em resolves against the heading (`css.md`, "The context law"); `--blockquote-pad-x` is rem because it aligns to `.cl`'s padding. Headings keep Starlight's size scale.
- The paragraph gap rule carries `:not(:where(blockquote *))`, because `.sl-markdown-content blockquote p { margin: 0 }` is (0,1,2) in the same layer and loses to its (0,2,1): without the guard the gap leaks into every blockquote. Never simplify it away.
- **Toggle titles are one system:** `--toggle-title-face` and `--toggle-title-weight` on `details.toggle > summary` (the Toggle and PasswordReveal's block mode); no variant carries its own face or weight.
- **A closed toggle's body stays out of the clipboard** through the `::details-content` rule in `prose.css`: `user-select: none`, never `display: none`, which would also hide the body from find-in-page (see `components.md`, "Invisible to the eye is not invisible to the clipboard"; D115).
- **Headings:** h2 text-coloured with the lime `# ` marker and a lime-to-cyan rule, h3 `--tp-h3-ink` with no marker, h4 `--sl-color-gray-2`. A heading's colour is also its TOC rung, and the h2 rule's colours are the reading hairline's (see `chrome.md`, "The colour ladder" and "The reading hairline"): change them together.
- **The lead label** (D163, D164, D166): the lead quote (the first block of a page under the four platform directories) opens with a callout-style label, `Overview`, or `Goal` when the quote opened with `Goal:`, and wears a 1px lime edge. It keys on `blockquote[data-lead]`, which `plugins/remark-transform-lead.mjs` writes on the first block only (see `content.md`, "The lead quote"), so section intros never carry it.
  - The icons are background images with the label's colour written in (`--lead-icon-overview`, `--lead-icon-goal`, per theme in `tokens.css`): a background image cannot take `currentColor`, and a mask would cut the word. Change `--sl-color-accent` (dark) or `--tp-lime-ink` (paper) and change all four values.
  - The light edge restates the paper lead's shadow (`box-shadow` is one list): keep the two light rules in step. Keep the `goal` rule after the base rule; it wins on source order.
- **Inline code** (`:not(pre) > code`) is its own object: a rounded neutral chip, its identity the ice ink of its glyphs (`prose.css`), unlike the sharp code blocks; in a coloured callout it takes `--cl-code-ink` (see `components.md`, "Callout"). How chips group and wrap is the build's (see `content.md`, "Build-time plugins and guards"; D158, D161).
- **Screenshots wear the code frames' edge,** square (`starlight-image-zoom-zoomable img`), and white captures stay bright on dark: that white is the content's (D140).

## Platform palette and inks

- **One palette everywhere** (D011, D127): homepage and About cards, sidebar dots, writeup badges, landings. A platform's hue is a literal wherever it is used, with no shared token (`pages.css`, `chrome.css`, `components.css` and both marketing pages each carry copies): a hue change edits every copy.
- A sidebar dot is one literal in both themes; its low contrast on the light rail is a known trade-off. About's OSINT & Recon card shares the OverTheWire class (`.accent-canary`), so it wears Canary.
- **Accent and ink** (D094), both in `pages.css`: the accent is the identity, never retinted, read only by display type and non-text uses; the ink is the text variant, for the body-size text the light accents miss. Dark sets `--pf-ink: var(--pf-accent)` in one rule, never four repeated hexes; the light inks are literals solved into one band, about 5.75:1 on bare paper (model A), where a new platform's ink goes too.
- The ink's readers: `.pi-eyebrow` through `PlatformIndex`'s `--accent-ink` (falling back to the accent), and `.wc-platform` on a mixed grid. The eyebrow's `::before` line keeps the accent: it is a graphic. `.pi-name` and `.pi-num` read the accent as large text, OverTheWire's Canary included.
- On light the hero glow pools behind the platform mark, not the type (the light `.pi-glow` rule): the wash is the accent laid under its own text, and that position keeps the eyebrow's ink at AA at full wash strength. The cheaper alternatives are traps, recorded in that rule's comment.
- **Duotone** (D019): a landing is its platform colour plus the cyan `--pf-accent-2`: a platform-and-cyan glow, a cyan stat label and "Read writeup" affordance, the count-up number in the platform colour. The rail and the cards wear the taxonomy hues.

## Taxonomy palettes

The colours a writeup's classification wears on the landings and the writeup row (D110); what a middle directory means is in `content.md`, "Taxonomy: where a writeup lives".

- `tokens.css` holds the difficulty arc (`--tier-easy` to `--tier-insane`) and the category ring (`--tx-blue`, `--tx-teal` and four more, PicoCTF only). Dark values sit at about half a platform accent's chroma, so a category reads as a label, not a rival identity. Light values are solved so a 12px/600 label clears 5.1:1 on its same-hue fill over paper (model B), which keeps it above the text bar under the dot grid.
- **Neither palette holds a reserved hue:** no lime, cyan, purple, red or yellow (the platforms and the secondary; gold and the Linux chip also sit on the yellow seat), and no gold or amber. Every hue keeps at least dEOK 0.065 from every chip and accent it can meet on a page. The kinships left unfixed because their pairs share no page are listed in `tokens.css`, ring orange and the waypoint amber's light ink among them; when to re-check them is in `content.md`, "Taxonomy: where a writeup lives".
- Ten `.tx-<slug>` classes in `components.css` (`.tx-easy` to `.tx-insane`, then one per PicoCTF category) each set `--tx`. Consumers read `var(--tx)`, never a token, so a hue moves in `tokens.css` and a slug's hue in `components.css`.
- The palettes never share a page and share only Easy's light hex; the glyph still separates the axes wherever a mixed grid would meet: round pips for a rating, a square swatch for a category (never mistaken for a sidebar dot). `badges/DifficultyPips.astro` is the only pips markup.
- **Where hue is spent:** rail pills and cards. A pill wears `--tx` in its label, border and fill (the border is decorative: fill and label identify it); pressed adds weight and a ring and glow in its own hue, and light keeps the resting fill, on which its values are solved. A card wears its group's hue: the root carries `.tx-<slug>`, so the bar, hover border, glare and ring read `--tx` with the pips or swatch, while every word stays text-coloured and the platform keeps the hero, name, stat, glow, wargame card and pagination ring. The description's text mix lifts under the glare (`.wc-card:hover .wc-desc`) to hold AA. Measure a pressed or hovered state with its transition disabled: in a hidden browser pane transitions never advance (D110).
- ALL is neutral (`--sl-color-gray-2`) and carries no count: the hero owns the total. On the writeup row a category is a `--wm-c` chip in `--tx`, and the Difficulty chip's filled pips take `--tx` (`components.md`, "Badge system (WriteupMeta)").

## Platform landings

`PlatformIndex` (hero, rail, grid) renders in a Starlight doc under `not-content`; `WriteupCard` is presentational, driven by `PlatformIndex`'s script.

- **The rail is multi-select:** group pills are independent `aria-pressed` buttons, a card shows when it matches any pressed value, and ALL is the no-filter state (pressed exactly when no group pill is; pressing it releases them all). A visually hidden `, N writeups` in each pill and an `aria-live` status carry counts and results to a screen reader, so the visible counts can leave the pills on narrow screens.
- A page enumerates its groups in one place: the pills carry the counts, the hero no breakdown. A category-axis hero adds a stat, the number of categories present.
- **The card meta line:** the group (glyph and Title Case word), then only the facts that vary within the platform (`showEnv`); stacking is decided per platform, never per card, so titles align. The `aria-label` is built from the same model, because it replaces the anchor's content in the accessible name. `data-difficulty` and `data-category` come from the directory, never frontmatter.
- Card titles are h2 (`.wc-name`, `.pi-wg-name`), the next level under the hero's `.pi-name` h1, because Starlight's `h1#_top` is hidden on a landing. A card blurb drops the `<PlatformName> <title>: ` prefix that the frontmatter description, the SEO string, keeps as authored.
- **Capitalisation law:** a `//`-prefixed UPPERCASE tracked mono line is a kicker that opens a section; UPPERCASE tracked mono without it is a slot label (the stat labels); Title Case JetBrains Mono 0.75rem 600 is a value or a control (rail pills, card meta, every chip); sentence case is prose and affordances. There is no lowercase chrome.
- The card description is clamped to two lines at every width (`.wc-desc`): cards in a row stay one height, and the card is a teaser (D116).
- **The landing caps at 80rem** through `--sl-content-width` on `body:has(.pi-index)` (`pages.css`). The token, because Starlight's header sizes its title column from it, which keeps the search box on the column's edge (D117).
- **The platform name's floor** (`.pi-name`) is the one display floor fitted to its word, because 2.2rem does not fit "OverTheWire" at 320 (`css.md`, "Display-type floors"). Check the longest name at 320 whenever a platform is added; eleven characters fit with about one to spare (D119).
- **The hero glow holds its pools whole** (D133): `.pi-glow` is a box large enough that every radial pool fades to transparent inside it, so no box edge shows at any width. Keep it so.
- **A landing keeps to its own pane on a desktop** (D133): from 50rem (`css.md`, "The query pair"), `.main-pane:has(.pi-index) { overflow: clip }` cuts the glow at the pane's edges, off the translucent header and the sidebar. Below 50rem the glow under the header is part of the phone design. Everything else in the pane stays inside its gutter, clear of the cut.
- **No sideways scroll: the clip pairs** (D110). The glow is the only element meant to overflow the viewport. `html:has(.pi-index)` and `body:has(.pi-index)`, both `overflow-x: clip` in `pages.css`, clip it, and both are required: overflow propagates to the viewport from the root, and from body only while the root is `visible`, and the box whose value propagates clips nothing itself. `clip`, never `hidden`, which makes body a scroll container and strands every sticky descendant. `html:has(.hero)` and `body:has(.hero)` do the same for any splash hero (the 404; home and About carry a `.hero` too, but never load `pages.css`). The pair is a silencer: measure overflow on a landing, never look for it, and test with a real wheel gesture, never `scrollTo`, which scrolls a clipped box anyway.

## Marketing pages

Home and About are standalone (`css.md`, "The two surfaces and the theme pass"): their parts are their own, styled inline.

- The three top bars are one family: home and About keep their HUDs, and Starlight's header wears the HUD (`chrome.md`, "The quiet bar"). Home's masthead sits on the bar's centre, between two equal side columns where the bar is wide enough (D144).
- About's HUD fits one line at 320px, and both rows may wrap, so under page zoom every control stays on screen.
- About's theme button is named for the theme it turns on, "Light theme", and carries its state in `aria-pressed`, as the rail pills do.
- About's practice grid holds at most two cards per row (its track minimum is over a third of the row): four cards split two and two, never three and one.
- **The sections keep `.wrap`'s gutter** (D120): `.sec`, `.footcta` and home's `.hero-inner` are also `.wrap`, so they set `padding-block`, never the `padding` shorthand, which zeroes `.wrap`'s side gutter on source order.
- The contact label breaks at its `@` (a `<wbr>`), or the whole address is the button's min-content; `data-copy` keeps the address whole, and the copy feedback restores the label's own nodes, `<wbr>` included.
- **Site search:** when any page carries `data-pagefind-body` (every Starlight doc does), Pagefind indexes marked content only, so a standalone page is searchable only if it marks itself. About marks its `<main>` (`data-pagefind-meta="title:About"`) and the footer's name line (the only place the surname is page text), and sets `data-pagefind-ignore` on its philosophy, skills and practice sections, which speak the writeups' vocabulary and would outrank them. It writes the empty `image` field by hand (see `content.md`, "Site search fields"). The homepage stays out: a three-word hero, numeric stats and cards that point at the landings give search nothing to find.

## Signature effects

- Every effect on the marketing pages, and on the landings that reuse them, is `prefers-reduced-motion` aware, and reading stays calm: no tilt or scroll-reveal on writeup body text. Stat numbers rest at their final value in the HTML and count up only when motion is allowed (D067, D068). The canvas stops drawing while off-screen, through an `IntersectionObserver` (D059).
- Each marketing page's reduced-motion block names `html, *` for `scroll-behavior: auto`: the smooth rule names `html` (0,0,1), which outranks a bare `*`.
- A decode word follows `css.md`, "Decoration says nothing to a screen reader" (text a script writes).

## Settled, do not re-propose

- The blue, cyan, violet and orange writeup badge palette: rejected. See D011.
- The risograph title-misregistration (offset ghost) effect on light: rejected. See D017.
- Gold or amber as a difficulty or category hue: rejected, gold is the flag-loot signal and amber the PasswordReveal waypoint. See D110.
- One shared ring for difficulty and the categories: rejected, four hues spread round the wheel read as labels, not a scale; single-hue ramps, a yellow or amber seat and HackTheBox's own green, yellow, red, purple scale went with it. See D110.
- The platform accent as the landing card's lead colour, and a bar-only half measure: rejected, the card wears its group's hue, and the half measure snapped to the platform on hover. See D110.
- Platform colour on the ALL pill: rejected, ALL is a neutral control. See D110.
- `overflow-x` on `html` alone to stop a landing's sideways scroll: rejected, the root's value goes to the viewport and the root then clips nothing; it takes the pair. See D110.
- Solving the platform eyebrow inks without moving the hero wash, or dimming the wash: rejected, no alpha reaches AA. See D094.
- A warmer or darker yellow for OverTheWire, Mustard `#f3c500` among them: rejected, each lands 0.02 to 0.06 from the flag gold. See D127.
- Citrine `#dfdd00` for OverTheWire: rejected, it leans toward HackTheBox's lime. See D127.
- Orange `#fb7e22` for OverTheWire: rejected, it sits by VulnHub's red and the Linux chip. See D127.
- One Syne fallback face for every weight, a single 800 face, regular Arial declared at 600 and up, Arial Black, or fallback metrics from arithmetic: rejected, each misfits a weight or loses the bold. See D131.
- An opaque header to hide the landing glow, or the glow clipped to the hero: rejected, the header stays translucent and a clip at the hero is a hard edge again. See D133.
- `--sl-color-accent-high` for all small lime text on paper: rejected, highlight words go near-black and AttackPath's lit run sinks into its caption. See D138.
- `#447000` or `#426d00` as the light lime ink: rejected, the first misses AA on the darkest grid dot, the second nearly duplicates `#3e6700`. See D138.
- Rounded screenshots, a mat, `--sl-color-hairline` as their dark edge, dimming white captures on dark, a "tap to enlarge" mark: rejected. See D140.
- ABOUT in About's own bar, as a link or marked current: rejected, the link only reloads the page and the mark is an item that does nothing. See D142.
- Home and About wearing the writeup header, links in home's bar, search on home or About, a GitHub mark on every bar: rejected, it takes the marketing pages' design with it. See D143.
- Grey inline code, or a heading hierarchy carried by weight alone: rejected, the page loses its voice. See D161.
- Lime inline code, a `##` marker on the h3, and a dimmed solid lede bar: rejected. See D161.
- The dark h2 rule's cyan stop in the h3's soft `#9de2ea`: rejected, the neon sits better with the cyan link icon. See D163.
- Section intros told from the lead by a quiet card, the lime bar alone, a fading wash, a softer `>` marker, or a larger lead: rejected. See D163.
- The lead's card taking in the badge row under the `Overview` label: rejected, the badge row stays above the card. See D164.
- Section intros told apart by an outlined (ghost) card or corner brackets: rejected, the intros stay as they are. See D164.
- A negative offset drawing the image-zoom control's ring inside its chip, and thickening any ring: rejected, a ring is fixed by its colour, never its geometry or width. See D126.
- A fixed lower floor for the platform name, `<wbr>` at its camel-case seams, and `overflow-wrap: anywhere` on the contact label: rejected, the first moves the tablet band, the second splits and widens the wordmark. See D119.
- Three lines, no clamp, or a phone-specific clamp for the card description: rejected. See D116.
- A `max-width` on `.sl-container` for the landing cap, or a 60, 72 or 90rem cap: rejected. See D117.
