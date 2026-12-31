---
paths:
  - "src/styles/chrome.css"
  - "src/components/overrides/**"
  - "src/components/{TocTracking,ToggleAll,ReadingProgress,ThemeColor,PhoneMenu,SearchFocus,ImageZoomTouch}.astro"
---

# Starlight chrome

## Starlight component overrides

- **Never fork or rebuild a Starlight component.** Restyle with CSS; where markup or behaviour must change, add an override in `src/components/overrides/` that renders Starlight's `<Default />` and layers on top, never a copy of upstream code. Replace a component only when nothing additive can do the job. A new override is a structural change: propose it and wait for the owner's approval before building it. See D007, D146.
- **Import only from the documented `@astrojs/starlight/components/*` entrypoints:** an internal path is a private module Starlight can move in a patch release, with no deprecation and no build error. The one exception is the plugin path below.
- **A user override silences a plugin's override of the same component, and nothing warns.** A plugin claims a component in its `config:setup` hook and yields to the site: `starlight-image-zoom` assigns its `MarkdownContent` only when none is configured, so any `MarkdownContent` override drops its `<ImageZoom />` (the zoom script and stylesheet) with a green build, and zoom dies on every writeup. So `MarkdownContent.astro` takes its `Default` from `starlight-image-zoom/overrides/MarkdownContent.astro`, which only adds `<ImageZoom />` to Starlight's.
  - **The tell:** zoom stops, and the caption under every content image gets a clickable first character (the unstyled `.starlight-image-zoom-control` lays out inline over it).
  - **The check runs both ways, per component, not per plugin.** Before adding an entry to the `components` map in `astro.config.mjs`, check every Starlight plugin for a claim on that component, and chain through its override when one exists. Before adding a Starlight plugin, check its claims against that map. No installed plugin claims `PageSidebar`, `Head`, `PageTitle` or `ThemeSelect`. See D108.
