---
paths:
  - "src/pages/index.astro"
  - "src/pages/about.astro"
---

# Marketing pages: home and About

Home (`src/pages/index.astro`) and About (`src/pages/about.astro`) are standalone (`css.md`, "The two surfaces and the theme pass"). Their CSS is unlayered and outside the theme pass, so the layer contract and the layer law do not bind them. Theme behavior, the contrast models, the viewport laws (the query pair, the phone held sideways, the 320px floor, safe areas and display-type floors), decoration and the context law do.

## Tokens and themes

- The marketing token block is one text in `src/pages/index.astro` and `src/pages/about.astro`: edit both copies together, and diff the two blocks after. What only About reads (its inks, glows, capability hues and light block) stays in About's own blocks.
- **Home is dark-only**, identical on every device: it reads no stored theme and has no toggle.
- **About is not dark-only:** it carries a full `html[data-theme="light"]` block, so every change there is checked in both themes, never on home alone.
- **Both pages declare `color-scheme`**: `dark` in the token block's `:root`, `light` in About's light block, and each colophon face its own, so the browser draws its own scrollbar and controls to match.
- **About's coloured text reads an ink per accent** (`--lime-ink`, `--cyan-ink`, `--magenta-ink`, `--violet-ink`): the accent itself in dark, a literal in light. The glows are fixed to the screen, so a line meets every glow its column passes under as it scrolls: each light ink is solved on the darkest of them, never on bare paper. `--lime-ink` equals `--tp-lime-ink`; `--cyan-ink` is About's own, darker than `--tp-cyan-ink`, which misses 4.5:1 there, while the accent `--cyan` stays equal to it (D204).
- Light `--muted` is solved against the HUD's "SECURITY NOTES" on the blue glow. `--muted-ink`, the colophon caption's, is `--muted` in light and, in dark, `--muted`'s hue lifted until it clears the lime glow's peak (D204).
- The capability hues (`--tx-blue`, `--tx-teal`, `--tux`) copy theme-pass literals (`design.md`, "Tokens: where the values live"), except light `--tux`, About's own: the Linux chip's hue at the light accents' lightness.
- The colophon's light face joins the light block's selector (`.tk-light`) and its dark face restates the dark values it reads (`.tk-dark`), so each face keeps its theme on either page theme: a dark value that changes changes there too.

## The bars and the skip link

- The three top bars are one family: home and About keep their HUDs, and Starlight's header wears the HUD, with `--sl-nav-height` restating About's HUD height (`chrome.md`, "The quiet bar"). Home's masthead sits on the bar's centre, between two equal side columns where the bar is wide enough (D144); the right one holds the visit's uptime (D188).
- About's HUD fits one line at 320px, and both rows may wrap, so under page zoom every control stays on screen.
- About's theme button is named for the theme it turns on, "Light theme", and carries its state in `aria-pressed`, as the rail pills do.
- **Skip link and main landmark.** Starlight gives every doc both, so home and About carry their own: a "Skip to content" link first in `<body>`, clipped except while focused, landing on `<main id="main">` (everything between the HUD and the footer). Home's HUD holds no link; the skip link stays so the first Tab stop is the same on every page.
- On focus the skip link covers the HUD's first item, coupled to `.hud`'s padding and max-width, and that item steps aside through `.skip-link:focus ~ .hud` (below 30rem the whole row), with `opacity`, never `visibility` or `display`, which would drop About's links from the tab order.
- **Both pages draw their rings in the content pages' model** (`design.md`, "Focus rings and the skip link"), inline: `--focus-ring` from the token block and one `:where()` rule. On About a platform link rings in its accent, 6px out, clear of the logo that grows under focus. The colophon's range is invisible, so its handle draws the ring on the grip, over a collar in the page colour, as the image-zoom control's collar does (D126): the face under the grip can be the other theme's.

## Home

