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

Moved to `.claude/rules/spec/infra.md` and `content.md`.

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

Moved to `.claude/rules/spec/css.md`, `design.md` and `content.md`.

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

Moved to `.claude/rules/spec/design.md`, `chrome.md` and `components.md`.

### Starlight Component Overrides

Moved to `.claude/rules/spec/chrome.md`.

### Platform palette (canonical, unified 2026-06-01)

Moved to `.claude/rules/spec/design.md`.

### Platform ink family (`--pf-ink`, 2026-07-31)

Moved to `.claude/rules/spec/design.md`.

### Badge system (WriteupMeta): colour model + light-mode AA palette

Moved to `.claude/rules/spec/components.md` and `design.md`.

### Taxonomy palettes: a four-step difficulty arc and a six-hue category ring (2026-09-07)

Moved to `.claude/rules/spec/design.md` and `components.md`.

### Narrow-width containment (2026-09-18, mechanism corrected 2026-09-19)

Moved to `.claude/rules/spec/css.md`, `design.md` and `components.md`.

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

Moved to `.claude/rules/spec/components.md`.

### Flag loot gold (User Flag / Root Flag)

Moved to `.claude/rules/spec/components.md`.

### Password waypoint amber (PasswordReveal)

Moved to `.claude/rules/spec/components.md`.

### TOC active-entry color ladder

Moved to `.claude/rules/spec/chrome.md` and `components.md`.

### Expand/Collapse-all control (`ToggleAll.astro`)

Moved to `.claude/rules/spec/chrome.md`.

## 7. Content Pipeline (Notion → site)

Moved to `.claude/rules/spec/content.md`.

### Build-time plugins (wired in `astro.config.mjs` `markdown.processor: unified({...})`)

Moved to `.claude/rules/spec/content.md` and `components.md`.

### MDX conventions (applied by hand)

Moved to `.claude/rules/spec/content.md`, `components.md` and `design.md`.

### PicoCTF writeup template (adapted from Bandit, 2026-09-03)

Moved to `.claude/rules/spec/content.md`.

### Badge / tag system (canonical colors in `components.css`)

Moved to `.claude/rules/spec/components.md` and `content.md`.

### Badge system (WriteupMeta): icon sourcing, geometry, a11y

Moved to `.claude/rules/spec/components.md`.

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

Moved to `.claude/rules/spec/content.md`.

### Invisible to the eye is not invisible to the clipboard

Moved to `.claude/rules/spec/components.md`.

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

Moved to the "Settled, do not re-propose" list that ends each module in `.claude/rules/spec/`. The cross-cutting lines below stay here until Phase 3.

Things considered and decided against, where the rejection still stands. The fact only: the reasoning lives
in the ledger entry named on each line. One rejection per line, unwrapped, so a grep returns
whole records.

- Upgrading dependencies outside a stable checkpoint, and hand-bumping versions: rejected. See D008.
- Em dashes in site copy: rejected. See D002.
- "Co-Authored-By: Claude" and "Generated with Claude Code" trailers: rejected. See D013.
- GitHub's allow-secret bypass URL for a real key: rejected. See D028.
- `astro check`, and the `@astrojs/check` plus `typescript` dependencies it needs: rejected. See D060.
- Cherry-picking the CSS refactor to `main` ahead of the retune: rejected. See D093.