- **`PageSidebar.astro`** renders Starlight's page sidebar (the right-hand "On this page" column, not the nav) as its `Default`, then `ToggleAll`, `TocTracking` and `ReadingProgress`. A page with no TOC (a landing, a splash page) never renders it. On a page whose lead quote is a goal it first renames the TOC's `_top` entry to Goal (the lead plugin's `leadKind`, read through `render(entry)`): the one override that changes route data, safe because each page gets its own copy. Its path test reads the platform table, as the plugin's does (see `content.md`, "Taxonomy: where a writeup lives"), and the rename has an upgrade check (see `infra.md`, "Upgrade path"). See D166.
- **`MarkdownContent.astro`** appends the `Principle` coda inside the content wrapper on HackTheBox writeups that set `principle:`; keep its path test in step with the guard in `plugins/remark-inject-writeupmeta.mjs`. See D107. After the wrapper it renders `ImageZoomTouch`, so that script is on every page the zoom's own is on. **`Head.astro`** appends only what Starlight omits (see `infra.md`, "Heads: social and SEO metadata") and renders `ThemeColor`, `PhoneMenu` and `SearchFocus`. **`PageTitle.astro`** wraps the title in a box that hands `chrome.css` the width of its longest word (see "Page titles").
- **`ThemeSelect.astro` is the one replacing override,** because nothing additive turns Starlight's Dark/Light/Auto select into About's single-click toggle: a real `<button>` named "Light theme", `aria-pressed` true on paper. It imports nothing from Starlight, whose ThemeProvider sets the theme before first paint, and what it stores is the theme contract (see `css.md`, "Theme behavior"). See D146.
- **Runtime exceptions, which import nothing:** `PhoneMenu.astro` (see "The phone menu"), `SearchFocus.astro` (see "Search and the right-hand end"), and `TocTracking.astro`, which hooks the TypeScript-protected `current` setter of `<starlight-toc>` and `<mobile-starlight-toc>` and mirrors the band of Starlight's `getRootMargin()`. Every write goes through Starlight's setter, so each TOC keeps one current entry and the phone strip's label follows. See D128. `ImageZoomTouch.astro` reaches into the zoom plugin the same way (see "The open picture under a finger").

## The quiet bar

Starlight's header wears the HUD of home and About: one height, one hairline, one voice. See D147.

- `--sl-nav-height` restates About's HUD height at every width: change the two together. Starlight sizes its columns, the phone strip and the anchor scroll padding from it.
- From 72rem `.right-sidebar` starts at the hairline, so its border never runs up through the clear bar. On paper `--sl-color-hairline-shade` reads `--tp-divider` (`tokens.css`), so the bar, both columns and the phone strip share one edge colour.

### Adaptive glass

- Clear at scroll 0, the glass grows its tint, blur and saturation together over the first `--tp-glass-ramp` of scroll. Every value is a token in `tokens.css` (`--tp-glass-*`, `--tp-sidebar-alpha`). See D155.
- **The frost lives on `header.header::before`** (and `mobile-starlight-toc nav::before`), never on the header: `backdrop-filter` makes its element the containing block of fixed descendants, and on the bar itself it breaks Safari's strip (below).
- **The bar's hairline is drawn over the frost,** by `div.header::after`: the header's own border lies under the frost, and at a fractional display scale or page zoom the two round to different pixels. The frost ends a quarter pixel under it (`--tp-frost-end`). The strip's line, its summary's border, is over its frost already.
- **The ramp animates one number,** `--tp-frost`, registered by `@property` and not inherited, run by `@keyframes tp-frost` on a `scroll(root)` timeline; each surface's own declarations scale the tokens by it. **No theme value inside `@keyframes`:** WebKit does not re-resolve a `var()` there, so a tint in the keyframes leaves the bar transparent after a theme switch and after a return to Safari alike, and only a reload brings it back: verify a fix both ways.
- **Each glass surface runs the ramp itself,** with the same keyframes, timeline and range, so nothing on the page inherits an animated number. The two columns take the tint alone, with no blur, as nothing scrolls under them.
- **Write timeline properties as longhands with no duration or delay:** Lightning CSS, the build's minifier, folds `animation-timeline` into the `animation` shorthand whenever it can build one, and Chrome then drops the declaration, because a timeline cannot be set through the shorthand. **The minifier also drops `-webkit-backdrop-filter`,** so Safari before 18 shows the tint without the frost.
- **Fallbacks:** each surface also declares `--tp-frost: 1`, full strength where the ramp does not run (no scroll timelines, reduced motion, no `@property`). Where it runs, the strength rests at 0, so a page too short to scroll keeps a clear bar rather than frosting for good. That rest computes as `blur(0px) saturate(1)` under a tint of alpha 0, not `none`, and draws the same pixels: not a defect. Under reduced transparency or increased contrast every glass surface is solid `--sl-color-bg`, with no filter.

### On the glass, full contrast

- A screenshot shows through the thin tint, so everything on the glass but the name reads `--tp-hud-ink` at rest, at every width: the search box, GitHub, the theme button, the phone's magnifier and menu button, the strip's label and chevron. Hover, focus and open states keep the accent. `--tp-hud-muted` is for what lies off the glass: the phone menu's footer and the strip panel's numbers. See D155.
- **Anything added to the glass is measured there,** at full strength over the worst backdrop that scrolls under it (a pure white area on dark, a pure black one on paper), on model C: against the lowest rendered pixel under it, the film grain included (see `css.md`, "Contrast models"). The one recorded exception is the strip's gray-2 rung, for depths the TOC never reaches (the Quiet strip's comment in `chrome.css`). The name, a logotype, keeps its fade.

### Safari's strip above the bar

- Safari 26 on iOS paints the strip under the status bar in the background colour of the fixed element it hit-tests 4px below the top edge, counting a pseudo-element as its host, and shows the page scrolling there when it finds none. So the film grain lies in two layers edge to edge (`body::after` from the hairline down, `header.header::after` over the bar), the bar carries a 1% wash of `--sl-color-bg`, and the frost stays on the `::before`, because a `backdrop-filter` on the bar itself makes Safari give up on one colour. See D153.
- **Keep anything full-screen off the bar's top edge.**
- Home and About have no fixed bar, so each holds a thin fixed edge of its own for Safari to find (`marketing.md`, "The bars and the skip link").