- **The star map and the lab log** (D187, D190) count from `src/components/writeups.ts`, as the landings do; a platform with no writeups is pending, never a 0. A route comes out of the full stop: it starts under its ink and leaves in its white, taking its platform's hue over a short blend, while the stars keep their place clear of it. The log goes by first commit; a row is one link, its line one faded line at rest, opened after a pause, its ring inside, as the rows abut.
- **No route crosses text, at any size or zoom** (D212). The script measures the copy below the full stop glyph by glyph and fans the routes out under the shallowest line from the full stop's centre that clears every glyph (the lede's last letters): each route keeps its own departure, in the stars' order down the arc, and one whose star sits under the lede's end reaches further out and hooks round it into its star. The fan's step is wide enough that neighbours part as they leave the ink and never run as one line, so the top route may rise a little before it falls to its star. Only where the fan alone leaves a route too near the copy, the narrowest skies, does the lede drop, a step at a time, under the headline (`--lede-drop`). "capture-the-flag" stays in the lede.
- **The routes run once, where they can be seen:** once the display face is in and the hero shows, so a page restored part way down, or opened at an anchor, runs them as the reader comes back up.
- **From 40rem a platform's preview stays off every other platform's star, name, count and bar, and off the buttons** (D194): the pointer may rest on a preview without closing it (WCAG 1.4.13), so a preview over a star keeps the pointer from that star. In the list, and without script, it opens beside the list, which is as wide as its widest platform; in the sky the script places it as it opens, off the hero's copy too wherever there is room. The hero's buttons take their larger size only from 70rem, never 50rem: in the narrowest sky the larger pair takes the room where VulnHub's preview opens clear of everything else. Below 40rem there is no room beside the list, so it opens below or above its platform, over its neighbours; a longer platform line raises the 40rem. The lock glides between platforms, even across the moment when none is hot.
- How I work's rail runs from the first dot's centre to the last one's, its stops on the dots, and enters once (D191).
- The headline and the section titles trim to their letters (`text-box`, D189); the contact heading does not.
- The hero's glow layer reaches a full radius past the hero's top and bottom, so no box edge shows at any width (D133).

## About

- **Nothing on About grows with the writeups but the four practice counts** (D195): no tool names, no writeup lists, no per-writeup facts. The kicker reads "// About".
- **The hero** (D196): "Idan" in the lime ink, the full stop text-coloured, no decode. From 1000px, on the query pair's terms (`css.md`, "The query pair"), and only where their column holds 7/8 of the widest trait at full size, the four traits stand in a staggered column beside the headline, each on its star, with a route from the full stop to each star; elsewhere they are a list, with no routes. That is home's rule in About's terms (D210; home shows its map only where 7/8 of it fits beside the full stop): larger browser text squeezes the column, the script marks the page `.maps-off`, and both of About's maps step aside. The traits and the loop's words keep one colour order: Curious cyan, Deliberate magenta, Technically minded lime, Thorough violet, as recon, foothold, escalation and reflection.
- **The hero's routes** (D205) leave the full stop in its colour and have their trait's ink once clear of the dot, as home's do; each sets off toward its own star, so the four part as they leave the ink, and stops 5px short of its star's ink, whichever the star. On paper they are drawn at full opacity.
- **The routes and the arcs are measured from layout boxes in fractional pixels** (D207): `getBoundingClientRect()` with each entrance's translate and scale taken out, never the `offsetLeft`/`offsetTop` walk, which rounds each step to a whole pixel. A `ResizeObserver` redraws them when the copy, the traits or the launch's parts change size, and a redraw while one draws reshapes it without cutting the draw short.
- **Each map plays once, where it can be seen** (D208): the hero's when the hero shows, the launch once its whole block is on screen, or as much of it as the screen holds, landing at once if the block leaves first. Where script runs and motion is allowed, the traits and the markers wait from the first paint under the head's `.wait` (below, with the reveal), never under a class the script adds after it, and each lands as its line arrives.
- **Measured limits, accepted** (D205): the four end gaps are one geometry, but the diamond's mitred tip can read up to about 1.5px further at half coverage than the rings, mostly at device scale 1 and below and at about 1024px wide at any scale; below about 1180px wide Technically minded and Thorough sit close in angle and take 36 to 48px to stand clear. Neither is to be chased.
- **What I work on** (D197): six capabilities, each in a hue the site already gives its meaning: Reconnaissance cyan, Web applications the Web Exploitation blue, Linux and Windows the Linux chip's Tux amber, Active Directory magenta, Scripting the General Skills teal, Reporting violet. The hue lives in the line glyph and the top rule; the name is text-coloured and takes its hue only while hovered, as the glyph redraws. The six glyphs paint over about the same span: each reaches 95% painted near 0.7s, all within 68ms of one another. No cards. Every stroke is a path or shape of its own, because Chrome restarts a dash pattern at each subpath, so a path of several strokes finishes early; Active Directory's strokes carry their own delays and build in order.
- **Beyond security** (D198): the site's colophon, its type and four accents, drawn once per theme and split by a handle on an invisible range input. The handle sweeps once on first view, never under reduced motion and never after the reader has taken it. The light face is `aria-hidden` and out of the index, so the colophon is read once.
- **Where I practice** (D199): four platform rings, in one row above 900px, two and two to 900, one column to 460: never three and one. A ring holds the platform's logo in its hue, the name, the count and the tagline, the counts from `platformSummaries()` in `src/components/writeups.ts`, as home and the landings count, singular at one. A platform with none reads "First writeups in progress" and follows the live ones.
- **Where I'm headed** (D200): the closing line's full stop launches three dotted arcs to the "Next" roles: Penetration testing cyan, Red teaming magenta, Anywhere I get to break things for the right reasons violet; lime stays with the sentence. From 1000px, on the query pair's terms, and only where the hero's traits have their room (D210); elsewhere the line and the roles stack, with no arcs. The take-offs spread round the middle arc's, and each arc's dots are spaced so one sits at each end, the last on its marker's ring (D206).

