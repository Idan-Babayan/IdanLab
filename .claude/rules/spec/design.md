---
paths:
  - "src/styles/**"
  - "src/components/**"
  - "src/pages/**"
  - "src/lib/title-fit.mjs"
  - "public/fonts/**"
---

# Design system

## Tokens: where the values live

- The theme pass's tokens live in `src/styles/tokens.css` (dark on `:root`, light under `:root[data-theme='light']`, all in `@layer tokens`). Starlight is themed through its own tokens, set there too; headings take Syne (`--tp-display`) in `prose.css`.
- **The raised panel on paper is the literal `#f2ede0`, with no token:** the Toggle card (`prose.css`), FlagCapture (`components.css`) and AttackPath's container (`--ap-surface` in `AttackPath.astro`) paint it, each with the same shadow, so a change edits every copy.
- The bar's tokens in `tokens.css` (`--tp-glass-*`, `--tp-divider`, `--tp-hud-ink`, `--tp-name-*`) answer to `chrome.md`, "The quiet bar". `ThemeColor.astro` copies the page colour (`--sl-color-bg`, and `--ink` on home and About) as literals: a change to either changes it too.
- About's light `--lime-ink` and `--cyan` equal `--tp-lime-ink` and `--tp-cyan-ink`, and its capability hues copy `--tx-blue` and `--tx-teal` in both themes and, in dark, the Linux chip's Tux amber (`components.css`): keep each copy equal.
- **Two callouts copy tokens as literals** in `components.css`: recon wears `--tp-cyan` and, on paper, `--tp-cyan-ink`, and loot `--flag-gold` and `--flag-gold-val`, the same meaning in the same colour, so keep each copy equal to its token.

## What the colours mean

