---
paths:
  - "src/styles/**"
  - "src/components/**"
  - "src/pages/**"
  - "plugins/validate-decorative-glyphs.mjs"
---

# CSS architecture and laws

## The two surfaces and the theme pass

- **Marketing pages** (`src/pages/index.astro`, `src/pages/about.astro`) are standalone, because Starlight's splash cannot carry the hero and the constellation: their own `<head>`, an inline token block, inline effects. They load `fonts.css` and no other stylesheet from `src/styles/`. See D004.
- **Content pages** (everything in `src/content/docs/`: the writeups, the landings, the 404, `/secret`) are Starlight, restyled by the theme pass: the CSS modules in `src/styles/`, which change how Starlight looks and never what it does. Never fork or rebuild a Starlight component (see `chrome.md`, "Starlight component overrides").
- **CSS-only is a scope boundary, not a universal law.** It governs the theme pass over Starlight. It does not govern the site's own components: when a presentation problem needs structure the content does not have, add the structure, in the component or in a build-time transform when the data is already in the content (see `content.md`, "Content carries data, never presentation"), instead of encoding it as literals in CSS. See D090, D091.

## The layer contract

- **The order.** `layers.css` declares `@layer starlight, tokens, base, prose, chrome, components, pages, utilities;`. `starlight` comes first so Starlight's own `starlight.*` sublayers sit below every layer of the site's.
- **Every other module opens with that exact statement** (all but `fonts.css`, which holds only `@font-face`), so any chunk order establishes the same order. A new module does the same.
- **Never author a layered rule in a component `<style>` or in a stylesheet emitted as its own chunk:** a layer block there can arrive ahead of the statement and declare its layer out of order. Reordering `customCss` in `astro.config.mjs` changes nothing: the minifier merges each layer's blocks in the declared order.
- **Layer order decides precedence**, not file order and not selector weight, so a rule never needs to out-specify a rule in an earlier layer. See D086.
- **`utilities` holds what must win over every component,** at any weight: `.sr-only` made unselectable (see `components.md`, "Invisible to the eye is not invisible to the clipboard"), and the zeroed top margin of whatever block follows a heading, so the heading alone sets the gap under it and no component moves its margin to suit one. See D223.
- **`overrides.css` is the only unlayered surface** (next section).

## The layer law and the tail contract

