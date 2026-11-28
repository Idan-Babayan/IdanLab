# Idan.Lab: Roadmap

> Volatile by design. Groom this often. Format: **Now** (active), **Next** (committed,
> not started), **Later** (parked). Completed items are DELETED from this file on
> completion, not archived here. Their shipped state lives in the spec and their
> rationale, if any, in the decisions ledger. This file is forward-looking only.
> Each item: `[area] description - owner-note`. Areas: DESIGN, CONTENT, ENG, PRODUCT, A11Y, ENV, INFRA,
> joined with a slash where an item spans two.

## Now (in progress)

- [DESIGN] **The Geist retune.** Each cluster below ships to `main` on its own, through a local
  `git merge --no-ff dev`, never a pull request; none blocks a deploy. What ships knowingly unfixed is
  listed in D093; the original release gate, and the rejected split of the refactor from the retune, are
  in D088.

  The retune is a values exercise, not an archaeology one: every dial below is a custom property in one
  block at the top of `tokens.css`, and precedence is decided by layer order, not selector weight.

  1. **The prose dials.** The foundation four are locked and derived from characters per line against
     Geist, not eye-calls: `--prose-size`, `--prose-leading`, `--prose-measure` (aliased to
     `--sl-content-width`) and `--prose-paragraph-gap`, their values in `tokens.css`. Recompute from that
     derivation rather than nudging one. Still genuine eye-calls on a real screen: `--prose-strong-weight`
     (600 or 700 against Geist), the two toggle-title dials `--toggle-title-face` (`var(--body-face)` reads
     as a content label, `var(--sl-font-mono)` as terminal voice) and `--toggle-title-weight` (600 or 700),
     `--blockquote-pad-y`, and the heading pair `--heading-space-above` and `--heading-space-below`, where
     the space below stays under `--prose-paragraph-gap` at every level. Also confirm italic prose renders
     Geist's drawn italic rather than a slant. Both themes, wide and 375px.
  2. **The rest of the design against the body face.** The surfaces around the body are tuned for mono:
     the measure, the vertical rhythm between prose and components, and how the mono chrome (badges,
     callout labels, code frames, the Principle coda) reads beside a proportional face. Not started.
  3. **The unit rule in the `layers.css` header is written and not applied:** rem or px for component
     geometry, em only where scaling with the local font size is the declared intent. Applying it belongs
     to this retune, because converting a unit changes rendered geometry and each conversion needs its own
     before-and-after measurement. Never sweep it.
  4. **One recon-rail question to judge at 375px.** The chip track's `--findings-gutter` gives the column
     rule equal clearance on both sides and narrows the description column, so one Forest row wraps to
     three lines on a phone. Nothing is broken, but whether a narrow screen wants the same gutter as a
     wide one is a taste call and a one-token change (D092). Below a viewport of about 260px (Chrome page
     zoom from 150 percent on a 360 phone) the rail stacks to one column
     (`.claude/rules/spec/components.md`, "The recon rail"), so this concerns normal size only.

  As each cluster lands, propose a ledger entry for its settled values to the owner (CLAUDE.md, "Docs
  map"), and delete each dial from this item once it is settled.

- [CONTENT] Revisit `404.mdx`: review and refine the owner's manual changes to it.
- [ENG/INFRA] Domain rebrand, the owner-side remainder: the eventual sunset of the 301 from
  idanstudio.click, and external links updated.
- [DESIGN] Confirm the quiet bar where headless Chrome cannot: a real Windows contrast theme (the name
  falls back to the system text colour and the frost to system colours, checked under emulation only),
  and Firefox and Safari, where a missing scroll timeline should leave the bar fully frosted from the
  top. See D147.
  **On an iPhone (iOS 26 Safari), first:** scrolled down a writeup, the strip under the status bar and
  the address pill are the page colour, with no page showing above the bar, in both themes and in the
  Top, Bottom and Compact tab layouts. The fix follows WebKit's own source and is checked only by
  replaying its probe in Chrome, never on a device (`.claude/rules/spec/chrome.md`, "Safari's strip
  above the bar"). If the page shows there, record the iOS version and the tab layout before changing
  anything.
  **The glass's frost-over ramp, in a real Chrome and on an iPhone:** the computed states are measured,
  the scrolling is not. Scrolling a writeup slowly from the top, the bar and the phone strip stay clear
  at 0, are visibly half frosted halfway through `--tp-glass-ramp` and full at its end, with no step or
  flicker between; scrolling back, they clear again; a fling past the ramp lands frosted; a page too
  short to scroll (the 404) stays clear. On a high-DPI desktop screen the article under the bar is
  blurred, not sharp (headless Chrome at device scale 2 draws it sharp, so it cannot judge this).
  **The theme switch on the glass, on an Android phone, then desktop Chrome, Safari and Firefox** (an
  iPhone is covered, as the ramp animates only `--tp-frost`; `.claude/rules/spec/chrome.md`, "Adaptive
  glass"): on a writeup, switch the theme several times at the top and scrolled down. After every
  switch, with no reload, the bar and the phone strip must be clear at the top and frosted once
  scrolled; under reduced motion always frosted, under reduced transparency and increased contrast
  solid, and in Firefox (no scroll timeline) always frosted.
  **The columns' glass, the hairline's animation and the paper lines, in Firefox and Safari:** at the top
  of a writeup the glow runs under the bar and the sidebar with only the hairlines between them;
  scrolling, the bar, the sidebar and the right-hand column frost together (in Firefox, with no scroll
  timelines, all three fully tinted from the top) while dark's top-left glow scrolls away with the
  article; the reading hairline fills, through a paused animation's time; on paper the bar's line, the
  sidebar's edge and the right column's edge are one warm colour; on a Bandit page at 1280x800 the
  sidebar's scrollbar shows its thumb and no track (Safari reads the `::-webkit-scrollbar-track` rule,
  which has not run in WebKit). Checked in headless Chrome only (`.claude/rules/spec/chrome.md`, "The
  sidebar").
- [DESIGN] **Confirm the safe areas and the phone layout on an iPhone 17 Pro (iOS 26 Safari), held
  sideways both ways round:** no bar at either side on home, About, a writeup, a landing and the 404; the
  phone layout, with the menu button and the magnifier and no sidebar; home's, About's and the landings'
  titles sized from the safe-area width (`.claude/rules/spec/css.md`, "Type sized from the safe area"),
  and About's hero stacked; the bar's name, the magnifier, the menu button and the article's text clear
  of the Dynamic Island and the corners; the open menu and search filling the screen; a zoomed image's
  close button easy to reach; and upright, the bar where it is, below the status bar, and the open
  menu's footer and search clear of the home indicator. Checked in headless Chrome with emulated insets,
  never on an iPhone (`.claude/rules/spec/css.md`, "Covering the screen: safe areas" and "A phone held
  sideways stays a phone"). If text sits under the island, record the model and the iOS version before
  changing anything.
- [ENG] WriteupMeta filter routes: `/platform`, `/os` and `/environment` do not exist, so the three
  navigational chips render as non-interactive `<span>` rather than `<a>`. When the routes land, restore
  the anchors kept commented in `WriteupMeta.astro` (they restore verbatim) and drop the temporary
  `data-astro-prefetch="false"`, which exists only to stop every writeup prefetching dead routes. Same
  machinery as the deferred `/principles` index, so the two are worth building together. The badge system
  itself is complete and injected from frontmatter; this is the only piece left.

- [ENG/INFRA] **GitHub Support request for the pull request refs: pending, and it may be declined.** 23
  server-managed `refs/pull/N/head` refs hold pre-rewrite history carrying the old author address, and
  they are not writable by push. GitHub's Support removes sensitive data only where rotating credentials
  cannot mitigate the risk, and an email address is not a credential. Track the outcome; if declined,
  record the residual as accepted rather than re-attempting it. See D098.

## Next (committed)
- [ENG/DESIGN] Unify the two marketing pages (home, About) under the `--focus-ring` token of the content
  pages (`.claude/rules/spec/design.md`, "Focus rings, the skip link and the main landmark"; D064). It is
  the last gap in the token system: every content-page ring flows through `--focus-ring`, so the marketing
  pages are the only place a ring colour is hardcoded. The token system is content-only by decision; this
  step folds their inline `:focus-visible` rings (`outline: 2px solid var(--lime)`, plus a per-card
  `outline-color: var(--accent)`) into the same model: an inline `:root{--focus-ring:var(--lime)}`
  default, the shared `:where(...)` rule and `--focus-ring: var(--accent)` on the platform cards, in EACH
  page's `<style is:global>` (they do not load the theme-pass modules). Net: no ring colour hardcoded
  anywhere. Keep both themes, `:focus-visible` only, no motion. The marketing pages have no Starlight
  `markdown.css` under them, so the orphaned-margin geometry bug fixed on content toggles (D070) does not
  apply there.
- [CONTENT] Mass-import ~50 existing writeups via the pipeline (HTB / VulnHub / PicoCTF / OTW), each as a
  flat `.mdx` with images under the parallel `src/assets` tree (D035). Once the HTB Hard folder has
  content, uncomment its (lowercase) sidebar group in `astro.config.mjs`. VulnHub's Easy, Medium and Hard
  groups are written there too, all commented because there are no VulnHub writeups yet: uncomment each
  with its tier's first writeup, which otherwise builds and shows on the VulnHub landing but never reaches
  the sidebar. PicoCTF's six per-category groups are written in `astro.config.mjs`, five live (General
  Skills, Cryptography, Web Exploitation, Forensics, Binary Exploitation); Reverse Engineering stays
  commented until it gets a writeup (an `autogenerate.directory` that does not exist fails the build),
  and the archive holds none for it.
- [CONTENT] Author `principle:` frontmatter on HackTheBox writeups (optional, HTB only, build-guarded;
  `.claude/rules/spec/content.md`, "Frontmatter"). Busqueda, Return, Forest and Unified carry one. The
  coda renders inside the content, with the default pager beneath it.
- [PRODUCT] Global `/writeups` index (path 3): reuse `WriteupCard` with `showPlatform` true for a
  mixed cross-platform grid (the card supports it).

## Later (parked)
- [ENG] **Decide the move to Starlight 0.42** (D148). The astro advisories that need astro 7.3.3 or later
  cannot land on Starlight 0.41: its `@astrojs/mdx` pins `@astrojs/markdown-remark` at 7.2.4, so a newer
  astro runs on two copies. The fix is the Starlight 0.42 move, with `@astrojs/mdx` 8 and
  `starlight-image-zoom` 0.16; until it is decided the site stays on Starlight 0.41, below astro 7.3.3.
  What the move changes and re-checks is in `.claude/rules/spec/infra.md`, "Upgrade path".
- [DESIGN] A redesign of home and About, the face of the site, is being weighed: the newest UI for the
  wow. Each keeps its own bar, and the Starlight bar follows the HUD (D143; D147).
- [CONTENT] Revisit a scripted content-cleaning pass only if manual polish proves to not scale;
  deliberately deferred, not abandoned.
- [CONTENT] Surface topic tags as a browsable index (filter writeups by technique). DEFERRED by decision,
  not abandoned: a canonical tag taxonomy is drafted and parked as a spelling reference, but tags stay out
  of frontmatter until writeup volume (~30 to 40) makes a filter earn its place. Below that a tag maps to
  one or two writeups and a filter returns a dead end. `tags` is the one schema field with no vocabulary (any
  strings pass; `.claude/rules/spec/content.md`, "Frontmatter"); when the index activates, tag emission and validation
  ride the import pipeline, so there is no separate backfill.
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
- [DESIGN] Replace `ethical-hacking.png` about portrait with a transparent custom SVG.
- [ENG] Extract repeated UI into reusable Astro components (cards, badges, buttons, hero FX).
- [ENG] CI on push: type-check, build, link-check, (later) visual-regression screenshots.
- [CONTENT] Writeup `_template.mdx` so every new writeup starts consistent.
- [CONTENT] Natas, Leviathan and Krypton on the three-tier layout.
- [ENV] Change Windows username from Hebrew to English (new admin account).
- [ENG] Real platform-logo SVGs in sidebar via a Starlight Sidebar component override
  (alternative to the colored dots).
- [ENG] ToggleAll on mobile: desktop-only (hidden below the lg breakpoint). Putting it inside the
  collapsed "On this page" dropdown would need a second override (`MobileTableOfContents`); deferred,
  because a bulk control fits narrow screens poorly, and individual toggles work on mobile.

## Open bugs / known issues

- [ENG] **Starlight's list rule turns Chrome's `:has()` invalidation into whole-subtree restyles**
  (upstream; `.claude/rules/spec/css.md`, "`:has()` on `<html>` or `<body>` only as the subject"). The
  site's side is fixed: `pages.css` keeps `<body>` the subject. Open, none urgent:
  - An issue for withastro/starlight is drafted with a standalone repro and not filed. The owner files
    it; the template wants a reproduction on the latest Starlight, which is not built.
  - The subject `:has()` clip pairs and the 80rem cap on `<html>` and `<body>` cost each such change about
    0.5ms. They could move to CSS scoped to those five pages some other way (Starlight's per-page `head`
    frontmatter, for one).
  - The phone strip's rung colours could move off `:has()` onto an attribute TocTracking writes, so a
    `style`, `href` or `aria-current` write would not walk at all. On its own this fixes nothing: the
    strip's label rewrite walks regardless.

- [ENG] **AttackPath's climb writes inline styles every frame**
  (`.claude/rules/spec/css.md`, "No frame writes an attribute"). Verify a fix with a performance trace.
- [ENG] **PlatformIndex's tilt writes inline styles on every pointer move,** against the same rule.
  Verify a fix with a performance trace of a pointer sweep.
- [ENG] **The phone strip's open panel sums the safe-area inset and its rows' padding**
  (`.claude/rules/spec/chrome.md`, "Safe areas and a phone held sideways"). Verify with emulated insets.
- [ENG] **Developer notes ship in the production HTML.** The HTML comments in `index.astro` and
  `about.astro` reach `/` and `/about`, the two in `badges/WriteupMeta.astro` every writeup, and
  `PlatformIndex.astro`'s `<!-- HERO -->` the four platform landings. Astro comments (`{/* */}`) never
  reach the built output, so the notes move into them. Verify with a `dist/` diff in which only those
  comments disappear. The repository is public, so nothing in them is secret: this is page-source polish.

- [DESIGN] **The `46ch` Principle cap is the third instance of the context law and is deliberately NOT
  fixed** (`.claude/rules/spec/css.md`, "The context law"; D090). `.sl-markdown-content .principle`
  declares `max-width: 46ch`, and `ch` resolves on the ASIDE (18px JetBrains Mono, 1ch = 10.80px), while
  the text it caps is `p.principle-text` at 22.4px (1ch = 13.44px), so the maxim measures about 37
  characters, not 46.
  **Why it is parked rather than corrected:** the other two instances had a fix that changed alignment
  without changing intent. This one does not. Honouring the declared 46 characters widens the block by
  about 120px, which visibly changes the coda's proportions on every writeup. That is a design decision
  about how wide the closing maxim should be, not a correction, and it belongs to the Geist retune, where
  the measure is judged on a real screen anyway.
  **When it is picked up,** the remedy is 2 or 3 from the context law: declare the cap on
  `p.principle-text` so `ch` resolves against the maxim's own size, or convert to rem and comment the
  coupling. Decide the character count first, then derive; do not carry the current pixel width across.

- [ENG] **Inline code is the last consumer of `--mono-chrome-size` that does not pin its leading**
  (`.claude/rules/spec/css.md`, "A pinned size implies a pinned leading"). `:not(pre) > code` reads the
  pinned size but inherits `--prose-leading`, so half its metrics track prose. Deliberately out of scope:
  inline code sits INSIDE running paragraphs, so pinning its leading changes prose line boxes, which makes
  it a reading-surface decision for the Geist retune, not a component fix.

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
  (none holds one); a transcript line that continues a command without a trailing `\` or backtick (a
  heredoc body, a multi-line string) reads as output; hosts are recognized only on the plugin's top-level
  domain list (htb, local, com, org, net, io, lab, corp); and the colour-pair table is keyed to
  tokyo-night and one-light as Expressive Code adjusts them, so a theme change, or an Expressive Code
  release that moves a token colour, sends that token back to the theme's own colour (it shows, it does
  not break; `.claude/rules/spec/infra.md`, "Upgrade path"). Expressive Code highlights with
  `includeExplanation: false`, so scopes cannot replace the pairs; re-read that at each Expressive Code
  upgrade.
- [DESIGN] Right rail mobile layout at 375px: unresolved how the TOC rail behaves at the narrow
  breakpoint. Needs a real-device or 375px-viewport decision, paired with the narrow-screen gutter call
  below.
- [DESIGN] Narrow-screen gutter is a taste call, undecided. Owner to set the gutter at small breakpoints
  once the 375px rail behavior is settled.
- [DESIGN] `--ap-fade-w` as an owner-facing knob: decide whether the accent-fade width is exposed as a
  tunable CSS variable or fixed. A convention call, not a bug.
- [DESIGN] **The landings cut their cards under Chrome page zoom, with no way to scroll.** The clip pair
  in `pages.css` (`overflow-x: clip` on `html` and `body` under `:has(.pi-index)`), the sideways-scroll
  fix, turns zoom overflow into lost content: on a 360 phone the writeup cards are cut from 125 percent (a
  288px viewport) and the platform-name box from 133 percent, while the name text still fits, and nothing
  scrolls. This is the one below-320 failure inside scope, because silent truncation is a different
  category from scrolling (D121). Fix shape: move the clip onto whatever wraps the glow, or let the card
  grid go below its 280px minimum first; either needs the 320, 375 and 1280 measurement the clip pair got.
  **Open, owner to decide: do About and home join this exception?** They cut silently too. The marketing
  pages' `body { overflow-x: hidden }`, with `html` visible, propagates to the viewport, which clips and
  offers no scroll: About's skill cards are cut from 125 percent (288px) and its practice cards from 133,
  and home's platform cards from 133 (271px). By the exception's own reasoning they belong with the
  landings.
- [DESIGN] **Below the 320px floor, recorded so nobody rediscovers them, out of scope by the same
  decision:** the inline PasswordReveal value column starves once its label and Reveal button have taken
  the row (four lines at 288px, one glyph per line from 205); from 205 the header wordmark's glyphs are
  cut by its span's `overflow: hidden` with no ellipsis (the Bandit pages, the HackTheBox writeups and the
  landings); the `/secret` terminal's title bar is cut by the terminal's own `overflow-x: hidden` from 288.
  If the floor decision is ever revisited, these, the landings and About and home above are what a 240 to
  288px layout has to answer for.