## Layout and motion

- **The sections keep `.wrap`'s gutter** (D120): `.sec`, `.footcta` and home's `.hero-inner` are also `.wrap`, so they set `padding-block`, never the `padding` shorthand, which zeroes `.wrap`'s side gutter on source order.
- The contact label breaks at its `@` (a `<wbr>`), or the whole address is the button's min-content; `data-copy` keeps the address whole, and the copy feedback restores the label's own nodes, `<wbr>` included.
- The canvas stops drawing while off-screen, through an `IntersectionObserver` (D059). Under reduced motion home's draws one still frame and How I work shows drawn; About's routes, arcs and markers rest drawn and landed, the handle rests at the middle, and a glyph redraws on hover only where motion is allowed. Home's constellation, routes, How I work and buttons, and About's maps, read reduced motion when they move, so turning it on while the page is open stills them.
- **Forced colours** (D209): a contrast theme forces text but not an svg's strokes and fills, so both pages' maps draw in the system's colours (routes, arcs and How I work's rail `GrayText`; a hot route, and on home a hot star's ring, `Highlight`; rings, ticks, cores, markers, home's bars, How I work's dots and the small marks `CanvasText`, markers and How I work's dots on `Canvas`), and the constellations step aside.
- **Hidden parts wait only under `.wait`** (D211), which each page's head sets with an inline script before the first paint and lifts after 3s unless the page's own script has started (`data-scripted`): About's reveal, traits and markers, and home's reveal and platforms, only where scripting is on and motion is allowed; home's map until its first layout wherever scripting is on, so its list never jumps to the stars. Without script they show at once, and a script that is blocked or fails to load leaves them hidden 3s at most. Never key the hiding on `(scripting: enabled)` alone: a blocked script leaves scripting on.
- Each page's reduced-motion block names `html, *` for `scroll-behavior: auto`: the smooth rule names `html` (0,0,1), which outranks a bare `*`.

## Site search

