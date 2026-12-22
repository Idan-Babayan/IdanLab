import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import starlight from '@astrojs/starlight';
import starlightImageZoom from 'starlight-image-zoom';
import path from 'path';
import { pluginTerminal } from './src/lib/ec-terminal.mjs';
import rehypeContentImageLoading from './plugins/rehype-content-image-loading.mjs';
import rehypeGroupInlineChips from './plugins/rehype-group-inline-chips.mjs';
import rehypeExternalLinks from './plugins/rehype-external-links.mjs';
import remarkInjectPasswordReveal from './plugins/remark-inject-passwordreveal.mjs';
import remarkInjectWriteupMeta from './plugins/remark-inject-writeupmeta.mjs';
import remarkValidateContentTaxonomy from './plugins/remark-validate-content-taxonomy.mjs';
import remarkTransformReconRail from './plugins/remark-transform-recon-rail.mjs';
import remarkInjectSearchMeta from './plugins/remark-inject-search-meta.mjs';
import remarkTransformLead from './plugins/remark-transform-lead.mjs';
import validateDecorativeGlyphs from './plugins/validate-decorative-glyphs.mjs';
import { checkHistory } from './src/lib/git-history.mjs';

export default defineConfig({
  site: 'https://idanlab.dev',

  // Pinned to Astro 6's current default rather than left implicit, so it is provably a no-op here.
  // Astro 7 changes the default to 'jsx', which strips whitespace BETWEEN inline elements following
  // JSX rules. The badge rows, port-label spans, task-title spans and the wordmark are exactly the
  // markup shape that silently loses a rendered space under that rule. Setting it now keeps
  // whitespace handling a separate decision, made on its own merits, rather than a side effect of
  // the framework upgrade.
  compressHTML: true,

  vite: {
    resolve: {
      alias: {
        '@components': path.resolve('./src/components'),
      }
    }
  },

  // Plugins go to unified() from @astrojs/markdown-remark, not to the top-level
  // markdown.remarkPlugins / markdown.rehypePlugins keys, which Astro 6.4 deprecated and Astro 8
  // removes. Array order is IDENTICAL to what those keys carried and is load-bearing; the rationale
  // for each position is below. gfm, smartypants and remarkRehype are deliberately not passed here:
  // unified() resolves an unset option back to the shared top-level value, and all three already sit
  // at their defaults (gfm true, smartypants true, remarkRehype {}), so passing them would restate
  // the default and invite drift.
  // Content image loading: a rehype pass sets loading/decoding on content <img> (first eager,
  // rest lazy). Covers raw /public absolute-path images that skip astro:assets. See plugins/.
  // remarkInjectPasswordReveal: a remark pass that auto-injects the PasswordReveal import into
  // any MDX file that uses <PasswordReveal /> inline, so writeups need no per-file import.
  // remarkValidateContentTaxonomy: a read-only remark pass that fails the build on an unknown
  // hand-authored badge/metadata class token or component metadata value (a content typo that would
  // otherwise ship as a silently unstyled element). Runs first so it validates the pristine authored
  // tree; ordering is not otherwise significant since it only reads and never mutates. See plugins/.
  // remarkInjectWriteupMeta: injects the <WriteupMeta /> badge row into every writeup, with platform
  // derived from the platform directory and os/environment/difficulty read from frontmatter, so no
  // writeup hand-places the component. Runs LAST, after the guard, so the guard keeps seeing only
  // hand-authored markup (its documented boundary) and never validates generated nodes. Frontmatter
  // is attached to the vfile before any remark plugin runs, so this position does not affect the read.
  // remarkTransformReconRail: rewrites a plain markdown list inside <Callout type="recon"> into the
  // findings rail's dl/dt/dd structure, so a recon rail is authored as data rather than as markup.
  // Appended LAST for the same reason as the injector: the taxonomy guard's boundary is hand-authored
  // markup, and the dl/dt/dd this emits are generated nodes it should never see.
  // remarkInjectSearchMeta: appends hidden site-search fields: an empty `image` on every page (so
  // Pagefind keeps no image as a searchable field), and a `level` and `login` field on each
  // OverTheWire wargame level and a `wargame` field on each hub, weighted by pagefind.ranking below.
  // After the guard for the same reason; it only appends, so its place among the generators does not
  // matter.
  // remarkTransformLead: finds the page's LEAD, its first block on a platform page (past imports, MDX
  // comments and the injected badge row). When that block is a quote it marks it data-lead="goal" if it
  // opens with "Goal:" (removing the prefix and capitalizing what follows) and data-lead="overview"
  // otherwise, for the label in prose.css, and records the same verdict as leadKind in the plugin
  // frontmatter, which the PageSidebar override reads to name the TOC's first entry. It fails the build
  // on a "> Goal:" quote anywhere but the first block, and on an authored leadKind. Appended LAST, after
  // the guard, for the same reason as the other generators: it rewrites authored text the taxonomy guard
  // must see untouched. It skips the injected badge row by name, so its place among the generators does
  // not matter.
  // rehypeGroupInlineChips: wraps each inline-code chip, with every character glued to it, in
  // <span class="chip-unit">, so a chip only splits across lines when its group is longer than the
  // line (the rule is src/lib/chip-units.mjs, shared with Toggle.astro's label). REHYPE, not remark,
  // because it must see the tree after every remark transform, including the recon rail's <dd>, which
  // the remark-stage plugins deliberately never see. Its order against rehypeContentImageLoading does
  // not matter: that pass only sets loading and decoding on each <img> in document order, and grouping
  // neither reorders nodes nor reads an image's attributes.
  // rehypeExternalLinks: every link that leaves the site opens in a new tab and says so (the glyph its
  // generated class paints, a hidden "(opens in a new tab)"), and a bare URL shows its readable form;
  // any other external link fails the build (the rules are src/lib/external-links.mjs, shared with
  // SourceCaption.astro). REHYPE, so it also sees an <a> written as JSX in MDX. Appended LAST, after the
  // chip pass, so grouping decides on the authored text and never sees the hidden note this appends.
  // For a bare URL either order builds the same pages: grouping reads only a link's edge characters,
  // and the readable form and the note leave both edges glue, as the URL's own are.
  markdown: {
    processor: unified({
      remarkPlugins: [remarkValidateContentTaxonomy, remarkInjectPasswordReveal, remarkInjectWriteupMeta, remarkTransformReconRail, remarkInjectSearchMeta, remarkTransformLead],
      rehypePlugins: [rehypeContentImageLoading, rehypeGroupInlineChips, rehypeExternalLinks],
    }),
  },

  integrations: [
    // Fails a build that cannot read the repository's full history (no repository, or a shallow
    // clone), naming the fix: a writeup's publication date is the commit that first added it, read
    // from that history (src/lib/git-history.mjs). First, so it fails before anything else runs.
    {
      name: 'git-history',
      hooks: {
        'astro:config:setup': ({ command }) => {
          if (command === 'build') checkHistory();
        },
      },
    },
    starlight({
      expressiveCode: {
        // Both themes stay pinned because src/lib/ec-terminal.mjs maps the colour pairs they render to
        // roles, which chrome.css colours: the roles keep command, flag and IP apart whatever the theme,
        // and they replace the themes' own inks (one-light's own flag, argument and comment inks read
        // 4.39 to 4.41:1 on the light frame #e6dfd0, model B).
        themes: ['tokyo-night', 'one-light'],
        // One role system for every code block: see src/lib/ec-terminal.mjs. Its colour-pair table is
        // keyed to the two themes above, so changing either theme needs a new table.
        plugins: [pluginTerminal()],
      },
      plugins: [starlightImageZoom()],
      // Site search ranking. Starlight's own defaults for the other options still apply (pageLength
      // 0.1, termFrequency 0.1, termSaturation 2, termSimilarity 9); this weights the fields
      // plugins/remark-inject-search-meta.mjs writes, keeping title at Pagefind's 5. level has to
      // outweigh title, or a one-digit level's extra word cannot beat the two-digit titles that hold two
      // words starting with its digit. login 1 settles a pasted user name. wargame is level plus login
      // plus 0.15, and the 0.15 is the hub's whole lead for "bandit" (0.9% of the score): whatever the
      // hub gains there it gains on every "bandit <word>" query too, so each step up hands it more of
      // them ("read" at plus 0.15, "password" and "binary" at 0.2, "find" and "file" at 1, eleven of 68
      // at 2). If an edit or a new level ever puts a level first for "bandit", raise it by a tenth and
      // re-run the "bandit <word>" check. Measured 2026-10-05 against the built index (D134; .claude/rules/spec/content.md,
      // "Site search fields"): every "bandit N", "level N", "bandit level N", "N N+1"
      // and level title lists its own level first; so do 31 of the 33 typed routes and logins.
      pagefind: {
        ranking: {
          metaWeights: { title: 5, level: 10, login: 1, wargame: 11.15 },
        },
      },
      head: [
        // viewport-fit=cover: a phone held sideways lays the page out across the whole screen, instead
        // of Safari shrinking it to the safe area and filling the sides with the page colour (black
        // bars beside every page on an iPhone 17 Pro, owner, 2026-11-06). Text and controls keep out
        // of the insets through the "Safe areas" rules in src/styles/chrome.css. Starlight's head
        // merge replaces its own viewport tag with this one (same name), so the page carries one.
        // Home and About declare the same tag in their own <head>.
        {
          tag: 'meta',
          attrs: { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        },
        // Fonts are self-hosted via @font-face in src/styles/fonts.css (public/fonts/) with
        // metric-matched fallbacks and font-display: swap, so first paint is shift-free with no
        // preload. Font <link rel="preload"> was removed on purpose: Firefox does not credit a
        // same-origin crossorigin font preload served from its own preload cache, so it warned
        // "preloaded but not used" on every page even though both faces paint above the fold. The
        // preload only shortened first-load FOUT (no CLS or LCP effect here). Do not re-add font preloads.
        // The reading-progress hairline used to be an inline script here; it is now typed, in
        // src/components/ReadingProgress.astro, rendered by the PageSidebar override.
      ],
      title: "Idan.Lab",
      customCss: [
        './src/styles/layers.css',
        './src/styles/fonts.css',
        './src/styles/tokens.css',
        './src/styles/base.css',
        './src/styles/prose.css',
        './src/styles/chrome.css',
        './src/styles/components.css',
        './src/styles/pages.css',
        './src/styles/utilities.css',
        './src/styles/overrides.css',
      ],
      // Additive override: render the default right "On this page" sidebar and add the ToggleAll
      // control beneath it, at the bottom of the sticky column (see
      // src/components/overrides/PageSidebar.astro). Default TOC preserved.
      components: {
        PageSidebar: './src/components/overrides/PageSidebar.astro',
        // Additive MarkdownContent override: appends the <Principle> coda from frontmatter INSIDE the
        // content wrapper on HackTheBox writeups (see src/components/overrides/MarkdownContent.astro).
        // The default Footer, and its Prev/Next pagination, renders unchanged on every page.
        MarkdownContent: './src/components/overrides/MarkdownContent.astro',
        // Additive Head override: appends only the social tags Starlight does not emit: author, the
        // six og:image* tags and twitter:image/title/description (ten tags; .claude/rules/spec/infra.md, "Heads: social and SEO metadata"). See
        // src/components/overrides/Head.astro.
        Head: './src/components/overrides/Head.astro',
        // REPLACING ThemeSelect override, the exception .claude/rules/spec/chrome.md,
        // "Starlight component overrides", allows when nothing additive can do the job (D146): Starlight's Dark/Light/Auto select
        // becomes About's single-click toggle, in the header and in the phone menu. No Starlight plugin
        // claims ThemeSelect (starlight-image-zoom claims MarkdownContent only). See
        // src/components/overrides/ThemeSelect.astro.
        ThemeSelect: './src/components/overrides/ThemeSelect.astro',
      },
      description: 'CTF Writeups, Machine Walkthroughs & Security Notes By Idan Babayan',
      social: [
        { icon: 'github', label: 'GitHub', href: 'https://github.com/Idan-Babayan' },
      ],
      sidebar: [
        {
          label: 'About',
          link: '/about/',
          attrs: { class: 'sb-about' },
        },
        {
          label: 'HackTheBox',
          collapsed: true,
          items: [
            // Manual structure must surface the platform's own landing page. Each landing's entry names
            // what the platform holds, in its page's own words (Machines, VMs, Challenges, Wargames, and
            // Levels on Bandit's hub through its frontmatter), never the platform itself: the group
            // heading above already does. Every label is distinct because each is also the pager's link
            // text, where no heading sits above it.
            { label: 'Machines', link: '/hackthebox/' },
            { label: 'Easy', collapsed: true, items: [{ autogenerate: { directory: 'hackthebox/easy' } }] },
            { label: 'Medium', collapsed: true, items: [{ autogenerate: { directory: 'hackthebox/medium' } }] },
            // { label: 'Hard',   collapsed: true, items: [{ autogenerate: { directory: 'hackthebox/hard' } }] },
          ],
        },
        {
          label: 'VulnHub',
          collapsed: true,
          items: [
            // Manual structure, same reason as PicoCTF: an autogenerate over the whole platform
            // listed the landing as a second "VulnHub" entry under the group of the same name, and it
            // would label the tier groups with their raw directory names ("easy", "medium"). There
            // are no VulnHub writeups yet, so every tier stays commented: an autogenerate.directory
            // that does not exist fails the build. Uncomment a tier when its first writeup lands.
            { label: 'VMs', link: '/vulnhub/' },
            // { label: 'Easy',   collapsed: true, items: [{ autogenerate: { directory: 'vulnhub/easy' } }] },
            // { label: 'Medium', collapsed: true, items: [{ autogenerate: { directory: 'vulnhub/medium' } }] },
            // { label: 'Hard',   collapsed: true, items: [{ autogenerate: { directory: 'vulnhub/hard' } }] },
          ],
        },
        {
          label: 'PicoCTF',
          collapsed: true,
          items: [
            // Manual structure, same reason as HackTheBox: an autogenerate over the whole platform
            // labels each middle-tier group with the RAW LOWERCASE DIRECTORY NAME, so the category
            // tier would read "binary-exploitation" instead of "Binary Exploitation", and the
            // platform's own index.mdx would render as a second "PicoCTF" entry nested under the
            // group of the same name. Naming the groups here fixes both and lets the categories sit
            // in a chosen order rather than alphabetically. Within a category, autogenerate's
            // alphabetical order is correct: PicoCTF challenges are standalone, not sequential, so
            // no page carries a sidebar.order.
            // The SIX official picoCTF categories, in the platform's own order, each a collapsed
            // toggle. There is no per-category index page and none is wanted: the toggle IS the
            // middle tier, exactly as HackTheBox's Easy / Medium groups are.
            // Each stays commented until its directory exists and holds a writeup: an
            // autogenerate.directory that does not exist fails the build (same reason HTB Hard is
            // commented out). Uncomment a line when its first writeup lands.
            { label: 'Challenges', link: '/picoctf/' },
            { label: 'General Skills', collapsed: true, items: [{ autogenerate: { directory: 'picoctf/general-skills' } }] },
            { label: 'Cryptography', collapsed: true, items: [{ autogenerate: { directory: 'picoctf/cryptography' } }] },
            { label: 'Web Exploitation', collapsed: true, items: [{ autogenerate: { directory: 'picoctf/web-exploitation' } }] },
            { label: 'Forensics', collapsed: true, items: [{ autogenerate: { directory: 'picoctf/forensics' } }] },
            // { label: 'Reverse Engineering', collapsed: true, items: [{ autogenerate: { directory: 'picoctf/reverse-engineering' } }] },
            { label: 'Binary Exploitation', collapsed: true, items: [{ autogenerate: { directory: 'picoctf/binary-exploitation' } }] },
          ],
        },
        {
          label: 'OverTheWire',
          collapsed: true,
          items: [
            { label: 'Wargames', link: '/overthewire/' },
            { label: 'Bandit', collapsed: true, items: [{ autogenerate: { directory: 'overthewire/bandit' } }] },
          ],
        },
      ],
    }),
    // After the build, fails it when a decorative character (an arrow, a //, a dot between words)
    // would be read aloud by a screen reader. Read-only. See plugins/ and .claude/rules/spec/css.md, "Decoration says nothing to a screen reader".
    validateDecorativeGlyphs(),
  ],
});