- **No `!important` inside a layer.** `!important` reverses layer order, so an important declaration in a late layer is weaker than one in an early layer.
- **The tail contract.** A rule earns a place in `overrides.css` on exactly one of two grounds: it must beat unlayered CSS (a vendor stylesheet, an inline style, or a component's Astro-scoped style, all of which sit above every layer), or it carries `!important`. Every tail rule carries a comment naming what it beats.
- **A tail rule wins on specificity, never on a tie:** in the built bundle the tail sits before Starlight's, `starlight-image-zoom`'s and Page.astro's unlayered rules, and a tie settles by source order, which differs between `astro dev` and the build. So `astro.config.mjs` pins `scopedStyleStrategy: 'where'`: Astro's default gives component rules an attribute selector's weight, and they beat the tail on a green build (D226).
- **Growing the tail is a decision, not a convenience.** Reach for a layer first, or for the component's own style when the colour belongs to the component; the tail is for what layering provably cannot do, measured in a browser, not argued.
- **What the tail beats**, so a change on the other side is checked against it: WriteupCard's and PlatformIndex's own card transition and light shadow (the landing reveal, its reduced-motion kill, the light card shadow); FlagCapture's scoped animations under reduced motion (the `.flagcap` kill, `!important`); `starlight-image-zoom`'s unlayered styles for the zoomed image's close control; and Page.astro's unlayered `--sl-content-inline-start` on a phone held sideways (D160).

## Content-embedded components: the two instruments

- **`.not-content` governs reach.** A component that brings its own UI into a Starlight page and must stay out of prose styling (PlatformIndex, NotFound, SecretTerminal, AttackPath, WriteupMeta) carries Starlight's `not-content` class on its root, and a prose rule that must not reach into components is guarded with `:not(:where(.not-content *))`. Like Starlight's own guard, it excludes descendants only: a root that carries the class is still matched by a rule that names it, and is settled by precedence. A rule with no guard (the bare `:not(pre) > code` inline-code chip) reaches into every component subtree. An unguarded `h2` rule in `prose.css` draws its "# " marker before every landing card title, which is an `h2`.
- **Layer order governs precedence, and a component wins where it speaks.** Astro scopes a component's styles with `:where()`, zero specificity, so they never win on weight; they win because a scoped style is unlayered and beats every layered rule. Cite that mechanism, not the guard.
- **Consequence:** a layered rule cannot override a component's own style. Edit the component, or, where that is not the answer, write a tail rule under the contract.

## Viewport laws

Read this before writing any media query, `clamp()` floor or edge padding, on either surface. The applications live elsewhere: the bar, the phone strip, the sidebar and search in `chrome.md`, "Safe areas and a phone held sideways"; the landings in `landings.md`; home and About in `marketing.md`; the recon rail in `components.md`, "The recon rail".

### The query pair

"From 50rem" means a screen at least 50rem wide that is taller than 30rem or hovers, and "below 50rem" includes a phone held sideways. Every query at the 50rem switch, in the theme modules, in a component's style and on the marketing pages, is one of the pair:

- desktop: `(min-width: 50rem) and (height > 30rem), (min-width: 50rem) and (hover: hover)`
- phone: `(width < 50rem), (height <= 30rem) and (hover: none)`

A comma is an "or", so an extra condition is repeated in each branch. Any other breakpoint that a phone held sideways must stay below takes the same clause, as About's hero and closing arcs do: `(width < 1000px), (height <= 30rem) and (hover: none)`. An input query is not a layout query and keeps its own form: the search's key chips hide on `(min-width: 50em) and (any-hover: none)` (see `chrome.md`, "Search and the right-hand end"). Starlight's own 50rem rules cannot be rewritten, so a block puts them back for a phone held sideways (see `chrome.md`, "Safe areas and a phone held sideways").

### A phone held sideways stays a phone

A screen 30rem tall or less whose main input cannot hover is a phone held sideways, and it keeps the phone layout at any width: Starlight's menu button (see `chrome.md`, "The phone menu") and magnifier, no sidebar, the phone's heading sizes, the "On this page" strip across the screen, search filling it. Every phone qualifies (the tallest is about 440px held sideways); a 7-inch tablet is taller (its page is about 520px) and a short desktop window hovers, so both keep the desktop layout. Height with hover is the test: orientation is not (a tablet held sideways is landscape too), and nor is a coarse pointer alone (a touch tablet would lose the desktop layout). See D160.

### Covering the screen: safe areas

- **Every page declares the viewport `width=device-width, initial-scale=1, viewport-fit=cover`**: Starlight's pages through the one tag in `astro.config.mjs` `head` (Starlight's head merge replaces its own viewport tag with it, so a page carries one), home and About in their own `<head>`. Without `width=device-width, initial-scale=1` Chrome lays a page out at a desktop width and boosts its fonts; without `viewport-fit=cover` iOS Safari lays a phone held sideways out inside the safe area and fills the strips beside it with the page colour.
- **Backgrounds run to the edges; text and controls keep inside.** To the edges: the page colour, the grid, the glows, the bar with its glass and hairline, the phone strip and its open panel, the open menu, the reading hairline, home's and About's HUD and footer lines, the constellation. Inside the safe area: every line of text, every link and button. The one exception is the theme button's invisible 24px target where the button sits in the bar (About, the 404, `/secret`): its negative margin crosses the safe edge by 4px by design, its icon inside (D160).
- **A gutter at a screen edge is the larger of its own width and the inset**, `max(<gutter>, <inset>)`, never their sum: the inset already clears the island and the corners, and with no inset every value is the plain gutter. Pad the element that holds the text, never `<body>`: the backgrounds inside it would stop short of the edges, and the fixed bar and sidebar would not move.
- **The insets are `env(safe-area-inset-*)`.** Starlight's pages read them through `--tp-safe-left`, `--tp-safe-right` and `--tp-safe-bottom` (`tokens.css`); home and About, which never load `tokens.css`, write `env(safe-area-inset-*, 0px)` in their `.wrap`, `.hud`, `.footbar` and `.skip-link` rules.
- **Check the safe areas in headless Chrome with `Emulation.setSafeAreaInsetsOverride` and emulated touch,** at a phone's own size and insets (an iPhone 17 Pro held sideways: 874x330, insets 62, 62 and 21). It emulates the insets and the touch screen, not Safari, so what Safari makes of them is looked at on an iPhone, real or simulated (D160, D228). Upright, look at the foot of the screen in Safari's Top tab layout with the bar minimised: in every other state Safari's own bar lies between the page and the home indicator.

