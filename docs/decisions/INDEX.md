# Decisions index
One row per entry, oldest first; new rows go at the bottom, and a row changes only in its status cell and, when the entry's state moves to another module, its area cell. The rules are in `.claude/rules/docs-system.md`.

| ID | Date | Area | Title | Status |
| --- | --- | --- | --- | --- |
| D001 | (earlier) | infra | Vite alias for @components | active |
| D002 | (earlier) | content | No em dashes in site copy | amended by D202 |
| D003 | 2026-05-31 | content | Notion → notion_cleaner.py → MDX pipeline | superseded by D057 |
| D004 | 2026-05-31 | css | Two surfaces: standalone marketing pages + Starlight docs | active |
| D005 | 2026-05-31 | css | Dark-only landing; toggle on content; shared theme key | active |
| D006 | 2026-05-31 | design | Body font is JetBrains Mono (not a proportional sans) | amended by D201 |
| D007 | 2026-05-31 | chrome | Writeup theme pass is CSS-only | amended by D146 |
| D008 | 2026-05-31 | infra | Stay on current package versions (no upgrade) | amended by D106 |
| D009 | 2026-05-31 | chrome | Sidebar markers: CSS colored dots, not emojis | amended by D127 |
| D010 | 2026-06-01 | content | Difficulty dirs are Capitalized; sidebar config matches casing exactly | amended by D035 |
| D011 | 2026-06-01 | design | Canonical platform palette: lime / red / purple / amber | amended by D110, D127 |
| D012 | 2026-06-06 | infra | Rebrand domain: idanstudio.click -> idanlab.dev | active |
| D013 | 2026-06-14 | process | Git hygiene: no Claude attribution; trailer scrubbed from history | active |
| D014 | 2026-06-14 | landings | Platform index pages: PlatformIndex + WriteupCard components | amended by D243 |
| D015 | 2026-06-14 | infra | robots.txt managed in-repo (public/robots.txt) | amended by D181 |
| D016 | 2026-06-14 | design | Hidden easter-egg trail (themed 404 + /secret terminal) | amended by D240 |
| D017 | 2026-06-14 | design | Light-mode art-direction: paper-native "risograph" | active |
| D018 | 2026-06-14 | chrome | Sidebar: taller rows + 17rem width | active |
| D019 | 2026-06-14 | landings | Platform-index duotone: platform color + universal cyan secondary | amended by D110, D243 |
| D020 | 2026-06-14 | design | Code-block command highlighting by semantic category | superseded by D162 |
| D021 | 2026-06-15 | design | Command-highlight palette rebuilt on a principled OKLCH basis (+ bold weight) | superseded by D162 |
| D022 | 2026-06-20 | chrome | ToggleAll control: sidebar placement, scroll anchoring, native-anchor fix | amended by D030, D169 |
| D023 | 2026-06-20 | infra | Marketing pages declare /favicon.svg | active |
| D024 | 2026-06-20 | design | Homepage pipeline: Reflection phase reads muted violet | active |
| D025 | 2026-06-20 | design | busquedav2: drop EC line highlights; remove marked-line CSS | superseded by D038 |
| D026 | 2026-06-20 | components | Icon-based tagged callouts (Callout.astro) | amended by D125, D132 |
| D027 | 2026-06-20 | components | Flag loot gold: one signal for User/Root Flag (heading, toggle, TOC) | amended by D029, D137 |
| D028 | 2026-06-26 | content | Truncate embedded private keys in writeups (GitHub push protection) | active |
| D029 | 2026-06-27 | components | FlagCapture "Decrypt to Capture" replaces the flag reveal toggle | amended by D137 |
| D030 | 2026-06-28 | chrome | ToggleAll hides below two toggles (single-toggle pages too) | active |
| D031 | 2026-06-29 | chrome | TOC active entry recolors to its heading level (cyan h3, gray h4+) | amended by D138, D161 |
| D032 | 2026-06-29 | design | Light/code/toggle polish: sharp code frames, light inline-code chip, softer copy toast, tighter toggle gap | amended by D033, D225 |
| D033 | 2026-06-29 | design | Inline code is its own object: a rounded red hairline chip (theme-tuned) | amended by D161 |
| D034 | 2026-06-29 | design | Inline code inside a colored callout harmonizes with the callout accent | amended by D161 |
| D035 | 2026-06-30 | content | Content images and writeup structure: flat files + parallel src/assets (supersedes colocated index.mdx) | active |
| D036 | 2026-07-04 | content | Port label is a cyan recon tag; recon findings become an aligned table with an Assessment eyebrow | amended by D175 |
| D037 | 2026-07-04 | components | Principle: a closing epigraph component for writeups (centered italic mono maxim) | active |
| D038 | 2026-07-04 | code | Decisive-line focus highlighting for Expressive Code {n} markers | amended by D139 |
| D039 | 2026-07-04 | content | Principle coda auto-appends from frontmatter; JetBrains Mono italic loaded | amended by D107 |
| D040 | 2026-07-04 | design | Self-hosted fonts (subset WOFF2 + metric-matched fallbacks), Google Fonts removed | amended by D047, D131, D241 |
| D041 | 2026-07-05 | components | PasswordReveal: a dedicated amber component for wargame passwords (not a FlagCapture reuse) | amended by D127, D174 |
| D042 | 2026-07-05 | content | Remark plugin auto-injects the PasswordReveal import (no per-file import needed) | active |
| D043 | 2026-07-05 | components | Spoiler-toggle open border derives from summary color via --spoiler-color (fixes a masked light-mode bug) | superseded by D085 |
| D044 | 2026-07-05 | infra | Application-layer security headers via public/_headers; CSP Report-Only as a staging step toward enforcement | active |
| D045 | 2026-07-06 | infra | Cloudflare Web Analytics disabled; CSP stays script-src 'self' (no third-party beacon) | active |
| D046 | 2026-07-06 | infra | CSP flipped from Report-Only to enforced (Permissions-Policy pruned; site loads only self scripts) | active |
| D047 | 2026-07-07 | design | Font `<link rel=preload>` hints removed site-wide (Firefox "preloaded but not used") | active |
| D048 | 2026-07-10 | components | `WriteupMeta` badge system: two tiers, shape-coded, navigational chips + a hue-free Difficulty | superseded by D050 |
| D049 | 2026-07-10 | components | WriteupMeta badge system (`src/components/badges/`) added | superseded by D050 |
| D050 | 2026-07-10 | components | WriteupMeta revised: intentional per-axis color, restrained glow, growing pips | amended by D110, D127, D141 |
| D051 | 2026-07-10 | chrome | Mobile TOC parity: gold flag entries + cyan current-h3 (CSS-only, additive) | amended by D137, D154, D161 |
| D052 | 2026-07-11 | infra | Badge icon sourcing: split by consumption mechanism | amended by D055, D072 |
| D053 | 2026-07-11 | process | Commit split into 4 atomic commits, then dev merged to production (PR #9) | git-process record, not a decision |
| D054 | 2026-07-11 | chrome | Mobile TOC: current top-level (h2) entry green (completes desktop parity) | amended by D138, D161 |
| D055 | 2026-07-11 | infra | picoCTF icon rebuilt as a true vector (815 B, replaces 65 KB raster-in-SVG) | active |
| D056 | 2026-07-11 | components | Metadata system: committing to WriteupMeta, remark-plugin injection chosen (build deferred), chips non-clickable until filter routes ship | active |
| D057 | 2026-07-11 | content | Content pipeline is manual editorial polish, not a script (retires notion_cleaner.py) | active |
| D058 | 2026-07-11 | content | PasswordReveal migration complete | superseded by D085 |
| D059 | 2026-07-11 | marketing | Constellation hero canvas pauses off-screen (IntersectionObserver, perf-only) | active |
| D060 | 2026-07-12 | content | Build-time content-taxonomy guard (remark plugin) as the ruled-out astro check alternative | active |
| D061 | 2026-07-12 | css | Code-block min-content width leak contained at `.main-pane` (min-width: 0), verified in-browser | active |
| D062 | 2026-07-13 | design | Marketing About-page touch targets meet WCAG 2.2 minimum (24px) via layout-neutral hit-area growth | active |
| D063 | 2026-07-13 | marketing | Marketing-page keyboard focus rings (:focus-visible), matching the component-ring pattern | amended by D127, D187 |
| D064 | 2026-07-13 | design | Site-wide focus-ring token (--focus-ring) on content pages: one color, identity where it exists, lime default | amended by D126, D127, D236, D240 |
| D065 | 2026-07-13 | design | Focus ring extended to TOC entries + prose links; spoiler-toggle already correct; light flag gold strengthened | amended by D161 |
| D066 | 2026-07-13 | design | Homepage hero subline is NOT screen-reader fragmented (investigated, no change made) | active |
| D067 | 2026-07-17 | landings | Landing stats: resting HTML holds final values, no flash | amended by D187, D243 |
| D068 | 2026-07-17 | landings | Gate landing-page stat count-up under prefers-reduced-motion | amended by D187, D243 |
| D069 | 2026-07-17 | components | ToggleAll keeps its cyan ring, routed through `--focus-ring` (resolves the ROADMAP item) | active |
| D070 | 2026-07-17 | design | Toggle focus ring aligns to its tab (re-pairs Starlight's orphaned summary margin) | active |
| D071 | 2026-07-17 | design | Code-block focus ring wraps the whole EC frame, not just the `<pre>` | active |
| D072 | 2026-07-17 | components | Badge glyphs normalized to a 14px grid; HackTheBox to currentColor; polychrome/monochrome sourcing axis | amended by D110 |
| D073 | 2026-07-17 | components | Badge light-mode label palette solved to WCAG AA in OKLCH | amended by D127 |
| D074 | 2026-07-17 | components | Linux OS badge separated from OverTheWire (H60 re-hue + L0.40 deepen) | amended by D127 |
| D075 | 2026-07-17 | process | busquedav2 testbed dropped before push; badge commits rebased + pushed; merged to main (PR #16) | git-process record, not a decision |
| D076 | 2026-07-19 | content | WriteupMeta difficulty becomes optional; Bandit's 34 pages migrate off `.machine-meta` (retiring it site-wide) | amended by D109 |
| D077 | 2026-07-19 | css | `.machine-meta` deleted; the REST of the badge family is not dead (corrects the entry below) | amended by D110 |
| D078 | 2026-07-19 | components | AttackPath: a guided, data-driven infographic for linear privilege-escalation chains | amended by D079, D113, D124, D165 |
| D079 | 2026-07-19 | components | AttackPath reworked onto the site's native fabric (surfaces, prize identity, computed escalation) | amended by D165 |
| D080 | 2026-07-20 | content | WriteupMeta is injected from frontmatter, platform is derived from the directory | active |
| D081 | 2026-07-20 | components | AttackPath production-polish pass (connector-label rhythm, honest weight ramp, dot touch targets) + Return instance | amended by D165 |
| D082 | 2026-07-20 | components | AttackPath edge mask overlays a GUTTER, not the endpoint nodes (one token drives band + inset) | active |
| D083 | 2026-07-20 | components | AttackPath production-readiness audit: 8 findings fixed (2 were real WCAG AA failures) | amended by D124, D165 |
| D084 | 2026-07-25 | design | Writeup prose moves to Geist; chrome is pinned OFF the prose scale | amended by D225, D243 |
| D085 | 2026-07-25 | content | PasswordReveal gets a BLOCK mode; the one-off `.spoiler-toggle` class is retired | active |
| D086 | 2026-07-26 | css | The theme pass moves to declared cascade layers and splits into per-layer modules | amended by D225 |
| D087 | 2026-07-26 | design | OverTheWire amber splits into an identity accent and an AA text ink | amended by D127 |
| D088 | 2026-07-26 | process | `dev` holds the finished CSS refactor and does NOT merge to `main` until the Geist retune lands | superseded by D093 |
| D089 | 2026-07-27 | css | A heading owns the space on both sides of itself | amended by D220, D223 |
| D090 | 2026-07-27 | css | The context law: a font-relative length that governs another context is wrong | amended by D225 |
| D091 | 2026-07-27 | content | The recon rail, in three attempts: grid on the list, two components, then a remark transform | amended by D125 |
| D092 | 2026-07-27 | components | The rail's column rule gets a gutter, so its clearance is symmetric by construction | amended by D118, D123, D225 |
| D093 | 2026-07-27 | process | The release hold is lifted and `dev` ships to production | amended by D102, D165 |
| D094 | 2026-07-31 | design | The platform ink family, and the wash that was causing the failure it hid | amended by D127, D133 |
| D095 | 2026-08-01 | infra | Thirteen Dependabot alerts triaged and deliberately deferred | amended by D106 |
| D096 | 2026-08-01 | infra | Dual licensing: MIT for code, CC BY-NC-SA 4.0 for content, because licenses cover FILES | amended by D168 |
| D097 | 2026-08-01 | infra | Secrets audit: clean, and the scoping is what made it meaningful | active |
| D098 | 2026-08-01 | process | One identity across all history: the repository is rewritten and force-pushed | active |
| D099 | 2026-08-01 | docs | Cross-references use date and title, never a hash and never a position | amended by D167 |
| D100 | 2026-08-01 | docs | DECISIONS splits by STATUS, and entries move at the moment of supersession | superseded by D167 |
| D101 | 2026-08-01 | docs | Four documents, four jobs: DECISIONS leaves the default context set | amended by D167 |
| D102 | 2026-08-06 | process | Merges to `main` run from the command line, not through a pull request | active |
| D103 | 2026-08-06 | docs | Supersession has two forms: `Supersedes:` archives, `Supersedes in part:` does not | superseded by D167 |
| D104 | 2026-08-25 | infra | Open Graph and Twitter Cards on both surfaces, from a static card and an additive Head override | amended by D203 |
| D105 | 2026-08-29 | infra | Lightning CSS evaluates `color-mix()` at build time, so CSS bytes vary by build machine | active |
| D106 | 2026-08-29 | infra | Astro 6 to 7 and Starlight 0.39 to 0.41, upgraded in phases against a byte-reproducible build | amended by D162, D226 |
| D107 | 2026-09-03 | content | The Principle coda keeps the pager, and `principle:` is HackTheBox-only with a build guard | active |
| D108 | 2026-09-03 | chrome | A component override in `astro.config.mjs` silently disables a Starlight plugin's override of the same component | active |
| D109 | 2026-09-03 | content | WriteupMeta `os` becomes optional: a web challenge has no target operating system | active |
| D110 | 2026-09-07 | design | Two taxonomy palettes: the landing pages re-base onto the WriteupMeta chip model | amended by D119, D127, D133, D141, D157, D193, D243 |
| D111 | 2026-09-12 | components | A writeup link is filtered by the same rule that emits its route | amended by D222 |
| D112 | 2026-09-12 | content | Busqueda is the golden standard for HackTheBox writeups | active |
| D113 | 2026-09-12 | content | The AttackPath ships on every HackTheBox writeup | active |
| D114 | 2026-09-12 | components | The flag is visually hidden, not hidden: clip-rect text and a data attribute both reach the clipboard | active |
| D115 | 2026-09-12 | components | A closed toggle leaks into the clipboard two ways, and only one is a stylesheet's problem | active |
| D116 | 2026-09-18 | landings | The writeup card keeps its two-line description clamp at every width | amended by D122, D243 |
| D117 | 2026-09-18 | landings | The landing caps at 80rem | active |
| D118 | 2026-09-18 | components | The recon rail stacks under text scaling; a percentage cap on the chip track is rejected | amended by D123 |
| D119 | 2026-09-18 | css | A display floor is the rem floor evaluated at 320px, never fitted to the word | amended by D120, D123, D232, D243 |
| D120 | 2026-09-18 | marketing | The marketing pages keep `.wrap`'s gutter, and the home headline floor is derived against the 272px column | amended by D122, D123 |
| D121 | 2026-09-19 | css | The supported floor is a 320px viewport, and the landings' clip is the one exception | amended by D165 |
| D122 | 2026-09-19 | css | The text-scaling backlog is retired: thirteen simulated findings, four re-filed by width | amended by D165 |
| D123 | 2026-09-19 | css | Android text enlargement is Chrome page zoom, not a root font scale | active |
| D124 | 2026-09-23 | components | The AttackPath dossier is one stacked label/value grid, `via` is reserved, and the goal step wears gold | amended by D165 |
| D125 | 2026-09-28 | components | Callouts speak in five voices, and light mode gets its own border and label | amended by D127, D161, D162, D163 |
| D126 | 2026-09-28 | design | Focus rings the reader can see on the flag buttons and the image zoom control | active |
| D127 | 2026-09-28 | design | OverTheWire moves to Canary yellow, and the amber stays with PasswordReveal | active |
| D128 | 2026-09-29 | chrome | The "On this page" TOC gives every entry a turn, and a clicked entry stays current | active |
| D129 | 2026-09-30 | content | Each sidebar group opens on what it holds, and VulnHub's is built by hand | amended by D221 |
| D130 | 2026-10-01 | css | Decorative characters keep their look and say only what they mean | active |
| D131 | 2026-10-03 | design | Syne's fallback is one face per weight, over Arial Bold | amended by D225 |
| D132 | 2026-10-04 | components | Callouts are divs, not asides | active |
| D133 | 2026-10-04 | landings | The landing glow holds its pools whole, and a landing keeps to its own pane on a desktop | active |
| D134 | 2026-10-05 | content | Site search keeps no image as a field, and each wargame level carries level and login fields | active |
| D135 | 2026-10-11 | components | The PasswordReveal block's chevron sits at 0.8 on paper | active |
| D136 | 2026-10-11 | code | Sudo's light magenta is the vuln callout's ink, and the light command figures are re-measured | amended by D162, D163 |
| D137 | 2026-10-11 | components | Flag golds: a display gold for the headings, the AA golds for small words, and the glyph in the TOC | active |
| D138 | 2026-10-11 | design | One lime ink for small text on paper, and About's light inks clear its glows | amended by D165, D204, D219 |
| D139 | 2026-10-11 | code | A marked code line shows one lime bar: Expressive Code's own, recoloured | amended by D162 |
| D140 | 2026-10-17 | design | Screenshots take the code frames' edge, and the white captures keep their glare | active |
| D141 | 2026-10-17 | components | The difficulty chip answers the pointer in its level's colour | active |
| D142 | 2026-10-17 | marketing | About's top bar links Contact, not itself | active |
| D143 | 2026-10-17 | marketing | Home and About keep their own bars | amended by D147 |
| D144 | 2026-10-18 | marketing | Home's masthead lockup sits on the bar's centre | amended by D188 |
| D145 | 2026-10-18 | chrome | The reading hairline fills on writeups only, from a typed component | amended by D163 |
| D146 | 2026-10-18 | chrome | The theme switch is one button on every page, as on About | amended by D155 |
| D147 | 2026-10-23 | chrome | The quiet bar: Starlight's header puts on the HUD | amended by D155 |
| D148 | 2026-10-24 | infra | Dependabot alerts cleared by a lockfile-only refresh, vite held at 8.2.4 | amended by D226 |
| D149 | 2026-10-24 | infra | zod 4.5.1 to 4.6.7 by a lockfile-only refresh, checked with a negative frontmatter probe | active |
| D150 | 2026-10-24 | chrome | Page titles balance their lines, and the search's key chips hide where nothing hovers | amended by D160 |
| D151 | 2026-10-24 | css | The bar keeps its phone padding against the image-zoom plugin until Starlight 0.42 | superseded by D226 |
| D152 | 2026-10-24 | chrome | The browser's own colour follows the theme | active |
| D153 | 2026-10-24 | chrome | Safari's strip above the bar takes the bar's colour | active |
| D154 | 2026-10-24 | chrome | The phone "On this page" is the Quiet strip | amended by D155 |
| D155 | 2026-10-25 | chrome | The bar's glass thins and frosts over, and what sits on it turns full contrast | amended by D161, D170 |
| D156 | 2026-11-01 | chrome | The sidebar keeps its plain tint: no light from the content | active |
| D157 | 2026-11-01 | css | `:has()` on `<html>` or `<body>` keeps that element as the subject | active |
| D158 | 2026-11-01 | design | An inline-code chip splits only when its group is longer than the line | active |
| D159 | 2026-11-06 | components | PasswordReveal stays one-way | active |
| D160 | 2026-11-06 | css | Every page covers the screen, and its text keeps to the safe area | active |
| D161 | 2026-11-18 | design | Prose colours lower their energy: soft h3, smooth lede fade, ice inline code | active |
| D162 | 2026-11-18 | code | Code blocks share one colour system: token roles in every language, commands by position | amended by D163 |
| D163 | 2026-11-20 | design | Second-pass colour follow-ups: light callout inks and sudo deepen, the light reading line takes the h2 rule's pair, the machine overview names itself | amended by D164, D166 |
| D164 | 2026-11-20 | design | The machine overview takes the callout header and a lime edge, and the section intros stay as they are | amended by D166 |
| D165 | 2026-11-20 | components | AttackPath polish: one clock for the climb, one tab stop per chain, one dossier vocabulary | active |
| D166 | 2026-11-21 | content | The lead quote reads Goal or Overview from the page, and the TOC's first entry follows | active |
| D167 | 2026-11-21 | docs | The docs split into state and log: path-loaded spec modules and an append-only ledger | active |
| D168 | 2026-11-25 | infra | The spec and the social card take the content licence | active |
| D169 | 2026-11-25 | chrome | ToggleAll pins the reader's line, not the section heading above it | active |
| D170 | 2026-11-25 | chrome | Each glass surface animates its own frost strength, and nothing inherits it | active |
| D171 | 2026-11-25 | components | Bold in a callout is ink, not weight | active |
| D172 | 2026-11-25 | content | Published tool output never dates the run | active |
| D173 | 2026-11-27 | infra | The repository stays public and in one piece | active |
| D174 | 2026-11-28 | content | FlagCapture is for machines and PasswordReveal for challenges, whatever the secret is called | active |
| D175 | 2026-11-28 | content | A port named in prose is plain text, and the recon rail owns the port chip | active |
| D176 | 2026-11-28 | infra | security.txt is published at /.well-known/security.txt | active |
| D177 | 2026-11-28 | infra | Cross-Origin-Opener-Policy: same-origin joins the /* header block | active |
| D178 | 2026-11-28 | content | The 404 page carries noindex | active |
| D179 | 2026-11-28 | infra | @astrojs/sitemap stays undeclared: the cost is a dependency, not a second sitemap | active |
| D180 | 2026-11-28 | infra | /secret/ stays in the sitemap with noindex, on purpose | active |
| D181 | 2026-11-28 | infra | The repo's robots.txt and Cloudflare's managed block compose | active |
| D182 | 2026-12-04 | content | External links open in a new tab and show the host they lead to | active |
| D183 | 2026-12-08 | components | A sentence a writeup relies on is quoted on the page in a SourceQuote | amended by D185, D219 |
| D184 | 2026-12-09 | design | The lead label keeps the callout label's capitals | active |
| D185 | 2026-12-10 | components | SourceQuote's excerpt reads near body strength, and its date keeps its line | active |
| D186 | 2026-12-10 | content | A writeup's publication date is read from git history at build time | active |
| D187 | 2026-12-10 | marketing | Home's hero maps the platforms as stars wired to the headline's full stop | amended by D212, D214, D231 |
| D188 | 2026-12-10 | marketing | Home's bar shows the visit's uptime in its right column | active |
| D189 | 2026-12-10 | marketing | Home's display headings trim to their letters | active |
| D190 | 2026-12-10 | marketing | Home's lab log: the five newest writeups by month, each description on one faded line | amended by D218 |
| D191 | 2026-12-10 | marketing | Home's How I work: four boxes, their dots centred on a rail that runs dot to dot | active |
| D192 | 2026-12-10 | docs | Home and About get a spec module of their own | amended by D224 |
| D193 | 2026-12-10 | design | Where tiers and categories meet on home, their hues may sit under dEOK 0.065 | active |
| D194 | 2026-12-11 | marketing | Home's previews open clear of every other platform, and the lock glides | active |
| D195 | 2026-12-11 | marketing | About is about the person, and nothing on it grows with the writeups | active |
| D196 | 2026-12-11 | marketing | About's hero maps four traits from the headline's full stop, in the loop's colour order | amended by D205, D210 |
| D197 | 2026-12-11 | marketing | What I work on: six capabilities in hues the site already gives those meanings, carried by their marks | active |
| D198 | 2026-12-11 | marketing | Beyond security shows the site's own colophon, split between its two themes | active |
| D199 | 2026-12-11 | marketing | Where I practice: four platform rings with counts from the collection | active |
| D200 | 2026-12-11 | marketing | Where I'm headed launches from the closing line | amended by D206, D210 |
| D201 | 2026-12-11 | design | About reads in Geist | active |
| D202 | 2026-12-11 | content | No semicolons in site copy | active |
| D203 | 2026-12-11 | infra | The social card follows the landing hero | amended by D231 |
| D204 | 2026-12-11 | marketing | About's text inks clear its glows where they peak | active |
| D205 | 2026-12-12 | marketing | About's routes leave the full stop in its colour, part as they leave it, and stop 5px short of every star | active |
| D206 | 2026-12-12 | marketing | Where I'm headed's arcs part as they take off and end on their markers | amended by D215 |
| D207 | 2026-12-12 | marketing | About's maps are measured in fractional pixels, each entrance taken out | amended by D215 |
| D208 | 2026-12-12 | marketing | About's maps play once, where they can be seen | amended by D211 |
| D209 | 2026-12-12 | marketing | About's maps draw in the system's colours under forced colours | active |
| D210 | 2026-12-12 | marketing | About's maps step aside where its traits lack their room, home's rule in About's terms | active |
| D211 | 2026-12-12 | marketing | About's hidden parts never wait on a script that cannot run | active |
| D212 | 2026-12-12 | marketing | Home's routes fan out clear of the copy, the lede dropping only where the fan cannot | amended by D213 |
| D213 | 2026-12-13 | marketing | Home's neighbouring routes part as they leave the full stop | active |
| D214 | 2026-12-13 | marketing | Home keeps About's rules for what waits, what moves and what colours it takes | active |
| D215 | 2026-12-13 | marketing | Where I'm headed's markers sit on their arcs, each the last dot | active |
| D216 | 2026-12-13 | design | The difficulty pips keep their fill under forced colours | active |
| D217 | 2026-12-13 | marketing | Both constellations size from their own canvas, never from the window's resize event | active |
| D218 | 2026-12-13 | marketing | On touch, a chevron opens a lab log row's full description in place | active |
| D219 | 2026-12-22 | components | A callout carries its own source in a SourceLine, set where the writer puts it | active |
| D220 | 2026-12-22 | design | One line of prose above every heading under an H2 | active |
| D221 | 2026-12-23 | content | The sidebar's groups build themselves from the taxonomy and the content | active |
| D222 | 2026-12-23 | content | The platforms live in one table, and a page in an unlisted folder fails the build | active |
| D223 | 2026-12-23 | css | The block after a heading gives up its top margin in the last layer | active |
| D224 | 2026-12-24 | docs | The platform landings get a spec module of their own, and a full module splits before its target rises | amended by D234 |
| D225 | 2026-12-24 | design | The Geist retune closes: its dials hold, Geist ships 400 and 600, and text keeps an 11px floor | active |
| D226 | 2026-12-27 | infra | Astro 7.5 and Starlight 0.43, in four phases and one merge | active |
| D227 | 2026-12-28 | chrome | On a phone, an open picture follows the fingers and closes only on purpose | amended by D229, D235 |
| D228 | 2026-12-28 | infra | Touch behaviour is checked on simulated phones, from a repo of its own | active |
| D229 | 2026-12-28 | chrome | Closing an open picture is as easy as it was before D227 | active |
| D230 | 2026-12-29 | design | A VulnHub overview takes a second part, under a hairline and a Target label | active |
| D231 | 2026-12-30 | marketing | Home's stars read in the site's order, and the social card follows them | active |
| D232 | 2026-12-30 | design | A page title shrinks only as far as its longest word needs | active |
| D233 | 2026-12-30 | components | AttackPath's strip carries an empty `tabindex`, never `-1` | active |
| D234 | 2026-12-30 | docs | A spec module has one limit, 40,000 characters, and is never split for its size | active |
| D235 | 2026-12-31 | chrome | An open picture lies over what the reader sees, with no caption on it | active |
| D236 | 2026-12-31 | design | The search field shows focus by its border, not by the ring | active |
| D237 | 2026-12-31 | chrome | An open picture has `touch-action: none` on iPhones and iPads only | active |
| D238 | 2026-12-31 | chrome | Search opens without asking Safari to scroll the page | active |
| D239 | 2026-12-31 | marketing | Safari's strip over Home and About is the page colour, and their glow fades in from it | active |
| D240 | 2026-12-31 | components | The 404 hangs the visitor's address as a sign | amended by D241, D242 |
| D241 | 2027-01-01 | components | The 404's sign can always be read | active |
| D242 | 2027-01-01 | components | The 404 finishes the names it knows, and answers status codes | active |
| D243 | 2027-01-01 | landings | A landing hangs each writeup on a wall, and a card opens in place | active |
| D244 | 2027-01-01 | landings | Each PicoCTF card wears a sticker of its own | active |