### The name, the words and the tab order

- **The name** fades from `--tp-name-from` toward `--tp-name-to`: flat without `color-mix`, the system text colour under forced colours; `h1#_top` keeps the full gradient. Every other word is set in the HUD's type, in `--tp-hud-ink`, and the accent under the pointer (an ink for text on paper).
- **Tab order:** skip link, name, search, GitHub, theme (no GitHub on a splash page below 50rem). On focus the skip link joins the bar (see `design.md`, "Focus rings and the skip link"). See D147.

### Search and the right-hand end

- **Search** is Starlight's own button, dialog, shortcut and label, in Starlight's place: from 50rem the bar's middle column starts at the article column's edge. The box shrinks with its column and never overflows; a phone shows the magnifier alone.
- **From 72rem, on pages with a contents column, the bar's first column is computed from the site's three-column layout,** because Starlight's template assumes its own wider contents column. That rule repeats the contents column's 15rem (`.right-sidebar-container`), and both are marked COUPLED: change them together, and keep Starlight's column gap, which both templates subtract.
- **Where nothing can hover** (`any-hover: none`) the key chips hide: a touch screen has no Ctrl or Cmd to press. See D150.
- **On an iPhone the page stays still as the search opens,** and as its field is tapped again. Safari scrolls a page to centre every field that takes the focus above its keyboard, so `SearchFocus.astro` has every focus of the field ask for no scroll (`preventScroll`), Starlight's own and a finger's. It changes the field's own `focus()` and never moves the focus from a focus event, or a Tab into the field would no longer select its words. On a page the reader has magnified it asks for nothing, because there the browser has to bring the field into view. See D238.
- **The right-hand end** is GitHub then the theme button; on a phone both sit in the menu's footer. The splash pages (the 404, `/secret`) have no menu, so below 50rem their bar puts the theme button in the menu button's place, beside the magnifier, all scoped to `:root:not([data-has-sidebar])`.

### The browser's own colour

- `ThemeColor.astro` gives every page a `<meta name="theme-color">` in the page colour of the theme shown, following `data-theme` live; home has no `data-theme` and stays dark. Its values copy the page colour (see `design.md`, "Tokens: where the values live"). Chrome for Android paints its bars from it only while the phone is in light mode; Safari 26 ignores it. See D152.

## Safe areas and a phone held sideways

These apply the viewport laws (see `css.md`, "Viewport laws"). See D160.

