# Idan.Lab: Roadmap

> Volatile by design. Groom this often. Format: **Now** (active), **Next** (committed,
> not started), **Later** (parked). Completed items are DELETED from this file on
> completion, not archived here. Their shipped state lives in the spec and their
> rationale, if any, in the decisions ledger. This file is forward-looking only.
> Each item: `[area] description - owner-note`. Areas: DESIGN, CONTENT, ENG, PRODUCT, A11Y, ENV, INFRA,
> joined with a slash where an item spans two.

## Now (in progress)

- [CONTENT] Revisit `404.mdx`: review and refine the owner's manual changes to it.
- [DESIGN] Confirm the strip above the quiet bar on an iPhone, in Safari's Top and Bottom tab layouts:
  scrolled down a writeup, the strip under the status bar is the page colour, with no page showing above
  the bar, in both themes (`.claude/rules/spec/chrome.md`, "Safari's strip above the bar"). The Compact
  layout holds in the iOS 26 simulator. If the page shows there, record the iOS version and the tab
  layout before changing anything.
- [DESIGN] **Confirm what opens over the page on an iPhone with a Dynamic Island:** held sideways both
  ways round, the open menu and search fill the screen and a zoomed image's close button is easy to
  reach; upright, the open menu's footer and search are clear of the home indicator. The 404 is looked at
  sideways both ways round once it is rebuilt. The pages themselves hold in the iOS 26 simulator
  (iPhone 17 Pro): edge to edge, the phone layout, the titles' size and the text clear of the island
  (`.claude/rules/spec/css.md`, "Covering the screen: safe areas" and "A phone held sideways stays a
  phone"). If text sits under the island, record the model and the iOS version before changing anything.
- [ENG] WriteupMeta filter routes: `/platform`, `/os` and `/environment` do not exist, so the three
  navigational chips render as non-interactive `<span>` rather than `<a>`. The anchors kept commented in
  `WriteupMeta.astro` are a starting point, not a drop-in swap: they lack the live spans' visually hidden
  axis names and their guards for an absent category or OS, and nothing on the PicoCTF landing reads the
  category link's hash. When the routes land, also drop the temporary `data-astro-prefetch="false"`, which
  exists only to stop every writeup prefetching dead routes. Same machinery as the deferred `/principles`
  index, so the two are worth building together. The badge system itself is complete and injected from
  frontmatter; this is the only piece left.

## Next (committed)
- [ENG] **Update Astro and its dependencies, and close the Dependabot alerts** (D106, D148). Each step is
  its own commit, built, compared and checked as `.claude/rules/spec/infra.md`, "Upgrade path", asks, and
  an alert closes once its fix is on `main`.
  - **The alerts that wait.** Four astro advisories, dismissed as not used, do need a newer astro: two are
    fixed by 7.3.3, the other two by 7.4.7. `css-what` and `domutils` wait for an svgo release that takes
    `css-select` 7. Without one they are dismissed as not used: only svgo brings them in, and astro runs
    svgo only when the config names an SVG optimizer, which this one does not.
  - **Phase 2, Node.** astro 7.4.2 and later refuse a Node 22 older than 22.23.4. The `node -v` line in
    the Pages build log shows the builder's version: if it is older, `.nvmrc` names an exact newer one.
    Below 22.22.1 the install in that log also warns (`EBADENGINE`) about `sitemap` 10, and the built site
    is the same.
  - **Phase 3, Starlight 0.42, then 0.43,** with the astro, `@astrojs/markdown-remark`, `@astrojs/mdx` 8
    and `starlight-image-zoom` 0.16 they need. With an astro below 7.5, either release makes npm nest
    `@astrojs/mdx` 8.2.1, which wants astro ^7.5.0. npm only warns, and `npm ci` then rejects the
    lockfile, so this phase holds MDX at 8.0.3, with astro 7.3.8. 0.42 makes the phone menu a popover,
    which takes Safari 17, Chrome 116 or Firefox 125. An older browser would show the menu open over the
    page, so a rule hides it there. On a phone held sideways the menu covers the page too, until
    `chrome.css` follows the new markup.
  - **Phase 4, the newest astro:** 7.5.3 with `vite` 8.4.5, which share one Rolldown (`vite` 8.4.6 brings a
    second), then whatever else the ranges allow. It closes this item, and with it the release hold, so
    the same commit puts back `CLAUDE.md`'s "**No release hold:** each cluster ships to `main` as it lands
    (D093)."
- [CONTENT] Import the rest of the writeup archive, each as a flat `.mdx` with images under the parallel
  `src/assets` tree (D035). The sidebar needs nothing: a tier, category or wargame shows with its first
  published writeup (`.claude/rules/spec/content.md`, "Sidebar and hidden pages").
- [DESIGN] **With VulnHub's first writeup published, home's sky takes the sidebar's order:** hardest to
  easiest, HackTheBox, VulnHub, PicoCTF, OverTheWire, never alphabetical. `PLACE` in
  `src/pages/index.astro` sets each star by hand, and down the arc from the top they read HackTheBox,
  PicoCTF, VulnHub, OverTheWire, while the routes draw in the sidebar's order: swap VulnHub's and
  PicoCTF's places. About's practice rings and home's list need nothing: they follow `PLATFORMS`
  (`src/lib/taxonomy.mjs`), already in this order, once VulnHub is no longer pending. VulnHub's preview
  moves with the swap, so the previews' checks (D194) and the routes' checks run again.
- [PRODUCT] Global `/writeups` index (path 3): reuse `WriteupCard` with `showPlatform` true for a
  mixed cross-platform grid (the card supports it).
- [INFRA] **Renew `public/.well-known/security.txt` before 2027-10-01,** an owner task: set `Expires`
  less than a year past the renewal day, as RFC 9116 recommends, before the current one lapses
  (`.claude/rules/spec/infra.md`, "Security headers and the CSP"; D176).

## Later (parked)
- [CONTENT] Revisit a scripted content-cleaning pass only if manual polish proves to not scale;
  deliberately deferred, not abandoned.
- [CONTENT] Surface topic tags as a browsable index (filter writeups by technique). DEFERRED by decision,
  not abandoned: a canonical tag taxonomy is drafted and parked as a spelling reference, but tags stay out
  of frontmatter until most tags would return several writeups. Until then a filter returns a dead end.
  `tags` is the one schema field with no vocabulary (any strings pass; `.claude/rules/spec/content.md`,
  "Frontmatter"); when the index activates, tag emission and validation ride the import pipeline, so there
  is no separate backfill.
- [A11Y] **The decoration guard's blind spots** (`.claude/rules/spec/css.md`, "Decoration says nothing to
  a screen reader"). Each passes the build and is checked by hand in the accessibility tree:
  - Component chrome inside a writeup (a `Callout` label, a `Toggle` summary, `FlagCapture`,
    `PasswordReveal`, `Principle`, the recon rail) sits under `.sl-markdown-content`, so the guard skips
    it with the prose. All of it is clean. Bringing those components' own markup into scope, and not the
    prose they wrap, needs a marker the guard can tell apart.
  - The one allowance is a pattern in two places. A character that is content in chrome text ("CVSS >
    9") has no way through but rewording; a per-element marker would let it through where it is written.
  - Search excerpts: Pagefind indexes `aria-hidden` text, so a hidden glyph in indexed content needs
    `data-pagefind-ignore` by hand, and nothing checks that it has one. The last `aria-hidden` text
    indexed is the landings' pill counts, numbers whose meaning the visually hidden ", N writeups" also
    carries.
- [ENG] Starlight plugins: scroll-to-top button, mobile sidebar swipe, fullscreen code blocks.
- [ENG] Extract repeated UI into reusable Astro components (buttons, hero FX).
- [ENG] CI on push: build, link-check, (later) visual-regression screenshots.
- [CONTENT] Writeup `_template.mdx` so every new writeup starts consistent.
- [CONTENT] Natas, Leviathan and Krypton on the three-tier layout.
- [ENV] Change Windows username from Hebrew to English (new admin account).
- [ENG] Real platform-logo SVGs in sidebar via a Starlight Sidebar component override
  (alternative to the colored dots).

## Open bugs / known issues

- [ENG] **Starlight's list rule turns Chrome's `:has()` invalidation into whole-subtree restyles**
  (upstream; `.claude/rules/spec/css.md`, "`:has()` on `<html>` or `<body>` only as the subject"). The
  site's side is fixed: `pages.css` keeps `<body>` the subject. Open, none urgent:
  - An issue for withastro/starlight is drafted with a standalone repro and not filed. The owner files
    it; the template wants a reproduction on the latest Starlight, which is not built.
  - The subject `:has()` clip pairs and the 80rem cap on `<html>` and `<body>` cost each such change about
    0.5ms. They could move to CSS scoped to those pages some other way (Starlight's per-page `head`
    frontmatter, for one).
  - The phone strip's rung colours could move off `:has()` onto an attribute TocTracking writes, so a
    `style`, `href` or `aria-current` write would not walk at all. On its own this fixes nothing: the
    strip's label rewrite walks regardless.

- [A11Y] **In Firefox AttackPath's strip is a tab stop of its own,** before the current node, where
  `.claude/rules/spec/components.md`, "AttackPath", promises one stop per chain beside Next. Firefox puts a
  box that scrolls in the tab order, and this one has no role or name for a screen reader to say.
  `tabindex="-1"` on the strip takes the stop away, but then a click on the strip gives it focus in every
  engine, and the arrow keys step the chain from there, so a fix settles that too. Verify with the Tab key
  in Firefox.
- [ENG] **PlatformIndex's tilt writes inline styles on every pointer move,** against
  `.claude/rules/spec/css.md`, "No frame writes an attribute". Verify a fix with a performance trace of a
  pointer sweep.
- [ENG] **The phone strip's open panel sums the safe-area inset and its rows' padding**
  (`.claude/rules/spec/chrome.md`, "Safe areas and a phone held sideways"). Verify with emulated insets.

- [DESIGN] Flag-gold targets the slug ids `#user-flag` / `#root-flag` as an interim (no `.flag-title`
  class exists; flag headings reuse `.task-title`, which has no colour of its own and no carrier but the
  flag headings). The TOC active-colour ladder (D031) excludes flags by the same two slug ids so they stay
  gold, so it shares the fragility: both break if those headings are renamed or another page reuses the
  slugs. Clean fix: a build-time transform, as the recon rail is, adds a `.flag-title` class to flag
  headings, used by both the gold rule and the TOC exclusion (`.claude/rules/spec/components.md`, "FlagCapture and the flag gold").
- [ENG] Code-role residual risks (`src/lib/ec-terminal.mjs`): a shell-language fence with no prompt
  reads as a script, so output pasted into one turns its first words into commands (the authoring rule
  is a `text` fence, `.claude/rules/spec/content.md`, "Writing a writeup"; nothing checks it); output in a
  `text` fence renders plain, without the IP, host, port and open-state colours transcript output gets
  (none holds one); a transcript line that continues a command without a trailing `\` or backtick on the
  line before (a caret or backtick on a Windows line, where `\` ends a path), such as a heredoc body or a
  multi-line string, reads as output; hosts are recognized only on the plugin's top-level
  domain list (htb, local, com, org, net, io, lab, corp); and the colour-pair table is keyed to
  tokyo-night and one-light as Expressive Code adjusts them, so a theme change, or an Expressive Code
  release that moves a token colour, sends that token back to the theme's own colour (it shows, it does
  not break; `.claude/rules/spec/infra.md`, "Upgrade path"). Expressive Code highlights with
  `includeExplanation: false`, so scopes cannot replace the pairs; re-read that at each Expressive Code
  upgrade.
- [DESIGN] `--ap-fade-w` as an owner-facing knob: decide whether the accent-fade width is exposed as a
  tunable CSS variable or fixed. A convention call, not a bug.
- [DESIGN] **Below the 320px floor, recorded so nobody rediscovers them, out of scope (D121):** the
  inline PasswordReveal value column starves once its label and Reveal button have taken the row (five
  lines at 288px, one glyph per line from 205); from 205 the header wordmark's glyphs are cut by its
  span's `overflow: hidden` with no ellipsis (the Bandit pages, the HackTheBox writeups and the landings);
  the `/secret` terminal's title bar is cut by the terminal's own `overflow-x: hidden` from 288; About's
  colophon swatch labels run into each other, "Magenta" into "Violet", at 288.
  If the floor decision is ever revisited, these are what a 240 to 288px layout has to answer for.
- [DESIGN] **About's "Let's connect." wraps to two lines in WebKit at a 390px viewport.** In Chrome and
  Firefox the heading fills its 342px column to within half a pixel and stays on one line; WebKit sets
  its glyphs a fraction wider and puts "connect." on a line of its own, 51px taller. It reads fine, so it
  waits for a pass on the contact section: a slightly smaller floor on `.footcta h2` below about 400px, or
  a wrap every engine takes, checked at 320 to 420 in the three engines.
