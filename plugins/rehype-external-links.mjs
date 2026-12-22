// plugins/rehype-external-links.mjs
// Decorates every link in content that leaves idanlab.dev, and fails the build on one whose text could
// hide where it goes. The rules (what is external, the readable form, the attributes, the hidden note,
// the class) live in src/lib/external-links.mjs, which SourceCaption.astro shares for the link in a
// source line (SourceQuote's caption, a callout's source), so the two cannot drift. This file only finds the links and applies them.
//
// EACH EXTERNAL LINK GETS target="_blank", rel="noopener" merged into any rel it already carries, the
// generated class and, last inside the link, a visually hidden " (opens in a new tab)" that site
// search skips. A bare URL (its text is its href, with or without a trailing slash: a GFM autolink,
// or <https://...>) shows its readable form instead of the raw URL, with a <wbr> after each slash and
// its last character in the generated tail span that prose.css paints the new-tab glyph after (the
// module's header says why). ANY OTHER EXTERNAL LINK FAILS THE BUILD, naming the file, the text, the
// href and the form a page allows (.claude/rules/spec/content.md, "Writing a writeup"): a name of the
// author's choosing can disagree with where the link goes, and a host computed from the href cannot.
//
// It also fails on two things only a hand could write: the generated class itself, and a title on an
// external link (Chrome reads a title after the name, as a description, D041).
//
// An <a> written as JSX in MDX is treated like a Markdown link, the way rehype-content-image-loading.mjs
// treats an <img> written either way. Its href must be a literal: a computed one cannot be checked.
//
// Binds to unist-util-visit, a declared dependency the pipeline resolves to one copy
// (.claude/rules/spec/infra.md, "Dependencies and the lockfile"), so this adds nothing to package.json.

import path from 'node:path';
import { visit } from 'unist-util-visit';
import {
  EXTERNAL_CLASS,
  NEW_TAB_TARGET,
  NEW_TAB_TEXT,
  NOTE_CLASS,
  TAIL_CLASS,
  isBareUrl,
  isExternal,
  readableForm,
  relTokens,
  textPieces,
} from '../src/lib/external-links.mjs';

// The forms a page allows, as the failure states them.
const ALLOWED =
  'An external link in content is a bare URL on a reference line, "- Label: https://...", which the ' +
  'build shows as its host and path and opens in a new tab, or a source: of a sentence the page relies ' +
  'on, quoted in a <SourceQuote href="https://...">, or of a callout that says it in the writeup\'s own ' +
  'words, a <SourceLine href="https://..." /> inside it.';

const isJsx = (node) => node.type === 'mdxJsxFlowElement' || node.type === 'mdxJsxTextElement';
const isLink = (node) => (node.type === 'element' && node.tagName === 'a') || (isJsx(node) && node.name === 'a');

/** The text a link's children carry, as a reader sees it. */
const textOf = (node) => (node.type === 'text' ? node.value : (node.children ?? []).map(textOf).join(''));

/** A space-separated attribute value (class, rel) as tokens, from hast's array or JSX's string. */
const tokensOf = (value) =>
  Array.isArray(value) ? value.map(String) : typeof value === 'string' ? value.split(/\s+/).filter(Boolean) : [];

/**
 * A bare URL's new children, as hast (hast nodes may sit inside a JSX element too): its readable form
 * with a <wbr> after each slash, its last character in the tail span, then the hidden note. Each <wbr>
 * is aria-hidden: Chrome reads a bare one as a space in the link's name ("github.com/ artsploit/").
 */
function children(href) {
  const { runs, last } = textPieces(readableForm(href));
  const nodes = [];
  for (const run of runs) {
    nodes.push({ type: 'text', value: run });
    if (run.endsWith('/')) nodes.push({ type: 'element', tagName: 'wbr', properties: { ariaHidden: 'true' }, children: [] });
  }
  nodes.push({ type: 'element', tagName: 'span', properties: { className: [TAIL_CLASS] }, children: [{ type: 'text', value: last }] });
  nodes.push({
    type: 'element',
    tagName: 'span',
    properties: { className: [NOTE_CLASS], dataPagefindIgnore: true },
    children: [{ type: 'text', value: NEW_TAB_TEXT }],
  });
  return nodes;
}

export default function rehypeExternalLinks() {
  return (tree, file) => {
    const where = (node) => {
      const at = file?.path ? path.relative(process.cwd(), file.path).split(path.sep).join('/') : 'unknown file';
      const start = node.position?.start;
      return start ? `${at}:${start.line}:${start.column}` : at;
    };
    const fail = (node, message) => {
      throw new Error(`[external-links] ${message}\n  at ${where(node)}`);
    };

    visit(tree, (node) => {
      if (!isLink(node)) return;

      if (isJsx(node)) {
        const attributes = node.attributes ?? [];
        const named = (name) => attributes.find((a) => a.type === 'mdxJsxAttribute' && a.name === name);
        const href = named('href');
        if (href === undefined) return;
        if (typeof href.value !== 'string' || attributes.some((a) => a.type !== 'mdxJsxAttribute')) {
          fail(node, 'An <a> with a computed href or spread attributes cannot be checked: write its href as a literal.');
        }
        const classAttribute = named('class') ?? named('className');
        if (tokensOf(classAttribute?.value).includes(EXTERNAL_CLASS)) {
          fail(node, `"${EXTERNAL_CLASS}" is generated by the build, never written by hand.`);
        }
        if (!isExternal(href.value)) return;
        check(node, href.value, named('title') !== undefined);
        const set = (name, value) => {
          node.attributes = node.attributes.filter((a) => a.name !== name);
          node.attributes.push({ type: 'mdxJsxAttribute', name, value });
        };
        const classes = [...tokensOf(classAttribute?.value), EXTERNAL_CLASS].join(' ');
        node.attributes = node.attributes.filter((a) => a.name !== 'class' && a.name !== 'className');
        set('class', classes);
        set('target', NEW_TAB_TARGET);
        set('rel', relTokens(tokensOf(named('rel')?.value)).join(' '));
        node.children = children(href.value);
        return;
      }

      const properties = (node.properties ??= {});
      if (tokensOf(properties.className).includes(EXTERNAL_CLASS)) {
        fail(node, `"${EXTERNAL_CLASS}" is generated by the build, never written by hand.`);
      }
      const href = properties.href;
      if (typeof href !== 'string' || !isExternal(href)) return;
      check(node, href, properties.title !== undefined && properties.title !== null);
      properties.className = [...tokensOf(properties.className), EXTERNAL_CLASS];
      properties.target = NEW_TAB_TARGET;
      properties.rel = relTokens(tokensOf(properties.rel));
      node.children = children(href);
    });

    /** Fails the build unless the link is a bare URL with no title. */
    function check(node, href, titled) {
      const text = textOf(node);
      if (!isBareUrl(text, href)) {
        fail(node, `The external link "${text.trim()}" names its destination in words of its own.\n  href: ${href}\n${ALLOWED}`);
      }
      if (titled) fail(node, `The external link ${href} carries a title, which Chrome reads as a description (D041): remove it.`);
    }
  };
}
