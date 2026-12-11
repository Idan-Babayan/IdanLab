---
paths:
  - "src/pages/index.astro"
  - "src/pages/about.astro"
---

# Marketing pages: home and About

Home (`src/pages/index.astro`) and About (`src/pages/about.astro`) are standalone (`css.md`, "The two surfaces and the theme pass"). Their CSS is unlayered and outside the theme pass, so the layer contract and the layer law do not bind them. Theme behavior, the contrast models, the viewport laws (the query pair, the phone held sideways, the 320px floor, safe areas and display-type floors), decoration and the context law do.

## Tokens and themes

- The marketing token block is duplicated in `src/pages/index.astro` and `src/pages/about.astro`: edit both copies together.
- **Home is dark-only**, identical on every device: it reads no stored theme and has no toggle.
- **About is not dark-only:** it carries a full `html[data-theme="light"]` block, so every change there is checked in both themes, never on home alone.
- **Both pages declare `color-scheme`**: `dark` in the token block's `:root`, `light` in About's light block, so the browser draws its own scrollbar and controls to match the page.
- About's light block alone declares `--lime-ink`, read as `var(--lime-ink, var(--lime))`, so dark and home need nothing. Its light inks are solved on its glows, which tint the paper under its text (model C), and its light `--muted` against the HUD's "SECURITY NOTES" on the blue glow: never retune them on bare paper.

## The bars and the skip link

- The three top bars are one family: home and About keep their HUDs, and Starlight's header wears the HUD, with `--sl-nav-height` restating About's HUD height (`chrome.md`, "The quiet bar"). Home's masthead sits on the bar's centre, between two equal side columns where the bar is wide enough (D144); the right one holds the visit's uptime (D188).
- About's HUD fits one line at 320px, and both rows may wrap, so under page zoom every control stays on screen.
- About's theme button is named for the theme it turns on, "Light theme", and carries its state in `aria-pressed`, as the rail pills do.
- **Skip link and main landmark.** Starlight gives every doc both, so home and About carry their own: a "Skip to content" link first in `<body>`, clipped except while focused, landing on `<main id="main">` (everything between the HUD and the footer). Home's HUD holds no link; the skip link stays so the first Tab stop is the same on every page.
- On focus the skip link covers the HUD's first item, coupled to `.hud`'s padding and max-width, and that item steps aside through `.skip-link:focus ~ .hud` (below 30rem the whole row), with `opacity`, never `visibility` or `display`, which would drop About's links from the tab order.
- Home's rings follow the model in `design.md`, "Focus rings and the skip link", inline; About's are its own, and folding them in is a ROADMAP item.

## Home

- **The star map and the lab log** (D187, D190) count from `src/components/writeups.ts`, as the landings do; a platform with no writeups is pending, never a 0. A route comes out of the full stop: it starts under its ink and leaves in its white, taking its platform's hue over a short blend, while the stars keep their place clear of it. The log goes by first commit; a row is one link, its line one faded line at rest, opened after a pause, its ring inside, as the rows abut.
- **From 40rem a platform's preview stays off every other platform's star, name, count and bar, and off the buttons** (D194): the pointer may rest on a preview without closing it (WCAG 1.4.13), so a preview over a star keeps the pointer from that star. In the list, and without script, it opens beside the list, which is as wide as its widest platform; in the sky the script places it as it opens, off the hero's copy too wherever there is room. The hero's buttons take their larger size only from 70rem, never 50rem: in the narrowest sky the larger pair takes the room where VulnHub's preview opens clear of everything else. Below 40rem there is no room beside the list, so it opens below or above its platform, over its neighbours; a longer platform line raises the 40rem. The lock glides between platforms, even across the moment when none is hot.
- How I work's rail runs from the first dot's centre to the last one's, its stops on the dots, and enters once (D191).
- The headline and the section titles trim to their letters (`text-box`, D189); the contact heading does not.
- The hero's glow layer reaches a full radius past the hero's top and bottom, so no box edge shows at any width (D133).

## About

- The practice grid holds at most two cards per row (its track minimum is over a third of the row): four cards split two and two, never three and one.
- The OSINT & Recon card shares the OverTheWire class (`.accent-canary`), so it wears Canary.
- At 320 the 280px skill card sits 8px into its column's gutter: known and accepted, not a regression (D121).

## Layout and motion

- **The sections keep `.wrap`'s gutter** (D120): `.sec`, `.footcta` and home's `.hero-inner` are also `.wrap`, so they set `padding-block`, never the `padding` shorthand, which zeroes `.wrap`'s side gutter on source order.
- The contact label breaks at its `@` (a `<wbr>`), or the whole address is the button's min-content; `data-copy` keeps the address whole, and the copy feedback restores the label's own nodes, `<wbr>` included.
- The canvas stops drawing while off-screen, through an `IntersectionObserver` (D059); under reduced motion home's draws one still frame, and How I work shows drawn.
- Each page's reduced-motion block names `html, *` for `scroll-behavior: auto`: the smooth rule names `html` (0,0,1), which outranks a bare `*`.

## Site search

When any page carries `data-pagefind-body` (every Starlight doc does), Pagefind indexes marked content only, so a standalone page is searchable only if it marks itself. About marks its `<main>` (`data-pagefind-meta="title:About"`) and the footer's name line (the only place the surname is page text), and sets `data-pagefind-ignore` on its philosophy, skills and practice sections, which speak the writeups' vocabulary and would outrank them. It writes the empty `image` field by hand (see `content.md`, "Site search fields"). Home stays out: its star map and log repeat the landings' and the writeups' words, which would outrank them.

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