When any page carries `data-pagefind-body` (every Starlight doc does), Pagefind indexes marked content only, so a standalone page is searchable only if it marks itself. About marks its `<main>` (`data-pagefind-meta="title:About"`) and the footer's name line (the only place the surname is page text), and sets `data-pagefind-ignore` on its philosophy, capabilities and practice sections, which speak the writeups' vocabulary and would outrank them. It writes the empty `image` field by hand (see `content.md`, "Site search fields"). Home stays out: its star map and log repeat the landings' and the writeups' words, which would outrank them.

## Settled, do not re-propose

- ABOUT in About's own bar, as a link or marked current: rejected, the link only reloads the page and the mark is an item that does nothing. See D142.
- Home and About wearing the writeup header, links in home's bar, search on home or About, a GitHub mark on every bar: rejected, it takes the marketing pages' design with it. See D143.
- `overflow-wrap: anywhere` on the contact label: rejected, it breaks the address anywhere, not at the seam a reader parses. See D119.
- One star per writeup, a fuller first screen, a signal-trace hero, VulnHub as a 0 or absent, home's decode word, stats or cards: rejected. See D187.
- An "Updated" date or an empty right column in home's bar: rejected. See D188.
- Per-heading negative margins for home's titles: rejected. See D189.
- The full description, the lead quote or its first sentence, an ellipsis, the hue on the title, a note under the list: rejected for home's log. See D190.
- How I work's rail edge to edge or faded, dots at a box's left or the outer corners, stems, one panel, stops off the dots, or a looping pulse: rejected. See D191.
- Trimming `design.md` again for each marketing change: rejected, it cuts rules that still hold. See D192.
- Raising the module budget: rejected, Claude Code loads only the start of a longer rule file. See D192.
- Previews the pointer passes through (`pointer-events: none`), the sky only at a greater width, a two-column PicoCTF preview, a fixed side per platform, previews below the whole list on narrow screens, or a narrow fallback with no media query: rejected. See D194.
- On About, tool lists, per-writeup tallies, terminal prompts, man pages, flags and like clichés, a photo, "whoami": rejected. See D195.
- About's traits on stars placed absolutely around the full stop, in one hue, in the order cyan, violet, lime, magenta, or with new stars of their own, and the decode on its headline: rejected. See D196.
- Lime or the Windows chip's blue for Linux and Windows, the chip's light `#6b3900`, capability names in their hue at rest, gold for Scripting, CTF challenges as a capability, capability cards: rejected. See D197.
- The colophon alone, a two-theme specimen alone, a switch that wipes the panel between themes, a sheet of the site's parts: rejected. See D198.
- Tilted practice cards with glare, a segmented difficulty or category bar with no legend: rejected. See D199.
- A transit map, a trajectory from "In the lab" with the line set apart, now-and-next panels, the closing line along an arch, the arcs in the order magenta, violet, cyan or in the hero's reversed: rejected. See D200.
- About's light cyan text on `--tp-cyan-ink`, its dark caption on the shared `--muted`, or a darker site-wide cyan ink: rejected. See D204.
- About's routes from a faint grey at the full stop, all four on one level tangent, ending at each star's box, or at .7 on paper: rejected. See D205.
- The arcs' take-offs two degrees apart, a fixed dot step, or a reveal mask that ends with its arc: rejected. See D206.
- The `offsetLeft`/`offsetTop` walk for About's maps, or `getBoundingClientRect()` with the entrances left in: rejected. See D207.
- The launch started as its top crosses three quarters of the screen, a hiding class the script adds, a redraw that ends the draw, or reduced motion read once: rejected. See D208.
- About's maps hidden under forced colours, or left in their own hues: rejected. See D209.
- About's maps at every text size, home's 560px as it stands, or the 1000px switch in em: rejected. See D210.
- Hiding About's reveal, traits or markers under `(scripting: enabled)` alone: rejected, a blocked script hides them for good. See D211.
- Reshaping OverTheWire's route alone, "CTF" for "capture-the-flag", more space under the headline at every width, or a lede ending short of the full stop: rejected, the routes clear the copy by their own geometry. See D212.
