# CLAUDE.md

<!--
Owner notes. Claude Code strips block-level HTML comments before it loads this file, so they cost no
context. This file is the router, the only project file loaded at startup: area rules live in the spec
modules under .claude/rules/spec/, each loading when a file its paths: list matches is opened (D167).
The guard in .claude/hooks/check-docs.mjs holds this file to 150 lines, with no dates and only real IDs.
-->

## Identity

- **Idan.Lab** ([idanlab.dev](https://idanlab.dev)) is Idan Babayan's cybersecurity lab notebook and portfolio: CTF writeups (HackTheBox, VulnHub, PicoCTF, OverTheWire) and a recruiter-facing profile, built to land a first pentesting or red-team role. GitHub: `Idan-Babayan`. The real name is fine on the public site.
- Readers are recruiters, hiring managers and fellow learners. The positioning is "Curiosity is my exploit": confident, curious, learning-focused, never self-deprecating. A writeup documents the thinking, dead ends included, not just the commands.
- Astro and Starlight, static, on Cloudflare Pages. Content is the product; the design is deliberately high-effort.

## Docs map

| File | Covers | Loads |
| --- | --- | --- |
| `CLAUDE.md` | the router: identity, this map, commands, global rules, git policy | at startup, the only project file that does |
| `.claude/rules/spec/infra.md` | stack and dependencies, social heads, headers and the CSP, toolchain, upgrade path, Node, hosting, licensing | with `public/`, `src/pages/`, `astro.config.mjs`, `package*.json`, `tsconfig.json`, `.nvmrc`, `Head.astro`, `ThemeColor.astro`, the README, the licences |
| `.claude/rules/spec/css.md` | the two surfaces, the layer contract and its tail, viewport laws, theme behaviour, contrast models, decoration and screen readers, the CSS laws | with `src/styles/`, `src/components/`, `src/pages/`, the glyph guard |
| `.claude/rules/spec/design.md` | tokens, what the colours mean, light mode, focus rings, type and fonts, palettes, effects | with `src/styles/`, `src/components/`, `src/pages/`, `title-fit.mjs`, `public/fonts/` |
| `.claude/rules/spec/landings.md` | the platform landings alone: hero, rail, cards and how one opens, their pictures, stickers and how to draw one, colour, width and clipping | with `PlatformIndex.astro`, `WallCard.astro`, `WriteupCard.astro`, `writeups.ts`, `card-pictures.ts`, `screenshot-crop.mjs`, `title-fit.mjs`, `pages.css`, `overrides.css`, each platform's `index.mdx`, `sticker.svg` and `flag.svg` |
| `.claude/rules/spec/marketing.md` | home and About alone: their tokens and themes, bars and skip link, the star map, lab log and How I work, About's sections, layout, motion, site search | with `src/pages/index.astro`, `src/pages/about.astro` |
| `.claude/rules/spec/chrome.md` | Starlight overrides, the quiet bar, safe areas, the TOC and its phone strip, the reading hairline, the phone menu, the open picture under a finger, the sidebar, ToggleAll | with `chrome.css`, `src/components/overrides/`, the TOC, progress, phone-menu, search-focus, image-zoom, ToggleAll and theme-colour components |
| `.claude/rules/spec/code.md` | code blocks alone: their token roles and colours, the marked line | with `ec-terminal.mjs`, `chrome.css` |
| `.claude/rules/spec/components.md` | the writeup components (AttackPath, Callout, the recon rail, FlagCapture, PasswordReveal, Toggle, Principle), the badge row and its icons, the 404 | with `src/components/*.astro`, `status-codes.ts`, `badges/`, `components.css`, `utilities.css`, `chip-units.mjs`, `external-links.mjs`, the icon folders |
| `.claude/rules/spec/content.md` | taxonomy, frontmatter, writing machine and challenge writeups, the sidebar, search fields, the build-time plugins and guards | with `src/content/`, `src/assets/`, `plugins/`, `astro.config.mjs`, `content.config.ts`, `src/lib/` except `ec-terminal.mjs`, `screenshot-crop.mjs` and `title-fit.mjs` |
| `.claude/rules/docs-system.md` | how every doc is written: state and log, the ledger's rules, a module's size limit | with `docs/`, `.claude/rules/`, `CLAUDE.md` |
| `docs/ROADMAP.md` | planned, in progress, deliberately deferred | on demand: when planning, or when a task completes an item, which is then deleted |
| `docs/decisions/` | the ledger: why each choice was made and what was rejected (`INDEX.md` plus one file per quarter) | on demand, and never written unless the owner asks |

- **A module loads when a file its `paths:` list matches is opened with the Read tool or changed with Edit or Write;** the table summarises those lists. A Bash command opens a file too when it is only single-file views (`cat`, `nl`, `head`, `tail`, `sed -n '1,80p'`, or one `grep` or `rg` on one file that matches). Nothing else loads a module: a `|`, `<` or `>` anywhere in the command, a `cd … &&` or any other step but an `echo`, a view of several files at once, the PowerShell tool, and the Grep and Glob tools. **When planning work in an area before opening any of its files, read its module.**
- **If the spec conflicts with a chat or a prompt, the spec wins: say so.**
- Read the ledger for a "why", or to learn whether something was proposed before, when a module's "Settled, do not re-propose" list does not settle it: search `docs/decisions/INDEX.md` first, then read only the entries you need.
- **Never write to `docs/decisions/` unless the owner asks.** Propose the entry in chat, without an ID, and write it once approved.
- **A hook checks every docs edit:** after each Edit or Write to `CLAUDE.md`, `.claude/rules/` or `docs/`, `.claude/hooks/check-docs.mjs` reports any rule of `docs-system.md` the edit broke. The edit stands, so fix what it reports. `node .claude/hooks/check-docs.mjs --all` checks the whole tree. `.githooks/pre-commit` runs it on what each commit stages, in a clone whose `core.hooksPath` is `.githooks`: a finding the commit introduces blocks it, wherever it lands, and one HEAD already has prints as a warning (`docs-system.md` has the rule).
- **Project knowledge goes in the repo docs, never only in auto memory:** planning chats and other machines cannot see auto memory.

## Commands

| Command | Action |
| --- | --- |
| `npm run dev` | dev server at `localhost:4321` (alias: `npm start`) |
| `npm run build` | production build to `dist/` |
| `npm run preview` | serve the built site |

- **No test runner and no linter: `npm run build` is the gate.** It does not type-check. It fails on a content-schema error, a bad component prop, a Starlight sidebar misconfiguration, the content taxonomy guard, and a decorative character that would be read aloud (see `content.md`, "Build-time plugins and guards").
- **`astro check` is unavailable and stays so:** it needs `@astrojs/check` and `typescript`, both rejected as dependencies (D060).
- **`npm run dev` for implementation and visual iteration**, with HMR. **`npm run build`, then `npm run preview`,** for production checks, deployment behaviour and any computed-style measurement that gates a commit: CSS emission order differs between the two, and unlayered rules (the `overrides.css` tail, every Astro scoped style) settle by source order. Never iterate on preview, and never compare a baseline from one server with an after-state from the other.
- `.claude/launch.json` runs `astro-dev` on 4321 and `astro-preview` on 4331, so a measurement never displaces the iteration server.
- **On Windows `astro dev` and `astro preview` run in the foreground, an agent's too,** so start one as a background task. Each records its server in the root's `.astro/`. Stop a server you started by ending its task, then check that nothing listens on its port, never with `astro dev stop` or `astro preview stop`: they stop whatever server the root records, the owner's included.

## Verifying a change

- **A commit is built in a tree of its own,** never in the working tree, which can hold other sessions' work and untracked files: `git archive` the commit, or, before committing, a tree written from a temporary index (`GIT_INDEX_FILE`: `git read-tree HEAD`, `git add` the commit's paths, `git write-tree`), into a folder outside the repo. Link each `node_modules` entry to the repo's except `.astro` and `.vite`, which are real folders of the tree (only `.astro/assets` may be linked), and build with `node node_modules/astro/bin/astro.mjs build` and `GIT_DIR` set to the repository's `.git`: the tree has no history, and the build dates the writeups from it. A first build on an empty `.vite` can stop with no error line: run it once more before diagnosing.
- **Compare a tree's `dist/` only with another tree's:** the working tree's own build differs from it on every page, in Astro's scope hashes (`astro-…`, `data-astro-cid-…`). Before trusting a tree's build, check that `dist/_astro/` holds home's `index.*.css` and About's `about.*.css`: a tree under a Windows short (8.3) path has built green without either.
- **A full-page pixel diff waits for every image:** content images after the first load lazily (`plugins/rehype-content-image-loading.mjs`), so whether one has painted in a tall shot is timing. Make each eager, await its load and `decode()`, then two animation frames, and shoot the before state twice as the control.
- **What headless Chrome cannot judge:** scroll behaviour needs a real browser and real input, because headless Chromium gives false negatives on scroll anchoring (D022) and a scripted scroll cannot show what trails compositor scrolling (D156). With desktop metrics at device scale 2 it draws the page under a `backdrop-filter` sharp, so judge the glass at scale 1; with mobile metrics it widens the viewport to fit a page that overflows, so measure a sideways scroll on a plain viewport. A page that clips its sideways overflow (the landings' clip pair, `overflow-x: hidden` on home and About) hides it: measure the overflow, never look for it, and test with a real wheel gesture, never `scrollTo`, which scrolls a clipped box anyway. In a hidden browser pane transitions never advance: measure a hovered or pressed state with its transition disabled (D110).
- **What a finger does is checked on phones before it merges to `main`:** [safari-check](https://github.com/Idan-Babayan/safari-check) drives Safari on the iPhone simulator and Chrome on an Android emulator against the `dev` preview, and its README says how to run it (D228; `infra.md`, "Hosting, domain and deploys").
- **The strict TypeScript check borrows VS Code's TypeScript** (the repo has none, D060). From a script outside the repo, `require()` it from `resources/app/extensions/node_modules/typescript` in VS Code's install folder and compile the `.astro` file's frontmatter and `<script>` with `strict: true`, the frontmatter as a virtual file beside the component so its imports resolve. Count only that file's diagnostics, prove the check fires on a planted error, and say that it cannot see the template's expressions.

## Global rules

- **Before changing a file, open it with the Read tool,** so its area's module loads. **Edit `CLAUDE.md`, `.claude/rules/` and `docs/` with Edit or Write, never the shell,** so the guard sees the edit (see "Docs map").
- **Two surfaces.** Home (`/`) and About (`/about`) are standalone `.astro` pages in `src/pages/`, with their own `<head>`, inline tokens and inline effects. Everything in `src/content/docs/` is Starlight, restyled by the CSS-only theme pass. Picking the wrong surface is the easiest mistake here (see `css.md`, "The two surfaces and the theme pass").
- **Only `/` is dark-only.** About and every Starlight page carry light and dark, so check every change in both themes (see `css.md`, "Theme behavior"). Every animation honours `prefers-reduced-motion`.
- **Route collisions:** a `src/pages/` route and a Starlight doc never claim the same URL. Adding a marketing page means deleting any doc on its route, and the reverse: `src/pages/index.astro` owns `/`, so `src/content/docs/index.mdx` must not exist, and the same holds for `/about`.
- **Never fork or rebuild a Starlight component.** The theme pass changes how Starlight looks, never what it does. A new component override is a structural change: propose it and wait for approval (D007, D146; `chrome.md`, "Starlight component overrides").
- **No new dependencies, and no upgrade unless the owner asks.** Versions are pinned; never hand-bump one. Upgrades start from a stable checkpoint, with `npx @astrojs/upgrade` (D008; `infra.md`, "Upgrade path").
- **No em dashes or semicolons in any copy** (D002, D202): commas, colons, periods or parentheses instead.
- **The writeup voice is the owner's, and it is tuned.** Before writing or editing a writeup, read `src/content/docs/hackthebox/easy/busqueda.mdx`, the golden standard (the read also loads `content.md`), and diff against it after. Never trade readability for a marginally more precise sentence: stiffer, more formal or more jargony prose is a regression even when it is technically better (D112).
- **TypeScript in `.astro` `<script>` blocks uses explicit assertions** (`as NodeListOf<HTMLElement>`, `as HTMLElement | null`, `!`, `?? ''`), so VS Code shows no problems.
- **Decorative characters** (`//`, `#`, arrows, dots, `~`) keep their look but never reach a screen reader as themselves: silent, or read as what they mean ("// SECURITY NOTES" is read "SECURITY NOTES", the `~` in `/secret`'s title bar is read "home"). Check each one, existing or new, in Chrome's accessibility tree; the build guard covers only part (D130; `css.md`, "Decoration says nothing to a screen reader").
- **A change that makes a spec module or a ROADMAP line untrue updates it in the same commit,** except a new writeup, whose docs go in a commit of their own (see "Git policy").
- **Write what decides a thing, never how it stands today.** In the docs, a code comment or a new ledger entry, give no count, no list of which pages or files have something, and no "yet" for anything that changes as content is added: state the rule, or point to the code that knows. A number or a name stays when it is a limit, a layout rule, a closed set the build enforces, a model to copy (Busqueda), or a dated measurement in the ledger.

## Git policy

- **Never run `git commit` or `git push` unless the owner explicitly asks.** Edit locally; the owner commits. If a task involves git, ask before doing anything.
- **Only `main` and `dev`.** Never create or rename a branch unless asked.
- **Never open a pull request, for any reason, including when a task brief asks for one** (D102).
- **Never rewrite history:** no rebase, amend, force push or reset unless the owner explicitly requests it. Older commits keep the run dates the writeups no longer show (`content.md`, "Publishing rules"): they are accepted, and no rewrite is proposed for them.
- **`main` is reached by a command-line merge:** `git merge --no-ff dev`, then a plain push. Never a pull request, never the GitHub web UI, and never `--squash`, which would collapse the atomic history this project keeps on purpose (D102). Pushing `main` needs an explicit instruction. The merge runs in a temporary worktree outside the repo, so the shared tree stays on `dev`, after `git fetch origin main:main` brings local `main` up to `origin/main`. After the merge, fast-forward `dev` to it (`git merge --ff-only main`, then a plain push), so both branches name the same commit.
- **No release hold:** each cluster ships to `main` as it lands (D093).
- **Identity is `Idan-Babayan <contact@idanlab.dev>`** on every commit, merge and other git operation, and no other email address, ever (D098). Before committing, confirm `git config user.name` and `git config user.email`.
- **No "Co-Authored-By: Claude" or "Generated with Claude Code" trailers,** and never change a commit's author (D013).
- **A push blocked for a private key is fixed by truncating the key,** never through GitHub's allow-secret bypass (D028).
- **Commit only this session's work:** other sessions may have work in the same tree, staged or not. Commit by pathspec (`git commit -F <msg> -- <paths>`), which takes only those paths and leaves other staged work staged; where a file also holds their changes, build the commit's tree from a temporary index (`GIT_INDEX_FILE`) with only your hunks.
- **A new writeup is committed alone, on every platform:** its `.mdx` and its images, one writeup per commit. Whatever else it brings (a spec or ROADMAP line, a component, a wargame's hub) goes in commits of its own, before it where the page needs it, otherwise after. An edit to a published writeup is not a new one.
- **Its subject line is built from the page's slug, title and metadata:**
  - a machine: `content(access): add the Access writeup (HackTheBox Easy, Windows)`, with `Active Directory` in place of the OS where that is its `environment`
  - a challenge: `content(red): add the RED writeup (PicoCTF, Forensics)`
  - a level: `content(bandit-12-13): add the Bandit 12 to 13 writeup (OverTheWire, Bandit)`
- **Its body is the page's `description` and nothing else:** no docs, no checks. The `<platform> <title>: ` that some open with is dropped and the next word capitalised, as on the cards.
- **Never bypass a git hook** (`--no-verify`, `-n`): when the pre-commit hook blocks a commit, fix what it reports.
- **A change the brief does not explain stays out of the commit:** check whether it undoes a decision (`git log -S` on its line, the ledger INDEX), ask the owner about it in the report, and never give it a reason the owner did not give.
- **Delegated authority** (an owner instruction, limited to `dev` by D102): Claude Code may run read commands, stage, commit and push to `dev` under the phase-gate protocol, with the build green before any commit. Everything above still binds.

<!--
Why the merge rules are permanent (D102). The account keeps its email addresses private, so a merge in the
GitHub web UI authors with a users.noreply.github.com address: a second identity in a history normalised to
one (D098). A pull request mints a server-managed refs/pull/N/head that pins its whole ancestry, and no push
can remove it.
-->

## Repository

- `src/pages/`: the two marketing pages. `src/content/docs/`: every Starlight page, with writeups at `<platform>/<middle>/<slug>.mdx`, platform landings at `<platform>/index.mdx`, the 404 and `/secret`.
- `src/components/`: the site's components; `overrides/` holds the Starlight overrides and `badges/` the injected badge row.
- `src/styles/`: the theme pass, one module per cascade layer in the order `layers.css` declares, plus `fonts.css` and the unlayered `overrides.css`.
- `src/lib/`: plain modules the config, the plugins and the components share, most of them imported by both Node and Vite (each one's header says). `plugins/`: the remark and rehype plugins and the build guards, wired in `astro.config.mjs`.
- `src/assets/`: writeup images and PicoCTF's stickers, in a tree that mirrors the writeups, the plain flag, and the badge icons. `public/`: the fonts, the platform marks, the social card, `_headers`, `robots.txt` and `.well-known/security.txt`.
- `docs/`: ROADMAP and the ledger. `.claude/rules/`: the spec and the docs rules. `.claude/hooks/`: the docs guard, which `.githooks/pre-commit` also runs.

## Environment

- Windows, with Git Bash and PowerShell. The project sits at `C:\dev\idanlab` because the Windows user profile path holds Hebrew characters, which some tools mishandle.
- Kali runs in a VM for the security work and is never the build host.
- VS Code with the Astro extension, GitHub Desktop and Git.

## Glossary

- **Decrypted:** the visual language: ink surfaces, a lime and cyan duotone, Syne display type, JetBrains Mono for code and chrome, Geist for prose.
- **Theme pass:** the CSS-only layer that restyles Starlight to match the marketing pages.
- **Marketing pages:** home and About, standalone. **Content pages:** everything Starlight (writeups, platform landings, the 404, `/secret`).
- **Platform codes:** HTB (HackTheBox), VH (VulnHub), Pico (PicoCTF), OTW (OverTheWire).
