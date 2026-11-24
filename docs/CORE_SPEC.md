# Idan.Lab — Core Spec (Source of Truth)

> **Status:** the spec is moving into the path-loaded modules in `.claude/rules/spec/`. A section
> whose body is a pointer line lives in the module it names, and that module is the authority; a
> section that keeps its body is still the spec. If the spec conflicts with a chat, THE SPEC WINS.
> Volatile work lives in `ROADMAP.md`; rationale lives in the decisions ledger, `docs/decisions/`.

---

## 1. Identity

- **Project:** Idan.Lab — a personal cybersecurity lab notebook + portfolio.
- **Owner:** Idan Babayan (26), cybersecurity student. GitHub: `Idan-Babayan`.
- **Goal:** land a first security role (pentesting / red teaming) by showcasing
  CTF writeups and methodology with exceptional, memorable design.
- **Audience:** recruiters, hiring managers, and fellow security learners.
- **Positioning:** "Curiosity is my exploit." Confident, learning-focused, never
  self-deprecating. The writeups document *thinking* (recon → foothold → escalation →
  reflection), including dead ends, not just commands.

## 2. Live Infrastructure

Partly moved to `.claude/rules/spec/infra.md`.

- **RELEASE STATE: no release hold. `dev` ships to `main`, and each cluster ships independently as it
  lands** rather than accumulating for one release. **`main` is reached ONLY by `git merge --no-ff dev` run
  locally followed by a plain push, never a pull request and never the GitHub web UI, and force pushes,
  rebases, amends, resets and history rewrites are forbidden.** Never `--squash`, which would collapse the
  atomic commit history. After the merge, `dev` is fast-forwarded to it (`git merge --ff-only main`, then a
  plain push), so the two branches name the same commit and `dev` never trails `main` by its merge
  commits (owner, 2026-11-09; until then it had trailed by 18). A pull request mints a permanent
  `refs/pull/N/head` and the web UI authors under a second identity, which is why both are excluded:
  D102.
  Reasoning for the 2026-07-26 hold and its lift:
  D093.

### Social and SEO metadata

Moved to `.claude/rules/spec/infra.md`.

### Repository visibility and licensing

Partly moved to `.claude/rules/spec/infra.md`.

- **Retired machines only:** a writeup is published only for a retired machine. Writeups for active
  machines violate platform terms.
- **Published flag and password values are deliberate content, not secrets.** On a retired machine whose
  full solution path is already published, the value carries no information the writeup did not already
  provide.

## 3. Tech Stack (pinned)

Moved to `.claude/rules/spec/infra.md`.

### Range form: one physical copy, shared with the consumer

Moved to `.claude/rules/spec/infra.md`.

### Toolchain (changed wholesale by Astro 7)

Moved to `.claude/rules/spec/infra.md`.

### Node

Moved to `.claude/rules/spec/infra.md`.

### Ships via Starlight, not declared here

Moved to `.claude/rules/spec/infra.md`.

### Upgrade path

Moved to `.claude/rules/spec/infra.md`.

## 4. Repository Map

```
C:\dev\idanlab\                       # chosen to avoid Hebrew chars in the Windows user profile path
├─ astro.config.mjs                   # Starlight config: site, sidebar, customCss[layers.css, fonts.css, then the eight theme modules tokens/base/prose/chrome/components/pages/utilities/overrides, in that order], EC themes + pluginPrivCommand, an empty head array (no font preloads, see D047; the reading-progress script became a component 2026-10-18), image-zoom, vite alias, components overrides (PageSidebar + MarkdownContent + Head, and the replacing ThemeSelect), pagefind ranking weights for the search fields, markdown remarkPlugins (content-taxonomy validation guard, PasswordReveal import injection, WriteupMeta injection, recon-rail transform, search-field injection) + rehypePlugins (content image loading, inline-chip grouping)
├─ src/
│  ├─ content.config.ts               # docs collection (gatedDocsLoader, a wrapper that delegates to Starlight's docsLoader and then refuses any non-index file under the four platform directories that is not .mdx, so a .md writeup fails the content sync before any page builds, 2026-09-14; + docsSchema) + the writeup metadata schema (§7)
│  ├─ pages/
│  │  ├─ index.astro                  # HOMEPAGE: standalone immersive page (NOT Starlight). Dark-only.
│  │  └─ about.astro                  # ABOUT: standalone immersive page. Has dark/light toggle.
│  ├─ content/docs/                   # STARLIGHT docs (writeups + platform landings + 404 + secret)
│  │  ├─ hackthebox/{easy,medium,hard}/{slug}.mdx   # flat writeups, lowercase difficulty dirs; sidebar autogenerate matches this casing (Linux is case-sensitive)
│  │  ├─ vulnhub|picoctf|overthewire/.../{slug}.mdx
│  │  ├─ {platform}/index.mdx         # platform landing: minimal frontmatter + tableOfContents:false + <PlatformIndex/> (replaced the old .platform-intro markup)
│  │  ├─ 404.mdx                      # themed 404 (template: splash + hero), renders <NotFound/>; Starlight slug-404 override
│  │  └─ secret.mdx                   # hidden /secret (splash, pagefind:false, noindex), renders <SecretTerminal/>
│  ├─ assets/{platform}/{difficulty}/{slug}/{slug}-N.ext   # writeup screenshots; astro:assets optimizes + hashes them, referenced by relative ../ from writeups (NOT public/)
│  ├─ components/
│  │  ├─ Toggle.astro                 # <details class="toggle"> wrapper; renders MDX (incl. code) in slot (its `flag` prop and .toggle-flag were deleted 2026-10-03, no page used them)
│  │  ├─ FlagCapture.astro            # "Decrypt to Capture" gold flag control (props: type user|root, flag); replaces the heading-plus-duplicate flag Toggle
│  │  ├─ PasswordReveal.astro         # amber wargame secret waypoint, TWO modes derived from the slot: INLINE (prop: password) blur-to-reveal then copy-in-place, BLOCK (slot content + prop: label) collapses a multi-line secret as a <details class="toggle pwreveal-block">, no copy button. Both wear one amber (--pw-amber accent / --pw-amber-ink AA text ink / --pw-amber-rgb wash base). Deliberately distinct from FlagCapture (no gold, no decode animation); replaced the retired .spoiler-toggle class; no per-file import needed, see plugins/remark-inject-passwordreveal.mjs
│  │  ├─ ToggleAll.astro              # Expand/Collapse-all control (vanilla TS, scroll-anchored); injected via PageSidebar override
│  │  ├─ TocTracking.astro            # script only, no markup: which "On this page" entry is current (end zone, short-section takeover, click hold), written through Starlight's own setter; rendered by the PageSidebar override at every width, see §5 "Starlight Component Overrides"
│  │  ├─ ReadingProgress.astro        # script only, typed: the reading hairline over the header's bottom border, writeups only (the badge row is the signal), scaled as the page scrolls; rendered by the PageSidebar override, see §6 "Signature effects"
│  │  ├─ ThemeColor.astro             # <meta name="theme-color"> plus an inline watcher of html[data-theme]: Chrome for Android's status bar and toolbar take the page colour of the theme shown; rendered in every <head> (the Head override, index.astro, about.astro), see §6 "Starlight's header is the quiet bar"
│  │  ├─ AttackPath.astro             # guided infographic for a LINEAR priv-esc chain (ascending escalating path, SVG connectors, Next-step progression, one-time gold flourish); data-driven from a nodes[] prop, scoped styles, not-content. See D078 and D079
│  │  ├─ Callout.astro                # icon-based tagged callout (recon/loot/intel/vuln/defense); .cl styles in components.css
│  │  ├─ Principle.astro              # closing epigraph (aside.principle, prop: text): centered italic mono maxim + dinkus + PRINCIPLE label; no card/border/bg; .principle styles in components.css; HackTheBox writeups only, appended from frontmatter by overrides/MarkdownContent.astro
│  │  ├─ WriteupCard.astro            # presentational writeup card (props only, reusable for a future /writeups index): one meta line (group glyph + word, then the facts that vary), title, description, affordance
│  │  ├─ PlatformIndex.astro          # data + hero + a multi-select filter rail on the platform's own axis (difficulty or category, counts in the pills; axis from src/lib/taxonomy.mjs, an unknown middle directory fails the build) + WriteupCard grid; ported homepage effects; drafts filtered by Starlight's own route rule, copied inline here and in SecretTerminal, so a card cannot outlive its route
│  │  ├─ NotFound.astro               # 404 breadcrumb body (nudges to /robots.txt)
│  │  ├─ SecretTerminal.astro         # from-scratch, zero-dependency vanilla-TS fake terminal; its `random` target list is built at build time from the docs collection, behind the same copied-from-Starlight draft filter PlatformIndex uses
│  │  ├─ badges/                      # WriteupMeta.astro (the injected chip row), DifficultyPips.astro (the ONE ordinal pips glyph, shared with WriteupCard), icons.ts (icon registry + the category swatch)
│  │  └─ overrides/
│  │     ├─ PageSidebar.astro         # additive Starlight override: renders <Default/> then <ToggleAll/> at the bottom of the right TOC, then the script-only <TocTracking/> and <ReadingProgress/> at every width; on a page whose lead quote is a goal it names the TOC's first entry Goal (§6 "Starlight Component Overrides")
│  │     ├─ MarkdownContent.astro     # additive Starlight override: renders <Default/> with the <Principle> coda appended inside the content wrapper on HackTheBox writeups that set principle:; the default Footer and its pager follow unchanged
│  │     ├─ Head.astro                # additive Starlight override: renders <Default/> then appends only what Starlight omits: the social tags (author, og:image + secure_url/type/width/height/alt, twitter:title/description/image), per-page values read from frontmatter (see §2 "Social and SEO metadata"), and <ThemeColor/>
│  │     └─ ThemeSelect.astro         # REPLACING Starlight override, the one exception (owner, 2026-10-18): Starlight's Dark/Light/Auto select becomes About's one-click theme button, in the header and the phone menu (see §6 "Starlight Component Overrides")
│  ├─ lib/
│  │  ├─ chip-units.mjs               # the inline-chip grouping rule, one module and two callers: groupChips (the rehype plugin) and groupLabelHtml (Toggle.astro's set:html label); imported by Node (plugins/) and Vite (src/), its only import unist-util-visit
│  │  ├─ ec-terminal.mjs              # EC plugin: code colour roles (token colour pairs, prompts, commands by position, output entities)
│  │  └─ taxonomy.mjs                 # what a writeup's MIDDLE directory means per platform (difficulty tiers, the six picoCTF categories, PLATFORM_AXIS); dependency-free because Node (plugins/) and Vite (src/) both import it
│  └─ styles/                         # the theme pass, split into cascade-layer modules (see §5 "The layer contract")
│     ├─ layers.css                   # the order statement `@layer starlight, tokens, base, prose, chrome, components, pages, utilities;` plus the cascade contract and the unit rule. First customCss entry
│     ├─ fonts.css                    # self-hosted @font-face (subset WOFF2: Syne, JetBrains Mono, Geist) + metric-matched fallbacks for each (Syne's one face per weight, plus a glyph fallback for what Syne's subset lacks); loaded via customCss and imported by the marketing pages. The one module with no layer statement. Ships as its own /_astro/ stylesheet since 2026-10-03 (see §6 "Fonts")
│     ├─ tokens.css                   # @layer tokens: every custom property (surfaces, accents, flag gold, the PasswordReveal amber pair, the prose/chrome type scale). Also owns the prose/chrome type token block (see §6)
│     ├─ base.css                     # @layer base: the zero-specificity defaults under everything, today the shared focus ring alone
│     ├─ prose.css                    # @layer prose: the reading surface inside .sl-markdown-content (type, rhythm, links, quotes, the raw <details> default, the inline-code chip and its .chip-unit groups)
│     ├─ chrome.css                   # @layer chrome: the header (the quiet bar, §6 "Component inventory"), the reading hairline, sidebar, TOC, code frames, code colour roles, scrollbars, the three-column layout, light-mode depth
│     ├─ components.css               # @layer components: badges, toggles, callouts, the recon rail (a two-column grid plus the 12rem container query that stacks it when the callout is narrow, which page zoom on a phone does), FlagCapture, PasswordReveal, Principle, WriteupMeta
│     ├─ pages.css                    # @layer pages: whole-page treatments (splash hero, platform index, the reveal state rules, the landing's 80rem content cap, and the sideways-scroll clip pairs: html:has(.pi-index) + body:has(.pi-index) and html:has(.hero) + body:has(.hero), both rules of each pair needed, see §6; every :has() on <html> or <body> has it as the subject, see §8)
│     ├─ utilities.css                # @layer utilities: single-purpose helpers that must sit above the named layers, today .sr-only (two rules: the hiding declarations scoped to .sl-markdown-content, and an UNSCOPED user-select:none that has to reach Starlight's .sr-only too, see §8 "Invisible to the eye is not invisible to the clipboard")
│     └─ overrides.css                # THE ONLY UNLAYERED SURFACE. The 8-rule tail, each rule carrying an evidence comment naming what it beats (see §8 "The layer law")
├─ plugins/
│  ├─ rehype-content-image-loading.mjs # rehype: sets loading/decoding on content <img> (first eager, rest lazy); wired via astro.config markdown.rehypePlugins
│  ├─ rehype-group-inline-chips.mjs   # rehype: wraps each inline-code chip and the characters glued to it in span.chip-unit (§7 "Build-time plugins")
│  ├─ remark-inject-passwordreveal.mjs # remark: injects the PasswordReveal import (§7 "Build-time plugins")
│  ├─ remark-inject-writeupmeta.mjs   # remark: injects the WriteupMeta badge row (§7 "Build-time plugins")
│  ├─ remark-transform-recon-rail.mjs  # remark: builds the recon findings rail (§7 "Build-time plugins")
│  ├─ remark-validate-content-taxonomy.mjs # remark: taxonomy build guard (§7 "Build-time plugins")
│  ├─ remark-inject-search-meta.mjs   # remark: hidden site-search fields: an empty image on every page, level and login on OverTheWire wargame levels, wargame on hubs (§7 "Build-time plugins")
│  ├─ remark-transform-lead.mjs       # remark: marks the lead quote as a goal or an overview and records the verdict for the TOC's first entry (§7 "Build-time plugins")
│  └─ validate-decorative-glyphs.mjs  # integration: after the build, fails it when a decorative character on its list would be read aloud (§8 "Decoration says nothing to a screen reader")
└─ public/
   ├─ robots.txt                      # in-repo; breadcrumb comment + Sitemap line (see §2)
   ├─ favicon.svg                     # site favicon
   ├─ og.jpg                          # THE social card: 1200x630, RGB, no alpha, ~80 KB. Every og:image / twitter:image on the site points here (see §2)
   ├─ og.png                          # the same card as an alpha-flattened PNG, ~98 KB. Kept in the tree; NO tag references it since og:image moved to the JPEG
   ├─ fonts/*.woff2                   # self-hosted subset fonts (Syne 600/700/800; JetBrains Mono 400/500/700 + 400/500 italic; Geist 400/600/700 + 400 italic); served at /fonts/
   ├─ icons/{htb,vulnhub,picoctf,overthewire}.svg
   └─ ethical-hacking.png             # about portrait (TODO: replace with transparent SVG). Writeup screenshots now live in src/assets (see §7); marketing images, if any, go under public/images
```

