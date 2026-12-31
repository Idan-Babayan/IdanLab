// src/lib/external-links.mjs
// The rules for a link that leaves idanlab.dev. One module for every caller, so none can drift:
// plugins/rehype-external-links.mjs runs them over every page's tree, and a component that writes such a
// link itself builds it from them (SourceCaption.astro's source line, NotFound.astro's button). All end in
// the same markup: the same attributes, class and hidden text.
//
// WHAT AN EXTERNAL LINK GETS. It opens in a new tab and says so: to the eye through a glyph that
// prose.css paints from the generated class ("Prose links"), to a screen reader through visually hidden
// text at the end of the link, which site search skips. rel="noopener", never "noreferrer":
// public/_headers already sends Referrer-Policy: strict-origin-when-cross-origin, so the destination
// learns the origin alone, and noreferrer would override that policy. No title attribute: Chrome reads
// a title after the name, as a description (D041).
//
// WHAT IT SHOWS. A host computed from the href cannot disagree with where the link goes, so a bare URL
// shows its readable form, computed here: the host, then a decoded prefix of the path. Nothing is
// invented and nothing reordered. What goes is the scheme, a leading www., the query, the fragment, a
// trailing slash and any trailing UUID segments (the id a forum appends after a readable slug).
//
// HOW IT WRAPS (textPieces). Chrome gives a slash no break opportunity, and Starlight's prose wraps
// with overflow-wrap: anywhere, so a path longer than the line broke wherever it ran out of room, in
// the middle of a word, and that emergency break ignores a no-break space, so it could strand the
// glyph alone on the next line. So a <wbr> follows every slash, which breaks a path between its
// segments and adds no character (aria-hidden, or Chrome reads it as a space in the link's name), and
// the link's last character sits in TAIL_CLASS, a nowrap span that prose.css paints the glyph after:
// no break of any kind separates the two, and the span is one character and the glyph wide, so it
// never overflows.
//
// CONSUMED BY BOTH NODE AND VITE, like src/lib/chip-units.mjs: the plugin loads this at config time in
// plain Node, and the components import it through Vite. It imports nothing.

/** The class every external link carries, and the one on its last character, which carries the
 * glyph. Both generated here, never hand-authored. */
export const EXTERNAL_CLASS = 'ext-link';
export const TAIL_CLASS = 'ext-tail';

/** Where an external link opens, and the rel token it always carries. */
export const NEW_TAB_TARGET = '_blank';
export const NEW_TAB_REL = 'noopener';

/** What a screen reader hears after the link's own words, from a span hidden with NOTE_CLASS. */
export const NEW_TAB_TEXT = ' (opens in a new tab)';
export const NOTE_CLASS = 'sr-only';

// The site's own hosts: a link to either stays in the tab. A relative href resolves to the site.
const SITE = 'https://idanlab.dev/';
const SITE_HOSTS = new Set(['idanlab.dev', 'www.idanlab.dev']);

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** @param {string} href @returns {URL | null} where the href leads from a page of the site */
function resolve(href) {
  try {
    return new URL(href, SITE);
  } catch {
    return null;
  }
}

/**
 * Whether a link leaves the site: http or https, to a host that is not the site's. A protocol-relative
 * href (//host) leaves it too.
 * @param {string} href
 * @returns {boolean}
 */
export function isExternal(href) {
  const url = resolve(href);
  return url !== null && (url.protocol === 'https:' || url.protocol === 'http:') && !SITE_HOSTS.has(url.hostname);
}

/**
 * The host a link leads to, as it is shown: the hostname without a leading www., with the port when
 * the URL names one. An internationalized host stays in its ASCII (punycode) form, the exact host.
 * @param {string} href
 * @returns {string}
 */
export function hostOf(href) {
  const url = resolve(href);
  if (url === null) return '';
  return url.hostname.replace(/^www\./, '') + (url.port ? `:${url.port}` : '');
}

/**
 * A path segment, percent-escapes decoded, unless decoding fails or would put a separator, a space or
 * a control character into it: then it stays as written.
 * @param {string} segment
 * @returns {string}
 */
function decodeSegment(segment) {
  let decoded;
  try {
    decoded = decodeURIComponent(segment);
  } catch {
    return segment;
  }
  return /[/?#\s\p{Cc}]/u.test(decoded) ? segment : decoded;
}

/**
 * A URL's readable form: its host (hostOf), then its path, decoded, without a trailing slash or
 * trailing UUID segments. The scheme, query and fragment never show.
 * @param {string} href
 * @returns {string}
 */
export function readableForm(href) {
  const url = resolve(href);
  if (url === null) return href;
  const segments = url.pathname.split('/').slice(1).map(decodeSegment);
  while (segments.length > 0 && (segments[segments.length - 1] === '' || UUID.test(segments[segments.length - 1]))) {
    segments.pop();
  }
  return [hostOf(href), ...segments].join('/');
}

/**
 * Whether a link's text is its own URL: the text equals the href, with or without a trailing slash,
 * as a GFM autolink (a bare URL) and an <https://...> autolink write it. Only such a link may leave the
 * site from a page of content: any other name could hide where it goes.
 * @param {string} text
 * @param {string} href
 * @returns {boolean}
 */
export function isBareUrl(text, href) {
  const strip = (/** @type {string} */ s) => s.trim().replace(/\/$/, '');
  return strip(text) !== '' && strip(text) === strip(href);
}

/**
 * A link's visible text in the pieces it renders as: the text before its last character, cut after
 * each slash into runs (a <wbr> follows every run that ends in a slash), and the last character (a
 * grapheme, so a combining mark stays with its letter), which goes in TAIL_CLASS.
 * @param {string} text
 * @returns {{ runs: string[], last: string }}
 */
export function textPieces(text) {
  const graphemes = [...new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(text)].map((g) => g.segment);
  const last = graphemes.pop() ?? '';
  const runs = graphemes.join('').split(/(?<=\/)/).filter((run) => run !== '');
  return { runs, last };
}

/**
 * The rel tokens an external link ends with: the author's, without `opener`, and NEW_TAB_REL.
 * @param {string[]} tokens
 * @returns {string[]}
 */
export function relTokens(tokens) {
  const kept = tokens.filter((t) => t !== '' && t.toLowerCase() !== 'opener');
  return kept.some((t) => t.toLowerCase() === NEW_TAB_REL) ? kept : [...kept, NEW_TAB_REL];
}