- **Lime**, the site accent: the default focus ring, the h2 marker and rule, the lead label, a link under the pointer, the current h2 in the TOC. HackTheBox's hue shares its hex by coincidence, never its token.
- **Cyan**, the universal secondary (`--tp-cyan`, `--pf-accent-2`, marketing `--cyan`): prose links and their rings, the h3 (in the softer `--tp-h3-ink`), the landing duotone's partner, and recon in a writeup (the recon callout, the port label). Toggle titles stay text-coloured so cyan stays the link colour.
- **Magenta** (marketing `--magenta`): the marketing pages' third accent and glow; in a writeup, the vuln callout's voice and privilege in code (see `components.md`, "Callout", and `code.md`, "Code-block colour roles"); on the 404, a wrong letter, in the callout's dark hue and its paper ink as literals (`--nf-wrong`), so keep each copy equal.
- **Violet** (marketing `--violet`): the marketing pages' fourth accent, reflection: home's Reflection phase, About's fourth trait, Reporting and last arc. It is not the taxonomy's violet.
- **Flag gold** (`--flag-gold` and its `-val`, `-display`, `-root`, `-current` tokens): the loot signal, a reward the reader captures (flag headings and TOC entries, FlagCapture, the loot callout, AttackPath's goal; `components.md`, "FlagCapture and the flag gold"), and on the 404 whatever leads to `/secret`.
- **Waypoint amber** (`--pw-amber` and its `-ink`, `-rgb` tokens): PasswordReveal's alone, a secret captured on the way (`components.md`, "PasswordReveal and the waypoint amber"). Gold and amber share one idea, so neither ever names a platform, a rating or a category. The amber's values are literals, never a `color-mix()` over other custom properties or the gold's tokens (D041), and `--pw-amber-rgb` sits on the bare `:root`: under a theme selector, a page with no `data-theme` would leave it undefined, voiding every `rgba()` that reads it.
- **Platforms:** HackTheBox lime, VulnHub red, PicoCTF purple, OverTheWire Canary, a cool yellow apart from the flag gold and HackTheBox's lime (D127).
- **Difficulty** (HackTheBox and VulnHub, ordinal): sky, violet, magenta, orange, cold to hot, saturation rising with the rating; the pips carry the order for anyone who cannot read hue. **Categories** (PicoCTF, nominal): General Skills teal, Cryptography violet, Web Exploitation blue, Forensics coral, Reverse Engineering orange, Binary Exploitation rose.
- **Light decorative accents** `--tp-deco-lime` and `--tp-deco-cyan`: vivid and never text (the h2 marker and rule, the sidebar's current-page bar, the reading hairline on paper). Text sits on two lime fills (the sidebar's current page, a marked code line): a retune re-measures both.

## Light mode: paper and text inks

- Light is art-directed as paper (D017): rules under `[data-theme='light']`. The near-black editorial ink (`--sl-color-text`) sits on warm paper, and texture replaces glow: a faint, static dot grid (`body::before` in `chrome.css`).
- **Coloured text on paper reads an ink, never the accent.** The light accents miss the small-text bar, so they paint display type, rings, bars and fills only. Cyan text reads `--tp-cyan-ink` (the h3, large text, `--tp-h3-ink`); lime text `--tp-lime-ink`, or `--sl-color-accent-high` on a lime tint and in its carve-outs (the sidebar's current page, AttackPath's labels); gold text `--flag-gold-val` (the flag headings, large text, `--flag-gold-display`); amber text `--pw-amber-ink`; platform text `--pf-ink`; badge labels per `components.md`, "Badge system (WriteupMeta)"; a link on a callout's tint, the cyan and lime inks deepened (`components.css`).
- Each ink is solved where it lands, against the bars and models in `css.md`, "Contrast models", in OKLCH: hold the hue, drop the lightness, let chroma clamp. A dimmed text-colour mix is set per theme too, and paper takes the larger share (the 404's hint, the `/secret/` hint). Dark needs no inks: its accents clear the bars where they land.

## Focus rings and the skip link

The focus ring is an accessibility feature first: never removed, only aimed, but for three text fields (below). One token sets every ring's colour, one rule draws every ring (D064).

- `--focus-ring` defaults on `:root` to `var(--sl-color-text-accent)`. The shared rule is the only rule in `base.css`: 2px solid at a 2px offset, on `:focus-visible` for the controls it lists.
  - `:focus-visible`, never `:focus`: keyboard only.
  - `:where()` holds it at specificity 0 so an element with a real geometric need out-ranks it without `!important`. Never add specificity to it.
  - Starlight ships no `:focus-visible` outline, so this is every content-page control's ring.
  - Always 2px: a contrast problem is fixed with an AA-grade colour, never a thicker line.
- **Identity where it exists:** an element that already wears a colour sets `--focus-ring` to it, and everything else inherits lime. A ring is non-text, so it reads an accent, not an ink: PasswordReveal rings in `--pw-amber`.
- **Pointer targets are at least 24px** (WCAG 2.2): a small control grows its target with transparent padding and an equal negative margin (About's HUD, `.term-input`, PlatformIndex's controls), so those padding pairs are never no-ops.
- **The one carve-out:** the decorative `--flag-gold` misses the non-text bar on paper, so light flag rings read the AA golds (`--flag-gold-val`, FlagCapture's `--fc-val`; D126).
- **Geometry exceptions:** a content toggle's summary re-declares Starlight's marker pair (a negative `margin-inline-start`, an equal `padding-inline-start`) inset by the card's inline padding minus its block padding, a literal in `prose.css`, as the open body's end padding is in `components.css`: a change to the card's padding changes both by hand (D070). An overflowing Expressive Code `<pre>` takes focus, but the frame's header paints over its ring, so the ring is drawn on the frame by `.expressive-code .frame:has(> pre:focus-visible)` in `chrome.css`: `:has()`, never `:focus-within`, which fires on clicks (D071).
- **The image-zoom control** keeps the shared ring and, while focused, a 6px collar in `--sl-color-bg` (`components.css`), so the ring sits on page, not on the screenshot. 6px is the offset plus the ring plus 2px, a literal: a change to the ring's width or offset changes it by hand (D126).
- **Three text fields go without the ring:**
  - `SecretTerminal`'s `.term-input` sets `outline: none`, because a terminal's indicator is its caret (`caret-color`), and it is the terminal's only, auto-focused control;
  - the search field sets `--focus-ring` to transparent (`chrome.css`), because a browser matches `:focus-visible` on a text field however it was focused, so the ring would come with every click. Its thin border, which turns lime, and its caret show focus, and a contrast theme still draws the ring. See D236;
  - the 404's address field does the same, for the same reason (`NotFound.astro`; D240).
- On focus the skip link is one of the bar's words, on every page: the HUD's capitals in the primary button's colours, in a box the search box's height, ending with its ring above the hairline. On a Starlight page it covers the name, its top computed from `--sl-nav-height` (`.sl-skip-link` in `chrome.css`).
- The capitals reach the accessible name ("SKIP TO CONTENT"): keeping Starlight's case would take an `aria-label`, which means forking `SkipLink`.

## Type: faces and the font files

- Display **Syne**; code, chrome and UI **JetBrains Mono**, with an italic for the Principle maxim; writeup prose, a landing card's description, home's running text and About's reading text **Geist**, with a drawn italic, in its shipped weights (D084, D201).
- Self-hosted subset WOFF2 in `public/fonts/`, declared in `src/styles/fonts.css`, each family with a metric-matched fallback face; no Google Fonts origin, no font `<link rel="preload">` (D040, D047). JetBrains Mono is subset broad, as a glyph missing from terminal output reads as broken; Syne and Geist narrow.
- **Syne's fallback is one face per weight** (D131): `Syne Fallback` declares 600, 700 and 800 over Arial Bold, each with its own size-adjust, Syne's ascent and descent carried through it and Syne's unicode-range. CSS forces this: a 600 or 700 request takes the nearest declared face at or above it, and a face declared at 600 or more is never synthesized bold.
- `Syne Glyph Fallback`, third in every Syne stack, draws what Syne's subset lacks (the "→" in Bandit titles). Its three stacks, `--tp-display` in `tokens.css` and `--display` in both marketing token blocks, change together.
- **`fonts.css` is inlined into every page:** minified it is just under Vite's 4,096-byte inline limit, and one more face makes it a file.
- **The 404's sign has its own face for digits, `Syne Digits`,** because Syne's plain 0 is the shape of its o and its digits stand at different heights. The file maps Syne's own lining figures to the plain digits: the sign's letters are measured on a canvas, which cannot switch a font feature on. It is declared in `NotFound.astro`, the one face outside `fonts.css`, which has no room left for it, and no heading uses it.
- A re-subset or replaced font takes a new filename in `public/fonts/`, and its `src:` in `fonts.css` with it: `/fonts/*` is cached immutable (`infra.md`, "Security headers and the CSP").
- **A digit column is set in JetBrains Mono**, whose digits share one advance, so a counting number (a pill count, home's uptime) does not jitter; `tabular-nums` does nothing here, the mono digits being equal and the Geist subset having no tabular figures.

## Prose and chrome type

Writeup prose and a landing card's description are Geist; everything else on a content page stays JetBrains Mono (D084).

- **`--sl-font` and `--sl-font-mono` stay JetBrains Mono, never the prose face,** so Starlight's chrome stays mono. Geist comes from one scoped rule in `prose.css` on `.sl-markdown-content` running prose, guarded off `.cl-header` and `.not-content`; a landing's card, which is `not-content`, asks for `--body-face` itself (`WallCard.astro`). A new prose container joins both that rule and the leading rule beside it. `.cl-header` (the callout label row, a `<p>`) and `figcaption` (Expressive Code's frame title; image captions are `em`) stay out on purpose.
- **Chrome does not track the prose body:** inline code, `.port-label` and component titles (toggle summaries, FlagCapture's button base, the Principle maxim) are pinned to fixed rem tokens (`--mono-chrome-size`, `--component-title-size`, `--principle-maxim-size`), so they hold when `--prose-size` moves; inline code re-declares its `font-family`, or it inherits Geist.
- **No text a reader reads is drawn under 11px,** on either surface, generated content included (D225). `--label-size` is that floor and the small label's size: a new label on a Starlight page reads it, and one on home or About, which load no tokens, writes `.6875rem`. The size that counts is the drawn one, so text on an element scaled down is set larger to make up for it (AttackPath's `.ap-node-kind`). The search box's key chips are the one exception.
- **Capitalisation law:** a `//`-prefixed UPPERCASE tracked mono line is a kicker that opens a section; UPPERCASE tracked mono without it is a slot label (the pager's, PasswordReveal's); Title Case JetBrains Mono 0.75rem 600 is a value or a control (rail pills, card meta, every chip); sentence case is prose and affordances. There is no lowercase chrome.
- A landing card's blurb, like home's log line, drops the `<PlatformName> <title>: ` prefix that the frontmatter description, the SEO string, keeps as authored.
- The prose dials are tokens at the top of `tokens.css`; `--prose-measure` aliases `--sl-content-width`, one edge for prose and components. The column, `--prose-size`, `--prose-leading` and `--prose-paragraph-gap` are locked by the characters-per-line derivation on `--sl-content-width`: recompute from it, never nudge one alone, and recompute the column if the body face or the prose size changes.
- `--heading-space-above` (one line of prose, 1.5em on the h2) and `--heading-space-below` (em) are valid only on `.sl-heading-wrapper`, where em is the heading's (`css.md`, "The context law"); `--blockquote-pad-x` is rem to align with `.cl`'s padding.
- **A page title shrinks only as far as its longest word needs** (D232), so no line breaks inside a word. A title that fits keeps Starlight's size, and so does every heading under it. The build adds up that word's letter widths in Syne 800, a number that ends the title counted with its word (`src/lib/title-fit.mjs`), and `chrome.css` divides the title's own column by the sum, with 2% to spare and never below `--prose-size`. A landing's name and its cards' titles are fitted the same way, the cards' in Syne 700 (`landings.md`, "Cards"). The widths are literals read from the fonts: a new `syne-700` or `syne-800` file means reading its own again.
- The paragraph gap rule carries `:not(:where(blockquote *))`, because `.sl-markdown-content blockquote p { margin: 0 }` is (0,1,2) in the same layer and loses to its (0,2,1): without the guard the gap leaks into every blockquote. Never simplify it away.
- **Toggle titles are one system:** `--toggle-title-face` and `--toggle-title-weight` on `details.toggle > summary` (the Toggle and PasswordReveal's block mode); no variant carries its own face or weight.
- **A closed toggle's body stays out of the clipboard** through the `::details-content` rule in `prose.css`: `user-select: none`, never `display: none`, which would also hide the body from find-in-page (see `components.md`, "Invisible to the eye is not invisible to the clipboard"; D115).
- **Headings:** h2 text-coloured with the lime `# ` marker and a lime-to-cyan rule, h3 `--tp-h3-ink` with no marker, h4 `--sl-color-gray-2`. A heading's colour is also its TOC rung, and the h2 rule's colours are the reading hairline's (see `chrome.md`, "The colour ladder" and "The reading hairline"): change them together.
- **The lead label** (D163, D164, D166, D184): the lead quote opens with a callout-style label, `Overview` or `Goal`, and wears a 1px lime edge. It keys on `blockquote[data-lead]`, which `plugins/remark-transform-lead.mjs` writes on the first block only (see `content.md`, "The lead quote"), so section intros never carry it.
  - The icons are background images with the label's colour written in (`--lead-icon-overview`, `--lead-icon-goal`, per theme in `tokens.css`): a background image cannot take `currentColor`, and a mask would cut the word. Change `--sl-color-accent` (dark) or `--tp-lime-ink` (paper) and change all four values.
  - The light edge restates the paper lead's shadow (`box-shadow` is one list): keep the two light rules in step. Keep the `goal` rule after the base rule; it wins on source order.
  - A `---` inside the lead opens a second part (D230): a hairline at 24% of the label's colour, as the Assessment's is, and, on an overview, a `Target` label on the paragraph or list after it. A goal gets the line alone.
- **Inline code** (`:not(pre) > code`) is its own object: a rounded neutral chip, its identity the ice ink of its glyphs (`prose.css`), unlike the code blocks; in a coloured callout it takes `--cl-code-ink` (see `components.md`, "Callout"). How chips group and wrap is the build's (see `content.md`, "Build-time plugins and guards"; D158, D161).
- **Screenshots wear the code frames' square edge** (D032; `starlight-image-zoom-zoomable img`), and white captures stay bright on dark: that white is the content's (D140).

## Platform palette and inks

- **One palette everywhere** (D011, D127): home's star map and log, About's practice rings, sidebar dots, writeup badges, landings. A platform's hue is a literal wherever it is used, with no shared token (copies in `pages.css`, `chrome.css`, `components.css` and both marketing pages): a hue change edits every copy.
- A sidebar dot is one literal in both themes; its low contrast on the light rail is a known trade-off.
- **Accent and ink** (D094), both in `pages.css`: the accent is the identity, never retinted, read only by display type and non-text uses; the ink is the text variant, for the body-size text the light accents miss. Dark sets `--pf-ink: var(--pf-accent)` in one rule, never four repeated hexes; the light inks are literals solved into one band, about 5.75:1 on bare paper (model A), where a new platform's ink goes too.

## Taxonomy palettes

The colours a writeup's classification wears on the landings, the writeup row and home (D110); what a middle directory means is in `content.md`, "Taxonomy: where a writeup lives".

- `tokens.css` holds the difficulty arc (`--tier-easy` to `--tier-insane`) and the category ring (`--tx-blue`, `--tx-teal` and four more, PicoCTF only). Dark values sit at about half a platform accent's chroma, so a category reads as a label, not a rival identity. Light values are solved so a 12px/600 label clears 5.1:1 on its same-hue fill over paper (model B), which keeps it above the text bar under the dot grid.
- **Neither palette holds a reserved hue:** no lime, cyan, purple, red or yellow (the platforms and the secondary; gold and the Linux chip also sit on the yellow seat), and no gold or amber. Every hue keeps at least dEOK 0.065 from every chip and accent it can meet on a page, except that a tier and a category are exempt from each other (D193). `tokens.css` lists the kinships under the floor; when to re-check one is in `content.md`, "Taxonomy: where a writeup lives".
- The `.tx-<slug>` classes in `components.css` (one per tier, one per PicoCTF category) each set `--tx`. Consumers read `var(--tx)`, never a token, so a hue moves in `tokens.css` and a slug's hue in `components.css`. Each also sets `--ink`, the hue's dark value written out, which a landing's stickers are mixed from in both themes (`landings.md`, "Stickers"). Home copies the dark hues as its own `.tx-<slug>`, and the `.dpips` geometry with its forced-colours rule: a retuned dark hue edits all three. `.tx-wargame` is no taxonomy: it wears the platform's ink.
- The palettes meet only on home, always under a platform that uses one of the two, and share only Easy's light hex. In the lab log and a star's popover the glyph separates the axes: round pips for a rating, a square swatch for a category (never mistaken for a sidebar dot); a platform's breakdown bar has bare segments. `badges/DifficultyPips.astro` is the only pips markup.
- **Under forced colours the pips step out of the forcing** (`forced-color-adjust: none`) and draw their rings and fills in `CanvasText`: a fill is a background, which a contrast theme forces to the page colour, so every rating would read as four empty rings (D216).

## Signature effects

- Reading stays calm: no tilt or scroll-reveal on writeup body text, and none on a landing, where nothing moves until the reader does.
- **A hero glow holds its pools whole** (D133): on `.pi-glow`, every radial pool fades to transparent inside the box, so no box edge shows at any width.
- **No sideways scroll: the clip pair** (D110). The glow alone may overflow the viewport. `html:has(.pi-index)` and `body:has(.pi-index)`, both `overflow-x: clip` in `pages.css`, clip it, and both are required: overflow propagates to the viewport from the root, and from body only while the root is `visible`, and the box whose value propagates clips nothing itself. `clip`, never `hidden`, which makes body a scroll container and strands every sticky descendant.

## Settled, do not re-propose

- The blue, cyan, violet and orange writeup badge palette: rejected. See D011.
- The risograph title-misregistration (offset ghost) effect on light: rejected. See D017.
- Gold or amber as a difficulty or category hue: rejected, gold is the flag-loot signal and amber the PasswordReveal waypoint. See D110.
- Retuning Easy's or Web Exploitation's blue apart: rejected, it re-solves a palette every landing and both themes rely on, for one page. See D193.
- Holding a tier and a category to the 0.065 floor: rejected, the spec would claim a distance home does not keep. See D193.
- One shared ring for difficulty and the categories: rejected, four hues spread round the wheel read as labels, not a scale; single-hue ramps, a yellow or amber seat and HackTheBox's own green, yellow, red, purple scale went with it. See D110.
- `overflow-x` on `html` alone to stop a landing's sideways scroll: rejected, the root's value goes to the viewport and the root then clips nothing; it takes the pair. See D110.
- A warmer or darker yellow for OverTheWire, Mustard `#f3c500` among them: rejected, each lands 0.02 to 0.06 from the flag gold. See D127.
- Citrine `#dfdd00` for OverTheWire: rejected, it leans toward HackTheBox's lime. See D127.
- Orange `#fb7e22` for OverTheWire: rejected, it sits by VulnHub's red and the Linux chip. See D127.
- One Syne fallback face for every weight, a single 800 face, regular Arial declared at 600 and up, Arial Black, or fallback metrics from arithmetic: rejected, each misfits a weight or loses the bold. See D131.
- `--sl-color-accent-high` for all small lime text on paper: rejected, highlight words go near-black and AttackPath's lit run sinks into its caption. See D138.
- `#447000` or `#426d00` as the light lime ink: rejected, the first misses AA on the darkest grid dot, the second nearly duplicates `#3e6700`. See D138.
- Rounded screenshots, a mat, `--sl-color-hairline` as their dark edge, dimming white captures on dark, a "tap to enlarge" mark: rejected. See D140.
- Grey inline code, or a heading hierarchy carried by weight alone: rejected, the page loses its voice. See D161.
- Lime inline code, a `##` marker on the h3, and a dimmed solid lede bar: rejected. See D161.
- The dark h2 rule's cyan stop in the h3's soft `#9de2ea`: rejected, the neon sits better with the cyan link icon. See D163.
- The paragraph gap or 1em above an h3: rejected, too near a card above it. See D220.
- Section intros told from the lead by a quiet card, the lime bar alone, a fading wash, a softer `>` marker, or a larger lead: rejected. See D163.
- The lead's card taking in the badge row under the `Overview` label: rejected, the badge row stays above the card. See D164.
- Section intros told apart by an outlined (ghost) card or corner brackets: rejected, the intros stay as they are. See D164.
- The lead label in Title Case: rejected, it reads as a chip, not a callout label. See D184.
- A VulnHub overview's second part loose under the card (it reads disconnected), after a line break alone (a block people skip), under the plain grey rule (it needs colour), in a callout of its own (Intel's colours), or without its `Target` label (it fits less well): rejected. See D230.
- A negative offset drawing the image-zoom control's ring inside its chip, and thickening any ring: rejected, a ring is fixed by its colour, never its geometry or width. See D126.
- `outline: none` on the search field: rejected, it takes the ring from contrast themes too. See D236.
- The search field's ring on the field's own edge, or a script that tells a key from a mouse there: rejected, the first is still a thicker line on every click, the second a script for one field. See D236.
- JetBrains Mono for About's prose, and a Geist 500 face for one line: rejected, About is read, and its roles read 400. See D201.
- Geist 700 for prose bold or a toggle title: rejected, it out-shouts the text beside it. See D225.
- JetBrains Mono for toggle titles: rejected, they read as terminal voice, not as labels. See D225.
- The pips' `CanvasText` left under the forcing: rejected, a forced background keeping an author's system colour is each engine's choice. See D216.
- The link's colour (`currentColor`, `LinkText`) for the pips: rejected, a rating reads alike in a chip, a card and a log row. See D216.
- One smaller size for every page title on a phone, Syne 700 for titles there, CSS `text-fit`, hyphenation (automatic or a soft hyphen), or a script that measures and shrinks: rejected, the build fits each title to its own longest word. See D232.