### Type sized from the safe area

Type that grows with the width grows with the safe area's width: `calc(N * var(--tp-safe-vw))` on Starlight's pages and in their components, `calc(N * var(--safe-vw))` on home and About, never a bare `vw`. Both are a vw of the safe area, exactly 1vw with no side inset, so a title on a phone held sideways keeps the size the safe area gives it. Backgrounds keep the plain `vw`.

### The 320px floor and page zoom

- **The site is supported to a 320px viewport**, in both themes. Below it is out of scope, with one named exception, the landings, whose clip would hide what it cuts with no way to scroll (`landings.md`, "Width and clipping"). Home's and About's `overflow-x: hidden` cuts nothing down to a 270px viewport, a 360 phone at 133 percent zoom. See D121.
- **Phone text enlargement is page zoom.** Chrome for Android ignores the OS font size for web content. Its own enlargement is page zoom, which makes the layout viewport the device width divided by the zoom: rem stays 16px, and media and container queries follow the narrower viewport. Model enlargement as that narrower viewport, never as a raised root font size; an emulated width lays out like the device but is not pixel-exact, since a line can wrap differently at another pixel density. The model is Chrome's: Firefox for Android scales text without narrowing the viewport, so the root-font-size findings retired for Chrome would be real there, and neither it nor Samsung Internet is tested. See D122, D123.
- **So a narrow-width defect is a hard minimum blind to its box:** a flex item whose automatic minimum is an unbreakable word, a rem `clamp()` floor that holds its pixel size while the viewport narrows, a grid track whose automatic minimum is one long token, a one-word label with no break opportunity. Answer each with something that yields with the viewport: a vw floor, `min-width: 0` on the flex item, `min(<X>px, 100%)` for a track's or a box's minimum, a container query.

### Display-type floors