- **Vite alias:** `@components` → `./src/components` (required for MDX imports; tsconfig
  paths do NOT work for Vite/MDX — the Vite alias is mandatory).
- **Routing rule:** `src/pages/index.astro` owns `/`, so `src/content/docs/index.mdx`
  MUST NOT exist (route collision). Same pattern for `/about`.

## 5. Architecture Model — "One bespoke page, everything else Starlight"

Moved to `.claude/rules/spec/css.md`.

### The layer contract

Partly moved to `.claude/rules/spec/css.md` and `design.md`.

- **Hiding a page from nav:** the sidebar is hand-curated in `astro.config.mjs`, so a new doc is
  hidden by simply not listing it (e.g. `/secret`); add `pagefind:false` + a noindex `head` meta
  to keep it out of search.
- **Search ranking and the search fields (2026-10-03; the fields 2026-10-05):** the search UI passes
  Starlight's ranking options to Pagefind (`pageLength` 0.1, `termFrequency` 0.1, `termSaturation` 2,
  `termSimilarity` 9, `diacriticSimilarity` 0.8, read from the built search script), so any measurement
  of search has to apply them; Pagefind's own defaults rank differently. Three facts about how Pagefind
  1.5.2 scores a metadata field, read from its source, shape everything below: a typed term matches every
  word that STARTS with it ("1" matches 1, 12 and 1718 alike); a field match gets no credit for being
  exact, as page text does; and every distinct word a term matches adds to the field's score, which then
  grows with the cube of the share of the query the field covers. `plugins/remark-inject-search-meta.mjs`
  writes these fields, each on an empty `hidden` span at the end of the content (nothing to see, hear or
  select; pixels unchanged on every page, measured):
  - **An empty `image` on every content page**, and About carries the same span by hand. Otherwise
    Pagefind keeps the first image after the title, and its alt text, as searchable fields, though
    Starlight's search never shows images (`showImages: false`). On OverTheWire and PicoCTF pages that
    image was the badge row's logo, inlined as an SVG data URI, so every coordinate in the logo was a
    searchable number: it scored 381 for "bandit 6 7" on every Bandit page, where the title of 6-7
    scored 6, and it alone made "svg" and "uploaded" find Bandit pages. 63 of the 64 records carried
    one, 164,861 characters in all, and blanking it alone shrinks the records from 136,736 to 82,322
    bytes.
  - **On each wargame level N to M, `level` and `login`.** `level` holds "bandit Level", N when it is
    one digit, the route's digits run together, and M when it is one digit: 1-2 carries "bandit Level 1
    12 2", 9-10 "bandit Level 9 910", 17-18 "bandit Level 1718". A typed "17-18" reaches Pagefind as
    1718, so the route's digits answer it and, as a prefix, "bandit 17" and "level 17". A one-digit
    level carries its bare number too, one word more than the two-digit levels that share its digit,
    because a title like "Bandit 12 → 13" holds two words starting with 1 (without it "bandit 1" listed
    12-13 first); M, when one digit, makes the typed title "bandit 6 7" prefer 6-7, which holds both
    numbers, to 7-8. `login` is the level's SSH user ("bandit17"), so a pasted login finds the level
    played as that user. Each level's title is "Bandit N → N+1" and its prose names both neighbours,
    which is why the number alone never picked one page.
  - **On each wargame hub, `wargame`** (its title), so "bandit" lists the hub first.

  `astro.config.mjs` weights them: title 5 (Pagefind's), level 10, login 1, wargame 11.15. level has to
  outweigh title or the one-digit levels' extra word loses to the two-digit titles. wargame is level
  plus login plus 0.15, and that 0.15 is the hub's whole lead for "bandit" (0.9% of the top score, about
  0.09): whatever the hub gains on "bandit" it gains on every "bandit <word>" query too, so each step up
  hands it more of them. Of 68 such queries, measured against the state with the image field blanked and
  no other field, plus 0.15 moves two to the hub ("bandit read", "bandit the"), 0.2 four ("password",
  "binary"), 1 eight ("find", "file"), 2 eleven; the fields first tried (`level: Level N`, wargame
  weight 1) had moved nine. The lead is thin on purpose: it is about twice the spread of the level pages'
  own text scores for "bandit" (0.12 to 0.16 on the eleven sampled), or some 34 more plain "bandit"s
  than the hub on a page of the index's average 358 words. If an edit or a new level ever overtakes it,
  raise wargame by a tenth and re-run the "bandit <word>" check.
  Measured 2026-10-05 on the built indexes of the deployed site (`81f2f28`) and of this one, each with
  its own shipped ranking (before, after), the first result being the right page: "bandit" (the hub)
  no, yes; "bandit N" 19/33, 33/33; "level N" 3/33, 33/33; "bandit level N" 4/33, 33/33; the title as
  typed ("Bandit 6 → 7") 31/33, 33/33; "N N+1" 31/33, 33/33; the route "N-N+1" and "bandit N-N+1"
  11/33, 31/33; the login "banditN" 17/33, 31/33; and each of the 64 indexed pages' own title 61/64,
  64/64. Bar the hub's deliberately thin lead, the smallest winning margin in any family is 7.7% of the
  top score. The four misses are Pagefind's prefix matching and no field can fix them: "1-2" and "2-3"
  reach it as 12 and 23, which are levels too, so 12-13 and 23-24 come first and 1-2 and 2-3 second;
  "bandit1" and "bandit2" are prefixes of ten other logins each. Of 70 other queries, 11 changed their
  first result or their count: "level 1 to 2" now finds 1-2; "level" and "bandit level" list a level
  rather than the hub, every level's field holding the word; "svg", "uploaded" and "repo" no longer
  match logo source; "privilege escalation" and "bloodhound" list Return before Forest, whose lead came
  from its first screenshot's alt text (Return's text names BloodHound six times, Forest's five);
  "ethical hacking" no longer finds About, which matched only through its decorative portrait's file
  name, a phrase the page never says; "hacking" and "python 3" each lose one result that matched only
  an image field. "HTB" likewise lists the three machines and no longer the HackTheBox landing, which
  matched only through its logo's file name. None of the eighteen "bandit <word>" queries among the 70
  changed. Measured and rejected: the route kept hyphenated in the field (Pagefind also indexes the halves of "17-18", so
  17-18 holds three words starting with 1 against 1-2's two, and "bandit 1" to "bandit 3" stay lost);
  the field without "bandit" (the one-digit levels then need level at 300 to win "bandit 1" and "bandit
  2"); the field without the one-digit next number (the typed title "Bandit 2 → 3" and "2 3" then list
  3-4 first); the login inside the level field (19-20 then takes "bandit" from the hub, even at
  wargame 30); and `termSimilarity` at 200, which overflows Pagefind's scores to NaN. See D134.
- **Sidebar shape:** every platform group is a manual structure in `astro.config.mjs`, never an
  autogenerate over the whole platform directory, which labels the tier groups with their raw lowercase
  directory names and lists the landing a second time under the group's own name. Each group opens on
  its landing page, and Bandit's group on its hub (`sidebar.label` in that page's frontmatter), under
  a label naming what it holds in the page's own words: HackTheBox **Machines**, VulnHub **VMs**,
  PicoCTF **Challenges**, OverTheWire **Wargames**, Bandit **Levels**. Never the platform's own name,
  which the group heading directly above already shows. The five stay distinct because each is also the
  pager's link text wherever Prev/Next reaches a landing, with no heading above it. A tier or category
  group stays commented until its directory holds a writeup, because a missing `autogenerate.directory`
  fails the build: today HackTheBox Hard, PicoCTF Reverse Engineering and all three VulnHub tiers (there
  are no VulnHub writeups yet). A writeup in a commented tier still builds and shows on its landing, but
  never in the sidebar. See D129.

## 6. Design System — "Decrypted"

### Tokens (canonical)

Moved to `.claude/rules/spec/design.md`.

### Prose vs chrome typography split (writeup bodies)

Moved to `.claude/rules/spec/design.md`.

### Focus ring system (keyboard accessibility)

Moved to `.claude/rules/spec/design.md`.

### Signature effects

Moved to `.claude/rules/spec/design.md`, `chrome.md` and `css.md`.

### Component inventory (current)

