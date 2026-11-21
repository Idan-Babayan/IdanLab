# CLAUDE.md

Router for this repository. It tells a session how to operate and what to load. Keep it short: it loads every time.

**Idan.Lab** ([idanlab.dev](https://idanlab.dev)): a personal cybersecurity lab notebook and portfolio. CTF writeups (HackTheBox, VulnHub, PicoCTF, OverTheWire) plus a recruiter-facing profile. Astro + Starlight, static, on Cloudflare Pages. Content is the product; the design is deliberately high-effort ("Curiosity is my exploit").

## Documents: four files, four jobs

| File | Job | Loaded |
| --- | --- | --- |
| `CLAUDE.md` | ROUTER. How to operate, what to load. | always |
| `docs/CORE_SPEC.md` | CURRENT STATE. What is true now, what is forbidden, and `Rejected and settled` for what was already decided against. | always |
| `docs/ROADMAP.md` | THE FUTURE. Planned, in progress, deliberately deferred. Forward-looking only. | always |
| `docs/decisions/` | THE WHY. The decisions ledger: `INDEX.md` plus one append-only file per quarter. Reasoning, rejected alternatives, evidence. | on demand only |

**Default context set: `CLAUDE.md` + `docs/CORE_SPEC.md` + `docs/ROADMAP.md`.** That is the whole default load.

**The ledger in `docs/decisions/` exists, is current, and is maintained.** It is excluded from the default load ON PURPOSE, to keep session context affordable. Its absence is the architecture, not an oversight and not a missing file. Do not add it to the default set.

If CORE_SPEC conflicts with a chat, CORE_SPEC wins.

## The docs system

How every doc here is written (state documents and the decisions log, writing and reading a decision, the entry template, references by ID, the ROADMAP rule) is in `.claude/rules/docs-system.md`, which loads when a file under `docs/` is opened.

- **Never write to `docs/decisions/` unless I explicitly ask.** Propose the entry in chat, wait for approval, then write.
- Read the ledger only for a "why" that CORE_SPEC does not answer, or to check whether something was proposed before when `Rejected and settled` does not settle it. Search `docs/decisions/INDEX.md` first; never browse.

## Commands

| Command | Action |
| --- | --- |
| `npm run dev` | Dev server at `localhost:4321` (alias: `npm start`) |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Serve the built site |

- **No test runner and no linter.** `npm run build` is the validation gate: it fails on TypeScript errors, on Starlight sidebar misconfiguration, and when a decorative character on its list would be read aloud outside writeup prose (`plugins/validate-decorative-glyphs.mjs`; what it cannot see is in CORE_SPEC §8).
- **`astro check` is not available and must not be added.** It needs `@astrojs/check` plus `typescript`, both absent and both rejected as new dependencies. The build, plus the taxonomy guard in `plugins/remark-validate-content-taxonomy.mjs`, is the substitute.
- **Never hand-bump dependency versions.** Pinned at a known-good set; upgrade only from a stable checkpoint via `npx @astrojs/upgrade`.

### Which server

- `npm run dev` for implementation and visual iteration. HMR makes it the right loop for anything you are looking at rather than measuring.
- `npm run build` then `astro preview` for production verification, deployment behaviour, and any computed-style measurement that gates a commit. CSS emission order differs between the two, and unlayered rules (the `overrides.css` tail and every Astro scoped style) settle by source order, so dev can resolve a tie differently from production.
- Never iterate on `astro preview`. Never compare a baseline captured on one server against an after-state captured on the other.

`.claude/launch.json` carries `astro-dev` on 4321 and `astro-preview` on 4331, so a measurement run does not displace the iteration server.

## Architecture rules

Full description in CORE_SPEC §5. What a session must not get wrong:

- **Two surfaces.** Marketing pages are standalone `.astro` in `src/pages/`: own `<head>`, inline token block and inline FX. Everything in `src/content/docs/` is Starlight. Picking the wrong one is the easiest mistake here. **Only `/` is dark-only.** `/about` has a working theme toggle and a full `html[data-theme='light']` block, so treating both as dark-only will produce a light-mode regression nobody sees on the homepage. CORE_SPEC §5 "Theme behavior" is authoritative.
- **Route collision.** A `src/pages/` route and a Starlight doc must not both claim the same URL. Adding a marketing page means deleting any Starlight doc on that route, and the reverse.
- **Never fork or rebuild a Starlight component.** The theme pass is CSS only and must not touch Starlight's functionality.
- **A sidebar `autogenerate.directory` must exist** or the build errors. Create the folder with at least one writeup before enabling its entry. HTB Hard and VulnHub's three tiers are commented out for this reason (their folders are empty); HTB Medium is live.
- **Directory casing must match exactly.** Difficulty folders are lowercase. Starlight matches case-sensitively, so pointing at `hackthebox/Easy` silently drops writeups in `hackthebox/easy/`: the page still builds and stays URL-reachable, it just never appears in the sidebar. Windows hides this, a Linux/Cloudflare build does not, and a case-only rename needs `git mv` (`core.ignorecase=true`).
- **`@components` alias:** the FUNCTIONAL one is the Vite alias in `astro.config.mjs`. The `tsconfig.json` `paths` entry only satisfies the editor and does not affect the build.
- **The marketing token block is duplicated** in `index.astro` and `about.astro`. Keep them in sync if you edit one.
- **Phone text enlargement is Chrome page zoom, a narrower viewport.** Chrome for Android ignores the OS font size for web content (measured on the device 2026-09-19), so model enlargement as a viewport of width divided by zoom, never as a raised root font size. The supported floor is a 320px viewport; below it is out of scope except the landings' silent clip (whether About and home, which clip the same way, join it is open in ROADMAP). CORE_SPEC §6 "What Android does with text" is authoritative.

## Writeups

Flat `.mdx` at `src/content/docs/<platform>/<middle>/<slug>.mdx`, where the middle directory is validated per platform (first rule below). **`busqueda.mdx` is the GOLDEN STANDARD: read it before writing any HackTheBox writeup and match it.** Section shape, evidence density, callout and toggle use, and above all VOICE AND TONE. Every line of it is deliberate and owner-tuned, so an odd-looking choice there is a choice: copy it, do not "improve" it. **Every HackTheBox writeup also carries an `AttackPath` under `## Summary`**, required since 2026-09-12 and no longer an Active Directory device; linear chains only, minimum two nodes. Full conventions in CORE_SPEC §7 and §8. The rules that break the build or the page if missed:

- **Metadata is FRONTMATTER ONLY.** Set `os`, `environment`, and `difficulty`. The `WriteupMeta` badge row is INJECTED by `plugins/remark-inject-writeupmeta.mjs`: never import it, never write the tag. `platform` is NOT a frontmatter field, it is derived from the directory, so it cannot be mistyped. Values are strict enums in `src/content.config.ts`, so casing matters. **The middle directory is validated per platform** (`src/lib/taxonomy.mjs`): a HackTheBox or VulnHub writeup sits in a tier directory (`easy`, `medium`, `hard`, `insane`) and its `difficulty` is REQUIRED and must match that directory; a PicoCTF writeup sits in one of the six category directories and carries NO `difficulty` (its category is derived from the directory, never a frontmatter field); OverTheWire carries no `difficulty` either. Each of those fails the build otherwise, and there is no `misc` fallback. `badges: false` (unquoted boolean, never `no` or `off`) opts a page out. `principle:` (the closing coda) is HackTheBox-only and optional; anywhere else the build fails.
- **The recon findings rail is a PLAIN MARKDOWN LIST** inside `<Callout type="recon">`. No component, no import, no markup:

  ```mdx
  <Callout type="recon">

  - 53/tcp : DNS, Simple DNS Plus
  - 389/tcp : LDAP for `htb.local`

  The concluding paragraph is treated as the Assessment.

  </Callout>
  ```

  `plugins/remark-transform-recon-rail.mjs` converts it at build time. **The ` : ` is a PARSE DELIMITER, consumed at build time and never rendered**; the separator the reader sees is a CSS rule, because a separator is presentation. Conversion is all or nothing per list: one unparseable item leaves the whole list as bullets, which is visibly wrong so you notice.
- **Images live in `src/assets`**, in a mirrored tree, referenced by relative Markdown path (four `../` from a difficulty tier) so `astro:assets` optimizes and hashes them. Plain Markdown image syntax, not `<Image />`.
- Import the toggle: `import Toggle from '@components/Toggle.astro'`. Code blocks take `frame="code"` plus a language `title`. Bold inside a fence is impossible: use line highlighting, for example ` ```bash {3} `.
- Flags and answers use the components, never an admonition: `<FlagCapture>` on HackTheBox and VulnHub machines, `<PasswordReveal>` on OverTheWire and PicoCTF challenges (CORE_SPEC §7). The `:::tip[Answer]` admonition has had zero instances since 2026-06-27; do not reach for it.
- Every writeup follows Recon, Foothold, Escalation, Reflection, and documents the thinking and the dead ends, not just the commands.

## Git policy

- Never run `git commit` or `git push` unless I explicitly ask. Edit locally; I commit myself.
- Only `main` and `dev`. Never create or rename branches unless I explicitly ask.
- **NEVER open a pull request, for any reason, including if asked in a task brief.** This is not a "unless I say otherwise" rule any more. A PR mints a server-managed `refs/pull/N/head` on GitHub that permanently pins the branch's entire ancestry and is not writable or removable by push. See the `main` merge rule below for the second reason.
- Never add "Co-Authored-By: Claude" or modify commit authors.
- **Never rewrite git history: no rebase, amend, force push, or reset, unless I explicitly request it.**
- **`main` is reached by a COMMAND-LINE merge, never a pull request and never the GitHub web UI.** Run `git merge --no-ff dev` so the merge is an explicit two-parent commit. Never `--squash`: it would collapse the atomic commit history this project preserves on purpose. Two standing reasons, both permanent, not situational: (1) the account has "keep my email addresses private" enabled, so a web-UI merge authors with a `users.noreply.github.com` address, reintroducing a second identity into a history that was deliberately normalized to one; (2) a pull request mints a `refs/pull/N/head` that pins its entire ancestry permanently and is not removable by push, which is why a GitHub Support request is currently open. Pushing `main` still needs an explicit instruction. Reasoning: D102.
- **Identity is `Idan-Babayan <contact@idanlab.dev>`** on every commit, merge, and other git operation. No other email address, ever.
- Before committing, confirm `git config user.email` is `contact@idanlab.dev` and `git config user.name` is `Idan-Babayan`.
- If a task involves git, ask before doing anything.

Delegated authority (2026-07-25, owner instruction): Claude Code may run read commands, stage, commit, and push to `dev` under the phase-gate protocol, with the build green before any commit. Everything above still binds.

## My rules

- NO em dashes in any copy. Use commas, colons, or parentheses.
- Decorative characters (`//`, `#`, arrows, dots, `~`) keep their look but never reach a screen reader as themselves: silent, or read as what they mean ("// SECURITY NOTES" is read "SECURITY NOTES", "cd ~" is read "cd home"). Check every one, existing or new, in Chrome's accessibility tree; the build guard covers only part of it. CORE_SPEC §8.
- Don't upgrade dependencies unless I ask. Versions are pinned.
- Marketing pages are standalone. The homepage is dark-only; `/about` supports light and dark. Writeups are Starlight, themed via the `src/styles/` modules under the layer contract (tokens, base, prose, chrome, components, pages, utilities), with `overrides.css` the only unlayered surface. Never rebuild Starlight.
- No `!important` inside a layer (it reverses layer order). Rules that must beat unlayered CSS, including our own Astro-scoped component styles, go in `overrides.css` with a comment naming what they beat.
- No selector flattening and no unit conversions in the theme pass.
- TypeScript in `.astro` `<script>` blocks uses explicit assertions (`as HTMLElement | null`, `!`, `?? ''`). Match that style.
- Real name is fine on the public site.
- **The writeup voice is mine and it is finetuned.** Never trade readability for a marginally more precise sentence: stiffer, more formal, more jargony prose is a regression even when it is technically better. `busqueda.mdx` is the standard to match.
- `docs/CORE_SPEC.md` is the source of truth.