A `clamp()` floor on an unbreakable display word is its rem floor evaluated at 320px, never a size fitted to the word by hand: `min(<X>rem, calc(<5X> * var(--safe-vw)))` on home and About (`--tp-safe-vw` on Starlight's pages), because 5X vw is X rem at 320. The vw term never binds at or above 320, so normal rendering is unchanged by construction; below 320 it yields with the viewport, so a word that fits at 320 stays inside the viewport at every narrower width. That guarantees the viewport, not the column: the gutter does not shrink, so a zoomed headline may cross into it. A floor fitted to the word leaves a fraction of a pixel and breaks on one character of copy. The one exception is in `landings.md`, "Hero". See D119.

## Theme behavior

- **About and every Starlight page switch between light and dark**, sharing Starlight's `starlight-theme` key in `localStorage` and `data-theme` on `<html>`, so a choice holds across both surfaces. One button switches it: About's `.theme-toggle`, and on Starlight's pages the ThemeSelect override (see `chrome.md`, "Starlight component overrides"). A click stores `light` or `dark`; there is no Auto. See D005, D146.
- **With no choice stored** (nothing, or the empty string that is Starlight's value for Auto), About is dark, its bootstrap falling through to dark, while a Starlight page follows `prefers-color-scheme` live; the first click makes the choice explicit. Both are intended.

## Contrast models

A contrast ratio is a statement about a pair, and the backdrop is the half that goes wrong: text sits on a stack of page background, wash, translucent fill, state tint and sometimes a repeating texture. Every ratio written in the spec, in a CSS comment or in a commit message names its backdrop, and where the surface is layered, its model; a ratio without one is unverified. See D094.

- **Model A, bare:** the page background plus solid ancestor fills only. A ceiling, never a verdict for an element with anything painted over it.
- **Model B, the composite (authoritative):** everything continuously painted behind the glyphs: washes, gradients, translucent fills, state tints. This is what "the contrast" means, and the bars apply to it: 4.5:1 for body-size text, 3:1 for large text and for a non-text indicator (a border, a ring, a control's only cue).
- **Model C, the per-pixel floor:** model B plus repeating texture (the light dot grid). Report it, and know its limit: a grid sampler can step over the dots and silently return model B, so a model C figure equal to its model B figure is a sampling miss, not a clean surface. Compute the floor analytically when it matters.

## Decoration says nothing to a screen reader

A character on the page for its look (the `//` before a label, the `#` before a heading, an arrow, a dot between two words, the `~` in a command) keeps that look exactly and never reaches a screen reader as itself: silent where it only decorates, read as what it stands for where it means something. "// SECURITY NOTES" is read "SECURITY NOTES", "# Recon" is read "Recon", the `~` in `/secret`'s title bar is read "home". Characters that are content keep their voice: code, notation in writeup prose (`22/tcp`, a URL, a file name), `©`, `&`, the `@` in an address, `100+`, `∞`. Check every such character, existing or new, in Chrome's accessibility tree; the build checks only part of it. See D130.

- **Generated content** is part of the accessible name. A decorative `content` carries an empty alternative, after a plain declaration as its fallback:

  ```css
  content: "# ";
  content: "# " / "";
  ```

  A browser that cannot parse the alternative drops the whole declaration, and the build's browser floor predates it (see `infra.md`, "Toolchain and the browser floor"); without the plain line those browsers lose the glyph.
- **A glyph written as text** sits in an `aria-hidden` span that holds the glyph alone, the spaces around it outside, so the words on either side are not run together. Inside a flex container the label's text takes one more span, so it stays one flex item and the space after the glyph still renders. Pagefind indexes `aria-hidden` text, so in indexed content (About's `<main>`, a landing, a writeup) the span also carries `data-pagefind-ignore`.
- **A glyph with a meaning** is hidden the same way and its meaning given in words: `.sr-only` text (the `/secret` title bar reads "home/secret"), or the control's `aria-label`, keeping its visible words (each Bandit level's sidebar entry is named "0 to 1" through `sidebar.attrs`). Such a control carries no `title`: Chrome reads a title after the name, as a description. Every `.sr-only` definition, and which of them are unselectable, is listed in one place (see `components.md`, "Invisible to the eye is not invisible to the clipboard").
- **An inline svg icon** beside the words that name its control or item carries `aria-hidden="true"`; an icon that is the only name gives its control an `aria-label` instead.
- **A `<wbr>` inside a control's or link's name** carries `aria-hidden="true"`, because Chrome reads a bare one as a space.
- **Text a script writes** follows the rule: the copy button's "✓", and the `/secret` prompt on its input line and in every echoed command, are `aria-hidden`. A decode animation scrambles an `aria-hidden` span, with a visually hidden copy of the word in front of it, because a copy placed between the word and a following full stop splits the text run and loses the kern; where the line is indexed, the animated span also carries `data-pagefind-ignore`, so the index holds the word one time, from the copy.
- **The check.** `plugins/validate-decorative-glyphs.mjs` fails the build when a character on its list reaches a screen reader; its header comment says what it reads. What it cannot see is checked by hand in Chrome's accessibility tree: writeup prose and the component chrome inside it (a Callout label, a Toggle summary, FlagCapture, PasswordReveal, Principle, the recon rail), characters off its list, search excerpts and text written at run time. A character that is content in chrome text ("CVSS > 9") fails the build as well: reword it, because there is no per-element allowance (open in ROADMAP). Its one allowance is a level title ("Bandit 0 → 1") in the h1 and the pager's link titles, so a level whose sidebar entry lacks its spoken form fails.
- **Known and accepted:** Bandit's titles keep "→" in the h1, the pager and the browser tab, and every tab title keeps its " | ": Starlight prints a title as plain text there, so a spoken form would mean changing what the page shows or rebuilding a Starlight component. The delimiter is a Starlight setting (`titleDelimiter`), but another character would only change what the tab shows.

## The context law

**A font-relative length resolves against the element it is declared on. If it sizes, aligns or spaces content in a different font-size context, it is wrong, even when it correctly tracks its local font size.** The last clause is the point: "does this `em` track its local font size" is a question the broken declaration answers yes to, which is why the unit rule in the `layers.css` header cannot catch this defect. The law supersedes that test (insufficient, not wrong).

Remedies, in strict order; reach for the first that applies:

1. **Delete the number.** Let a layout primitive compute the relationship: a `max-content` grid track cannot drift from what it measures.
2. **Declare it in the governed element's own context,** where the `em` resolves against the text it governs.
3. **Use `rem` or `px` so both sides agree,** with a comment naming the coupling.

See D090.

## Prefer computed relationships to declared ones

When two elements must align, express it with a layout primitive, not a number. A declared relationship is a standing promise to re-derive it whenever a font, a size or a token moves, and that promise breaks with no build going red. See D090.

## A pinned size implies a pinned leading

A component that pins `font-size` off the prose scale pins `line-height` too, or half its metrics still track prose and its box grows with the body while its glyphs do not: `--mono-chrome-leading` is the partner to `--mono-chrome-size`. Inline code (`:not(pre) > code`) reads `--mono-chrome-size` and keeps the leading it inherits, because in prose a pin would do nothing: the paragraph's own line is the taller, so it sets the line box. A pin would move only code that sets its own line: a value that is the whole line (PasswordReveal's), or a chip in text smaller than itself.