- **Two offsets, because Starlight's gutters step apart** (the bar's padding at 50em, the page's at 72rem). `--tp-safe-*-x` (an inset past the bar's padding) moves the bar's content, the menu button and, from 50rem, the sidebar's edge and the page beside it, so the search stays on the article column. `--tp-safe-*-c` (an inset past the page's own padding) pads the page where it meets a screen edge itself. The bar's offset pads `div.header`, not `header.header`, whose padding `starlight-image-zoom`'s inline style can rewrite.
- **Text in the chrome keeps the gutter law,** at both edges in the phone menu (see `css.md`, "Covering the screen: safe areas"); a rule here that must beat unlayered CSS (the image zoom's, `Page.astro`'s) is a tail rule (see `css.md`, "The layer law and the tail contract").
- **The strip's open panel breaks it:** `.dropdown` pads by the bare inset and each row keeps its own padding inside it, the sum the law forbids: an open defect, not a precedent.
- **Starlight's own 50rem rules are put back for a phone held sideways.** They cannot be rewritten, so the "A phone held sideways keeps the phone layout" block in `chrome.css` restates each under `(min-width: 50rem) and (height <= 30rem) and (hover: none)` at its value below 50rem (Starlight's, or `revert` where Starlight's phone styles leave the property alone), one named group per Starlight file. Its upgrade check sits with the others (see `infra.md`, "Upgrade path").

## The "On this page" TOC

### Which entry is current

`TocTracking.astro` decides, after the active scroll marker of CSS Overflow Module Level 5, and the CSS only colours its choice. Starlight's own choice stands except at the end of the page, for a section shorter than half a screen, and after navigation; its header gives the rules, each a fraction of the screen, and says when to delete it. See D128.

### The colour ladder

- **The current entry** (`aria-current="true"`) takes its heading's hue: the title and h2 `--sl-color-text-accent` (`--tp-lime-ink` on paper), h3 `--tp-h3-ink` (`--tp-cyan-ink` on paper, a step deeper), h4 and deeper `--sl-color-gray-2`, the flags gold. Only the current entry changes colour. The rungs are the headings' colours (see `design.md`, "Prose and chrome type"), and the focus rings follow the same heading (see `design.md`, "Focus rings and the skip link"). See D031, D051, D054, D161.
- **One copy per surface, every rung the site's own,** because inside `starlight.core` Starlight's desktop hover outranks its own `a[aria-current]`, so even the current h2 needs its rule. The phone panel's selectors match the inline `style="--depth: N;"` Starlight writes on each entry.
- **Flags** match by slug (`#user-flag`, `#root-flag`) and are kept out of the h3 rules, though they sit at h3 depth. At rest they read a quieter gold, and `--flag-gold-current` when current or hovered: a flag cannot change hue as the others do, so its shade steps clearly. The flag glyph before each (`--flag-glyph`) is the same in every state, so colour stays the only state signal. See D137.

## The phone "On this page": the Quiet strip

Starlight's own `<mobile-starlight-toc>`, restyled below 72rem in the bar's voice and on its glass. See D154.

- **`--sl-mobile-toc-height`** also sets the content's offset, the anchor scroll padding and the panel's height; the reading hairline and TocTracking read it. The strip names the current entry: on dark in its rung of the ladder, on paper in the ink whichever entry is current, because over a black terminal under the glass the paper inks fall below the text bar. Colour only, through `:has()` on the current link (Firefox before 121 keeps Starlight's white), which binds every script on the page (see `css.md`, "`:has()` on `<html>` or `<body>` only as the subject").
- The whole strip is the button. Its hover colour sits inside `(hover: hover)`, because a tap leaves `:hover` stuck on a closed strip.
- **The panel lies on the page colour,** as the desktop column does, so the ladder's contrast holds on both surfaces. Its h2 numbers are silent to a screen reader (see `css.md`, "Decoration says nothing to a screen reader"), and the current entry's wash of `currentColor` is the most paper's cyan ink allows.

## The reading hairline

- On a writeup the bar's hairline fills from the left as the page is read: `#tp-progress`, `aria-hidden`, made by `ReadingProgress.astro`. The signal is the badge row (`.writeup-meta`), so other pages keep the plain hairline, and a writeup with `badges: false` loses the line. See D145.
- It measures the whole page and follows a change of its height as well as the scroll, so a spoiler or ToggleAll moves it, and it moves without writing an attribute (see `css.md`, "No frame writes an attribute").
- It wears the h2 rule's colours, so the two read as one gradient: change them together (see `design.md`, "What the colours mean"). See D163.
- It hides while the phone menu is open, through a custom property that `<body>` hands down (see `css.md`, "`:has()` on `<html>` or `<body>` only as the subject").

## The phone menu

- Starlight's sidebar pane as a popover beside `.sl-menu-button`: the button, the scroll lock and the reading line key on `:popover-open`.
- **`PhoneMenu.astro` keeps the pane a popover wherever the page has the phone layout:** Starlight's script ends that at 50em, which leaves a phone held sideways a dead button. It watches the attribute, because a listener on the query loses the race on a turn, and sends the `toggle` event Firefox leaves out, or the page behind stays `inert`. A turn closes the menu.
- The pane hides by `:not(:popover-open)`, never by the attribute, so a closed menu never covers a page. A browser without popovers loses the menu and its button (`@supports not selector(:popover-open)`), or the menu would cover every page. See D226.
- The open menu carries no film grain, as a popover lies above the whole page: accepted.

## The open picture under a finger

`starlight-image-zoom` opens a writeup's picture and shuts it, and `ImageZoomTouch.astro` decides what a finger does in between, and where the picture lies on a page the reader has magnified. A mouse and a keyboard send no touch and meet only the rules about a resize, about asking twice, about the ring and about a magnified page. See D227, D229, D235, D237.

- **The open picture answers its own touches:** two fingers enlarge it, at most as far as a browser magnifies a page, and one moves it, so the page neither zooms nor scrolls. It shuts on a short still tap, a press of its button, Escape, Android's back gesture, a turn or a split screen. The button takes a press of any length, and a slip, as long as the finger lifts on it.
- **Once the picture starts to shut, a swipe is the page's.** On Android it scrolls the page. On an iPhone Safari scrolls nothing for it, and the next swipe scrolls as usual. The finger goes through the dialog (`pointer-events: none`), because Chrome drops a whole swipe when the element it began on is removed before the page scrolls, and it lets the page go, which the plugin holds until the picture is home. A tap then does nothing, or a double tap could open the picture again.
- **On a device with a touch screen, a resize that a browser's bars can explain never reaches the plugin,** which shuts its picture on every one: a phone sends one whenever its browser's bar moves. Such a resize leaves the layout as wide as it was when the picture opened, and about as tall (`BEYOND_BARS`). This holds only while the script's listener is added before the plugin's.
- **Any touch screen counts (`any-pointer: coarse`),** because some Samsung phones say that they hover. So on a laptop with a touch screen a slightly taller or lower window no longer shuts the picture.
- **Only a resize that shut the picture moves the writeup:** a picture that the new layout left off the screen is brought back.
- **Asked twice, the picture shuts at once.** A page can turn down one Escape or back gesture. The next has the browser shut the dialog itself, and the plugin then waits with the page locked. So the dialog's `close` event sends the window a resize, which makes the plugin finish.
- **On an iPhone the touches are claimed twice, and both stay:** cancelled as a finger goes down, and `touch-action: none`. With the second alone Safari still sends a click after most pinches and slow drags, and any click shuts the picture. So the click of a tap, or of the button, is sent by the script. Elsewhere the first does it alone, because after a tap on a box with `touch-action: none` Chrome for Android can leave the next gesture unheard, and the swipe that follows the tap that shut the picture scrolls nothing.
- **On a page magnified before the picture opened,** by a pinch or a laptop's trackpad, the picture opens over the part on the screen, it and its button as large and in the same place as on a page at its own size. The touches are the picture's there too, and the page keeps its zoom and its place. The dialog is put there before the plugin opens it, on the `<template>` the plugin copies it from, because Chrome scrolls such a page to the button as the dialog opens. The root's `scroll-padding-top` is 0 meanwhile, because a desktop WebKit scrolls to keep the button clear of it. The dialog comes after whenever `visualViewport` tells of another place, because a slow phone's Chrome can say where a finger has moved the page only once the picture is open, seconds late.
- **There a place is read against the dialog's own rectangle,** never against `visualViewport`'s offset: Safari counts a rectangle and a touch from the corner of what is on the screen, other browsers from the layout's. Safari also shrinks `window.innerWidth` and leaves `100dvh` behind when its bar moves, so the dialog's height comes from the visual viewport, and the picture's size and its way home are worked out again.
- **The close button wears its ring only when a key opened the picture.** The dialog focuses the button however it was opened, so without a key the script has the button let the focus go and take it back with `focusVisible: false`. The ring is back once the reader tabs to it.
- **An open picture shows no caption** (`showCaptions: false` in `astro.config.mjs`). The plugin's is the alt text, which the picture keeps, and every picture has a caption of its own in the writeup.
- **The arrows in both zoom buttons,** the writeup's and the dialog's, read `--tp-hud-ink` (`components.css`): the plugin gives them no colour, and an iPhone paints such a button system blue.
- **An inline SVG is left to the plugin,** the resize and its place on a magnified page included: it has no `offsetWidth` to place it by. Only asking twice and the ring are answered for one.
- The price is the browser's long-press menu, which an open picture no longer brings: accepted, because the same picture in the writeup still does.

## The sidebar

- **Taller rows** come from padding and line-height on `nav.sidebar a, nav.sidebar summary`, never `<li>` margins, so the current-page pill, the nesting guide and the platform dots stay aligned. See D018.
- From 50rem the pane wears the bar's tint alone, its hairline the edge, its scrollbar track clear, or the page's track draws a strip down a long list. Every such rule sits inside the desktop query: below 50rem the pane is the phone menu, on Starlight's solid panel. `nav.sidebar` is 0px tall around its fixed pane, so paint on `.sidebar-pane`, never on it.
- **The light moves with the page:** from 50rem, on pages with a sidebar, dark's top-left glow is `body`'s own background, scrolling away with no script, while the low glow and the top-right lime stay in the fixed `body::before`, whose dark override repeats the base rule's two: change them together. Paper keeps its fixed layer whole, as phones do. Dark's top-left and low glows burn at half strength, for a calmer page (D156).
- **The platform dots and the groups' focus rings are positional** (`ul.top-level > li:nth-child(n)` in `chrome.css`; About's dot keys on its `sb-about` class): a platform added or moved in `PLATFORMS` (`src/lib/taxonomy.mjs`) needs its dot and its ring there, or a group wears another's colour or none. Their hues follow the platform palette (see `design.md`, "Platform palette and inks").

## ToggleAll

- The PageSidebar override puts it at the foot of the right-hand TOC, desktop only, on a page with two or more toggles. It acts on `.sl-markdown-content details.toggle` alone (the Toggle, PasswordReveal's block mode): flags are FlagCapture controls, so expand-all never reveals one. See D022, D030.
- Its name carries the next action ("Expand all toggles", "Collapse all toggles"), with no `aria-pressed`: beside a name that flips, a pressed state announces the opposite of the truth.
- **It never moves the text under the reader's line,** the first line under the fixed header: toggles above it change out of view, one on screen opens downward from its title, and on Collapse all a toggle that held the line lands its card at the root's `scroll-padding-top`. The correction runs in the same task as the change, with native `overflow-anchor` suppressed for one frame, so it is the only correction. A closed toggle offers only its summary as a pin, because Chromium answers geometry queries inside a closed body too.

## Page titles

- `h1#_top` balances its lines (`text-wrap: balance`), so a number keeps its word when a title wraps: "Bandit 12 → 13" breaks as "Bandit" over "12 → 13". See D150. A title too wide for its line shrinks to its longest word (see `design.md`, "Prose and chrome type"; D232).

## Settled, do not re-propose

- Starlight's theme select restyled as an icon: rejected, one click switches the theme, as on About. See D146.
- Suppressing the pager beneath the Principle coda (a `Footer` seam for the coda): rejected, the pager stays the last thing on the page. See D107.
- A Starlight route data middleware to name the TOC's first entry: rejected while `PageSidebar` prints all TOC text, as it gives identical pages. See D166.
- "// SECURITY NOTES" in the Starlight bar, a ◂ or a dot before its name, and the name in the HUD's mono capitals: rejected, the name stands alone, in Syne. See D147.
- The search at the bar's right-hand end, a "Search writeups" label, and Starlight's own column template on pages with a contents column: rejected, the box sits on the article column's edge under Starlight's own label. See D147.
- A new tab for the bar's GitHub icon: rejected, Starlight's `social` config takes only `icon`, `label` and `href`, so it would mean replacing `SocialIcons`. See D182.
- A thicker glass tint (80% on dark, 73% on paper) for the bar's muted grey, and GitHub and the theme muted or inked only below 72rem: rejected, everything on the thin glass but the name reads the ink at every width. See D155.
- `--tp-frost` set on `:root` for everything to inherit, or written there by a scroll script: rejected, nothing on the page inherits an animated number. See D170.
- For Safari's strip above the bar: the film grain as one element over the whole screen, the grain left off the bar, and an opaque bar: rejected, the grain lies in two layers and the bar carries a 1% wash. See D153.
- Two `theme-color` metas keyed to `prefers-color-scheme`: rejected, they follow the phone's scheme, not the theme the site shows. See D152.
- One safe-area offset for the bar and the page: rejected, the two gutters step at different widths. See D160.
- The takeover rule for every "On this page" heading, not only sections shorter than half a screen: rejected, a just-clicked entry would flip to the one above on a slight upward scroll. See D128.
- Per-device or per-browser tuning of which "On this page" entry is current: rejected, the rules are fractions of the screen and scale with it. See D128.
- The 70% gray mix on a light TOC flag at rest, and a gilded fill on the current flag entry: rejected. See D137.
- The root tier's ink as the light current flag entry, or a brighter current gold on dark: rejected, each sits too close to a neighbouring state (the resting gold, the hover white). See D137.
- The h3's own ink, `--tp-h3-ink`, as the light TOC h3 rung: rejected, it misses 4.5:1 as 13px text on the darkest grid dot (model C). See D161.
- A section rail for the phone "On this page" (the hairline cut into one segment per section), or colouring Starlight's label alone: rejected, the strip is the Quiet strip. See D154.
- A phone "On this page" strip that slides away while scrolling down: rejected, it stays put. See D154.
- The phone strip's section name on paper in its TOC rung, or in deeper inks (`#1f3800`, `#013741`, `#422e00`): rejected, on paper it reads the ink. See D155.
- For the open picture on a phone, keeping the resize from the plugin and nothing more: rejected, a pinch still magnifies the page, and shutting the picture leaves the writeup magnified. See D227.
- A double tap to enlarge the open picture: rejected, every tap that shuts it would wait for a second one. See D227.
- A fork of `starlight-image-zoom`: rejected, a script beside it is additive. See D227.
- Leaving a tap to the browser, as a swipe is, while the open picture shuts: rejected, a slow double tap would shut it and open it again. See D229.
- `(hover: none)` as the sign of a phone, for the open picture's resize rule: rejected, some Samsung phones say that they hover. See D229.
- The open picture without its caption only on a phone held sideways, or with room kept for it: rejected, it covers pictures on a laptop too, and most pictures would shrink by about a quarter on an iPhone held sideways. See D235.
- On a magnified page, placing the open picture's dialog once it is open: rejected, in Chrome the page has moved by then. See D235.
- Ignoring a tap on a picture while the page is magnified: rejected, the picture seems dead. See D235.
- `touch-action: none` on the open picture on every device: rejected, Chrome for Android loses the swipe after the closing tap. See D237.
- The open picture without `touch-action: none` on any device: rejected, Safari can pan the page under it although the touch is cancelled. See D237.
- Pinning the body while the search is open on an iPhone: rejected, it resets the bar's glass and the reading line, and brings caret and tap bugs of its own. See D238.
- Moving the search's dialog after `visualViewport`: rejected, the page behind still jumps. See D238.
- An override of Starlight's `Search` for the iPhone's scroll: rejected, it is a structural change for one focus option. See D238.
- `interactive-widget=resizes-content` for the search: rejected, it changes the layout under the keyboard for every field, on Android too. See D238.
- Moving the search's focus from a `focusout` listener: rejected, a Tab into the field no longer selects its words. See D238.
- `preventScroll` for the search on a magnified page too: rejected, Safari stays magnified, with the start of the field off the screen. See D238.
- Dropping the search's focus as Safari is left and taking it back on return: rejected, on iOS 27 the keyboard then waits for a tap. Without it the field stays in view, and only the page behind moves. See D238.
- Emoji sidebar markers: rejected, the platform groups carry CSS dots. See D009.
- A series of glows repeating down the page's left edge, under the sidebar: rejected, for a calmer page. See D156.
- The sidebar lit by the coloured blocks of the article beside it: rejected, a light placed by script trails compositor scrolling. See D156.
- A cross-page global model for ToggleAll: rejected, it works per page. See D022.
- ToggleAll on a phone, in the "On this page" strip's panel: rejected, it stays desktop-only, as a bulk control fits a narrow screen poorly, each toggle works on its own, and the strip would take another override (`MobileTableOfContents`). See D022.
- ToggleAll anchoring on the section heading above a fixed line: rejected, it moves the reader by every toggle between that heading and the screen. See D169.