Partly moved to `.claude/rules/spec/design.md` and `chrome.md`.

  `NotFound` (404 body), `SecretTerminal` (vanilla-TS terminal), `AttackPath` (guided infographic for a
  LINEAR privilege-escalation chain: an ascending horizontal path whose nodes escalate toward the goal,
  structural SVG connectors that arrow into the next node with the technique on the segment, a
  "Next step" progression with past/present/future states, and a one-time gold flourish at root. Built
  entirely from the site's own fabric so it reads as a native region, not a widget: the container is the
  Toggle / FlagCapture panel surface (`#f2ede0` light, a subtle lift dark) and the gold goal is derived
  exactly like FlagCapture's frame (decorative `--flag-gold`, AA text `--flag-gold-val`); accent is
  `var(--pf-accent, --sl-color-text-accent)` since the site does not platform-scope the accent in a writeup
  body. Ascent and escalation are COMPUTED from the node count (verified at 4/6/8 hops), so it is data-driven
  from `nodes: { kind, name, edge?, detail? }[]` with no chain hardcoded; runtime-guarded, scoped styles +
  `not-content`, AA in both themes, no branching. **Escalation rides the continuous font-SIZE ramp plus a
  single derived weight step** (Medium before the chain midpoint, Bold from it on): JetBrains Mono is subset
  to 400/500/700 only, so the earlier continuous weight calc silently snapped every intermediate value to
  700; the honest ramp uses only loaded faces. **Each connector's edge label rides PARALLEL to its segment**
  at a constant ~6.5px gap (tilted to the chord angle, computed from `rise`), which is the one rule that keeps
  every label the same distance from its line regardless of slope, label width, or line count. **Step
  dots are a pointer shortcut, outside the tab order and the accessibility tree (2026-11-20):**
  `aria-hidden` spans 14px wide and 24px tall, so neighbouring targets tile without overlap and the
  row wraps on a narrow screen, each drawing a 7px dot; the nodes, Next and the arrow keys already
  reach every step. **The edge fade-mask overlays a GUTTER, never the endpoint nodes:**
  one token `--ap-fade-w` (36px, 24px under the 50rem breakpoint) drives both the mask band AND the spine's
  inline padding, so the start and goal nodes come to rest exactly where the band ends (measured alpha 0),
  and the falloff is a smoothstep rather than an opaque plateau. This also makes the affordance self-truthing:
  a mask over empty gutter is surface-on-surface, so a fade only appears once real path runs under it. That
  token is the single knob for fade strength. **The past/present/future hierarchy is carried by COLOUR and
  scale, never by group `opacity`:** a future node is a clickable control, so fading its text with opacity put
  it under AA (measured 2.43:1 light), and opacity cannot be tuned out of that (the kind label needs ~0.88 to
  pass, which erases the state). Future names read the muted grey while done/active stay full-contrast.
  **The advance control uses `aria-disabled`, never the `disabled` property**, because `disabled` removed it
  from the tab order at the moment of the final keypress and dumped focus to `<body>`; the click path is
  guarded instead, and the hover rule is keyed off `:not([aria-disabled='true'])`. Node accessible names carry
  the progress state word, since the check glyph is `aria-hidden` and `aria-current` marks only one node.
  **One tab stop per chain (2026-11-20):** a roving tabindex keeps only the current node in the tab order
  beside Next; the arrow keys move the step and focus together, Home and End jump to the first and last step
  while a node holds focus, a hint ("Arrow keys move between steps") shows under the path on keyboard focus
  and describes every node, and a polite status line says each step once ("Step 4 of 7: Group Exchange Windows
  Permissions, via GenericAll.") where the dossier used to be an `aria-live` region. The root is a
  `role="group"` named by its title. **One clock drives the climb:** a single `requestAnimationFrame` loop
  moves the camera, the spark and the line, the spark riding the connector's own curve and drawing the line
  behind it; the camera holds while the spark is in view (on a narrow screen it follows the spark at the
  leading edge), then settles on a frame that keeps the current node whole with as much of the way in as fits,
  and whatever the left edge cuts recedes as a whole. A jump plays every hop in turn, faster, and fast input
  finishes the step in flight. The goal blooms once the frame has settled, its ripple a 12px ring inside the
  gutter that never widens the strip, and the end of the chain reads as a state: Next becomes a gold
  "Compromised" with a check and no frame, still focusable and `aria-disabled`. **Fallbacks:** under forced
  colours the current node takes a `Highlight` frame and future nodes a dashed one, the dots keeping their
  states; without JavaScript (a `<noscript>` style) and in print the dossier lists every step, the meter and
  footer are hidden, and the stage stays `inert` until the script wires it, so nothing dead can be pressed.
  **The dossier is ONE label/value grid per panel, every panel stacked in one cell (2026-09-23):**
  the kind and name, the `via` edge and every detail row are pairs in one `<dl>`, told apart only by colour,
  weight and size, never by position. Labels share one tracking (0.16em), sit on their values' first
  baselines (`align-items: baseline`) and are RIGHT-aligned to the seam, so each stands one gutter
  (`--ap-col-gap`) from its own value however long the others are. Every panel is laid out at once in the
  same grid cell, the inactive ones `visibility: hidden` plus `user-select: none` (the `hidden` attribute
  stays, so without the stylesheet they fall back to `display: none`): the dossier is as tall as its tallest
  panel, so the dots and the Next button never move between steps, and each panel is a subgrid of the
  dossier's two columns (under `@supports`), so the seam holds one x across the chain. Chrome 111 to 116,
  inside the build's floor, have no subgrid and keep per-panel columns: rows still align and nothing moves
  vertically, only the seam can shift between steps. Between panels the labels stand still and only the values
  roll, up as the chain climbs and down when it is walked back; under reduced motion it is an instant swap.
  **`via` is reserved for the edge row:** a detail row keyed `via` (any case) fails the build. **Detail rows
  share one vocabulary (2026-11-20):** `role` (the entry only), `flaw`, `how`, `gain` and `flag`; any
  other key, or `role` past the entry, fails the build, so the label column reads the same from tile to tile
  and only the values change. Edges are noun phrases that read after `via` ("group membership", never
  "is member of"). The goal's panel wears the goal node's gold (kind label, name, inline code) and the
  step count turns gold at the goal; on light the count and the other kind labels read
  `--sl-color-accent-high`, the carve-out the active node and the Next button already use (the accent read
  4.27:1 on the panel). **Only the current hop's technique is lit (2026-11-20):** the connector that reached
  the current node draws its bold run in the accent (gold on the goal connector), while every other run,
  behind or ahead, keeps its bold in the quiet grey. On light that lit run reads `--tp-lime-ink` (4.27 to
  5.71:1 on the `#f2ede0` panel, model C median, 2026-10-11): accent-high (OKLCH L 0.38) would sit at the
  lightness of the caption around it (L 0.41), while the lime ink (L 0.47) stays a step lighter. The dots take
  their place on a green-to-gold ramp from their `--t` (mixed in sRGB), future dots stay grey and gold arrives
  only at the goal. **There is no progress bar (2026-11-20):** the count, the dots and the nodes already say
  the step, and the bar's fixed 92px width was what scrolled the writeups sideways below 220px. Every node
  state and all chrome text measures AA in BOTH themes. REQUIRED on every HackTheBox writeup
  under `## Summary` (2026-09-12), no longer an Active Directory device, see §8. Live on Forest (6 hops),
  Return (4 hops), Busqueda (4 hops) and Unified (4 hops); Forest and Return keep their BloodHound graph
  above as evidence, Busqueda and Unified carry none, and Busqueda is the reference for that case. See
  D078, D079 (original build + native-fabric rework), D081, D082, D083 (production-polish pass + Return
  instance; edge-mask gutter; production-readiness audit) and D165 (polish pass)),
  `badges/WriteupMeta` (navigational
  Platform / Category (PicoCTF, directory-derived) / OS / Environment chip row + a trailing neutral Difficulty
  chip whose filled pips take the level hue, under a writeup title;
  each nav chip is coloured via a single `--wm-c` per value, with a restrained glow (halo on dark,
  hue-shadow on light); every chip in the row strengthens its edge and glow under the pointer, the
  Difficulty chip in its level's `--tx` since 2026-10-17 (owner: the row reacts as one, though no chip is
  a link yet); Difficulty magnitude is filled+growing pips; chips render as non-interactive
  `<span>` today (the commented `<a>` + `data-astro-prefetch="false"` restore verbatim once the filter
  routes ship), `.not-content`; icons live in `badges/icons.ts`, sized by hull area in the 15px box (§7); runtime-validates its
  union props. Colour model, icon sourcing, geometry and the light-mode AA palette are documented
  in the "Badge system (WriteupMeta)" blocks in §6 and §7. **THREE props are OPTIONAL, `os`, `difficulty` and `category`** (the last is PicoCTF-only, forwarded by the injector from the directory)
  (`os?: OS`, `difficulty?: Difficulty`), for the same reason: some content has no honest value on that
  axis, and neither union carries a "not applicable" member, so the chip is omitted rather than invented.
  Omit `difficulty` and no Difficulty chip renders, which is how a progressive wargame with no rating
  (OverTheWire Bandit) is expressed. Omit `os` and no OS chip renders, which is how a web challenge with
  no target operating system in evidence (PicoCTF `head-dump`) is expressed; that page ships a two-chip
  row, Platform and Environment. A value that IS supplied is still validated on either axis, so
  `difficulty="Hardd"` or `os="Linnux"` still fails the build, and neither is ever given a fallback.
  `platform` and `environment` remain required. **`os` became optional 2026-09-03,** during the first
  PicoCTF import: it had been required, so the "omit it where it does not apply" rule this spec already
  described was not actually true until then, and the build is what caught it. WriteupMeta is now the metadata row on EVERY writeup and has fully replaced
  the hand-authored `.machine-meta` badge row, which no longer appears anywhere in `src/content/docs`.
  **It is INJECTED, never hand-placed (2026-07-20):** `plugins/remark-inject-writeupmeta.mjs` builds the
  element from frontmatter, so no writeup imports or writes the component. `platform` is supplied by the
  injector from the directory and is not a frontmatter field; `os` / `environment` / `difficulty` come
  from frontmatter and are validated as strict enums by `content.config.ts`. The component's own runtime
  guard still throws on an unknown axis, so a bad value fails at the schema, and again at render.
  See D080 (injection + validation consolidation), D076 (optional difficulty + the 34-page Bandit
  migration), D072, D073, D074 and D075 (the three badge entries plus the testbed-drop entry) and D050.

### Starlight Component Overrides

Moved to `.claude/rules/spec/chrome.md`.

### Platform palette (canonical, unified 2026-06-01)

Moved to `.claude/rules/spec/design.md`.

### Platform ink family (`--pf-ink`, 2026-07-31)

Moved to `.claude/rules/spec/design.md`.

### Badge system (WriteupMeta): colour model + light-mode AA palette

Partly moved to `.claude/rules/spec/design.md`.

The `WriteupMeta` chip row (Platform / Category on PicoCTF / OS / Environment nav chips + a neutral
Difficulty chip whose FILLED pips take the level hue, see "Taxonomy palettes" below) is
driven by ONE custom property per chip value, `--wm-c`. That single token drives the chip's label,
its monochrome icon (via `currentColor`), border (38%), fill (`color-mix(--wm-c 15%, transparent)`,
i.e. 15% identity over 85% surface), glow, and focus ring. There is deliberately NO separate text/ink
token (unlike `--flag-gold` / `--flag-gold-val`): everything `--wm-c` paints wants to move together.
- **Per-value hues:** platform = the canonical `--pf-accent` (HTB lime, VulnHub red, PicoCTF purple, OTW
  Canary yellow); OS/Env = identity colours (Windows blue, AD indigo, Standalone slate, Progressive teal, Linux
  a Tux amber). Dark values live on unprefixed selectors, light under `:root[data-theme='light']`.
- **Light labels are solved to WCAG AA, not eyeballed.** Each 12px/600 label must clear 4.5:1 on its own
  composited fill (over paper `#ece9e0`, no card); the light values are solved in OKLCH by holding hue,
  dropping lightness to ~4.8:1 (antialiasing margin), and holding chroma where sRGB allows / clamping to
  the gamut boundary where it does not. Hue is NEVER shifted to reach AA and chroma is never dropped as a
  shortcut (the §6 "chroma not contrast" lesson in reverse). Dark already passed everywhere and is
  untouched. **Yellow and amber are the structural worst cases:** their sRGB gamut collapses as they
  darken, so the OverTheWire chip keeps 84% of its chroma at AA (Canary `#5f5800`; the amber it replaced
  on 2026-09-28 kept 79%) vs 88 to 100% for the other platform hues; that loss is the price of AA itself,
  not a solver limit. See D073.
- **`--wm-glow`** is set only where it earns its keep: the DARK `pf-htb --wm-glow` (`#9fef00`) holds HTB's
  true brand green while the label carries palette lime. No light `--wm-glow` exists (the light glows read
  `--wm-c` directly, so one would never render).
- **Linux vs OverTheWire (adjacent on every Bandit row):** the Linux OS chip is re-hued to OKLCH H60 in
  BOTH themes (Tux's own beak/feet family, `#FFA63F` H65.6 / `#E68C3F` H57.9), and its light value is
  also DEEPENED to L0.40. Both were set on 2026-07-17, when OverTheWire was still amber and the pair was
  two ambers: dark already separated on hue AND lightness, but light had matched lightness, so hue alone
  at low chroma did not read, and deepening restored the second axis (dEOK 0.065 light / 0.073 dark
  then). The finding: an amber slot CAN hold two identities on paper, but only separating on lightness
  as well as hue. Since OverTheWire moved to Canary (2026-09-28) the pair separates by 0.163 dark and
  0.089 light with the Linux values unchanged, and the Progressive chip on the same row sits 0.207 dark
  and 0.095 light from the Canary chip.
- **The `#a86f04` fork is closed (2026-09-28).** Seven users once shared the light amber `#a86f04` by
  coincidence of hex rather than through a token: OTW, Linux, `.platform-overthewire`, `.pf-overthewire`,
  the sidebar focus ring, the spoiler toggle and PasswordReveal. The 2026-07-17 pass moved the two badge
  ambers off it. The spoiler toggle became PasswordReveal's block mode (2026-07-25), and PasswordReveal,
  the platform-index eyebrow and the rail ring became one `--otw-amber` / `--otw-amber-ink` pair
  (2026-07-26), each a real shared identity rather than a coincidence. `.platform-overthewire` was
  deleted with the legacy badge family (2026-09-07). On 2026-09-28 the OverTheWire platform moved to
  Canary literals and the pair, renamed `--pw-amber` / `--pw-amber-ink`, stayed with PasswordReveal, so
  `#a86f04` now has one home: the light `--pw-amber`.
  **CORRECTED 2026-07-31:** the 2026-07-26 figures were measured against bare paper for a surface that
  carries the hero wash, so they were never true of the elements they named. On the real composite the
  eyebrow read 4.79:1, not 5.76, and `.pi-name` read 3.05:1, not 3.50.
  **RESOLVED 2026-07-31 (Cluster F), and it was four platforms rather than two:** measured against the
  true composite, every platform-index eyebrow failed on paper, HackTheBox 3.36, VulnHub 3.05, PicoCTF
  3.59 and OverTheWire 4.79 (the last passing only after the wash moved). PicoCTF had been recorded
  three times as passing at 4.86. All four now read a per-platform `--pf-ink` at 5.75 to 5.76. See the
  "Platform ink family" block above and D094.

### Taxonomy palettes: a four-step difficulty arc and a six-hue category ring (2026-09-07)

Partly moved to `.claude/rules/spec/design.md`.

- **One glyph, one enumeration.** `badges/DifficultyPips.astro` is the only pips markup; the card and
  the writeup row both render it and `components.css` paints it (`.dpips`): filled pips read `--pips-c`
  (fallback the neutral text mix), unfilled pips are a 1px ring in the same colour so the "N of 4"
  denominator is visible on paper (the old `--sl-color-gray-5` disc read about 1.3:1 there); the growth

### Narrow-width containment (2026-09-18, mechanism corrected 2026-09-19)

Partly moved to `.claude/rules/spec/css.md` and `design.md`.

- **The recon rail stacks when its callout is narrow relative to the text.** The description track is
  `minmax(0, 1fr)`, and the callout carrying a rail is a named inline-size container; below 12rem of
  rail width the rail is one column, chip above description, column rule hidden. The threshold is
  text-relative by design, and that is still sound: a container query in rem fires when the rail is
  narrow relative to the text, which no normal-size layout reaches (the narrowest rail is 15.7rem at
  320; the query needs a viewport of about 260px) and page zoom on a phone does. Measured on the
  device (2026-09-19): on a 360 phone the rail is two-column at 133 percent zoom (202px) and stacked at
  150 (171px), so it fires between the two; on a 411 phone it is stacked at 200 (a 137px rail); it never fires
  under the OS font setting, because Chrome ignores that setting for web content. Busqueda and Forest
  are contained at every width measured down to 160 (text past the panel 0 at 360, 320, 288, 240, 205,
  180 and 160; Return, the third rail page, was not measured); below that the stacked rail's longest
  unbreakable run no longer fits, and its text passes the panel by 3 to 5px at 137 (the 411 phone at 300
  percent) and 20 to 23px at 119 (the 360 phone at 300). The desktop-width caveat first recorded here, text-only scaling at 800 to 1280 leaving a
  200px column beside Starlight's sidebar, described a state no browser tested produces and is retired:
  on the 1280 tablet the table of contents leaves by 854 and the sidebar by 640 (rem breakpoints), and
  the rail is two-column and contained at 854, 640 and 426px. A percentage cap
  on the chip track was measured and rejected: `fit-content()` alone cannot cap a span with no break
  opportunity (the automatic minimum it is floored by is the chip's min-content, which `break-word`
  never lowers), and with `overflow-wrap: anywhere` it contains only by breaking the chip mid-token,
  while its floor is the widest chip (38% already wraps one at 320 at normal size; 40% sits 1.6 points
  above binding). §7 carries the rail's authoring side.

### What Android does with text (2026-09-19)

Moved to `.claude/rules/spec/css.md`.

### Safe areas: a phone held sideways (2026-11-06)

Moved to `.claude/rules/spec/css.md` and `chrome.md`.

### A phone held sideways keeps the phone layout (2026-11-09)

Moved to `.claude/rules/spec/css.md` and `chrome.md`.

### Light-mode identity (paper-native "risograph")

Moved to `.claude/rules/spec/design.md`.

### Sidebar (chrome)

Moved to `.claude/rules/spec/chrome.md`.

### Platform-index duotone

Moved to `.claude/rules/spec/design.md`.

### Code-block colour roles (one palette for every language, terminal-aware)

Moved to `.claude/rules/spec/chrome.md`.

### Tagged callouts (icon-based, `Callout.astro` + `.cl*` in `components.css`)
Five semantic writeup callouts, each a 3px accent left border + faint tint + a header (icon + UPPERCASE
label): recon (cyan `#41efff`, binoculars), loot (gold `#ffc23d`, a gem), intel (lavender `#ceaafd`, an
info mark), vuln (magenta `#ff4d9d`, a bug), defense (green `#22c55e`, a half-filled shield). Authored as
`<Callout type="...">` in MDX.
- **The glyphs are the site's own family (2026-11-21),** drawn inline in `Callout.astro` from one map
  that `as const satisfies` keeps exhaustive over the five types: a 24 grid, 2-unit lines, sharp (miter)
  joins, butt caps and solid accents, all in `currentColor`, so `--acc` and `--cl-ink` colour them in both
  themes with no glyph CSS. The svg is `aria-hidden`, so the label stays the accessible name, and it sits
  in `.cl-icon`'s 1rem square. They replaced Starlight's `<Icon>` (magnifier, padlock, information,
  warning) and the inline shield, so the component imports nothing from Starlight. The same family draws
  the Standalone and Active Directory chips (§7) and the lead's goal Dart (§6, "The lead label").
- **The root is a `<div>` (2026-10-04), not an `<aside>`.** An `<aside>` inside `<main>` is a
  complementary landmark, so Busqueda's six callouts each sat unnamed in a screen reader's landmarks
  list and each announced "complementary" on entry; as a div a screen reader reads the visible label
  first ("RECON"), then the box. Busqueda's complementary landmarks went from 8 to 2: Principle (named)
  and Starlight's own right-sidebar `<aside>`, unnamed and outside `<main>`. Pixels are unchanged at
  1280 and 375 in both themes. Callouts hold core content (the recon findings, the loot), and Firefox's
  Reader View drops every `<aside>`, so as divs they now reach it; Principle stays an `<aside>`, a side
  note by design, so Reader View still drops the coda. Not `role="note"` (announced inconsistently),
  not `role="group"` (adds "grouping" to every box), and not `aria-labelledby` on an aside, which reads
  the label twice. The recon rail transform matches the MDX component by name, not the element. See
  D132.
- **Five voices (2026-09-28).** A callout wears a colour the page already owns only when it means the
  same thing there, never a platform's identity. Recon takes the site's cyan secondary (links, port
  chips, and in a softer tint the h3; the About sidebar dot inherits it too), loot the flag gold (credentials are loot), vuln the magenta
  sudo wears in code blocks (`.cx-priv`: privilege, the dangerous path; on light, since 2026-10-11, sudo
  reads the vuln label's own ink, `#b00061` since 2026-11-20 (`#b70066` before), so the two are one
  magenta). Intel is the one new hue, a pale UV lavender told apart from PicoCTF's purple by lightness
  and chroma (0.14 OKLab). Until 2026-09-28 intel wore PicoCTF's `#d96bff` and vuln VulnHub's `#ff5c5c`, byte-identical to their sidebar dots and badge
  chips. Known nearness, taken knowingly: intel sits 0.046 from the medium tier violet and 0.049 from the
  Cryptography chip violet (every slot farther from both is near white), and vuln 0.067 from the hard
  tier magenta, which no page ships yet. Defense keeps its own green.
- **Light mode has its own border and label per type.** The tint is `--acc` at 11% over paper; the border
  reads `--cl-bar` and the icon + label `--cl-ink`, both the dark hue held and lightness dropped. The dark
  literal on paper `#ece9e0` read 1.15 to 2.49:1 as a border; `--cl-bar` reads 3.20 to 3.23:1 there. The
  label ink reads 5.04 to 5.10:1 on its own tint (model B, measured on the build 2026-11-20; model C floor
  on a grain dot 4.61 to 4.64, computed). Intel, defense and vuln moved one step deeper on 2026-11-20
  (`#6d518f`, `#006a44`, `#b00061`), so every label also clears 4.5:1 on a grain dot, the test the TOC
  rungs meet. Recon's ink is `--tp-cyan-ink` and loot's `--flag-gold-val`, the
  same meaning on the same paper. Dark is unchanged apart from the two re-keyed hues. The recon rail's
  column rule reads the same border value (`var(--cl-bar, var(--acc))`), so the rule and the callout's
  left edge are one colour in both themes; it read `--cl-code-ink` before, a near-black line on paper.

### Flag loot gold (User Flag / Root Flag)
One gold signal across the flag's states via the `--flag-gold` token (`#ffc23d` dark / `#C6A243` light):
the body heading (gold, with a flag-SVG mask icon, on the `.task-title` span the heading wraps its words
in, which has no colour of its own: its old Notion brown never showed and was deleted 2026-10-03) and the TOC entry
(a quieter gold at rest, `--flag-gold-current` on hover and when current; non-flag TOC entries follow the
active-color ladder below). The TOC treatment applies on both the desktop right column and the mobile
dropdown (mobile added D051).

**Words and shapes read different golds (2026-10-11).** On ink `--flag-gold` is AA as text (12.39:1 on
the page `#07090a`, model B); on paper it is 2.00:1 (page `#ece9e0`, model B), so there it paints SHAPES
only: the heading's flag glyph, the TOC entry's glyph, and FlagCapture's frame, lock and glow. Small gold
words read the AA golds, `--flag-gold-val` and `--flag-gold-val-root` (`--fc-val` inside FlagCapture),
and the TOC's current flag entry `--flag-gold-current` (the ladder below); the two headings, 29px/700 and
so large text against a 3:1 bar, read `--flag-gold-display` (`#a27500` light: 3.40:1 on the page, model
B, 3.07:1 on the darkest grid dot, model C; it stays large text at every width, 24px/700 from 768px
down). On ink every one of these equals the loot gold of its tier, so dark's words and headings render
exactly as before. The glyph is one mask, `--flag-glyph` in `tokens.css`, read by the
heading's `::before` and the TOC entries' `::before` alike, always filled with `--flag-gold`. Flag
headings have no dedicated class yet, so the CSS targets the slug ids
`#user-flag` / `#root-flag` (interim; a `.flag-title` from the pipeline is the clean hook). The same two
slug ids are what the active-color ladder excludes, so flags keep gold instead of going cyan. See D027.

The unredacted value lives in exactly one place, the visually hidden `.flagcap-real`, which is both the
screen-reader source and what the copy button reads. It carries `user-select: none` and there is no
`data-flag` attribute, because both routes put the flag on the clipboard on a plain Ctrl+A (D114). It
also carries `data-pagefind-ignore` (2026-10-03), as do the cipher and the
"Copied!" pill, so site search never indexes the flag or its stand-ins (§8).

**After capture the decrypt button is spent (2026-10-03).** It is named for its state, "User flag,
captured", and carries `aria-disabled="true"` (never `disabled`, which would drop focus to `<body>` the
moment the button holding it went inert, the AttackPath lesson). A capture made with Enter or Space
moves focus to the copy button once it shows, but only while focus is still on the spent button; a
pointer capture leaves focus where it is. The script tells the two apart by the click's `detail`, which
is 0 for a keyboard activation. Measured in headless Chrome, both motion settings: the keyboard flow
lands on "Copy flag", and the copied value pastes as the flag, against a clipboard poisoned first.

### Password waypoint amber (PasswordReveal)

**Two modes, one component, one amber (2026-07-25).** A wargame secret comes in two shapes and the
interaction follows the shape:

| Mode | Trigger | Behavior |
| --- | --- | --- |
| **INLINE** | `password` prop, no slot | one-line password: blurs in place, copy control (the original) |
| **BLOCK** | slot content, no `password` prop | multi-line secret (an RSA private key): collapses as a `<details>` |

Inline secrets blur, block secrets collapse: a secret running to many lines cannot be blurred as one inline
run. **Mode is derived from the slot, never guessed** (`Astro.slots.has('default')`); passing both or
neither throws at build time rather than silently picking a branch. Block mode takes a `label` prop for its
summary and carries `.toggle`, so it inherits the standard toggle card, the disclosure marker, ToggleAll's
bulk expand, and the shared toggle-title face/weight. On paper the block's disclosure chevron sits at 0.8
opacity rather than the shared 0.5 (2026-10-11): at half strength the light amber ink read 2.20:1 against
the toggle card (`#f2ede0`, model B), under the 3:1 a control's only visual cue needs, and 0.8 reads
3.92:1. Dark keeps 0.5 (3.70:1), as do generic toggles (3.26:1 light, 5.34:1 dark). **Block mode has NO copy button on purpose:** the keys
it holds are truncated for publication (see the private-key truncation rule), so a copy control would hand
over a broken key. This replaced the one-off `.spoiler-toggle` class, which existed only because the inline
component could not hold a block secret; that class is retired and appears nowhere in `src/`.

**The amber has one source, split into an accent and an ink (2026-07-26):** `--pw-amber` (the identity;
non-text only: borders and focus rings. `#ffc23d` dark / `#a86f04` light), `--pw-amber-ink` (the AA text
ink for body-size text: `#ffc23d` dark, unchanged, / `#7c5000` light) and `--pw-amber-rgb` (the
`#f59e0b` wash base, consumed as `rgba(var(--pw-amber-rgb), alpha)` for tints and hairlines). Before
2026-07-26 the family was one value, also named `--pw-amber`, which could not serve both jobs on paper:
it failed AA as body text on every surface it landed on (3.21:1 on the PasswordReveal row, 3.64:1 on the
toggle card, 3.50:1 on bare paper, and 3.05:1 on the platform-index hero, which carries the wash and
which the 2026-07-26 pass did not composite) while being exactly right as a border and ring. Both modes
read the pair, so they cannot drift apart. Declared on the bare `:root` fallback as well, per this file's convention, so an absent `data-theme`
can never leave the var undefined and invalidate every `rgba()` reading it. Custom properties are safe here:
the failure that once made this block literal-only was `color-mix()` indirection, not the properties
themselves. `.pwreveal-block`'s two border rules keep the `html[data-theme]` prefix inherited from the
retired class, and still need it (see the specificity note in the CSS).

**The waypoint is not the platform (2026-09-28).** Until 2026-09-28 the pair was named `--otw-amber` /
`--otw-amber-ink` and also carried OverTheWire's platform identity: the rail ring read the accent and
the landing's `--pf-ink` read the ink, while the dot, the chip, the landing accent and the marketing
cards repeated the same `#ffc23d` as literals, which made the platform byte-identical to the flag gold
on dark. OverTheWire moved to Canary yellow literals (see "Platform palette" above) and the amber stayed
here with its exact values, so PasswordReveal is the pair's only reader, on OverTheWire and PicoCTF pages
alike. On a Bandit page the platform and the waypoint now sit dEOK 0.091 apart on dark; on paper the
two accents sit 0.081 apart and the platform chip's label 0.056 from the button ink, where the old chip
had been 0.008 from it. See D127.

The inline mode, unchanged, in detail:

`PasswordReveal.astro` is the wargame-password counterpart to FlagCapture,
deliberately built as its own component (not a FlagCapture variant) because a wargame password
(OverTheWire Bandit, etc.) is a waypoint the reader pastes into SSH, not a trophy: no gold/loot tokens,
no signature decode/scramble animation. Layout: a `PASSWORD` label, the value blurred via CSS `filter`
as plain text with no border/background/hover affordance of its own, then ONE control on the right, the
ONLY interactive element in the row: it starts as an eye + "Reveal" and swaps in place to a copy icon +
"Copy" on click (single slot, so there is no layout shift). A second click copies and briefly shows
"Copied" before reverting, only once the clipboard has taken the value; a refused copy shows "Failed"
instead (2026-10-31). No native `title` tooltip (tried, then dropped for looking bad); the
accessible name lives entirely in `aria-label`. Real `<button>`, first in the DOM and drawn on the right
by `order: 1`, so a screen reader meets it before the value; reveal/copy are announced via a VISUALLY
HIDDEN `aria-live` region (`.pw-live.sr-only`, screen-reader-only, no visible "Password
revealed"/"Password copied" text). Only the button reads as interactive: the container (`.pwreveal`), the
label, and the unrevealed value are `user-select: none`, which keeps a blurred value off the clipboard;
the revealed value is selectable, so a refused copy is not a dead end. The container and the unrevealed
value get `cursor: default`, with no `:hover` change to filter/cursor/color. The row itself IS a passive
amber card (not a neutral hairline frame):
`--pw-amber-rgb` washes/borders (dark 0.08 fill / 0.4 border, light 0.14 fill / 0.55
border, stronger and more golden), the same values the retired spoiler class used. The button text/icon
reads the ink `--pw-amber-ink` (`#ffc23d` dark / `#7c5000` light), with a `--pw-amber-rgb` border/hover
wash; its focus ring reads the accent `--pw-amber`.
The ink was solved against the button's HOVER surface, not its resting one, because hover paints its own
amber wash under the label and is therefore the worst case (4.78:1 hovered, 5.28:1 at rest). Dark, where
ink is accent, reads 8.41:1 hovered and 11.06:1 at rest (model B, measured 2026-09-29). Every value behind those two tokens is a literal hex/rgba
(no `color-mix()` custom-property indirection, after an intermediate token-based pass rendered as a
neutral/near-black box in practice), deliberately NOT `--flag-gold`. The only motion is the blur-to-clear
filter transition, gated behind `prefers-reduced-motion: no-preference`; the value's `:hover` rule
deliberately does NOT declare `filter` at all (an earlier `filter: inherit` attempt resolved to the
parent's "none" and silently un-blurred the still-locked password on hover, see D041). Styled in
`components.css` immediately after the `.pwreveal-block` rules; the shared `.sr-only` utility it relies on
lives in `utilities.css`.
Inline mode is live on 32 of the 34 Bandit level pages (rollout completed 2026-07-11); of the two
exceptions, `16-17.mdx` is now BLOCK mode (its RSA private key) and one level has no password to reveal.
See D041 (inline) and D085 (block mode + the shared amber).

### TOC active-entry color ladder

Partly moved to `.claude/rules/spec/chrome.md`.

The flag VALUE is now the **FlagCapture** "Decrypt to Capture" control under the heading (D029), which
supersedes the old `.toggle-flag` reveal. The heading + gold TOC entry are unchanged;
FlagCapture renders below them and never repeats the flag name OR its glyph (it carries one neutral
lock-to-check icon, never a flag/crown). It adds tiers on top of `--flag-gold`: `--flag-gold-root`
(richer gold for ROOT, the only user-vs-root signal, color not glyph) and AA-grade value golds
`--flag-gold-val` / `--flag-gold-val-root` for the flag TEXT (the bright loot gold is decorative and not
text-AA on paper, so the value uses a deeper gold: light user 4.99:1, root 5.93:1; dark both >11:1).
Inside the component the two read as `--fc-id` (the frame, the lock or check, the glow) and `--fc-val`
(every word), and since 2026-10-11 every word means the LOCKED / CAPTURED label and the "Copied!" pill
too: on paper the identity gold had read 1.95:1 (CAPTURED, user) to 3.56:1 (LOCKED, root) as the 11px
label and 1.87 to 2.39:1 on the pill, and `--fc-val` reads 5.12 to 6.92:1 and 4.89 to 5.70:1 on the same
surfaces (model B). Dark is unchanged, since there the two are one value. The
frame matches the writeup Toggle width + 6px radius but sits a bit taller for presence; an icon-only copy
button sits inside it (right, vertically centered) and shows a golden "Copied!" pill on copy, beside it,
only once the clipboard has taken the flag; a refused copy shows "Failed" in the pill, and the captured
value is selectable, so the reader can still take it by hand (2026-10-31).
Below 50rem the pill takes the LOCKED / CAPTURED label's row instead (the label fades while it shows): a
HackTheBox flag wraps in a frame narrower than about 430px, and the middle is then where its first line
ends, so the pill covered seven characters of the flag just copied on a 411px phone (2026-10-24). Capture
moment is a warm gold glow pulse in BOTH themes (tuned per theme,
light halo stronger for paper; no underline). Locked state is static (no idle animation); reduced-motion
skips the scramble + glow entirely.

### Expand/Collapse-all control (`ToggleAll.astro`)

Moved to `.claude/rules/spec/chrome.md`.

## 7. Content Pipeline (Notion → site)

1. Author the writeup in **Notion**, export as Markdown.
2. **Polish it by hand into convention-compliant MDX.** The content pipeline is deliberate manual
   editorial polish of each writeup against a Notion template, not a text-transformation script. The
   gap between a raw Notion export and the intended finished writeup is an editorial-judgment problem
   that no text-transformation script resolves: a script can normalize syntax, but it cannot make the
   editorial calls that define the site's writeup quality. Apply the MDX conventions below by hand.
   Read `busqueda.mdx` first and match it: it is the golden standard for HackTheBox writeups (§8).
   - Place the file at `src/content/docs/{platform}/{middle}/{slug}.mdx`. The `{middle}` dir is
     lowercase: the sidebar `autogenerate.directory` is case-sensitive (e.g. `hackthebox/easy`) and must
     match the on-disk lowercase dir; a case-only rename needs `git mv` on Windows
     (`core.ignorecase=true`). **What the middle tier MEANS is per platform**, and this is load bearing:
     HackTheBox and VulnHub group by DIFFICULTY (`easy`/`medium`/`hard`/`insane`), OverTheWire by WARGAME
     (`bandit`), PicoCTF by CATEGORY (`binary-exploitation`, and the other five below). `src/lib/taxonomy.mjs`
     declares that axis per platform (2026-09-07); `PlatformIndex` groups by it and the injector validates
     it, so an unknown middle directory, a HackTheBox or VulnHub `difficulty` that disagrees with its tier
     directory, or a `difficulty` on PicoCTF or OverTheWire fails the build. There is no `misc` tier and no
     fallback. These guards run at MDX compile time and are fatal for `.mdx` only; a `.md` file in a
     writeup path never reaches them, because the content loader refuses it first (the `.md` answer
     under "Writeup path" below).
   - Copy + rename screenshots into `src/assets/{platform}/{difficulty}/{slug}/`, then reference them
     from the writeup by a relative Markdown path (`../../../../assets/...`) so astro:assets optimizes
     + hashes them.
3. Commit + push → Cloudflare deploys.

### Build-time plugins (wired in `astro.config.mjs` `markdown.processor: unified({...})`)

Six remark plugins run over the MDX source. All are zero-dependency (`unist-util-visit`, plus `acorn` for
the injectors), and all see hand-authored markup only, never component output. Order matters in one
place: the taxonomy guard runs first, so the generators wired after it (the WriteupMeta injector, the
recon-rail transform, the search-field injector, the lead transform) never show it their output.

They are passed to `unified()` from `@astrojs/markdown-remark`, NOT to the top-level
`markdown.remarkPlugins` / `markdown.rehypePlugins` keys, which Astro 6.4 deprecated and Astro 8
removes. `gfm`, `smartypants` and `remarkRehype` are deliberately not passed: `unified()` resolves an
unset option back to the shared top-level value and all three already sit at their defaults.

- **`remark-inject-writeupmeta.mjs`** injects the `<WriteupMeta />` row and its import. Gated on the
  writeup path, so nothing outside one can be injected. It also owns every rule that needs the path AND
  the frontmatter, because it is the one pass that sees both, which Zod cannot: the `principle` scope
  guard (a `principle` outside a HackTheBox writeup, or an empty one, fails the build) and, since
  2026-09-07, the per-platform AXIS rules from `src/lib/taxonomy.mjs`: on PicoCTF the middle directory
  must be one of the six categories and is forwarded as `category` (a frontmatter `category:` key
  fails), on HackTheBox and VulnHub `difficulty` is required and must equal the tier directory, and a
  `difficulty` on PicoCTF or OverTheWire fails. Behavior detail in the MDX conventions below.
- **`remark-inject-passwordreveal.mjs`** injects the `PasswordReveal` import, only into files that use
  the tag and do not already import it.
- **`remark-transform-recon-rail.mjs`** converts the recon findings list into the rail. It emits `dt`
  and `dd` as SIBLINGS with no per-row wrapper, because both must be direct grid children (a wrapper
  would need subgrid, which blockifies inline `<code>` onto its own track).
- **`remark-inject-search-meta.mjs`** (2026-10-05) appends hidden site-search fields, each on an empty
  `hidden` span at the end of the content: an empty `image` on every page, and on OverTheWire a `level`
  and a `login` field for each wargame level (from the `N-M.mdx` filename) and a `wargame` field for each
  hub (from `index.mdx`'s frontmatter). It derives them from the path, so no writeup declares them, and a
  badge opt-out cannot drop them. A comma in a hub title is safe: Pagefind splits `key:value` at the
  first colon and keeps the rest whole (read from its source). On a HackTheBox writeup the spans sit
  before the Principle coda, which `overrides/MarkdownContent.astro` renders after the content; that
  changes nothing, as the coda's margins come from `@layer components`, above Starlight's sibling
  spacing. The weights and the measurements are in §5 "Search ranking and the search fields".
- **`remark-transform-lead.mjs`** (2026-11-21) classifies the page's lead: its first block on a platform
  page, past imports, MDX comments and the injected badge row. A quote that opens with `Goal:` (any case)
  is a goal: the prefix is removed, the next letter capitalized, and the quote marked `data-lead="goal"`;
  any other first-block quote is marked `data-lead="overview"`. It records the verdict as `leadKind` in
  the plugin frontmatter, which `overrides/PageSidebar.astro` reads through `render(entry)` to name the
  TOC's first entry. It fails the build on a `> Goal:` quote anywhere else and on an authored `leadKind`.
  Appended last; it skips the badge row by name, so its place among the generators does not matter. Its
  four platform directories match the override's path test: keep the two in step.
- **`remark-validate-content-taxonomy.mjs`** FAILS the build on an unknown hand-authored class token in
  the two live families (`port-label`, `task-title`), on ANY hand-authored token in a retired badge family
  (`machine-`, `meta-`, `platform-`, `difficulty-`, `os-`: retired 2026-09-07 when the landing card moved
  to the taxonomy vocabulary and the legacy CSS was deleted, so a retired token would otherwise render
  as an unstyled span with a green build), or on an unknown component metadata value (`Callout` type,
  `FlagCapture` type `user|root`), with a "did you mean" suggestion where a family is live. **Its
  allow-lists are the single source of truth**, and it is the deliberate alternative to `astro check`. It
  does not validate frontmatter: strict Zod enums in `content.config.ts` do that, and the path-dependent
  rules live in the injector. See D060 and D080.

**The guard structurally cannot see an underscore-prefixed file.** Astro silently excludes
`_name.mdx` from a content collection, so such a file never enters the pipeline and no remark plugin
runs over it. This is not a guard bug and cannot be fixed in the guard. It matters when TESTING the
guard: a probe file named with a leading underscore builds green while the guard never sees it,
which reads as a passing test of a dead guard. It produced exactly that false negative during the
Astro 7 upgrade verification. Any probe of the guard must use a filename that does not start with an
underscore.

Two rehype passes run after the remark plugins. `rehype-content-image-loading.mjs` sets loading and
decoding on each content `<img>`; the other groups the inline-code chips:

- **`rehype-group-inline-chips.mjs`** (built 2026-09-24, merged 2026-11-01) wraps each inline-code chip,
  together with every character glued to it, in `<span class="chip-unit">`, which `prose.css` makes an
  atomic inline-block capped at its column: a chip never splits across two lines unless its group is
  longer than the line, and then it wraps inside the group with its punctuation still attached. The rule
  lives in `src/lib/chip-units.mjs`. A chip is inline `<code>` (hast, or MDX JSX `code`) outside `pre`,
  or a hand-written `.port-label`. Glue is every character except breakable whitespace (U+0020, U+0009,
  U+000A, U+000C, U+000D, U+200B), so punctuation, curly quotes, slashes, hyphens and the no-break
  spaces all glue. From the chip a group extends over glued text (a text node is split at its first
  breakable whitespace), takes a phrasing element WHOLE when the edge touching the group is glue, and
  climbs out of an inline ancestor whose edge it reaches when the glue continues outside; it stops at
  breakable whitespace, a hard boundary (`br`, `img`, `input`, any capitalized component, any MDX
  expression, any non-phrasing element) or the edge of the block. **The invariant:** the character just
  before a group, and the one just after it, is breakable whitespace, a hard boundary or nothing, so no
  group edge ever falls between two glued characters. **Never grouped:** anything in `pre`, the recon
  rail's `dt` (the grid track measures its chip), any `.not-content` subtree, and the markdown children of
  every capitalized component except the prose containers `Callout`, `Toggle` and `Steps` (`Steps`
  because two Bandit pages carry chips in its list items). It is REHYPE because it has to see the tree
  after every remark transform, including the rail's `dd`, which the remark-stage plugins never see; its
  order against the image pass does not matter. The wrapper is a `span` because Starlight's
  `markdown.css` flow-spacing sibling rule exempts `span`. Measured 2026-11-01: 533 groups on 56 pages,
  and every page's HTML byte-identical to the build without the pass once the wrappers are stripped.
  **Toggle labels** reach the page through `set:html`, so the plugin never sees them. `Toggle.astro` runs
  the same module's `groupLabelHtml` over the label string first. It supports exactly the markup labels
  use (text, character references and a bare `<code>`) and fails the build on anything else, naming the
  file and the label. See D158.

**One guard runs after the build instead of over the source.** `validate-decorative-glyphs.mjs` is an
integration, listed after `starlight()` in `astro.config.mjs` `integrations`, whose `astro:build:done`
hook reads every built page and stylesheet and fails the build when a decorative character on its list
would reach a screen reader (§8 "Decoration says nothing to a screen reader", 2026-10-01, which lists
what it covers and what it does not). Reading the output is the point: the decoration lives in component
and page markup, which the remark guards never see, while writeup prose, the one thing they do see, is
outside the check. It parses with `hast-util-from-html` and walks the tree itself. That package is not
declared in `package.json`: it resolves because npm hoists it from `@astrojs/markdown-remark`, so an
upgrade that stops hoisting it fails the build at the import, loudly. Its scope and its one allowance
are in the plugin's header, and `findReadAloudDecoration(dir)` is exported, so a session can run it
against any build directory.

### MDX conventions (applied by hand)

Partly moved to `.claude/rules/spec/design.md`.

- Writeups are stored as flat .mdx files under src/content/docs
  (<platform>/<difficulty>/<machine>.mdx), one file per writeup with no per-writeup
  folder. Writeup images live in a parallel non-routable tree under src/assets
  (src/assets/<platform>/<difficulty>/<machine>/) and are referenced from the mdx
  with a relative Markdown path (../../../../assets/...) so they are optimized and
  hashed by astro:assets. Plain Markdown image syntax is used, not <Image />. Flat
  files allow Starlight sidebar autogenerate to render clean single entries with no
  phantom groups and no per-writeup config; a new writeup in a live tier requires no
  astro.config.mjs change (the first one in a commented tier uncomments its group, §5
  "Sidebar shape"). Icons remain in public/icons; marketing images remain in
  public/images. Absolute /public image paths are not used for writeup content images.
- Frontmatter `title`/`description` + `import Toggle from '@components/Toggle.astro'`.
- **Metadata is FRONTMATTER ONLY.** Declare `environment`, plus `os` (where the challenge genuinely has a
  target operating system) and `difficulty` (where the content has a rating: REQUIRED on HackTheBox and
  VulnHub, where it must equal the tier directory the file sits in, and FORBIDDEN on PicoCTF and
  OverTheWire, all build-guarded since 2026-09-07), and write nothing in the body: the badge row and its
  import are injected by `plugins/remark-inject-writeupmeta.mjs`. Never author a `<WriteupMeta />` tag or
  import it. `platform` is NOT a frontmatter field, it is derived from the writeup's directory, and so is a
  PicoCTF writeup's `category` (a `category:` key fails the build). Set `badges: false` (unquoted boolean,
  never `no` or `off`) to opt a writeup-path page out entirely; the axis rules still run. The description
  is still repeated as a `>` blockquote lead. The lead quote is labelled at build time: a first block
  that opens with `> Goal:` (the Bandit and PicoCTF template) reads Goal, in its label and as the TOC's
  first entry, and loses the `Goal:` prefix on the page; any other first-block quote reads Overview.
  Nothing else to author. A `> Goal:` quote anywhere but the first block fails the build.
  - **Writeup path** is a non-`index` `.mdx` file under one of the four platform directories
    (`hackthebox`, `vulnhub`, `picoctf`, `overthewire`). Hub and landing pages are authored as `index.*`
    files and are therefore exempt. A file outside a writeup path is never injected, even when it carries
    metadata frontmatter. The injector gates on this path test, which is why `platform` is derived from the
    directory rather than declared. **The `.md` answer (2026-09-14):** a `.md` file under a
    platform directory is refused by the content loader (`gatedDocsLoader` in `content.config.ts`) during
    content sync, before any page builds, with the message `docs loader: <path> is not an .mdx file`. It
    has to be the loader: a remark-stage throw is fatal for `.mdx` but only logged for `.md`, which Astro's
    glob loader renders inside a `try` and ships as an empty page on a green build. In dev the gate runs
    at the next full sync, not on the spot.
- **Principle coda:** `principle: "..."` on HackTheBox writeups only, optional. Renders inside the content
  as the last element, with the default Prev/Next pager beneath it. Anywhere else, or empty, the build
  fails (`plugins/remark-inject-writeupmeta.mjs`). See D107.
- Long/indented code → wrapped in `<Toggle>`; all code blocks get `frame="code"` + a
  language `title` so bash and python look identical.
- Output pasted with no prompt goes in a `text` fence, where it renders plain. A shell-language fence
  (bash, sh, zsh, powershell, cmd and the like) with no prompt line reads as a script, so the first word
  of each line would render as a command (D162).
- **Tool output never dates the run (2026-10-02, the owner's):** no writeup shows when its machine was
  worked, so the order the machines were done in cannot be read off the site. Trim nmap's banner to
  `Starting Nmap <version> ( https://nmap.org )`, as Bandit 16-17 always had it; drop Kerberos's
  `(server time: ...)` and smb-os-discovery's `System time:` line (closing nmap's tree on the line
  before); elide with `...`, the way a long hash already is, a timestamp whose line the reader still
  needs (hashcat's `Time.Started.....: ... (8 secs)`, BloodHound's `..._bloodhound.zip`); drop an
  `ls -la` entry the session itself touched (the home directory's `..`); paint a `Date:` header out of a
  screenshot (Busqueda's Burp view). What every player sees alike stays: a box's own file dates, a
  challenge image's listing, "3 years ago" against the box's history, tool versions. So does what the
  page is for, though it places a run in a period: Bandit's passwords change from one OverTheWire
  rotation to the next, and a PicoCTF flag ends in its deployment's tail.
- Notion `<aside>` → the flag or password component of the bullets below, never an admonition (the
  `:::tip[Answer]` admonition it once mapped to has had zero instances since 2026-06-27, and its styles
  were deleted 2026-10-03). `.task-title` is the span a flag heading wraps its words in (below): bold,
  gold under `#user-flag` / `#root-flag`, and no colour of its own; no other heading carries it.
- **Flags, MACHINES ONLY (HackTheBox and VulnHub):** emit the gold heading
  `### <span class="task-title">User Flag</span>` (or `Root Flag`) immediately followed by
  `<FlagCapture type="user" flag="..." />` (or `type="root"`), and add
  `import FlagCapture from '@components/FlagCapture.astro'`. This replaces the old heading + duplicate
  `<Toggle flag>` + `:::tip[Answer]`. Handle user-only and root-only writeups (emit only the flag that
  exists). See D029.
  **`FlagCapture` is RESERVED for those two platforms (2026-09-03, owner instruction).** A simple
  challenge (OverTheWire Bandit, PicoCTF) uses `PasswordReveal` instead, per the bullet below. The split
  is not password vs flag, it is CHALLENGE vs MACHINE: a Bandit level and a PicoCTF challenge are a few
  commands and a string, while a box is a trophy that earns the gold decode ceremony. Do not reach for
  `FlagCapture` on a new platform without deciding which side of that line it sits on.
- **Challenge secrets (`PasswordReveal`), on OverTheWire and PicoCTF:** emit it at the point in the
  walkthrough where the secret is obtained (not frontmatter, not appended at the end), with NO heading
  above it, directly under the code block whose output is masked (`<password>` on Bandit, `<flag>` on
  PicoCTF). The `term` prop names the secret: it defaults to `"Password"`, so every Bandit page is
  unchanged, and PicoCTF passes `<PasswordReveal term="Flag" password="picoCTF{...}" />` to render the
  label FLAG and announce "Flag revealed" / "Flag copied". `term` changes the NOUN only: the amber
  identity, the blur and the absence of the decode scramble all stay, because they now mark
  challenge-vs-machine rather than password-vs-flag (see the flags bullet above).
  Pick the mode by the secret's SHAPE, never by preference:
  - one-line password → `<PasswordReveal password="..." />` (inline: blurs in place, copyable).
  - multi-line secret, e.g. an RSA private key → `<PasswordReveal label="Reveal private key">` wrapping a
    fenced block, then `</PasswordReveal>` (block: collapses). Truncate the key first (see the
    private-key rule); block mode has no copy button precisely because the value is truncated.
  Passing both a `password` prop and slot content, or neither, fails the build on purpose. Never reach for a
  bare `<Toggle>` with a bespoke class for this, which is what the retired `.spoiler-toggle` was.
  No import line needed in either mode: a remark plugin (`plugins/remark-inject-passwordreveal.mjs`, wired
  via astro.config `markdown.remarkPlugins`) detects the tag in the MDX AST at build time and conditionally
  injects `import PasswordReveal from '@components/PasswordReveal.astro'`, only in files that actually use
  the component and only if they have not already imported it. It matches `mdxJsxFlowElement` by name, so a
  block-mode tag WITH children is detected exactly like a self-closing inline one. Supersedes the manual
  per-file import used when PasswordReveal first shipped on `overthewire/bandit/0-1.mdx`. See D042 and D085.
- `**Port 80**` → a cyan mono `.port-label` tag (was red; harmonizes with the recon callout, out-ranks
  inline code by weight, see D036). **Inside `<Callout type="recon">` a plain markdown
  list is converted at build time into the findings rail** by `plugins/remark-transform-recon-rail.mjs`,
  which emits the chip for each row, so `.port-label` is hand-written only for a port mentioned inline in
  prose. The concluding paragraph keeps the `Assessment` hairline + eyebrow, keyed off `:has(.findings)`.
  The rail is a two-column grid whose chip track is `max-content` PLUS a gutter: `.findings` declares
  `--findings-gutter` (0.8rem) and `--findings-rule-width` (2px), `column-gap` reads the gutter and the
  `dt` takes `padding-right: calc(gutter + rule width)`, so the column rule sits IN a gutter with the same
  space on both sides at every token length, and still no literal about port widths exists anywhere. See
  D092. The description track is `minmax(0, 1fr)`, so one unbreakable token
  cannot widen it past its share, and the callout that carries a rail is a named inline-size container
  (`recon-rail`): below 12rem of rail width the rail stacks to one column, chip above description,
  column rule hidden. No normal-size layout reaches 12rem (the narrowest rail is 15.7rem at 320); Chrome
  page zoom on a phone does, between 133 and 150 percent on a 360 phone (measured on the device
  2026-09-19; see §6 "Narrow-width containment" and "What Android does with text").
  A chip never splits across two lines unless its group (the chip plus the characters glued to it) is
  longer than the line: `plugins/rehype-group-inline-chips.mjs` wraps each group in `.chip-unit` at
  build time (§7 "Build-time plugins"). `.chip-unit` is generated, never hand-authored.
- **Bold inside a callout is INK, not weight.** `<strong>` in a `.cl` drops to weight 400 and takes
  `--cl-emph`, the callout's own hue leaned into the body text colour, so emphasis reads as "this belongs to
  this callout" rather than as a shout. Per theme, and the percentages deliberately differ: dark mixes
  `--acc` 50%, light mixes the UNdeepened `--cl-ink` 55%. Dark leans a bright accent toward bright text and
  keeps lightness and chroma; light leans toward near-black, so starting from the already-deepened
  `--cl-code-ink` dulled it twice and measured 0.811 of body contrast against dark's 0.669. At 50/55 the two
  modes land 0.670 and 0.660. Weight was rejected outright: Geist 700 sits ABOVE the Geist 600 toggle summary
  and out-shouts it, and 600 merely ties it. **Emphasis earns its place only where the key term is NOT
  already inline code**, which is why Busqueda carries exactly one (`Werkzeug / Python 3.10.6`, prose rather
  than a code token). Bold must never START a recon rail item: the transform needs a text node first, and
  one bad item reverts the whole list to bullets.
- Bold inside code fences is impossible (markdown); to emphasize a code line, manually
  use expressive-code line highlighting, e.g. ` ```bash {3} `.

### PicoCTF writeup template (adapted from Bandit, 2026-09-03)

**A PicoCTF challenge is structurally a Bandit level, not a machine:** a few commands and a string. So it
inherits the Bandit skeleton rather than the HackTheBox long form, and the governing rule is RESTRAINT.
The failure mode here is over-explanation, not under-explanation: a page whose "Why it works" is longer
than the challenge is worse than one without it. Reference file:
`src/content/docs/picoctf/binary-exploitation/pie-time.mdx`.

- **Route:** `picoctf/<category>/<challenge-slug>.mdx`. The middle tier is the official picoCTF CATEGORY,
  and there are exactly SIX: `general-skills`, `cryptography`, `web-exploitation`, `forensics`,
  `reverse-engineering`, `binary-exploitation`. Assets mirror at
  `src/assets/picoctf/<category>/<slug>/`, four `../` from the writeup. The writeup row's category chip and the landing card's category are
  derived from this directory (injector and `PlatformIndex`); nothing is declared in frontmatter.
- **Sidebar:** each category is a NAMED collapsed group in `astro.config.mjs`, never an autogenerate over
  the whole platform. Two reasons, both observed: an autogenerated group is labelled with the raw
  lowercase directory name (`binary-exploitation`, not `Binary Exploitation`), and the platform's own
  `index.mdx` is then picked up as a second nested entry with the same name as its parent group. There is
  no index page per category; the toggle IS the tier. Groups stay COMMENTED until their directory holds a
  writeup, because a missing `autogenerate.directory` fails the build (same reason as HTB Hard).
  Within a category, autogenerate's alphabetical order stands and no page carries a `sidebar.order`:
  these challenges are standalone, not sequential.
- **Frontmatter:** `title`, `description`, `environment: Standalone`, and `os` ONLY where the challenge
  genuinely involves one. **NO `difficulty`,** deliberately (and build-guarded since 2026-09-07: the injector fails on one): picoCTF scores in points, which run from 1
  (DISKO 1) to 200 (EVEN RSA), are set per edition, and span 2019 to 2025, so a 50-point 2021 challenge
  and a 50-point 2025 one are not comparable and no honest mapping onto Easy through Insane exists. The
  chip simply does not render, exactly as on Bandit. **NO `principle`:** it is HackTheBox-only and the
  build fails on one here (`plugins/remark-inject-writeupmeta.mjs`).
- **Skeleton**, in this order and with nothing else:
  1. `> Goal: ...` blockquote, one or two sentences. Name what the artefacts ARE (a function, a file, a
     service), since the reader has not seen the challenge. The `Goal:` prefix is load-bearing
     (2026-11-21): it makes the quote the page's Goal, in its label and as the TOC's first entry, and the
     build removes it from the page, so write it exactly, as the first block, and never on a later quote
     (that fails the build).
  2. `## Approach`, opening with PROSE, never with a subheading. Fences and prose alternate.
  3. `<PasswordReveal term="Flag" password="picoCTF{...}" />`, with NO heading above it, directly under
     the fence whose flag output is masked as `<flag>`. **Where the recorded route produced no maskable
     fence, it follows the prose (or an image caption) instead.** That is not a rare exception: six of
     the twenty-one PicoCTF pages sit this way, plus two Bandit pages. `ph4nt0m-1ntrud3r`'s solve IS the
     flag arriving in seven readable slices, so any fence showing the intermediate values would print the
     answer in full and defeat the masking; `red` decoded in CyberChef, `get-ahead` read the flag from a
     Burp response header, `scan-surprise` uploaded to a browser decoder, `cookie-monster-secret-recipe`
     read the value out of a browser extension and decoded it there, and `insp3ct0r` assembles it
     from three fences none of which can be masked alone. Masking wins over the layout convention.
     A third shape exists and is fine: `stonks` sits under the `unscramble.py` SOURCE fence, because the
     script it shows is what produces the flag and no run of it was recorded.
     **Do not invent a terminal transcript to have something to mask**, and do not reconstruct payloads
     that were never recorded. Read that prohibition first: this bullet used to name only `ph4nt0m`, and
     a page whose solve happened in a browser then reads as a violation, which invites exactly the
     fabricated `zbarimg` capture the rule forbids.
  4. `## Why it works`, one or two paragraphs. One idea, not a lecture. The measured corpus norm is five
     to seven sentences and roughly 100 to 190 words (nineteen pages, 2026-09-04; `pie-time` 5/102,
     `ph4nt0m` 4/126, `stonks` 8/183). The earlier "two to four sentences" was never true of any page but
     one and condemned the reference page, so it was fired at spuriously in review; the number is
     descriptive, and one idea carried well is still the actual test.
- **How it degrades and stretches.** A two-command challenge is two fences and three sentences; that is
  the whole page and it is finished. A long one adds FENCES, not sections, and puts any log dump behind a
  `<Toggle>` so the visible fence stays short. **Subheadings:** zero is normal. One `###` inside
  `## Approach` is fine where the challenge genuinely pivots (local measurement, then the live instance),
  but only AFTER prose has followed the `##`, never immediately under it, which makes the `##` read as
  decoration. Three further tests (2026-09-04, when the second and third `###` in the corpus were added,
  on `stonks` and `ph4nt0m-1ntrud3r`, and the other thirteen pages were rejected):
  - **LENGTH AND FLATNESS ARE NOT THE CRITERION, and reaching for them is the standard error.** `pie-time`
    has one of the FLATTEST Approach sections in the set and is the reference page. Measured longest
    unbroken prose runs: ph4nt0m 248, ssti1 173, hashcrack 172, stonks 170, get-ahead 148, so no
    threshold separates the pages that earned one from the pages that did not. A genuine pivot does.
  - **The backward-reference test, which is mechanical and decides most cases.** A `###` must not land
    directly above a sentence that reaches back across it. Every rejected candidate failed exactly here
    (`Two is the only even prime` answering the paragraph before it on even-rsa; `Send them to Repeater`
    on get-ahead), and both accepted pages needed a one-clause prose fix to pass it (`Converted back to
    bytes it is` became `the leak is`; `Sorted that way` became `Sorted by time`). If the seam cannot be
    made to pass without rewriting real content, the page does not want a heading.
  - **Depth: a `###` is a CODA, not a chapter break.** `pie-time`'s sits about 85% into its Approach and
    `stonks`' about two thirds in. One placed 15% in turns the `##` into a one-paragraph preamble, which
    is the same defect as placing it immediately under the `##` and is why `ssti1` was rejected despite
    carrying the most prose of any page.
  - **Sentence case, deliberately.** All three PicoCTF `###` are sentence case; all seventeen in the
    HackTheBox corpus are Title Case. Do not "normalise" the PicoCTF ones for consistency.
  A `###` also earns a nested `--depth: 1` row in both the desktop and mobile table of contents (cyan,
  per `chrome.css`), so it is a navigational object and not only a visual break. An image or a changed
  fence title is neither, and neither substitutes for one.
  **Callouts are available and the default is none.** A PicoCTF page carrying three of them
  is over-explained; Bandit carries zero.
- **Line highlighting is a SELECTION, and a selection needs a field.** A tint answers exactly one
  question, *which line?*, so it earns its place only where that question is live, and it must land on the
  line the surrounding prose actually uses. Three tests, all required (derived 2026-09-04 from a census of
  all 41 highlighted fences in the repo, after the owner rejected four newly authored ones):
  1. **More than one candidate exists.** A fence whose rows are all the same kind of thing (three setup
     commands, a two-line excerpt, a session whose whole progression is the content) has no minority to
     select and takes NONE. This is why all 37 Bandit fences and `scan-surprise` carry no highlighting,
     and that is correct rather than an omission.
  2. **The fence's own structure has not already answered it.** A shell prompt (`└─>`, `$`, `(gdb)`) is
     itself a selector, so where a fence holds ONE command that command is already picked out and tinting
     it says nothing the fence did not. The program chatter around it is noise the reader is skipping, not
     a field of candidates. A command becomes markable only once the prompt has stopped selecting, which
     is to say when several are typed and only some do the work (`forest` marks 1 of 7, and `pie-time`'s
     `gdb` fence 2 of 3 for the ceremony reason below). Re-check these two examples before citing them:
     the three that stood here until 2026-09-05 (`even-rsa`, `disko-1`, `busqueda`) were all wrong within
     a day, two because the tints they named were removed by this very rule and one because it was
     misread as a command when it marks `nmap` output.
  3. **The mark lands on what the prose consumes.** In a fence carrying commands AND output that is
     almost always the OUTPUT: the value, the grant, the line the next paragraph works on. `busqueda` and
     `n0s4n1ty-1` both mark `(ALL) NOPASSWD: ALL` rather than the `sudo -l` that produced it; `red` marks
     two `exiftool` fields rather than `exiftool`; `verify` marks the matched digest rather than the
     `sha256sum` that found it. Marking the command instead is the standard way this test fails, and it
     is invisible while writing because the command is what you were thinking about. Never a
     banner, never a heading line inside program output, never a masked `<flag>` (the `PasswordReveal`
     beneath it already does that job), never a log dump, never a whole session.

  **Marking 100% of a category selects nothing**, and is the same defect as marking a lone command.
  The reference page is the model on both counts: `pie-time` leaves its solitary
  `nc rescued-float.picoctf.net 55551` bare and marks the leaked address and the address typed back.

  Four qualifiers, all added 2026-09-04 by owner ruling on specific fences:
  - **CEREMONY IS NOT A CANDIDATE.** A command every session of its kind opens with does no work and
    does not count toward the field. `pie-time`'s `gdb` fence marks 2 of its 3 commands and leaves `r`
    bare, because `r` is how every `gdb` session starts. Excluding it is what makes the other two a
    selection rather than the whole set.
  - **BURIAL IS THE TEST, NOT LENGTH.** Mark only where the target sits inside material the eye skims.
    `n0s4n1ty-1`'s `(ALL) NOPASSWD: ALL` is the last row under four lines of `sudo` boilerplate, so it
    is buried and earns `{7}`. `stonks`' decode fence is two prompts, two commands and one result: the
    result is the only row that is neither, it is last, and the reader takes the whole fence in at once.
    Nothing is buried, so nothing is marked, even though a payoff line exists.
  - **A DUMP TAKES NOTHING.** Material offered for completeness rather than as a step (`pie-time`'s full
    disassembly, `stonks`' 817 hex digits, both behind a `<Toggle>`) carries no highlighting at all: it
    is there for whoever wants it, and directing attention inside it contradicts the reason it was
    collapsed. This is about dumps, NOT about `<Toggle>`: 22 of the 36 HackTheBox fences inside a toggle
    ARE highlighted, because those collapse a recon STEP whose payoff is the point of opening it.
  - **DO NOT TINT WHAT THE GRAMMAR RENDERS INERT.** A tint on a line Expressive Code has coloured as a
    comment says "look here" and "this is switched off" in the same glyphs. `rust-fixme-3` briefly
    marked the two commented-out braces that are the whole bug, and dropped it: they are the first and
    last rows of the fence, and the sentence directly above names them, so position and prose were
    already pointing and only the tint was fighting the syntax colours.

  Highlighting is per fence, so re-count the line numbers after any edit: a stale `{3,7}` silently marks
  the wrong rows and still builds.
- **A fence is titled by WHERE IT STARTS.** A fence opening on the local machine (the `Idan@Kali` prompt)
  is `Bash`, even when an `ssh` typed inside it continues on a remote host; a fence opening on a remote
  prompt is `SSH`. Bandit titles each fence with the level prompt (`bandit12@bandit`) because the level
  number is real information in a 34-step progression, and that does NOT transfer here: PicoCTF
  challenges are standalone, so a prompt-shaped title would carry nothing. Where the commands were not
  typed into a shell at all the title names the surface that took them: `Web shell` on `n0s4n1ty-1`,
  where each line went into a browser text box and reached the host through PHP's `system`. A file
  authored rather than executed is titled with its FILENAME (`RSA_decrypt.py`, `shell.php`), which also
  answers the question a bare `php` or `python` title leaves open, namely what to save it as.
- **NEVER write that a flag tail is "minted per instance" without evidence for THAT challenge.** The
  phrase sat on five pages and was wrong or unsupported on every one (2026-09-06, five corrected:
  `webdecode`, `verify`, `ph4nt0m-1ntrud3r`, `insp3ct0r`, `even-rsa`). There is no platform default,
  because picoCTF does something different per challenge. Each entry below states what was MEASURED, not
  a mechanism inferred from it, and says how thin the sample is:
  - `webdecode`: one relaunch returned the flag byte-identical, tail included. Two observations.
  - `even-rsa`: two connections returned the same flag while `N` and the ciphertext differed both times,
    because `gen_key` runs at connection time. Two observations. Other solvers do publish other tails.
  - `super-ssh`: one relaunch rotated the port and returned the same host key and the same flag. Two.
  - `insp3ct0r`: a picoGym launch returned `302945a7` against the recorded `832b0699`, from a different
    host, so on this one the tail does track the deployment.
  - `verify`: five unrelated solvers landed on one tail and three of those print an identical
    `checksum.txt`, so the directory is prebuilt and reissued rather than generated.
  - `scan-surprise`: the tail follows the artefact index in `c_atlas/N`; four indices were decoded from
    the QR pixels and gave four tails.
  - `get-ahead`: port to tail is one to one across ten public records spanning 2021 to 2024.
  Write only what is observed, and prefer "belongs to the deployment" or "varies from copy to copy" over
  any claim about HOW the value is generated. **A tail seen twice is evidence of a fixed flag, never
  proof**, because prebuilt variant pools exist (`disko-1` documents three images differing only in the
  tail). Equally, do not append a consequence the evidence does not carry: "so a reader gets a different
  tail" is TRUE on `insp3ct0r` and FALSE on `webdecode`, so it is checked per challenge, never assumed.
- **Images:** the site-wide rule applies, alt text for screen readers PLUS a separate italic caption on
  the following line. Prefer one image that carries the technique over several that narrate it.

### Badge / tag system (canonical colors in `components.css`)
- Platform: the canonical `--pf-accent` per platform on the writeup row (`WriteupMeta`, `--wm-c`); the
  landing card carries its platform as the accent bar, hover border and focus ring, never as a badge (the
  `showPlatform` word on a future mixed grid reads `--pf-ink`).
- Difficulty: a neutral chip (word + pips) on the writeup row and pips + word on the card, both from
  `badges/DifficultyPips.astro`; the FILLED pips take the level hue from the difficulty arc (Easy sky,
  Medium violet, Hard magenta, Insane orange: cold to hot along one arc of the wheel). The filter rail pills are the one tinted difficulty surface.
- Category (PicoCTF): a `--wm-c` chip with the square swatch on the writeup row, swatch + word on the
  card, a tinted pill on the rail, all from the ring (General Skills teal, Cryptography violet, Web
  Exploitation blue, Forensics coral, Reverse Engineering orange, Binary Exploitation rose). See §6
  "Taxonomy palettes".
- OS / Environment: identity colours on the writeup row (`--wm-c`); neutral text facts on the card.
- Topic tags: parked (ROADMAP). No `.tag-*` rules exist in `src/styles/` and none should be resurrected;
  a future tag chip reuses the ring model.
- **The legacy `.meta-badge` / `.platform-*` / `.difficulty-*` / `.os-*` family is RETIRED 2026-09-07.**
  It survived the 2026-07-19 retirement of `.machine-meta` only because `WriteupCard` still emitted it on
  the landing pages (the 2026-07-19 correction). That emitter moved to the taxonomy vocabulary, `dist`
  was measured at zero anchored tokens first (anchor on a quote or whitespace: `\bos-linux\b` also
  matches `wm-os-linux`), the whole block was deleted from `components.css`, and the taxonomy guard now
  hard-fails any hand-authored token in those families. The 2026-06-01 glow dot went with it: the ring
  neither palette contains green, so a platform badge can no longer read as Easy. See D110.
- **Frontmatter metadata (updated 2026-07-20):** `content.config.ts` extends `docsSchema` with strict
  optional enums for `os` (`Linux | Windows`), `environment` and `difficulty`, plus an optional `badges`
  boolean, `tags`, and `principle` (HackTheBox-only, guarded at the remark stage; see §7). Since the
  injection migration every writeup sets `environment`, and every writeup with a target operating system
  sets `os`, so `WriteupCard`'s OS fact has a value wherever one exists and is omitted where one does not
  (the card renders the enum value as text and maps it to no class; `head-dump` is the first
  writeup to omit `os`, see the WriteupMeta entry in §6). `tags` stays deliberately
  unused until writeup volume makes a tag filter earn its place (see ROADMAP).

### Badge system (WriteupMeta): icon sourcing, geometry, a11y

Icon sourcing splits by **POLYCHROME vs MONOCHROME**, not logo vs glyph (corrected 2026-07-17; see D072).
`src/components/badges/icons.ts` is the single source of truth mapping each enum value to one
icon.
- **Polychrome marks** (VulnHub, PicoCTF, OverTheWire, Linux): native-color `<img>` via hashed `?url`
  import. They carry 3 to 16 fills (Linux is Tux plus gradients), so `currentColor` would flatten them.
  They load eagerly (2026-10-03): the row sits right under the h1, above the fold at every width, and
  lazy loading only delayed them (Busqueda's Linux logo was requested 448 to 1,484ms into the load over
  six runs, 53 to 61ms now).
- **Monochrome marks** (HackTheBox, Windows, Active Directory, Progressive, Standalone): inlined via `?raw`
  + `set:html` and tinted from `--wm-c` (`currentColor`) in both themes. Sourced only from
  `src/assets/icons/` (inlining requires importing, and `public/` is not in the import graph); Standalone is
  authored inline in `icons.ts` (no file), and so is the PicoCTF category chip's swatch (`categoryGlyph`, 2026-09-07):
  one 9px rounded square, currentColor, `aria-hidden`, deliberately smaller than the pictograms' 14 to 15px
  ink because it is a colour sample and not a picture. HackTheBox is a platform LOGO but is monochrome (one path, one
  fill), so it lives here, not with the `<img>` logos.
- **Geometry: one hull-area grid in the 15px `.wm-ico` box.** A monochrome glyph's viewBox is cropped so
  its ink's convex-hull AREA matches a circle filling the box (176.7 px²: a circle's diameter is 1.128
  times the side of the square of equal area, the "cap 1.128"), measured by rasterizing the glyph alone
  (alpha, not path data). A glyph sparser than a circle clamps at 15px on its larger side. Measured
  2026-11-21: Windows 177.1 px² at 14.26px, Standalone 177.2 at 15px (the circle at the cap), and
  HackTheBox 149.7, Active Directory 153.6 and Progressive 131.8, each clamped at 15px.
- **Standalone and Active Directory are drawn for the site (2026-11-21),** in the callout glyph family
  (24 grid, 2-unit lines, sharp joins, solid accents; §6 "Tagged callouts"). Standalone is the halo, a
  solid core in a ring at 0.4, viewBox `3 3 18 18`; Active Directory is an org chart, a solid root over
  three children, viewBox `1 1.25 22 22`.
- **`public/icons` copies:** the three polychrome PLATFORM logos (VulnHub, PicoCTF, OverTheWire) are ALSO
  copied under `public/icons`, consumed by `PlatformIndex.astro` and `about.astro` by literal `/icons/` path.
  The sidebar is NOT a consumer: it uses colored dots, and the commented-out logo block this note used to
  cite as the alternative was deleted from the theme pass in the Phase 4a dead-rule purge. `public/icons/htb.svg`
  is RETAINED as the brand mark for those marketing surfaces and now deliberately DIVERGES from the inlined
  monochrome `src/assets/icons/htb.svg`; the former byte-identity was coincidental. Both are framed on the
  same squared viewBox around the ink, `299.648 183.296 424.704 424.704` (2026-09-30): the Illustrator
  canvas letterboxed the public mark to 42% of its box and 11% convex-hull area, against 56 to 86% for the
  other three platform marks, so it read small on the About practice card and the HackTheBox landing hero.
  Framed on the ink it fills the height at 66%.
- **Accessibility:** every inline glyph carries `aria-hidden="true"`, and each chip's value is preceded by
  a visually hidden name for its axis ("Platform: ", "Category: ", "Operating system: ", "Environment: ",
  2026-09-30), as `DifficultyPips` does with "Difficulty N of 4", so a screen reader hears what each fact
  is rather than one unpunctuated run. The names carry `data-pagefind-ignore`, so they stay out of every
  writeup's search entry, and `.sr-only`'s `user-select: none` keeps them off the clipboard.
  A build-time `inline()` normalizer in `icons.ts` strips comments, inter-element
  whitespace and the XML prolog from inlined glyphs (an `<?xml?>` prolog becomes a bogus comment node in an
  HTML document), keeping chip `textContent` clean. No chip glyph carries a third-party credit since the
  Amido Active Directory mark left (2026-11-21). A future third-party mark's credit goes in an attribute
  on the svg root, never a `<metadata>` block (text content: the Amido credit once sat in the chip's
  `textContent` and the Pagefind body of every Active Directory page) or a comment (the normalizer strips
  it). An attribute survives the normalizer and is neither text nor an accessible name.
- `assetsInlineLimit` stays at the Vite default (size-based inline-vs-hashed split for the `<img>` assets).

## 8. Conventions & Non-Negotiables

- **NO em dashes** anywhere in site copy (use commas, colons, parentheses). Owner finds
  them "scream AI." Applies to all generated website text.
- **Tone:** confident, curious, learning-focused. No self-deprecation.
- **`busqueda.mdx` is the GOLDEN STANDARD for HackTheBox writeups.** Every future HTB writeup matches
  it: section shape, evidence density, how callouts and toggles carry weight, and above all VOICE AND
  TONE. Every line of that file is deliberate and was tuned by the owner personally, so a choice there
  that looks odd is a choice and not an oversight: copy it rather than "improve" it. Match it before
  inventing anything. In particular, never restyle writeup prose toward something that reads more
  formal, more jargony or more technical than Busqueda does; a sentence that is marginally more precise
  but stiffer to read is a regression, not a fix. Read it before writing, and diff against it after.
- **Every HackTheBox writeup carries an `AttackPath`.** Required, not optional, and no longer an Active
  Directory device: the component models any privilege chain, so it ships on every HTB writeup, placed
  under `## Summary` in the position Forest, Return, Busqueda and Unified use. The component's own constraint
  still binds: LINEAR chains only, one spine, no branching, at least two nodes (it throws below that).
  Where a box genuinely branches, the writeup picks the spine and says so in prose. Busqueda is the
  reference instance for a box with no directory graph above it. Its dossier rows use the shared labels
  (`role` (the entry only), `flaw`, `how`, `gain` and `flag`; the build enforces them) and its
  edges are noun phrases that read after `via`.
- **Type-safe scripts:** all TS inside `.astro` `<script>` uses explicit assertions
  (`as NodeListOf<HTMLElement>`, `as HTMLElement | null`, `!`, `?? ''`) → zero VS Code problems.
- **Code blocks:** every block has a language label; bash and python render identically; EC frames are
  square-cornered (sharp) in both themes (D032).
- **Icons:** SVG for logos/icons; PNG acceptable only for detailed illustrations.
- **Landing is dark-only**; content pages keep the toggle.
- **Never rebuild Starlight**; content pages are themed via the `src/styles/` modules only.
- Real name is fine on the public site.

### The layer law

Moved to `.claude/rules/spec/css.md`.

### The two instruments

Moved to `.claude/rules/spec/css.md`.

### A contrast figure is meaningless without its composite

Moved to `.claude/rules/spec/css.md`.

### The `--sl-color-white` inversion rule

Moved to `.claude/rules/spec/css.md`.

### Dead in effect, not just unreferenced

Moved to `.claude/rules/spec/css.md`.

### Selector weight, and the flatten that is not happening

Moved to `.claude/rules/spec/css.md`.

### `:has()` on `<html>` or `<body>` only as the subject

Moved to `.claude/rules/spec/css.md`.

### The context law

Moved to `.claude/rules/spec/css.md`.

### Prefer computed relationships to declared ones

Moved to `.claude/rules/spec/css.md`.

### Content carries data, never presentation

MDX carries semantic data. Class names, separator glyphs, and layout markup belong to components or to
build-time transforms.

**A COMPONENT THAT MUST BE IMPORTED INTO A CONTENT FILE IS ITSELF PRESENTATION IN THAT FILE.**

**The test:** count what a content file must know about how the thing looks. A class name, a separator
glyph, a wrapper element, and an import line are all the same kind of knowledge. **Zero is the target.**
An earlier, weaker form of this test ("if changing the look requires editing content files, the boundary
is wrong") is superseded, because a component pair passed it while still putting an import line and a JSX
tree in every content file.

**When a build-time transform can produce the same structure from data the author already writes, prefer
the transform.** The worked example, including the component attempt that passed the old test and failed
its purpose, is in D091.

**The residue, and why it is acceptable:** the ` : ` survives in source. It is not a rendered glyph, it is
a parse delimiter consumed at build time, and it is the least ambiguous way to mark where the port token
ends. A convention that has to be learned is cheaper than markup that has to be maintained, but it is not
free, so it is recorded here rather than treated as invisible.

### Invisible to the eye is not invisible to the clipboard

Two different hiding techniques ship on this site and they fail in opposite directions, so neither can
borrow the other's rule.

- **Clip-rect visually hidden** (`.flagcap-real`, `.flagcap-live`, `.sr-only`) keeps a real frame, which
  is what lets a screen reader read it. A frame is also what makes it SELECTABLE, so it lands on the
  clipboard on a plain Ctrl+A unless it carries `user-select: none`. All three carry it now: the flag
  pair in `components.css`, and `.sr-only` in `utilities.css` through a rule that is deliberately
  UNSCOPED, because three `.sr-only` definitions ship (ours, Starlight's in `style/util.css`, Expressive
  Code's) and the defect belongs to the technique rather than to the parent. Scoping the cure to
  `.sl-markdown-content` would have cleared the difficulty chip and left the header's "GitHub" and
  "Select theme" leaking the same way. Layer order carries it: `utilities` is the last declared layer and
  Starlight's rule sits in `starlight.utils`, so no `!important` and nothing in `overrides.css`.
- **`content-visibility: hidden`** (the UA's treatment of a closed `<details>` body) generates no frames
  at all, yet the subtree stays in the tree, so a selection can still span it and serialise it.
- **An attribute is neither.** A value in a `data-` attribute is written into the `text/html` clipboard
  flavour whatever its element's selectability. A secret must not live in one. FlagCapture dropped
  `data-flag` on 2026-09-12 and PasswordReveal `data-password` on 2026-09-28 (a plain Ctrl+A then copy
  had handed over the unrevealed value on 53 pages); each script reads the value from the element screen
  readers already use (`.flagcap-real`, `.pw-value`).
- **Hidden answers carry `data-pagefind-ignore` (2026-10-03):** `.flagcap-real`, FlagCapture's cipher
  and "Copied!" pill, `.pw-value` and the body of PasswordReveal's block mode. Site search indexed all
  of them, and a search excerpt could print the answer the page hides: before, 26 of the 45 results for
  "password" and 53 of 56 for "reveal" showed one in their excerpt; after, none of the 59 flags and
  passwords and none of the block key's body lines is in the index, and no excerpt holds one (counted,
  never printed). A screen reader still gets every value.

**Still exposed, deliberately: Starlight's skip link** (`.sl-skip-link`, "Skip to content"). Measured on
the production build, it reaches both flavours in both engines. It is the same clip-rect technique but it
is not `.sr-only`, and unlike every node that rule covers it UNCLIPS on focus, so it is text a keyboard
reader can actually see. One word of chrome, left alone rather than folded into a rule about permanently
hidden text. The marketing pages' `.skip-link` (2026-09-30) is built the same way and left alone for the
same reason.

Test with a RICH TEXT paste target and read `text/html` from a real paste event. A textarea only ever
exposes `text/plain`, which Blink fixed in Chrome 97, and `getSelection().toString()` was not fixed until
144, so both report false passes. Every measurement needs a control that MOVES (neutralise the rule
through the CSSOM and watch the sentinel come back) and a poisoned clipboard proved to have landed, or a
copy that silently does nothing reads as a clean pass off stale contents. See D115, and D114.

### Decoration says nothing to a screen reader

Moved to `.claude/rules/spec/css.md`.

### A pinned size implies a pinned leading

Moved to `.claude/rules/spec/css.md`.

### CSS-only is a scope boundary, not a universal law

Moved to `.claude/rules/spec/css.md`.

## 9. Environment & Tooling

- **Host OS:** Windows. Project at `C:\dev\idanlab` (avoids Hebrew username path).
- **Kali** lives in a VM for actual security work (never the build host).
- **Editors/tools:** VS Code (+ Astro extension, optionally Claude Code), GitHub Desktop, Git.
- `npm config set cache C:\npm-cache`. PowerShell: `Set-ExecutionPolicy RemoteSigned -Scope CurrentUser`.
- TODO (env): change Windows username from Hebrew to English (create new admin account).

## 10. Glossary

- **"Decrypted"** — the project's visual language (ink + lime/cyan duotone, Syne + JetBrains Mono).
- **Theme pass** — the CSS-only layer that styles Starlight to match the marketing pages.
- **Marketing pages** — standalone immersive pages (home, about).
- **Content pages** — Starlight docs (writeups + platform landings).
- **Platform codes** — HTB (HackTheBox), VH (VulnHub), Pico (PicoCTF), OTW (OverTheWire).

## 11. Rejected and settled

Partly moved to the "Settled, do not re-propose" list that ends each module in `.claude/rules/spec/`.

Things considered and decided against, where the rejection still stands. The fact only: the reasoning lives
in the ledger entry named on each line. One rejection per line, unwrapped, so a grep returns
whole records.

- Upgrading dependencies outside a stable checkpoint, and hand-bumping versions: rejected. See D008.
- Em dashes in site copy: rejected. See D002.
- "Co-Authored-By: Claude" and "Generated with Claude Code" trailers: rejected. See D013.
- Redacting a published private key to a placeholder: rejected. See D028.
- GitHub's allow-secret bypass URL for a real key: rejected. See D028.
- Colocated per-writeup folders, and hand-listing writeups in `astro.config.mjs`: rejected. See D035.
- Reusing FlagCapture for wargame passwords: rejected. See D041.
- A script as the content-pipeline mechanism, including `notion_cleaner.py`: rejected. See D057.
- `astro check`, and the `@astrojs/check` plus `typescript` dependencies it needs: rejected. See D060.
- A `misc` fallback tier in `PlatformIndex` for an unknown middle directory: rejected, the build fails naming the allowed directories. See D110.
- Grading all 34 Bandit levels, and giving `difficulty` a fallback value: rejected. See D076.
- `platform` as a frontmatter field with a missing-key guard: rejected. See D080.
- Grid on the recon markdown list, and the `<Findings>` / `<Finding>` component pair: rejected. See D091.
- Cherry-picking the CSS refactor to `main` ahead of the retune: rejected. See D093.
- A Principle coda on Bandit, or on any page outside hackthebox/: rejected. See D107.
- Grey callouts with only vuln coloured: rejected, the reading column loses its voice and the warning red would still be VulnHub's. See D125.
- A new hue for every callout type: rejected, every warning red sits within 0.08 of VulnHub's, and what the wheel had left sat by the code-frame command colours of the time (teal 0.034 from `curl`, brass 0.050 from `nmap`, retired 2026-11-18). See D125.
- Intel sharing recon's cyan: rejected, the two sit together in nearly every writeup and read as one box. See D125.
- Moving PasswordReveal's amber or the flag gold along with OverTheWire: rejected, the waypoint and the trophy share one idea and one goal, a secret or reward the reader captures, and keep their values. See D127.
- Labelling a platform landing's sidebar entry Overview, README or with the platform's own name: rejected, the group heading directly above already names the platform, and each label is also the pager's link text, so the five stay distinct and name what the page holds. See D129.
- Callouts as asides, named with `aria-labelledby`, or given `role="note"` or `role="group"`: rejected, a named aside reads its label twice and stays a landmark, `note` is announced inconsistently and `group` adds "grouping" to every box. See D132.
- Search fields with the route kept hyphenated, without the wargame's name, without the one-digit next number, or with the login inside the level field, and a wider lead for the Bandit hub: rejected, each, measured on the built index, loses levels or hands the hub "bandit <word>" queries. See D134.
- Image alt text in site search, indexed on its own through Pagefind's `data-pagefind-index-attrs`: rejected, the owner's call (2026-10-07); an alt text is what gave Forest its lead for "bloodhound" over Return, whose own text names the tool more often. See D134.
- The PasswordReveal block's chevron in the amber accent at full strength: rejected, it would be the one chevron not drawn in its own label's ink. See D135.
- Taking the hover away from the static badge chips, or a neutral hover on the Difficulty chip: rejected, the row answers the pointer as one, each chip in its own colour. See D141.
- A way to hide a revealed PasswordReveal value again: rejected (owner, 2026-11-06); the reveal is one-way by design, and from then on the same button copies. §6 "Password waypoint amber (PasswordReveal)". See D159.
- Light callout tints at 7% or 9%: rejected by the owner, 11% stays. See D163.
- An overview-first AttackPath that shows the whole chain at once: rejected (owner, 2026-11-20); the whole chain at once reads as dense and overwhelming, and the component's point is one step at a time. See D165.
- A Replay control that plays the AttackPath chain end to end: rejected (owner, 2026-11-20); it runs the whole chain in about a second without opening a step or letting the reader go at their own pace. See D165.
- MITRE ATT&CK ids and defence notes in the AttackPath dossier: rejected (owner, 2026-11-20); they add data to every panel and make the chain harder to follow. See D165.
- The lead's kind declared in frontmatter (the goal text as a field rendered by a component, or a `lead: goal` flag beside the quote): rejected, the kind is derived from the page's first block. See D166.
- `## Goal` as a heading: rejected, it duplicates the TOC's top link and Approach stops opening the page. See D166.
- A build check that every Bandit level and PicoCTF writeup opens with a goal: rejected, a page without one reads Overview, the default. See D166.