## The `--sl-color-white` inversion

Starlight's `--sl-color-white` and `--sl-color-black` invert per theme: white is the page's foreground, near-black on paper. A theme-agnostic declaration that reads either flips meaning between themes, so any such use is deliberate and carries a comment saying so; where the intent is a literal colour, write the literal (the light `h1#_top` gradient in `chrome.css` carries the model comment).

## A fallback pair keeps `var()` out of its newer half

A plain declaration followed by one in newer syntax is a fallback only while the newer one holds no `var()`. A declaration with a `var()` parses in every engine and wins the cascade, and an engine that cannot use it drops it at computed time, leaving the property at its initial value, so the fallback above it is lost too. Move the `var()` into a longhand of its own, write literals, or guard with `@supports`. The blockquote bar in `prose.css` is the worked case: its two `background-image` declarations carry literal stops, and the wash keeps its `var()` in `background-color`.

## Dead in effect

A rule that matches live elements but always loses is dead in effect: delete it, never migrate it, because a cascade reordering can silently revive it as a live regression. Deadness is measured (does it win anywhere, on any real page, in either theme), not read from the selector. A rule whose class a live emitter still emits is not dead: count the class in the built `dist`, not in the MDX, with the token anchored on a quote or a space, because a bare word match also finds it inside a longer class name. See D086, D077.

## Selector weight and units

Inside a layer, selector weight orders ties and may say "this case beats that general one"; it is never the tool for beating another layer. Selector flattening is dropped from the theme pass for good: each remaining multi-part selector either expresses precedence within its layer or holds against unlayered CSS. Component geometry is in rem or px, and an `em` carries a comment naming the coupling it tracks: the unit rule is in the `layers.css` header. Converting a unit can change rendered geometry, so each conversion is measured before and after, never swept. See D086.

## `:has()` on `<html>` or `<body>` only as the subject

