---
paths:
  - "src/components/*.astro"
  - "src/components/status-codes.ts"
  - "src/components/badges/**"
  - "src/styles/{components,utilities}.css"
  - "src/lib/{chip-units,external-links}.mjs"
  - "src/assets/icons/**"
  - "public/icons/**"
---

# Writeup components

## Every component

- **No build-time randomness:** component frontmatter runs at build time, so a random value is baked into the HTML and changes with every build, and upgrades are verified against byte-identical builds (D106). Derive it from the content: FlagCapture seeds its cipher from the flag, AttackPath hashes its chain for its ids. A client script may use randomness (FlagCapture's decode).
- **Bad props fail the build:** `astro build` does not type-check `.astro` props, so a component whose bad prop would ship in silence checks it in its frontmatter and throws, naming the fault. Callout's and FlagCapture's `type` are checked by the taxonomy guard instead (see `content.md`, "Build-time plugins and guards"), so a new `type` joins its list.
- **A component whose children are running prose joins `PROSE_COMPONENTS`** in `src/lib/chip-units.mjs`, or the inline-code chips inside it never group (see `content.md`, "Build-time plugins and guards").
- **A component that lists writeups reads them through Starlight's draft filter,** the expression Starlight's `utils/routing` uses for routes, in `routedDocs()` (`writeups.ts`; D111, D222). Unfiltered, production ships a card or a `/secret` target for a draft that has no route, and `npm run dev`, where drafts keep theirs, hides the break.

## AttackPath

A guided infographic for a privilege-escalation chain: nodes climbing toward the goal, walked one step at a time, with a dossier panel per step (D078, D079, D124, D165). Every HackTheBox writeup carries one under `## Summary`, in the data shape written there (see `content.md`, "Machine writeups: HackTheBox and VulnHub").

- **Linear chains only:** one spine, no branching, at least two nodes. The dossier's keys are one closed vocabulary that the build enforces, so the label column stays still while the values change.
- **Computed from the node count, never tuned to one chain:** the climb, each node's `--t` and the ramps it drives, the edge labels' tilt. The name's weight is one step, Medium before the midpoint and Bold from it: JetBrains Mono ships only 400, 500 and 700, and a weight between 400 and 500 resolves to 500 and one above 500 to 700, so a weight never ramps.
- **Colour:** the accent is the site lime in a writeup (`--pf-accent` exists only under a `.pf-*` ancestor). Gold is the prize: the goal's node, panel and connector, the step count and Next at the end, and the spark on every hop, while each dot mixes from the accent toward gold by its `--t`. Shapes and words read different golds, as in FlagCapture. Only the current hop's technique is lit.
- **Hierarchy is colour and scale, never group `opacity`:** a future node is a clickable control, and no opacity keeps its text at AA and its state visible. Every state and all chrome text clear AA in both themes (see `css.md`, "Contrast models"), on paper through the lime carve-out (see `design.md`, "Light mode: paper and text inks"). A light-only rule on a node or panel carries `:not(.is-goal)`, and one on a connector `:not(.is-goal-conn)`, or its theme prefix out-specifies the goal's gold.
- **One tab stop per chain, beside Next:** a roving `tabindex` on the nodes, an empty one on the strip: with none, Firefox stops there, and `-1` lets a click focus it. With focus inside, the arrow keys move the step: from a node focus follows, and Home and End jump to the ends; from Next it stays put. The hint shows while a node has keyboard focus and describes each node (`aria-describedby`).
- **Screen readers:** the root is `role="group"` named by its title; each node's name carries its state word (the check is `aria-hidden`, and `aria-current` marks one node); a polite status line says each step once. The dots are an `aria-hidden` pointer shortcut outside the tab order.
- **Next uses `aria-disabled`, never `disabled`,** which drops focus to `<body>` on the last press: the click path is guarded and the hover rule keys off `:not([aria-disabled='true'])`. At the goal it becomes a gold "Compromised" state, still focusable.
- **The dossier:** one `<dl>` per panel, its rows told apart by colour, weight and size, never by position. All panels share one grid cell, the inactive ones `visibility: hidden` and `user-select: none` with `hidden` kept (without the stylesheet they fall back to `display: none`), so the dossier holds its tallest panel's height and the dots and Next never move. Each panel is a subgrid under `@supports`, never a second declaration, which the minifier can fold away; Chrome 111 to 116, inside the build's floor, lack subgrid, and there only the seam shifts between steps.
- **One clock:** a single `requestAnimationFrame` loop moves the camera, the spark and the line it draws; split across a CSS transition, the spark drifts backwards while the strip scrolls. The goal blooms once, after the frame settles, its ripple inside the gutter so the strip never widens. Under reduced motion a step swaps instantly.
- **The edge fade sits over a gutter, never an endpoint node** (D082): `--ap-fade-w` sets both the mask band and the spine's inline padding, the one knob for fade strength.
- **Fallbacks:** forced colours give the current node a `Highlight` frame and future nodes a dashed one; without JavaScript (a `<noscript>` style) and in print the dossier lists every step and the controls step aside; the stage stays `inert` until the script wires it, so nothing dead can be pressed.

## Callout

`<Callout type label?>` from `Callout.astro`, styled by `.cl` and `.cl-<type>` in `components.css`, for `recon`, `loot`, `intel`, `vuln` and `defense` (D026). Where each type goes in a writeup is set by the content rules (see `content.md`, "Machine writeups: HackTheBox and VulnHub").

- **The root is a `<div>`, not an `<aside>`** (D132): a screen reader reads the label, then the box in order, with no ARIA.
- **The recon rail transform finds the callout by its MDX name and `type="recon"`** (see `content.md`, "Build-time plugins and guards"): renaming either turns every rail back into bullets.
- **The glyphs are the site's own family,** drawn to the rules in `Callout.astro`'s comment; the svg is `aria-hidden`, and the component imports nothing from Starlight. The Standalone and Active Directory chips and the lead's goal glyph share the family; a new glyph joins it.
- **Five voices** (D125): a callout wears a colour the page already owns only where it means the same thing, never a platform's identity. Recon is the cyan secondary (links, port labels); loot the flag gold, because credentials are loot; vuln the magenta sudo wears (`.cx-priv`, privilege), one ink with it on paper (see `code.md`, "Code-block colour roles"); intel the one new hue, a lavender told from PicoCTF's purple by lightness and chroma; defense its own green. Intel's nearness to the medium-tier and Cryptography violets is accepted because every farther slot is near white, vuln's to the hard-tier magenta only because no page ships the hard tier.
- **On paper** the border reads `--cl-bar` (3:1) and the glyph and label `--cl-ink` (4.5:1 on its own tint, model B, and on the darkest grid dot, model C), each solved from its dark hue (see `design.md`, "Light mode: paper and text inks"). Recon and loot copy their tokens (see `design.md`, "Tokens: where the values live").
- **Inline code** takes `--cl-code-ink`, declared on `.cl` per theme because on paper body-size code needs 4.5:1 on the tint; its fill is a tint of the same accent, with no hairline.
- **Bold is ink, not weight:** `<strong>` drops to 400 and takes `--cl-emph`, the callout's hue leaned into the body text, so it reads as the callout's, not as a shout or a link. On paper it leans the undeepened `--cl-ink`, never `--cl-code-ink`, which would dull it twice.
- **A source is a `<SourceLine href from? date?>`** (D219): SourceQuote's caption alone, on its own line after the words it backs, never in recon.

## The recon rail

A recon callout's findings list becomes a `<dl class="findings">` of `.port-label` chips and descriptions at build time (see `content.md`, "Writing a writeup"). Its CSS sits in the `components` layer, not in a component, whose scoped style would be unlayered and out of reach (D091, D092, D118).

- **Computed columns:** the chip track is `max-content` and the description track `minmax(0, 1fr)`; no literal about port widths exists. A bare `1fr` takes the longest unbreakable token as its minimum and pushes the grid out of the callout.
- **The column rule sits mid-gutter at any token length,** in the callout's own border colour. The `dt` pins its own font context, so the rule's em height is the chip's (see `css.md`, "The context law"), and the chip's look stays on `.port-label`, which only the rail emits (D175).
- **It stacks when narrow relative to the text:** the callout is a named inline-size container (`recon-rail`), and below 12rem of rail the rail is one column, its rule hidden. The threshold is in rem on purpose: no normal-size layout reaches it, and phone page zoom does (see `css.md`, "Viewport laws"). The name keeps a container added in between from capturing the query.
- **The Assessment:** the closing paragraph's hairline and eyebrow key off `.cl-recon:has(.findings) > p:last-child`, so only a callout with a rail carries them.

## FlagCapture and the flag gold

Gold is the trophy, a machine's flag, and amber the waypoint, a challenge's secret (D027, D029, D137). Their meaning and every place they appear are design rules (see `design.md`, "What the colours mean"); which one a writeup uses is a content rule (see `content.md`, "Machine writeups: HackTheBox and VulnHub").

- **Shapes read `--flag-gold`, words an AA gold:** on paper `--flag-gold` misses every text bar, so it paints only shapes, the flag glyph (one mask, `--flag-glyph`, shared with the TOC entries) and FlagCapture's frame, lock and glow; the word golds are design's (see `design.md`, "Light mode: paper and text inks"). The flag headings read `--flag-gold-display`, which clears only the 3:1 large-text bar: it passes only because they are large text at every width, so a flag heading never shrinks below it.
- **Flag headings have no class of their own:** `components.css` targets `#user-flag .task-title` and `#root-flag .task-title`, and the TOC keys on the same slug ids, so a flag heading worded otherwise loses its gold in both. A `.flag-title` added by a build-time transform would be the clean hook (ROADMAP).
- **FlagCapture** sits under its heading and never repeats the flag's name or glyph: its one icon is a lock that becomes a check, and root differs from user only by gold tier, never by glyph. `--fc-id` paints its shapes and `--fc-val` every word.
- **Its frame matches the Toggle card:** the full content width and, as literals, the 6px radius and, on paper, the panel and its shadow (see `design.md`, "Tokens: where the values live"); its padding is its own, a little taller. A change to the Toggle card edits FlagCapture too.
- **Locked, it is static,** with no idle animation; capture plays the decode once with a gold glow, both skipped under reduced motion.
- **After capture the decrypt button is spent:** named for its state ("User flag, captured") and `aria-disabled="true"`, never `disabled`, which would drop focus to `<body>`. A keyboard capture (a click whose `detail` is 0) moves focus to the copy button if focus is still on the spent one; a pointer capture leaves focus alone.
- **Copy:** "Copied!" shows only once the clipboard has the flag and "Failed" when it refuses, and the captured value stays selectable. Below 50rem the pill takes the label's row, because a wrapped flag's first line ends where the pill would sit.

## PasswordReveal and the waypoint amber

A challenge's secret (an OverTheWire password, a PicoCTF flag) is pasted and left behind, so PasswordReveal is deliberately not FlagCapture: no gold, no decode, no ceremony (D174). The amber is its alone: no platform and no other component reads it (D127).

- **The mode follows the secret's shape, derived from the slot, never guessed:** inline (`password`) blurs one line in place; block (slot content, with `label` for the summary) collapses many lines as `details.toggle.pwreveal-block`. Both or neither throws. `term`, in inline mode only, renames the secret's noun wherever it is shown or spoken, and nothing else.
- **Block mode carries `.toggle`** (the card, the marker, ToggleAll's bulk expand, the toggle-title face) and has no copy button on purpose: its keys are truncated for publication, so a copy would hand over a broken key. On paper its chevron sits at 0.8 opacity, not the shared 0.5, so the control's only cue clears 3:1 (D135).
- **Both modes read the amber's tokens** (see `design.md`, "What the colours mean"), so the two shapes never drift apart.
- **Inline, one control:** a real `<button>`, the row's only interactive element, first in the DOM and drawn on the right by `order: 1`, so a screen reader meets it before the value. "Reveal" swaps in place to "Copy"; "Copied" shows only once the clipboard has the value, and "Failed" when it refuses. The button keeps one width in every state, six characters, so the value never re-wraps: a longer word breaks that. The name lives in `aria-label` alone, a visually hidden live region announces each change, and the reveal is one-way (D159).
- **A passive amber card:** the container, label and unrevealed value are `user-select: none` with no hover change, which keeps a blurred value off the clipboard; the revealed value is selectable. No `:hover` rule touches `filter`: `filter: inherit` resolves to the parent's `none` and unblurs a locked value (D041).

## Invisible to the eye is not invisible to the clipboard

Two hiding techniques fail in opposite directions, so neither borrows the other's rule (D114, D115).

- **Clip-rect hiding keeps a frame,** so a screen reader reads the text and a plain Ctrl+A copies it, unless it carries `user-select: none`: `.flagcap-real` and `.flagcap-live` in `components.css`, and every `.sr-only`.
- **`.sr-only` is defined in five places.** Starlight's rule (`style/util.css`, in `starlight.utils`) is unscoped, so it hides every `.sr-only` on a Starlight page; `utilities.css` repeats the hiding inside `.sl-markdown-content`, and Expressive Code inside `.expressive-code`. None of the three is unselectable: a second, unscoped rule in `utilities.css` makes every `.sr-only` on a Starlight page unselectable, Starlight's and Expressive Code's included, by layer order alone (`utilities` is last), with no `!important`. Home and About load none of these and carry their own rule, hiding and unselectable together, so a change to the technique goes to `utilities.css` and both pages.
- **A closed `<details>` body has no frames** but stays in the tree, so a selection can span it: `prose.css` covers the closed state (see `design.md`, "Prose and chrome type"), and `Toggle.astro` the opening ("Toggle").
- **An attribute is neither:** a `data-` attribute reaches the `text/html` clipboard flavour whatever its element's selectability, so a secret never lives in one. FlagCapture and PasswordReveal read their values from what screen readers read, `.flagcap-real` and `.pw-value`, the one place each value lives.
- **Hidden answers carry `data-pagefind-ignore`,** or a search excerpt prints them: `.flagcap-real`, FlagCapture's cipher and pill, `.pw-value` and the block mode's body.
- **Exposed on purpose:** the skip links (`.sl-skip-link`, the marketing pages' `.skip-link`) use the same technique, but they are not `.sr-only` and they unclip on focus, so a keyboard reader sees them.
- **Test with a rich-text paste target,** reading `text/html` from a real paste event, never a textarea (`text/plain` only) or `getSelection().toString()`. Keep the target out of the document during the copy: an empty editable reroots Blink's select-all at itself. Every measurement carries two controls, a poisoned clipboard proved to have landed and a control that moves (the hiding rule switched off through the CSSOM, the secret coming back), or a copy that silently does nothing reads as a clean pass off stale contents (D114).

## Toggle

`Toggle.astro` renders `details.toggle`, its summary from the label through `set:html`. Its title is one system with every toggle's (see `design.md`, "Prose and chrome type"), and ToggleAll opens and closes them (see `chrome.md`, "ToggleAll").

- **The label is grouped first** (D158): `set:html` bypasses `rehype-group-inline-chips` (see `content.md`, "Build-time plugins and guards"), so Toggle runs that plugin's module, `groupLabelHtml` in `src/lib/chip-units.mjs`, over it, and fails the build on any markup but text, character references and a bare `<code>`, naming the file and the label.
- **Opening never pulls the body into a selection already made:** a selection reaching past the toggle's start is clamped to end before it, never emptied, and closing is left alone (D115).

## Principle

The closing coda, `<aside class="principle" aria-label="Principle">` from `Principle.astro`, rendered after the content by `overrides/MarkdownContent.astro` (see `chrome.md`, "Starlight component overrides") from `principle:` on HackTheBox writeups only (see `content.md`, "Frontmatter"); never placed by hand (D037, D107).

- **It stays a named `<aside>`:** a side note by design, unlike the callouts (D132). Reader View drops it: accepted.
- **An epigraph, not UI:** no border, background, glow, icon, motion or accent colour; its dinkus is decoration (`aria-hidden`, out of search).

## SourceQuote

`<SourceQuote href from? date?>`, imported by hand, keeps a sentence a writeup relies on on the page (D183, D185).

- **HTML's model:** `<blockquote cite>` in a `<figure>` whose `<figcaption>` reads "From {from} on {host}, {Month YYYY}.", each optional part dropping out, and names the figure through `aria-labelledby`.
- **The build fails** on an `href` not https or on the site, an empty `from` or SourceQuote, a SourceLine with content, a `date` not `YYYY` or `YYYY-MM` (the source's own, D172), or any other prop.
- **Typography, not a surface** (`.source-quote` and `.cl-source` in `components.css`, no `not-content`), both captions from `SourceCaption.astro`.

## Badge system (WriteupMeta)

`badges/WriteupMeta.astro` is the metadata row under a writeup's title: chips for Platform, Category (PicoCTF), OS and Environment, then a neutral Difficulty chip. `plugins/remark-inject-writeupmeta.mjs` injects it (see `content.md`, "Frontmatter"); nothing writes it by hand (D050, D080). `ReadingProgress` keys on its `.writeup-meta` (see `chrome.md`, "The reading hairline"): renaming that class switches the hairline off.

- **An axis with no honest value drops its chip,** never invents one and never falls back, so `os`, `difficulty` and `category` are optional (D076, D109). The unions in `icons.ts` mirror the enums in `src/content.config.ts`: change both.
- **Static `<span>`s until the filter routes ship** (D056, ROADMAP): the `<a>` versions sit commented in the component as a starting point. Every chip answers the pointer in its own colour, and none answers a click (D141).
- **One custom property per chip value, `--wm-c`,** paints the label, the monochrome glyph, the border, fill, glow and focus ring, so they move together; there is no separate ink token. Platform chips copy the platform palette as literals (see `design.md`, "Platform palette and inks"), OS and Environment chips carry their own identity colours, and the category chip and the Difficulty chip's pips read `--tx` (see `design.md`, "Taxonomy palettes").
- **Light labels are solved, not eyeballed** (D073): each 12px/600 label clears 4.5:1 on its own fill over paper (model B), solved to about 4.8:1 for antialiasing by the OKLCH method (see `design.md`, "Light mode: paper and text inks"). Yellow and amber lose the most chroma as they darken: the price of AA, not a solver limit.
- **`--wm-glow` exists only on dark HackTheBox:** a light one would never render, because the light shadows read `--wm-c`.
- **Linux and OverTheWire share every Bandit row,** so they separate on lightness as well as hue: on paper, hue alone does not part two low-chroma chips (D074). Re-check the pair when either moves.
- **Difficulty:** the word once and the magnitude in `badges/DifficultyPips.astro`, painted by `.dpips` in `components.css` because the writeup row and the landing card both render it; home keeps a copy. The filled pips read `--pips-c`, which their container sets, and the unfilled ones are rings in the same colour, so the denominator shows on paper. The discs are `aria-hidden`, and "Difficulty N of 4" is visually hidden text.
- **Topic tags are parked** (ROADMAP): no `.tag-*` rules exist or come back; a future tag chip takes the category ring's model.

### Icons

- **Logos and icons are SVG;** a PNG is only for a detailed illustration.
- **`badges/icons.ts` is the one registry,** split polychrome against monochrome, not logo against glyph (D072).
- **Polychrome marks** (VulnHub, PicoCTF, OverTheWire, Linux) are `<img>`s from a `?url` import, as `currentColor` would flatten their fills, and load eagerly, because the row sits above the fold. Only Linux ships as a hashed file; the others inline as `data:` URIs (see `infra.md`, "Toolchain and the browser floor").
- **Monochrome marks** (HackTheBox, Windows, Active Directory, Progressive, Standalone) inline through `?raw` and `set:html` and tint from `--wm-c`. Inlining needs an import and `public/` is outside the import graph, so their files live in `src/assets/icons/`; Standalone is drawn in `icons.ts`.
- **One hull-area grid holds the pictograms:** each viewBox is framed so its ink's convex-hull area matches a circle filling the 15px `.wm-ico` box, measured by rasterising the glyph alone, never from path data, and a sparser glyph clamps at 15px on its larger side. Only the framing moves, never the artwork. The category swatch (`categoryGlyph`) is off the grid on purpose, a colour sample smaller than the pictograms (see `design.md`, "Taxonomy palettes").
- **`public/icons/`** holds the platform marks, named by literal `/icons/` path in `src/lib/taxonomy.mjs`, for `PlatformIndex.astro` and About. They differ from the chip glyphs on purpose (the chip copies are framed for the grid, and `public/icons/htb.svg` is the brand mark where the chip's is a monochrome glyph), so a new logo edits both trees. Both HackTheBox files are framed on the ink, one squared viewBox: on its original canvas the brand mark read small beside the others, so a re-export keeps that frame.
- **Accessibility:** every glyph is `aria-hidden` (an `<img>` takes `alt=""`), and each value follows a visually hidden axis name ("Platform: ", "Category: ", "Operating system: ", "Environment: ") that carries `data-pagefind-ignore`.
- **`set:html` injects a glyph verbatim,** so `inline()` in `icons.ts` strips what would reach the chip's accessible name; it is safe while no glyph holds `<text>` or `xml:space="preserve"`. A third-party credit goes in an attribute on the svg root, never in a `<metadata>` block, whose text reaches the name and the search index, or a comment, which is stripped.

## The 404

`NotFound.astro` shows the last part of the address in giant letters, the wrong ones hanging loose, and a field above it judges any other address as it is typed (D240, D241, D242). Its headline is the page's `h1`: `pages.css` hides Starlight's title.

- **Its pages are built, never listed:** `routedDocs()` less the 404, and the files of `src/pages`. A page is known from the build that publishes it, and a draft never is. `robots.txt` is a page to every rule too, and only the hint's count leaves it out.
- **The first rule that fits an address wins,** in the order `judge()` holds: `/secret` in any folder, a real page, a stock reply, a status code, the right last part in the wrong folder, a folder, the beginning of a last part, the address read again, a near miss, nothing. Only last parts are compared, except when the address is read again. While someone types, a folder or a beginning is not called out: letters that fit simply hold.
- **A page is named only when it is close, or when it is the last one left. `/secret` is named only once it is guessed:** an address close to it is told no more than that, its letters offer no repair, and it loses every tie. It never shows in grey, and reading an address again never finds it.
- **Close is one slip for every four letters of the shorter name, rounded up, and three at most.** Two neighbours swapped are one slip. Under four letters it is one, only once they land or press Go, and only for a page in the folder they asked for: any three letters are close to something. On a tie, the page that begins with what they typed wins.
- **An address that fits nothing is read again, word by word,** for the names people bring from memory. A word is dropped only when it says where a page is or what kind of page it is: the page's own folders, a platform's initials, a few fillers. What is left has to be the page's name, or its beginning once a word was dropped, so a word from the middle of a name finds nothing. Separators don't matter, except between two numbers, and neither do digits written for letters.
- **A status code answers for itself,** from `status-codes.ts`, one row a code, and a number without a row still gets an answer. The sign answers with what it can already do: a 2xx goes up in the colour of a mended name, a 5xx hangs loose, a 410 drops off, and the rest hold.
- **While someone types, the field finishes the name in grey,** as a shell does: the letters that every page left goes on with, and nothing when they share none. The line names the last page left, and Go opens it. At the end of the text the right arrow takes the grey, or that page's whole address, but never while an input method is composing. Tab leaves the field. The grey is hidden from a screen reader, which has the line.
- **The field works like an address bar:** the first click or tap takes the whole address, and the next one places the caret. A tap on selected text would only bring up its menu, so on a touch screen the second one clears the selection first.
- **The prefix, the typing and the grey share one baseline,** set by `align-items`, never by centring. The input's height is a length, because Firefox lines the texts up before it works out a percentage. An invisible copy of the typing holds the grey's place and scrolls with the field. Its column is `minmax(0, 1fr)`, or the copy stretches the field on a phone.
- **Nothing moves when the words change.** The hint and the words under the sign keep the room of the longest answer (`--nf-under`, `--nf-say`), and the sign gets what the first screen has left (`--nf-tall`), so longer copy changes those numbers. An address that can't fit even in the smallest letters makes the sign grow, and never covers the headline.
- **The live answer under the field is for touch screens alone** (`hover: none`), where the keyboard covers the headline. With a mouse it would only repeat it, so the hint stays.
- **On a phone held sideways the hint and the live answer stand beside the field.** The keyboard leaves about 70px of the page there, so they share one row that fits it and never grows, and no answer takes more than three lines. There is no height to spare either, so the sign keeps its room even while it is empty. While the field has the focus the page gives up its scroll padding, which is more than those 70px: Chrome would scroll the line being typed out of sight to keep clear of it.
- **The address is a stranger's text on this site.** It is only ever written as text, a style only ever gets a number the script worked out, and a link only ever comes from the page's own lists. The CSP allows inline scripts, because Starlight needs them, so it is no second net here. A letter that shows as a blank stays encoded, so a link cannot hang a sentence on the page. An invisible character inside a visible letter stays as it is, because several scripts and many emoji need it there. An address that cannot be decoded shows as it came.
- **The field and the sign share one limit,** which the build works out from the longest address it knows, pasted whole. A longer link is decoded and then cut to it once, before anything reads it and never inside a letter, so the field, the sign and the answer always hold the same text.
- **One rule for every script, and the code names none.** About any letter the page asks the browser where it ends (`Intl.Segmenter`, code points where it is missing), how it looks (drawn once on a canvas, in whatever font the visitor's system gives it) and where it stands (the whole name set once in a hidden copy, which also tells a name that runs from right to left). So a letter Syne cannot draw hangs, matches and mends like any other.
- **No script moves a letter** (see `css.md`, "No frame writes an attribute"). The script finds each letter's nail in its ink, and every loose letter shares one CSS swing about the angle it comes to rest at, so none is placed by hand. That angle is a small share of the letter's true balance, between two limits: the name has to stay readable, and at its true balance a z reads as an N.
- **The script measures in em, and CSS works out the size,** so a resize needs no script: only the browser knows this word, where the build knows a page's title (see `design.md`, "Prose and chrome type"). The sign breaks over as many lines as make its letters largest, after a hyphen or inside a long part, and stays on one line unless breaking clearly pays. Its letters get the room they reach into above and below, through the whole swing, so none is trimmed and none touches the words around the sign.
- **The fonts and the canvas can both fail.** The sign waits a second for its fonts at most, hangs in what there is and is measured again when they land. A browser that guards its canvas gives no ink to read, and the letter takes a default nail and lean.
- **Each loose letter or gap is a button named for what it does,** and where one tap mends everything there is one button, named for that. Every other letter is silent. The headline and the line always say what is still wrong, so they change with each letter mended. A screen reader hears both, and while someone types only once they pause. No script focuses the field, which would open a phone's keyboard over the sign.
- **Without JavaScript it is a finished, plain 404,** with no field. An inline script keeps that version from showing first.

## Settled, do not re-propose

- Reusing FlagCapture for wargame passwords: rejected, a password is a waypoint the reader pastes, not a trophy. See D041.
- A native `title` tooltip on PasswordReveal's button: rejected, it looked bad; the name lives in `aria-label`. See D041.
- A way to hide a revealed PasswordReveal value again: rejected, the reveal is one-way. See D159.
- The PasswordReveal block's chevron in the amber accent at full strength: rejected, it would be the one chevron not drawn in its own label's ink. See D135.
- Moving PasswordReveal's amber or the flag gold along with OverTheWire: rejected, the waypoint and the trophy share one idea and one goal, a secret or reward the reader captures, and keep their values. See D127.
- The small-text gold ink on the flag headings: rejected, it sits far above their 3:1 bar and turns the gold brown. See D137.
- Grey callouts with only vuln coloured: rejected, the reading column loses its voice and the warning red would still be VulnHub's. See D125.
- A new hue for every callout type: rejected, the warning red the wheel has left sits within 0.08 of VulnHub's, a platform claim the box does not mean. See D125.
- Intel sharing recon's cyan: rejected, the two sit together in nearly every writeup and read as one box. See D125.
- Callouts as asides, named with `aria-labelledby`, or given `role="note"` or `role="group"`: rejected, a named aside reads its label twice and stays a landmark, `note` is announced inconsistently and `group` adds "grouping" to every box. See D132.
- Light callout tints at 7% or 9%: rejected, 11% stays. See D163.
- Weight for bold in a callout: rejected, Geist 700 out-shouts the Geist 600 toggle summary and 600 only ties it. See D171.
- A percentage cap on the recon rail's chip track: rejected, `fit-content()` alone cannot cap a token with no break opportunity, and with `overflow-wrap: anywhere` it contains only by breaking the chip mid-token. See D118.
- A tighter recon-rail gutter on a phone: rejected, it saves a line on a few rows, mostly at 375px and narrower. See D225.
- A wider closing maxim, or one with no cap: rejected, on one line it nearly fills the column and stops reading as an epigraph. See D225.
- Taking the hover away from the static badge chips, or a neutral hover on the Difficulty chip: rejected, the row answers the pointer as one, each chip in its own colour. See D141.
- An overview-first AttackPath that shows the whole chain at once: rejected, it reads as dense and overwhelming, and the component's point is one step at a time. See D165.
- A Replay control that plays the AttackPath chain end to end: rejected, it runs the chain in about a second without opening a step or letting the reader set the pace. See D165.
- MITRE ATT&CK ids and defence notes in the AttackPath dossier: rejected, they crowd every panel and make the chain harder to follow. See D165.
- A progress bar beside AttackPath's step count: rejected, the count, dots and nodes already say the step, and its fixed width scrolled narrow screens sideways. See D165.
- `-1` on AttackPath's strip, alone or with a `blur()`, or hiding it: rejected, each breaks a click, a selection or a scroll. See D233.
- A borrowed sentence as a `>` quote (the author's lime card) or a build-time Markdown convention: rejected. See D183.
- An embed, a link preview or a repository copy of a source: rejected, for the CSP, copyright and upkeep. See D183.
- Archive copies beside a quote or a reference link: rejected, what matters lives on the page. See D183.
- An accent, a Toggle or the citation on top for SourceQuote: rejected. See D185.
- A source as Callout props, or a SourceQuote inside a Callout: rejected. See D219.
- The 404 as a status code dial, a torn page to shade, a wall that knocks back, or another playable page: rejected, none finds the page. See D240.
- The 404 always naming the nearest page: rejected, an address close to nothing would get a writeup at random. See D240.
- Naming `/secret` in the 404's hint: rejected, the trail is the way in. See D240.
- The 404's letters swung by a script: rejected, no frame writes a style. See D240.
- JetBrains Mono for the 404's sign: rejected, every letter is distinct in it, but it is the interface's face and the sign is a headline. See D241.
- Hanging a word that Syne cannot draw in one piece: rejected, it cannot be matched, or sized with the rest. See D241.
- A rule per language or script for the 404's sign: rejected, the list never ends, and the browser already knows. See D241.
- A loose letter at its true balance: rejected, it is right for a real letter and unreadable for a word. See D241.
- Tab to accept the 404's grey text: rejected, it would hold the keyboard in the field. See D242.
- The 404 finding a page by one word from the middle of its name: rejected, `/time` and `/search` would open writeups nobody asked for. See D242.
