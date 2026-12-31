---
paths:
  - "public/**"
  - "astro.config.mjs"
  - "package.json"
  - "package-lock.json"
  - ".nvmrc"
  - "tsconfig.json"
  - "src/components/overrides/Head.astro"
  - "src/components/ThemeColor.astro"
  - "src/pages/**"
  - "README.md"
  - "LICENSE"
  - "LICENSE-CONTENT"
---

# Infrastructure and stack

## Heads: social and SEO metadata

- **Every page carries Open Graph and Twitter Card tags,** so a link shared to LinkedIn, WhatsApp or Slack renders a card (D104).
- **Two emitters, one per surface.** On Starlight pages, Starlight emits the per-page basics (listed in `Head.astro`'s header comment), and `src/components/overrides/Head.astro`, an additive override (see `chrome.md`, "Starlight component overrides"), appends only what Starlight omits, reading title and description from the page's frontmatter with a site-level fallback. Never re-declare a tag Starlight emits. Home and About own their `<head>` and carry the full set inline with their own values, plus `<link rel="canonical">`. After a head change, check in `dist/` that every page carries exactly one `og:image` and one `author`.
- **The `head` array in `astro.config.mjs` holds only what is constant on every page:** the viewport tag (see `css.md`, "Covering the screen: safe areas").
- **`og:image` is an absolute URL on every surface** (`new URL('/og.jpg', Astro.site)` in the override, written out in full on home and About): crawlers do not resolve relative paths.
- **The card is one static, site-wide file, `public/og.jpg`:** an RGB JPEG with no alpha channel at that URL, the combination LinkedIn's image service accepts (which of the three it needs is unknown, D104). It sits only under the `/*` header rule, never the immutable ones, so it is replaced in place with no rename. It stays same-origin: an externally hosted card needs its origin added to `img-src`. `public/og.png`, the same card as a flattened PNG, stays in the tree on purpose, though no tag references it.
- **The card draws home's hero** (D203): the headline, the lede's first sentence, the platform stars with their routes from the full stop, the glows, IDAN.LAB and idanlab.dev, with no counts, which a static card would leave stale. A change to the hero's words, faces, accents or star order (D231) redraws it, laid out at 1200x630 from `public/fonts` and the hero's values: `og.jpg` at quality 88 with 4:4:4 chroma, `og.png` flattened onto the ink at 64 levels a channel, each value clamped to 255 before the cut (unclamped, 254 and 255 wrap to 0), both RGB with no alpha. Its alt text, `OG_ALT`, is one string in `index.astro`, `about.astro` and `Head.astro`: change the three together, and with the card.
- **No HTML comments in any `<head>`, on either surface:** a scraper that regex-scans the head instead of parsing it can match a tag-like string inside a comment. Notes about head markup go in the component or page frontmatter, which emits nothing.
- **Head copy is bound, never a literal:** the title, description and URLs, and any string that holds or may gain an `&`. Literal text in an `.astro` template passes through verbatim, so a raw `&` stays bare, legal HTML5 that stops a strict scraper mid-head. Home and About bind theirs from frontmatter constants (`{TITLE}` and the like), so an edit to the copy cannot regress into a bare `&`.
- **Identity links:** home and About each carry a JSON-LD `Person` and a `<link rel="me">` per profile, built from one `PROFILES` and `PERSON` frontmatter block per page. Keep the two blocks in sync by hand. The README links the same profiles under "Reach out" and names the owner in full, but it is the owner's own copy (under "Repository and licensing"). The JSON-LD is a data block, not a script, so the CSP does not touch it. Starlight pages add nothing: their GitHub social icon already renders `rel="me"`, and one `Person` on the two pages about the owner is the whole claim.

## Security headers and the CSP

- `public/_headers` carries the application-layer headers, which Cloudflare Pages applies on deploy; its comments hold most directives' reasons. HSTS, Full (strict) TLS and DNSSEC are set at the Cloudflare zone, outside the repository. Production responses also carry a few headers Cloudflare adds itself, beyond `_headers`: a header check expects them rather than reading them as drift.
- **The Content-Security-Policy is enforced.** Its load-bearing tokens:
  - `script-src 'unsafe-inline'`: the build emits many inline scripts, Starlight's among them, and a hash in `script-src` makes browsers ignore `'unsafe-inline'`, so one hash would block all the others.
  - `script-src 'wasm-unsafe-eval'`: Pagefind instantiates WebAssembly in a Web Worker, and search breaks without it. It is the narrow WebAssembly-only token and permits no JavaScript `eval`.
  - `style-src 'unsafe-inline'`: Starlight and Expressive Code inject inline styles; dropping it would mean forking Starlight.
  - `img-src 'self' data:`: same-origin images and the card, and the data URIs the CSS and Starlight draw with (icons, the film grain, the flag glyph, the lead label).
  - No third-party origin in any directive, and no reporting endpoint (`report-to`, `report-uri`), by design.
- **The site loads only same-origin scripts:** Cloudflare Web Analytics is disabled and deleted at the dashboard, not just toggled off, so no `static.cloudflareinsights.com` beacon is injected (D045). Cloudflare's JavaScript detections do add one inline script to every served page, loading `/cdn-cgi/challenge-platform/scripts/jsd/` from the same origin, so a live page carries a script its local build lacks: expected, not a finding.
- **Permissions-Policy denies what the site does not use.** Prune only a token no browser recognizes: `web-share` stays although Chromium logs it as unrecognized, because Safari enforces it (D046).
- **`Cross-Origin-Opener-Policy: same-origin`** leaves a cross-origin window that a page opens, or that opens it, no handle to the page. It costs nothing, as every window the site opens is a new tab with `rel="noopener"` (D182), and it reads no `window.opener` and posts no message to another window; a sign-in or payment popup, or a cross-window `postMessage`, breaks under it, so adding one means weighing the value again (D177).
- **`/_astro/*` and `/fonts/*` are cached immutable for a year** (D044). Build output names are content-hashed; font filenames are not, so a font change follows `design.md`, "Type: faces and the font files".
- **Test a policy change on a deployed origin** (the `dev` preview, under Hosting): `astro preview` does not apply `_headers` (D106). Probe WebAssembly directly: a violation inside Pagefind's worker reaches neither the page console nor a `securitypolicyviolation` listener, so a clean-looking search proves nothing (D044).
- **No leaked-credentials rule at the zone,** rate-limiting or otherwise: the site has no login or form, so no request carries credentials to check.
- **`public/.well-known/security.txt` follows RFC 9116,** and Pages serves it as `text/plain; charset=utf-8`, the type the RFC requires, with no `_headers` rule. Its `Contact` relies on Email Routing (under Hosting). `Expires` stays under a year out, as the RFC recommends, so renewing it is a ROADMAP deadline. It carries no `Policy`, `Encryption`, `Acknowledgments` or `Hiring` field until what that field would point to exists (D176).

## Dependencies and the lockfile

Versions live in `package.json` (direct dependencies, as ranges) and `package-lock.json` (everything resolved). Read them there.

- **The range form is a decision.** The invariant: code that binds to a package and the pipeline that runs it resolve to one physical copy. The custom plugins bind to `unist-util-visit` and `acorn` directly, and `astro.config.mjs` imports `unified` from `@astrojs/markdown-remark`. On a second copy the plugin binds one instance while the engine uses another, and the build stays green while the effect quietly disappears. So the form follows the consumer's declaration:
  - a consumer range (`@mdx-js/mdx` wants `acorn ^8.0.0`; `astro`, Starlight and `@astrojs/mdx` want `@astrojs/markdown-remark ^7.3.0`) takes a caret, which lands on the hoisted copy; an exact pin would force a second copy as soon as the consumer's range moved past it;
  - a consumer exact pin takes the same exact pin; a caret would float above the consumer's copy.
- **`@expressive-code/core` is deliberately not declared:** `src/lib/ec-terminal.mjs` must bind to the copy Expressive Code loads, and with two copies the code-block roles vanish with no error.
- **Load-bearing but transitive:** `@astrojs/mdx`; `astro-expressive-code` and `@expressive-code/core`; `pagefind`; `vite`; `zod`, which runs the strict frontmatter enums in `src/content.config.ts` (D149); `hast-util-from-html`, which `plugins/validate-decorative-glyphs.mjs` imports and which arrives with `@astrojs/markdown-remark`.
- **Never run a bare `npm update`, an `npm audit fix`, or an install without the lockfile.** Nothing stops them. The first and the last drop both holds below: they take a newer `vite`, with a second Rolldown, and Pagefind 1.6. `npm audit fix` moves whatever an advisory names, and with `--force`, which npm suggests after every install, it goes back to Astro 5. Move one package at a time, by name.
- **`npm audit` names `css-what` and `domutils` until svgo takes `css-select` 7.** Neither is used: only svgo brings them in, and astro runs svgo only when the config names an SVG optimizer, which this one does not, so an alert on either is dismissed as not used. The other names npm lists are only the packages that bring svgo.
- **`vite` is held in the lockfile** at the newest release that shares astro's Rolldown. Both name Rolldown in a tilde range, so when `vite` steps to the next Rolldown first, as 8.4.6 does beside astro 7.5, npm installs a second copy, and one build would run two bundlers. There is no `overrides` block: the hold lives only in the lockfile (D148, D226). A targeted `npm update vite` releases it, so `vite` moves with an astro that takes the same Rolldown, the two named in one install. A targeted `npm update astro-expressive-code` moves Expressive Code.
- **`pagefind` is held in the lockfile too,** below what Starlight's range allows: 1.6.0 scores the search fields another way, and "bandit 1" lists level 19 first (`content.md`, "Site search fields"; D134). A targeted `npm update pagefind` releases it. It moves only with the fields and weights tuned again, against D134's queries.
- **A transitive version is held in the lockfile alone,** never by declaring the package: installing it at the version and then uninstalling it leaves the lockfile holding it, and `package.json` must end byte-identical (D148).
- **`@astrojs/sitemap` arrives with Starlight:** it is in neither `package.json` nor `astro.config.mjs`, and it emits `sitemap-index.xml` on every build, which `public/robots.txt` advertises and Google Search Console reads. Never declare it. Starlight adds the integration only when the config has none, so declaring it would make no second sitemap; the cost is a direct dependency that has to track Starlight's version range, and a second configuration surface, for something that works (D179).
- **`@astrojs/markdown-satteri` is a hard dependency of `astro`, `@astrojs/mdx` and Starlight,** so its presence in `node_modules` is not a decision, and nor are the extra copies of it, of `satteri` and of `@astrojs/internal-helpers` that their ranges bring. Sätteri is not adopted: the site's own remark and rehype plugins run only on `unified()`.

## Toolchain and the browser floor

- Vite builds, Rolldown bundles, Oxc transforms JavaScript, Lightning CSS minifies CSS, and `@astrojs/compiler-rs` compiles `.astro`.
- **Vite's `build.assetsInlineLimit` stays unset, at its default of 4,096 bytes,** because the split it makes is the one wanted: the badge row's VulnHub, PicoCTF and OverTheWire logos fall under it and inline as `data:` URIs, while Linux, above it, ships as one hashed file; forcing every asset to a file is a global change for a non-problem (D052, D055). Astro reads the same limit to inline small CSS and JS chunks into the page rather than emit them as files, so a change moves those too, `fonts.css` among them (see `design.md`, "Type: faces and the font files").
- **Compare `dist/` only between builds on one machine** (D105): Lightning CSS evaluates a `color-mix()` whose operands are all literal at build time, so CSS bytes depend on the build machine, and on Windows the `.svg` sources check out with CRLF, which moves their hashes. A local-versus-deployed CSS difference is expected, not a finding. A `color-mix()` holding a `var()` ships unevaluated.
- **Lightning CSS rewrites a shorthand of literals but leaves one that holds a `var()` as written,** so moving a literal into a token can change a computed value's text and not one pixel: in `background: url(…) no-repeat left center` it minifies `left center` to `0`, which computes `0px 50%`, while beside a `var()` it stays and computes `0% 50%`. A computed-style diff names that cause; it is not a change.
- Lightning CSS's traps for scroll-driven animations and backdrop filters sit with the quiet bar's glass (see `chrome.md`, "Adaptive glass"). It also moves a `transition-behavior` longhand ahead of the `transition` shorthand, which resets it, so `allow-discrete` goes inside the shorthand.
- **The browser floor is Vite's default target,** because `build.target` is deliberately not set (the floor is recorded here, not pinned): `baseline-widely-available`, which on the locked Vite is Chrome 111, Edge 111, Firefox 114, Safari 16.4 and iOS 16.4. Lightning CSS writes every width media query against it in range syntax (`@media (width>=50rem)`), never a `min-width` form. Range syntax parses from Chrome 104, Firefox 63 and Safari 16.4, so Safari and iOS before 16.4 drop every width query and render the phone layout at every width. The floor moves silently with each Vite major: re-read it at each one.
- The build resolves `@components` through the Vite alias in `astro.config.mjs`; the `paths` entry in `tsconfig.json` serves only the editor (D001), as does `src/env.d.ts`, which declares attributes Astro's types lack (`interestfor`).

## Upgrade path

- The site is fully static (SSG) on Node.js and npm: no adapter, no server.
- **An upgrade runs in phases, one variable per phase,** each verified against a byte-reproducible build: cold builds from `npm ci`, compared on one machine (D106). The comparison depends on deterministic build-time output (see `components.md`, "Every component").
- **`npx @astrojs/upgrade` is not enough alone:** it needs an interactive TTY for its breaking-changes prompt, leaves non-Astro packages alone, and knows nothing of the holds. Check its output.
- **After any dependency change,** confirm one physical copy each of `@astrojs/markdown-remark`, `unist-util-visit`, `acorn`, `@expressive-code/core`, `sharp` and `rolldown`, which both `astro` and `vite` name. `sharp` is an optional dependency of `astro`, not a peer, so a skewed root range nests a second copy with no ERESOLVE, and `astro:assets` uses the nested one (D106).
- **After a zod or astro change** (astro brings the YAML parser), rerun the negative frontmatter probe as well as the byte comparison: an identical build proves valid frontmatter still parses the same, not that invalid frontmatter still fails. The probe and its expected failure are in D149.
- **After a Rolldown change,** which an astro or `vite` upgrade can bring, every script is written again, the small ones Astro inlines in the pages included. Compare the pages with their inline scripts set aside, read an unminified build of each side for what changed in the code, and use every script in Chrome, WebKit and Firefox.
- **After an Expressive Code or Starlight upgrade,** check that a marked code line (`{n}`) still shows one lime bar with its text in line with its neighbours. The bar is Expressive Code's own border, recoloured in `chrome.css`; a second bar means Expressive Code moved it, and the rule follows it rather than drawing its own (see `code.md`, "Code-block colour roles").
- **After an Expressive Code upgrade or a theme change,** build and confirm no span inside a code line is left without a `cx-` class: the table in `src/lib/ec-terminal.mjs` is keyed to the colours Expressive Code renders, its contrast adjustment included.
- **After a Starlight upgrade** (its files sit under `dist/` in the package, the TypeScript compiled):
  - use the phone menu in Chrome, WebKit and Firefox, upright and sideways, and turn the phone with it open and closed: `PhoneMenu.astro` answers a script of Starlight's, so a build can pass every static check and die on a turn (see `chrome.md`, "The phone menu");
  - list its `50rem` and `50em` rules and diff them against the "A phone held sideways keeps the phone layout" block in `chrome.css` and the `Page.astro` undo in the `overrides.css` tail: a new or changed rule leaves a phone held sideways partly on the desktop layout, silently;
  - check that `PageSidebar` is still the only component that prints TOC text and that the TOC's first item is still the `_top` link: renaming that entry to Goal needs both. If a TOC moves out, move the rename into a Starlight route data middleware (`routeMiddleware`) (D166);
  - re-read the 404's title and tagline formulas in `pages.css`, which restate Starlight's `Hero.astro` (see `css.md`, "Type sized from the safe area");
  - re-check TocTracking's hook on the `current` setter of `<starlight-toc>` and `<mobile-starlight-toc>`, and the `getRootMargin()` band it mirrors: a lost hook leaves the TOC stock, with only a dev warning (see `chrome.md`, "Starlight component overrides");
  - diff the draft filter in `src/components/writeups.ts`, and the draft test in `src/lib/sidebar.mjs`, against Starlight's route filter in `utils/routing` (see `components.md`, "Every component");
  - check the TOC colour ladder's keys into Starlight's markup: the desktop rungs match its list nesting under `.right-sidebar-panel nav`, the phone panel's the inline `style="--depth: N;"` it writes on each entry (see `chrome.md`, "The colour ladder").
- **After a `starlight-image-zoom` upgrade,** diff its `ImageZoom.astro`:
  - its styles, which one rule in the `overrides.css` tail answers, for the zoomed image's close control;
  - its script, which `ImageZoomTouch.astro` answers: the class it puts on `<body>` while a picture is open, the `<template>` it copies its dialog from at every opening, the class names of the dialog, of the copy in it and of the picture in the page, the one `<button>` in the dialog, focused by `showModal()`, the inline size and place it gives the copy and the way home it keeps in the copy's `data-zoom-transform`, the `click` that opens the picture, which the plugin hears below `window`, the `resize` listener that shuts it, still added to `window` after the page's own scripts have run, the `click` on the document that shuts it, the `transform` transition that carries it home, and the dialog's removal without a `close()`, so that its `close` event still means that the browser shut it. A lost name leaves a phone with the plugin's own behaviour, and no error. Then run the phone check (see "Hosting, domain and deploys").

## Node

- **`.nvmrc` names one exact Node version, the one the site is built with locally,** so the builder's Node moves only with a commit. A bare major leaves the choice to the Cloudflare Pages builder, which can land below what astro accepts. Only the Pages dashboard shows which version ran, in the `node -v` line of the build log.
- `package.json` declares `engines.node`, Astro's own minimum.

## Hosting, domain and deploys

- The domain is `idanlab.dev`, its nameservers delegated to Cloudflare. The move from the old domain, `idanstudio.click`, is complete (D012): it only redirects here, and nothing in the repository depends on it.
- **Mail and Search Console rest on the zone's DNS records:** Cloudflare Email Routing receives the domain's mail (MX `route1` to `route3.mx.cloudflare.net`, SPF `include:_spf.mx.cloudflare.net`, a DKIM key at `cf2024-1._domainkey`), DMARC is `p=quarantine` with its reports sent to Cloudflare, and a `google-site-verification` TXT record verifies the domain for Search Console.
- **`.dev` is HSTS-preloaded as a whole top-level domain** (D012): browsers ship the list, so they reach `idanlab.dev` and every name under it over HTTPS only, before the first request and whatever the zone sends. Every hostname in the zone needs a valid certificate, none can serve plain HTTP, a redirect into the domain targets `https://`, and an HTTP-to-HTTPS redirect at the zone serves only clients without the list, such as `curl`.
- Cloudflare Pages builds with `node -v && npm run build` into `dist`, framework preset Astro, through Cloudflare's GitHub App: the repository holds no deploy token, CI or wrangler configuration (D097).
- **The build reads the repository's full history,** which dates each writeup (see `content.md`, "Frontmatter"), and Pages clones shallow. So `npm run build` first runs its `prebuild` step, `node src/lib/git-history.mjs`, which completes a shallow clone with `git fetch --unshallow` and logs the commit count; it is Node, not shell, because npm runs scripts under `cmd.exe` on Windows. The dashboard's build command stays as it is. Every `astro build` fails, naming the fix, in a shallow clone or outside a repository, and never guesses a date.
- The repository is `github.com/Idan-Babayan/IdanLab` (mixed case). A push to `main` deploys production; a push to `dev` deploys the preview at `dev.idanlab.pages.dev`, which applies the same `public/_headers` (the zone's HSTS is production's alone, and the preview adds `x-robots-tag: noindex`). The preview is where the owner checks a change on a real device before a merge to `main`; fetch a page with a cache-busting query to see that a push has landed.
- **A change to anything a finger does passes the phone check before it merges to `main`.** `github.com/Idan-Babayan/safari-check`, a public repository of its own, puts fingers on Safari on the iPhone simulator and on Chrome on an Android emulator, on GitHub's machines, against the preview as it is deployed. It is started by hand, as its README says, and this repository still holds no CI. A phone-sized desktop browser is no stand-in: it has no bar that moves, and it sends none of the clicks Safari adds after a gesture. See D228.
- `site: 'https://idanlab.dev'` in `astro.config.mjs` drives the sitemap, the canonical URLs and the override's absolute `og:image`.
- **`public/robots.txt` is the tail of the served `/robots.txt`:** the hidden trail's breadcrumb comment and the `Sitemap:` line. Cloudflare prepends its managed block: a Content Signals preamble, then, between `# BEGIN Cloudflare Managed content` and its END line, a `User-agent: *` group (`Content-Signal: search=yes,ai-train=no,use=reference`) and a `Disallow: /` group per training crawler. The block comes from the zone's AI crawler policies (Security settings, Bot traffic; Training is disallowed) through Bot Preference Sync, not from a robots.txt setting: with sync off, or every policy allowing, the repo file is served alone, with nothing to say so. The repo file never copies the block (D181). Search Console reports the `Content-signal` line as "Syntax not understood", and Cloudflare reports no effect on crawling or search from it: leave it.

## Repository and licensing

- The repository is public and in one piece, and stays so (D173).
- **Dual licensed, split by path,** because a licence covers files, not an aesthetic (D096): `LICENSE` (MIT) for code and configuration, `LICENSE-CONTENT` (CC BY-NC-SA 4.0) for writing and images. Those two files are the lists that count, and the README's License section only summarises them. Each lists the folders it covers, and MIT takes every file at the root but the README, `CLAUDE.md` and the two licences, so a new file is covered as it lands, while a new top-level folder goes into one of the two or sits under neither.
- **The README is the owner's own copy:** never reworded, or lined up with the site's content, unless the owner asks.
- **The spec takes the stricter licence:** `.claude/rules/` is under `LICENSE-CONTENT`, like `docs/` and `CLAUDE.md`, so a reuse credits the owner and stays non-commercial; the rest of `.claude/` is configuration under `LICENSE` (D168).
- `public/` is deliberately claimed by neither licence, except the social card (`og.jpg`, `og.png`), original work under `LICENSE-CONTENT` (D168); both files say why. Third-party assets are listed in `LICENSE-CONTENT`. `public/fonts/OFL.txt` ships with the fonts because subsetting strips their licence fields (D096).

## Settled, do not re-propose

- Trusted Types in the CSP: rejected, it breaks `SecretTerminal`, which renders through `innerHTML`. See D044.
- HSTS in `public/_headers`: rejected, the Cloudflare zone owns it and a second `max-age` would conflict. See D044.
- Enumerating inline-script hashes to drop `script-src 'unsafe-inline'`: rejected, the set moves with Starlight and with every inline component script, and a nonce needs an edge transform static Pages lacks. See D044.
- Any third-party analytics beacon, including a manual Cloudflare Web Analytics install: rejected, every mode loads the beacon from an outside origin that `script-src` would have to allow. See D045.
- Per-page social tags in the static `head` array: rejected, it cannot vary per page, so one `twitter:title` would sit over every writeup. See D104.
- A social card generated at build time: rejected, one identity card needs no image-generation dependency. See D104.
- A card per page, one of About's own, or home's film grain on the card: rejected, the site shows one identity card, and the grain triples the PNG. See D203.
- Pinning the CSS minifier back to esbuild (`build.cssMinify: 'esbuild'`) for machine-independent CSS bytes: rejected, it needs `esbuild` as a direct dependency and gives up Lightning CSS everywhere to serve a comparison method. See D105.
- Pagefind 1.6 with the search fields and weights as they are: rejected, "bandit 1" lists level 19 first. See D226.
- The phone check on every push: rejected, one run takes over half an hour. See D228.
- Closing the repository, or splitting it into a private infrastructure repository and a public content repository: rejected, the repository is part of the portfolio and holds nothing secret. See D173.
- Taking `/secret/` out of the sitemap: rejected, it stays listed with its `noindex` on purpose, as the easter-egg trail is the way in, and Search Console's "excluded by noindex" notice is expected. See D180.