**Never write `body:has(x) y` or `html:has(x) y`:** a `:has()` on the root or on `<body>` keeps that element as the rule's subject. Chrome keeps one invalidation set for every `:has()` outside a subject compound, and Starlight's list rule in `style/markdown.css` (`:is(ol, ul):has(> li > …) > li > :is(…)`) leaves it nothing to key on, so an element that anchors such a `:has()` is restyled with everything under it whenever Chrome walks up to it. Chrome walks for a write to any attribute a `:has()` argument names, anywhere on the page (the phone strip's rules in `chrome.css` name `style`, `href` and `aria-current`), for any element added or removed, and for a text rewrite, which `<mobile-starlight-toc>` makes on every change of the current entry, at every width, shown or hidden. See D157.

- **To pass a match down,** set a custom property on `<body>` as the subject and read it below (`--pf-landing-accent`, which `.pagination-links` reads), or key the rule on a nearer container (`.content-panel:has(.pi-index)`).
- **A `:has()` on `.content-panel` keeps the panel as the subject too.** A writeup's whole article sits in one, so `.content-panel:has(x) y` has Chrome restyle the article for every element added to it, on every writeup, whatever page `x` is for. Hand the match down from the panel instead (`--panel-footer`, which hides the 404's empty footer). The title has a panel of its own, so a rule may name it from there (`.content-panel:has(+ .content-panel .pi-index) h1#_top`).
- **Accepted:** a subject `:has()` with a descendant argument on `<html>` or `<body>` (the `overflow-x: clip` pair, the 80rem cap) spreads nothing but still puts every element on Chrome's walk. Moving them off `:has()` is open in ROADMAP.
- **Probe with the stylesheet rewritten before the page loads, never by deleting rules through the CSSOM:** Chrome's `:has()` flags on an element outlive the rule that set them.
- Starlight's release notes suggest the shape this rules out, `body:has(sl-sidebar-pane:popover-open) header`: never copy it.

## No frame writes an attribute

Anything a script moves every frame moves through an animation's time or keyframes (ReadingProgress sets a paused animation's `currentTime`) or inside a shadow root, never through the page's own attributes or inline styles: on a Starlight page, a write to an attribute any `:has()` argument names sends Chrome up the page (previous section), and the phone strip's rules name `style`. A `data-*` attribute, `aria-label` or `title` stays cheap while no `:has()` argument names it. In Chrome an animated `opacity` or `transform` gives its element a layer of its own, and the text around it is drawn differently while it moves: where that would show, the animation moves a registered custom property (`@property`) that the stylesheet reads, as AttackPath's `dial` does, with its fallback for a browser that cannot register one. Hold that animation on a `display: contents` wrapper and let the element inherit the value: Safari can stop drawing an element that holds it itself, or cut that element's transitions short. PlatformIndex's tilt breaks the law, writing inline styles on every pointer move: an open defect, not a precedent. See D157.

## Settled, do not re-propose

- Deleting a rule whose class a live emitter still emits (the legacy badge rules while WriteupCard emitted them): rejected; such a rule goes only when `dist` holds none of its anchored tokens. See D077, D110.
- Simulating Android text enlargement as a doubled root font size on an unchanged viewport: rejected, Chrome for Android has no such state. See D123.
- A layout for viewports below 320px: out of scope, with the landings the one exception. See D121.
- Changing a decorative character's look so a screen reader handles it, or leaving one for a screen reader to read as itself: rejected; it keeps its look and is silent or read as what it means. See D130.
- Moving a component's margin so it keeps the gap under a heading: rejected, the block after a heading gives up its top margin in `utilities`. See D223.
- Deleting the toggle marker's `▶ ` content and its size from `prose.css`: rejected, the glyph that Starlight's mask hides still shades the chevron's edge pixels. See D135.
- Safari's letterbox for a phone held sideways (the page laid out inside the safe area, the page colour filling the strips beside it): replaced; every page covers the screen and keeps its text inside the safe area. See D160.
- A phone held sideways on the desktop layout from 50rem (the sidebar beside the article, titles grown with the whole width): rejected; it keeps the phone layout. See D160.
