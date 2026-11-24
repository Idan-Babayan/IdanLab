---
paths:
  - "src/content/**"
  - "src/assets/**"
  - "src/content.config.ts"
  - "src/lib/{taxonomy,chip-units}.mjs"
  - "plugins/**"
  - "astro.config.mjs"
---

# Content and pipeline

## Taxonomy: where a writeup lives

- **One flat `.mdx` file per writeup,** `src/content/docs/<platform>/<middle>/<slug>.mdx`, never a per-writeup folder, so autogenerate lists each as one entry and a writeup in a live tier needs no `astro.config.mjs` change (D035).
- **The platform is the directory** (`hackthebox`, `vulnhub`, `picoctf`, `overthewire`; D080), and so is a PicoCTF category (D110): neither is ever a frontmatter field, and a `category:` key fails the build.
- **The middle directory means something different per platform:** a difficulty tier on HackTheBox and VulnHub, a picoCTF category on PicoCTF, the wargame on OverTheWire, which has no axis. `src/lib/taxonomy.mjs` declares the axis (`PLATFORM_AXIS`) and the slugs (`DIFFICULTY_TIERS`, `PICO_CATEGORIES`). On a platform with an axis, an unknown middle directory, or none, fails the build naming the allowed values (D110).
- **Directories are lowercase, and `autogenerate.directory` names them exactly:** Starlight matches case-sensitively, so a mismatch drops the tier's writeups from the sidebar while the pages still build. Windows hides a case-only difference and Cloudflare's Linux build does not; a case-only rename needs `git mv` (`core.ignorecase=true`).
- **A writeup path** is a non-index `.mdx` file under a platform directory; hubs and landings are `index` files. Nothing outside a writeup path gets a badge row or the axis rules, whatever its frontmatter.
- **Only `.mdx`:** the content loader (`gatedDocsLoader` in `src/content.config.ts`) refuses any other non-index file under a platform directory at content sync. It must be the loader: a remark-stage throw is fatal for `.mdx` but only logged for `.md`, which ships an empty page on a green build. In dev the gate fires at the next full sync, not on save.
- **Images** go in the parallel, non-routed tree `src/assets/<platform>/<middle>/<slug>/`, renamed `<slug>-1.png` onward, referenced by a relative Markdown path four levels up (`../../../../assets/...`) in plain Markdown image syntax, never `<Image />` or an absolute `/public` path, so `astro:assets` optimizes and hashes them (D035).
- **The four directories are listed in code that moves together:** `PLATFORM_DIRS` in `src/content.config.ts` mirrors `DIR_TO_PLATFORM` in `plugins/remark-inject-writeupmeta.mjs`, and `PLATFORM_DIRS` in `plugins/remark-transform-lead.mjs` mirrors `LEAD_PAGE` in `src/components/overrides/PageSidebar.astro`. A new platform also needs a sidebar group, a `PLATFORM_AXIS` entry if it groups by an axis (or `PlatformIndex` fails the build), and its name checked at 320px (see `design.md`, "Platform landings").
- **PicoCTF's category labels and order are written twice,** in `PICO_CATEGORIES` and in the sidebar's groups in `astro.config.mjs`: change both.
- **Re-check a recorded colour kinship when its first writeup lands:** the first Reverse Engineering writeup puts ring orange (`--tx-orange`) beside the amber's light ink (`--pw-amber-ink`), the first Hard writeup the vuln callout beside `--tier-hard` (see `design.md`, "Taxonomy palettes").

## Frontmatter

- **Metadata is frontmatter only.** `src/content.config.ts` extends `docsSchema` with strict, case-sensitive enums for `os`, `environment` and `difficulty`, plus `badges`, `tags` and `principle`. The enums mirror the unions in `src/components/badges/icons.ts`: change both together.
- **Every writeup sets `environment`;** `os` only where the target genuinely has an operating system, never invented (D109). `difficulty` is required on HackTheBox and VulnHub and equals the tier directory, because the landing groups by directory and the badge row reads frontmatter; it is forbidden on PicoCTF and OverTheWire, which have no honest rating (D076, D110). Each rule fails the build.
- **The badge row is injected** by `plugins/remark-inject-writeupmeta.mjs`: never write a `<WriteupMeta />` tag or its import. Only the unquoted boolean `badges: false` opts a writeup out; a value that is not a boolean fails the build, because `no`, `off` and `"false"` parse as truthy strings. The axis rules run either way.
- **`principle: "..."`**, the closing coda, is HackTheBox-only, optional and non-empty: anywhere else (a hub included), or empty, it fails the build (D107). The `MarkdownContent` override renders it; its path test and this guard in `remark-inject-writeupmeta.mjs` change together (see `chrome.md`, "Starlight component overrides").
- **`tags`** is in the schema and unused on purpose, its filter parked in ROADMAP: leave it out.
- **`leadKind`** is derived from the lead quote; an authored one fails the build.
- **A decorative character in frontmatter takes its spoken form there:** a Bandit level's `sidebar.label` ("6 → 7") carries `sidebar.attrs` `aria-label: "6 to 7"`, or the build fails; the 404's `cd ~` action carries `aria-label: "cd home"` and no `title` (see `css.md`, "Decoration says nothing to a screen reader").

