// src/lib/taxonomy.mjs
// The platforms, and what a writeup's MIDDLE directory means on each, in one dependency-free module.
//
// A writeup lives at src/content/docs/<platform>/<middle>/<slug>.mdx. PLATFORMS is the one list of the
// platforms: the content loader, the plugins, the sidebar and the components read it, and none keeps a
// list of its own. The loader fails the build on a page in any other folder (src/content.config.ts). What
// cannot read it, the CSS hues, home's star and the social card's alt text, one search finds
// (.claude/rules/spec/content.md, "Taxonomy: where a writeup lives").
//
// The middle directory means something different per platform, its AXIS: a DIFFICULTY tier on HackTheBox
// and VulnHub, a picoCTF CATEGORY on PicoCTF. OverTheWire has none: its middle directory is a wargame, a
// name and not a taxonomy, and its landing renders in wargames mode. There is no fallback on purpose: a
// middle directory outside its platform's groups is a content error and fails the build, naming the
// allowed values.
//
// CONSUMED BY BOTH NODE AND VITE. astro.config.mjs and the plugins import this at config load (plain
// Node, outside Vite's pipeline) and the components import it through Vite, so this file imports
// NOTHING: no Vite-only "?url" or "?raw" assets, no TypeScript, no other module. That constraint is the
// reason the badge marks stay in src/components/badges/icons.ts, keyed by a platform's name.

/**
 * @typedef {object} PlatformRow
 * @property {string} slug its directory, its URL, and the end of its .pf-<slug> and .p-<slug> classes
 * @property {string} name
 * @property {'difficulty' | 'category' | null} axis what its middle directory means; null, a wargame
 * @property {string} holds what its landing lists, in the page's own words: the landing's sidebar entry
 * @property {[string, string]} unit what one writeup is called where home and About count them, singular then plural
 * @property {'screenshot' | 'sticker' | 'levels'} picture what hangs on a writeup's card: its first screenshot, its sticker, or its level numbers
 * @property {string} tagline one line
 * @property {string} icon its mark in public/icons/, on its landing and on About
 * @property {string} chip its chip's class on the badge row
 */

/**
 * The platforms in the site's order, hardest to easiest: the sidebar's, and home's and About's, which
 * list a platform with no writeups after the rest.
 * @type {PlatformRow[]}
 */
export const PLATFORMS = [
  {
    slug: 'hackthebox',
    name: 'HackTheBox',
    axis: 'difficulty',
    holds: 'Machines',
    unit: ['machine', 'machines'],
    picture: 'screenshot',
    tagline: 'Retired machines, owned and documented.',
    icon: '/icons/htb.svg',
    chip: 'pf-htb',
  },
  {
    slug: 'vulnhub',
    name: 'VulnHub',
    axis: 'difficulty',
    holds: 'VMs',
    unit: ['machine', 'machines'],
    picture: 'screenshot',
    tagline: 'Vulnerable VMs, pulled apart in my home lab.',
    icon: '/icons/vulnhub.svg',
    chip: 'pf-vh',
  },
  {
    slug: 'picoctf',
    name: 'PicoCTF',
    axis: 'category',
    holds: 'Challenges',
    unit: ['challenge', 'challenges'],
    picture: 'sticker',
    tagline: 'Where I built my CTF fundamentals.',
    icon: '/icons/picoctf.svg',
    chip: 'pf-pico',
  },
  {
    slug: 'overthewire',
    name: 'OverTheWire',
    axis: null,
    holds: 'Wargames',
    unit: ['level', 'levels'],
    picture: 'levels',
    tagline: 'Wargames that taught me Linux the hard way.',
    icon: '/icons/overthewire.svg',
    chip: 'pf-otw',
  },
];

/** A platform's row by its directory name, or undefined for a folder that is no platform. @param {string | undefined} slug */
export const findPlatform = (slug) => PLATFORMS.find((p) => p.slug === slug);

// Ordinal. The level feeds the difficulty pips (filled count = level) and is the same 1 to 4 that
// src/components/badges/icons.ts records as difficultyLevel for the frontmatter enum.
export const DIFFICULTY_TIERS = [
  { slug: 'easy', label: 'Easy', level: 1 },
  { slug: 'medium', label: 'Medium', level: 2 },
  { slug: 'hard', label: 'Hard', level: 3 },
  { slug: 'insane', label: 'Insane', level: 4 },
];

// Nominal. Every official picoCTF category, in the platform's own order (the sidebar order), listed
// whether or not it holds a writeup, so a category's first one groups, filters and colours with no code
// change.
export const PICO_CATEGORIES = [
  { slug: 'general-skills', label: 'General Skills' },
  { slug: 'cryptography', label: 'Cryptography' },
  { slug: 'web-exploitation', label: 'Web Exploitation' },
  { slug: 'forensics', label: 'Forensics' },
  { slug: 'reverse-engineering', label: 'Reverse Engineering' },
  { slug: 'binary-exploitation', label: 'Binary Exploitation' },
];

// The registry an axis resolves against.
export const AXIS_GROUPS = {
  difficulty: DIFFICULTY_TIERS,
  category: PICO_CATEGORIES,
};

// Lookup helper shared by the components and the injector. Returns the group record or undefined.
export function findGroup(axis, slug) {
  const groups = AXIS_GROUPS[axis];
  if (!groups) return undefined;
  return groups.find((g) => g.slug === slug);
}