## The lead quote

- **Every writeup's body opens with a `>` lead quote,** its first block past the imports, MDX comments and the injected badge row (D166). A lead that opens with `Goal:` (any case) is labelled Goal, and so is the TOC's first entry; any other lead reads Overview, and a page whose first block is not a quote has no lead (see `design.md`, "Prose and chrome type").
- **Write `> Goal:` exactly, as the first block, never on a later quote:** a `> Goal:` anywhere else fails the build. A later quote is a section intro and carries no label.
- Bandit levels and PicoCTF writeups open with a goal; machine writeups and the Bandit hub, with an overview.

## Publishing rules

- **Retired machines only:** a writeup for an active machine violates platform terms.
- **Published flag and password values are deliberate content, not secrets:** on a retired machine whose full solution path is published, the value says nothing the writeup does not.
- **A private key is truncated, never committed whole:** keep the `BEGIN` and `END` lines and the first and last base64 lines, replace the middle with an ellipsis note saying where the full key comes from, and mask the key everywhere else on the page. GitHub push protection rejects a push that adds a private key, public or not (D028).
- **Tool output never dates the run,** so the order of the runs cannot be read off the site. Trim nmap's banner to `Starting Nmap <version> ( https://nmap.org )`; drop Kerberos's `(server time: ...)` and smb-os-discovery's `System time:` line, closing nmap's tree on the line before; elide with `...` a timestamp whose line the reader needs (hashcat's `Time.Started`, BloodHound's zip name); drop an `ls -la` entry the session touched (the home directory's `..`); paint a `Date:` header out of a screenshot. Keep what every player sees alike (a box's own file dates, a challenge image's listing, an age against the box's history, tool versions) and the values a page exists for, though they place a run in a period (a Bandit password, a PicoCTF flag's tail).
- **Nothing from another origin:** never hotlink an image or embed an external script, font or frame; the CSP admits no third-party origin (see `infra.md`, "Security headers and the CSP").

## From Notion to the site

- A writeup is drafted in Notion, exported as Markdown and polished into MDX by hand against these conventions (D057).
- A Notion `<aside>` becomes the flag or password component (below), never an admonition such as `:::tip[Answer]` (D029).
- A push publishes (see `infra.md`, "Hosting, domain and deploys").

## Writing a writeup

- **Document the thinking, dead ends included,** not just the commands.
- **Imports:** a page imports by hand what it uses (`Toggle`, `Callout`, `FlagCapture`, `AttackPath`, as `import Toggle from '@components/Toggle.astro'`); `WriteupMeta` and `PasswordReveal` are injected (D042).
- **Every fence takes `frame="code"` and a `title`,** so every language renders in one frame. **The title names where the fence starts:** the local Kali prompt is `Bash`, even when an `ssh` inside continues remotely; elsewhere, that surface (`SSH`, `PowerShell`, `Shell`, `gdb`, `Web shell` for lines typed into a browser form); a file authored rather than run, its filename (`shell.php`), which says what to save it as; a fence that is neither a session nor such a file, its language (Busqueda's `Python`, Unified's `JSON`). Only Bandit titles a fence with the level's prompt (`bandit12@bandit`): there the level number is real information.
- **Output pasted with no prompt goes in a `text` fence:** a shell-language fence with no prompt line reads as a script and renders each line's first word as a command (D162).
- **Long or indented code goes in a `<Toggle>`,** and so does any log dump. Its `label` holds text, character references and bare `<code>` only (Busqueda's `Directory and route discovery <code>feroxbuster</code>`); any other markup fails the build (see `components.md`, "Toggle").
- **Bold is impossible inside a fence:** use line highlighting (` ```bash {3} `), under "Line highlighting is a selection".
- **Images:** alt text for screen readers plus a separate italic caption on the next line.
- **The recon rail is a plain Markdown list** directly inside `<Callout type="recon">`, `- 53/tcp : DNS, Simple DNS Plus` per item, which the build turns into the findings rail (D091); the port before the ` : ` is one unbroken plain-text token. Conversion is all or nothing per list: an item that opens with bold or inline code, or has no port, leaves the whole list as bullets, visibly wrong. Never nest a list under an item: the parser checks only an item's first child, so the item converts and its sub-list vanishes on a green build, whatever the plugin's comment says: an open defect, not a precedent. Prose goes in a paragraph before or after the list, and the closing paragraph is the Assessment. A list inside a Toggle or a quote within the callout is not converted.
- **A port named in prose is plain text** ("port 80"): the code still supports a hand-written `.port-label` span, but no page uses one. `.task-title` wraps a flag heading's words and nothing else. `.chip-unit` is generated, never written.
- **A `<Callout type="...">` is one of five types,** `recon`, `intel`, `vuln`, `loot`, `defense` (any other fails the build); an optional `label` replaces the type in its header, and Markdown inside renders. Bold earns its place only where the key term is not already inline code; Busqueda carries one (`Werkzeug / Python 3.10.6`) (see `components.md`, "Callout").

## Machine writeups: HackTheBox and VulnHub

- **`src/content/docs/hackthebox/easy/busqueda.mdx` is the golden standard** for HackTheBox writeups: read it before writing one and match its section shape, evidence density, callout and toggle use, transcript style and, above all, voice. Every line of it is deliberate, so a choice that looks odd is copied, not improved. Never trade readability for a marginally more precise sentence: stiffer, more formal or more jargony prose is a regression even when it is technically better (D112).
- **The shape runs recon, foothold, escalation, reflection,** in Busqueda's sections: Recon, an enumeration section, `Foothold: <technique>`, Privilege Escalation, Summary, Reflection.
- **Callouts follow the chain, as on every machine writeup:** one `recon` closing Recon, holding the findings rail; `intel` where enumeration establishes something; one `vuln` in the Foothold, naming the flaw; `loot` where a credential turns up (credentials are loot); one `defense` as the last block of Reflection.
- **Every HackTheBox writeup carries an `AttackPath` under `## Summary`,** whatever its hop count (D113): a linear chain of two or more nodes; where a box genuinely branches, pick the spine and say so in prose. Forest and Return keep their earlier BloodHound graph as evidence; a writeup with none follows Busqueda. A node is `{ kind, name, edge, detail }`: `edge`, absent on the first, is the hop in, a noun phrase that reads after "via" with its key term in `<b>`; a `detail` row is `{ k, v }`, `k` one of `role` (first node only), `flaw`, `how`, `gain`, `flag`, and `v` may hold inline `<code>`. Any other shape fails the build. Title it `Attack Path · <domain>`: the component hides the spaced dot (see `components.md`, "AttackPath").
- **Flags:** the gold heading `### <span class="task-title">User Flag</span>` (or `Root Flag`), immediately followed by `<FlagCapture type="user" flag="..." />` (or `type="root"`). Emit only the flags that exist (D029). The heading's words are fixed: the gold and the TOC glyph key on its slug, `#user-flag` or `#root-flag`. A transcript that prints a flag masks it as `<user flag>` or `<root flag>`.
- **`FlagCapture` is for machines only, `PasswordReveal` for challenges:** the split is machine versus challenge, not flag versus password (D041), so decide which side a new platform sits on before reaching for either (see `components.md`, "FlagCapture and the flag gold").

## Challenge writeups: Bandit and PicoCTF

- **A Bandit level and a PicoCTF challenge are a few commands and a string,** so PicoCTF takes the Bandit skeleton, not the machine long form, under one rule, restraint: the failure mode is over-explanation, and a "Why it works" longer than the challenge is worse than none. The PicoCTF reference is `src/content/docs/picoctf/binary-exploitation/pie-time.mdx`.
- **The secret is a `PasswordReveal`** where it is obtained (never frontmatter, never appended at the end), with no heading above it, directly under the fence whose output masks it (`<password>` on Bandit, `<flag>` on PicoCTF, which passes `term="Flag"`). One line takes `<PasswordReveal password="..." />`; several (a private key, truncated first) go in a fenced block inside `<PasswordReveal label="Reveal private key">` (see `components.md`, "PasswordReveal and the waypoint amber"). Never a bare `<Toggle>` with a bespoke class in its place (D085).
- **Where the recorded route left no maskable fence** (a browser solve, a response header, a flag assembled across fences or printed in readable slices), the reveal follows the prose or an image caption; under the source of a script that produces the flag is fine too. Masking wins over layout. **Never invent a terminal transcript to have something to mask,** nor reconstruct an unrecorded payload.
- **Bandit** levels are sequential, so each carries `sidebar.order`; Bandit carries no callouts.
- **PicoCTF frontmatter:** `title`; `description`, which keeps its `PicoCTF <title>: ` prefix as the search and social string while the landing card drops it (see `design.md`, "Platform landings"); `environment: Standalone`; the rest as under "Frontmatter".
- **PicoCTF skeleton, in this order, nothing else:**
  1. `> Goal: ...`, one or two sentences naming what the artefacts are (a function, a file, a service), for a reader who has not seen the challenge.
  2. `## Approach`, opening with prose, never with a subheading; fences and prose alternate.
  3. `<PasswordReveal term="Flag" password="picoCTF{...}" />`, placed as above.
  4. `## Why it works`, one or two paragraphs carrying one idea, not a lecture; the idea carried well is the test, never a sentence count.
- **How it stretches:** a two-command challenge is two fences and three sentences, finished. A long one adds fences, not sections, any dump behind a `<Toggle>`. Zero subheadings is normal; one `###` inside `## Approach` is fine where the challenge genuinely pivots (a local measurement, then the live instance), and only if it passes these tests:
  - a genuine pivot is the criterion, never length or flatness;
  - the backward-reference test, which decides most cases: the `###` never lands directly above a sentence that reaches back across it; if the seam cannot pass without rewriting real content, the page does not want a heading;
  - it is a coda late in the Approach, never a chapter break: immediately under the `##`, or early, it turns the `##` into a one-paragraph preamble;
  - it is sentence case on purpose (HackTheBox's are Title Case): never normalize it.

  A `###` is navigation (a nested TOC row); an image or a new fence title is neither and never stands in for one.
- **Callouts on PicoCTF are available and the default is none;** three on a page is over-explained. Prefer one image that carries the technique over several that narrate it.
- **Never write that a flag tail is minted per instance without evidence for that challenge:** picoCTF differs per challenge, so there is no platform default. Write only what is observed, preferring "belongs to the deployment" or "varies from copy to copy" to any claim about how the value is generated. A tail seen twice is evidence of a fixed flag, never proof (prebuilt variant pools exist), and a consequence ("so a reader gets a different tail") is checked per challenge.

## Line highlighting is a selection

It binds every writeup. A tint answers one question, which line?, so it earns its place only where that question is live, and lands on the line the surrounding prose uses. All three tests hold:

1. **More than one candidate exists.** A fence whose rows are all one kind of thing (setup commands, a short excerpt, a session whose progression is the content) takes none, as Bandit's fences do.
2. **The fence's structure has not already answered it.** A prompt (`$`, `└─>`, `(gdb)`) selects its command, so a lone command takes no tint; a command becomes markable only where several are typed and only some do the work.
3. **The mark lands on what the prose consumes:** with commands and output, almost always the output, the value or grant the next paragraph works on (`(ALL) NOPASSWD: ALL`, not the `sudo -l`). Marking the command is the standard failure, invisible while writing.

- Never a banner, a heading line inside program output, a masked `<flag>`, a log dump or a whole session; marking all of a category selects nothing.
- **Ceremony is not a candidate:** a command every session of its kind opens with (`r` in `gdb`) does not count toward the field.
- **Burial is the test, not length:** a payoff that is the fence's only row neither prompt nor command takes no tint, because nothing buries it; a short fence with several candidate rows still marks its target (Busqueda's `feroxbuster` fence).
- **A dump takes nothing:** completeness material behind a Toggle carries no tint, though a Toggle collapsing a recon step whose payoff is the point is marked like any fence.
- **Never tint a line the grammar renders inert** (one Expressive Code colours as a comment): the tint and the colour contradict each other. A comment or a privilege word (`sudo`) falls below 4.5:1 on a dark marked line's tint (model B), so marking such a line needs a marked-line ink first (see `chrome.md`, "Code-block colour roles").
- Highlighting is per fence: re-count after every edit, because a stale `{3,7}` marks the wrong rows and still builds.

## Content carries data, never presentation

MDX carries semantic data. Class names, separator glyphs and layout markup belong to components or to build-time transforms.

- **A component that must be imported into a content file is itself presentation in that file.** The test: count what a content file must know about how something looks. A class name, a separator glyph, a wrapper element and an import line are the same kind of knowledge, and zero is the target.
- **When a build-time transform can produce the structure from data the author already writes, prefer the transform,** as the recon rail does (D091).
- **The residue:** the rail's ` : ` survives in source. It is a parse delimiter consumed at build time, not a rendered glyph (the separator the reader sees is CSS), and the least ambiguous mark of where the port ends.

## Sidebar and hidden pages

- **Every platform group is a manual structure** in `astro.config.mjs`, never an autogenerate over the platform directory, which shows the raw lowercase directory names and lists the landing twice.
- **The top-level order is positional:** each group's dot and focus ring key on `ul.top-level > li:nth-child(n)` in `chrome.css`, so adding or reordering a top-level group needs its dot and ring there (see `chrome.md`, "The sidebar").
- **Each group opens on its landing,** labelled with what it holds in the page's own words (Bandit's hub through its frontmatter `sidebar.label`), never the platform's name, which the group heading above shows. Keep the labels distinct: each is also the pager's link text where Prev/Next reaches a landing (D129).
- **A tier or category is a collapsed group over its directory,** commented out while its directory holds no writeup: an `autogenerate.directory` that does not exist fails the build. A writeup in a tier with no live group builds and shows on its landing, never in the sidebar, so the first one uncomments or adds its group.
- **PicoCTF:** each category is a named group, in `PICO_CATEGORIES` order, with no index page of its own (the group is the tier). Within a category autogenerate's alphabetical order stands and no page carries `sidebar.order`: the challenges are standalone.
- **Hiding a page:** a page outside every autogenerated directory stays out of the sidebar by not being listed (`/secret`). To keep it out of search too, set `pagefind: false` and a `noindex` robots meta in its frontmatter `head`.

## Site search fields

- **Measure search with Starlight's ranking options applied** (its UI passes them to Pagefind; the built search script holds them), never with Pagefind's defaults, which rank differently.
- **Read the header of `plugins/remark-inject-search-meta.mjs` before changing a field:** it holds how Pagefind scores one, which shapes every field.
- **The fields come from the path,** so no writeup declares one and `badges: false` cannot drop one. Each rides on an empty `hidden` span at the end of the content, with nothing to see, hear or select:
  - **an empty `image` on every content page,** so no image or its alt text becomes a searchable field; About writes the span by hand (see `design.md`, "Marketing pages");
  - **`level` and `login` on each wargame level** (`overthewire/<wargame>/<N>-<M>.mdx`), and **`wargame`, its title, on each hub.** A comma in a hub title is safe: Pagefind splits `key:value` at the first colon.
- **On HackTheBox the spans precede the Principle coda,** and Starlight's sibling spacing skips an element after a `span`, so the coda's spacing comes from its own `@layer components` rule.
- **The weights** are `pagefind.ranking.metaWeights` in `astro.config.mjs`. `level` outweighs `title`, or a one-digit level's extra word loses to the two-digit titles. `wargame` is `level` plus `login` plus a thin lead, thin on purpose: whatever the hub gains on "bandit" it gains on every "bandit <word>" query. If a level overtakes the hub for "bandit", raise `wargame` by a tenth and re-run the "bandit <word>" check (D134).

## Build-time plugins and guards

- **Wiring:** the plugins go to `unified()` from `@astrojs/markdown-remark` in `markdown.processor`, never to the deprecated top-level `markdown.remarkPlugins` and `markdown.rehypePlugins`, which Astro 8 removes.
- **A `components` entry in `astro.config.mjs` silences a Starlight plugin's override of the same component, with a green build:** before adding an entry, or a Starlight plugin, check the claims both ways (see `chrome.md`, "Starlight component overrides").
- **The remark plugins read the MDX source,** so they see hand-authored markup only, never component output. Order matters in one place: the taxonomy guard runs first, so it never sees the generators' output.
- **A plugin's imports are declared in `package.json`** (`unist-util-visit`, `acorn`) and must resolve to the copy the pipeline runs (see `infra.md`, "Dependencies and the lockfile"). A plugin header saying it adds nothing there is stale.
- **`remark-validate-content-taxonomy.mjs`,** the deliberate alternative to `astro check` (D060), fails the build on a hand-authored class it does not know in a live family (`port-label`, `task-title`) or in a retired badge family, which would ship unstyled on a green build, and on an unknown `Callout` or `FlagCapture` `type`. Its lists are the single source of truth: a new class or callout type joins them (`COMPONENT_ENUMS` for a type). Frontmatter is Zod's; the path rules are the injector's.
- **`remark-inject-writeupmeta.mjs`** injects the badge row and its import on a writeup path (D080), and owns every rule that needs the path and the frontmatter together, which Zod cannot see: the axis rules (D110) and the `principle` guard, which runs on every file (D107).
- **`remark-transform-recon-rail.mjs`** emits `dt` and `dd` as siblings with no per-row wrapper: both must be direct grid children, and a wrapper would need `subgrid`, which blockifies inline `<code>` onto its own track. Its `RAIL_CLASS` is the `.findings` that the rail's CSS and the Assessment (`.cl-recon:has(.findings)` in `components.css`) key on: rename them together.
- **`remark-transform-lead.mjs`** returns the lead's kind as `leadKind`, which the `PageSidebar` override reads (see `chrome.md`, "Starlight component overrides"). It skips the badge row by name, so its position among the generators is free.
- **Never probe a guard with a filename that starts with `_`:** Astro silently excludes `_name.mdx` from the collection, so the probe builds green against a guard that never saw it.
- **Rehype:** `rehype-content-image-loading.mjs` loads the first content image eagerly and the rest lazily. `rehype-group-inline-chips.mjs` wraps each inline-code chip and the characters glued to it in a `span.chip-unit`, so a chip splits only when its group is longer than the line (D158). The rule and its exclusions live in `src/lib/chip-units.mjs`, which Toggle labels share (see `components.md`, "Toggle"). Inside a capitalized component it groups only when that component is in `PROSE_COMPONENTS`: a new component whose children are running prose joins that set.
- **`validate-decorative-glyphs.mjs`** reads the built output and fails the build when a listed decorative character would reach a screen reader. Writeup prose is outside it: check a writeup's decoration by hand (see `css.md`, "Decoration says nothing to a screen reader").

## Settled, do not re-propose

- A script as the content pipeline, `notion_cleaner.py` among them: rejected, the polish is editorial. See D057.
- Colocated per-writeup folders, and hand-listing writeups in `astro.config.mjs`: rejected. See D035.
- `platform` as a frontmatter field with a missing-key guard: rejected, the directory is the platform. See D080.
- A `misc` fallback tier for an unknown middle directory: rejected, the build fails naming the allowed directories. See D110.
- Grading the Bandit levels, or giving `difficulty` a fallback value: rejected. See D076.
- A Principle coda on Bandit, or on any page outside `hackthebox/`: rejected. See D107.
- Redacting a published private key to a placeholder: rejected, it loses the key's shape; the key is truncated. See D028.
- A grid on the recon Markdown list, and the `<Findings>` / `<Finding>` component pair: rejected, the rail is a build-time transform. See D091.
- The lead's kind in frontmatter (the goal as a field a component renders, or a `lead: goal` flag beside the quote): rejected, the kind is derived from the first block. See D166.
- `## Goal` as a heading: rejected, it duplicates the TOC's top link and Approach stops opening the page. See D166.
- A build check that every Bandit level and PicoCTF writeup opens with a goal: rejected, a page without one reads Overview, the default. See D166.
- Labelling a landing's sidebar entry Overview, README or the platform's own name: rejected, the group heading above names the platform and each label is also the pager's link text. See D129.
- Search fields with the route kept hyphenated, without the wargame's name, without the one-digit next number, or with the login inside the level field; the first fields (`level: Level N` at wargame weight 1); and a wider lead for the Bandit hub: rejected, each loses levels or hands the hub "bandit <word>" queries. See D134.
- `termSimilarity` at 200: rejected, it overflows Pagefind's scores to NaN. See D134.
- Image alt text in site search, indexed on its own through `data-pagefind-index-attrs`: rejected, an alt text outranks a page whose own text names the term more often. See D134.
