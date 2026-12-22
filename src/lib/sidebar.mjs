// src/lib/sidebar.mjs
// The sidebar's tier, category and wargame groups, read from the content when astro.config.mjs loads, so
// a folder's first writeup reaches the sidebar with no edit anywhere.
//
// ONE GROUP PER FOLDER THAT HOLDS A PUBLISHED WRITEUP. Starlight does not fail on an
// autogenerate.directory with no pages, or one that does not exist: it renders the group as an empty
// toggle on a green build. So a folder gets its group once a writeup in it is published, and a folder
// with only drafts gets none, in `astro dev` as in a build.
//
// THE LABELS AND THE ORDER are the taxonomy's (src/lib/taxonomy.mjs) on a platform with an axis. No
// table lists the wargames, so a wargame wears its hub's title, and they sort by it, as on their landing.
//
// Plain Node: only astro.config.mjs loads this, once, before the content sync, so in `astro dev` a new
// group shows after a restart. The frontmatter parser is the one the content sync uses.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseFrontmatter } from '@astrojs/markdown-remark';
import { AXIS_GROUPS, PLATFORM_AXIS } from './taxonomy.mjs';

const DOCS = fileURLToPath(new URL('../content/docs/', import.meta.url));

/**
 * A page's frontmatter, empty when the file is missing or does not parse. The content sync runs next and
 * fails the build on a file it cannot parse, naming it.
 * @param {string} file
 * @returns {Record<string, unknown>}
 */
const frontmatterOf = (file) => {
  try {
    return parseFrontmatter(fs.readFileSync(file, 'utf8')).frontmatter;
  } catch {
    return {};
  }
};

/**
 * Whether a folder holds a published writeup: an .mdx page that is no index, no draft and not one the
 * docs loader skips (a name that starts with "_").
 * @param {string} dir
 */
const holdsWriteup = (dir) =>
  fs.existsSync(dir) &&
  fs.readdirSync(dir, { recursive: true, encoding: 'utf8' }).some((file) => {
    const name = path.basename(file);
    if (!name.endsWith('.mdx') || name === 'index.mdx' || name.startsWith('_')) return false;
    return frontmatterOf(path.join(dir, file)).draft !== true;
  });

/** @param {string} label @param {string} directory */
const groupOver = (label, directory) => ({ label, collapsed: true, items: [{ autogenerate: { directory } }] });

/**
 * A platform's sidebar groups, one per tier, category or wargame folder that holds a published writeup.
 * @param {string} platform the platform's directory name
 */
export function writeupGroups(platform) {
  const root = path.join(DOCS, platform);
  const axis = PLATFORM_AXIS[platform];
  if (axis) {
    return AXIS_GROUPS[axis]
      .filter((group) => holdsWriteup(path.join(root, group.slug)))
      .map((group) => groupOver(group.label, `${platform}/${group.slug}`));
  }
  return fs
    .readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && holdsWriteup(path.join(root, entry.name)))
    .map((entry) => {
      const { title } = frontmatterOf(path.join(root, entry.name, 'index.mdx'));
      if (typeof title !== 'string') {
        throw new Error(
          `sidebar: src/content/docs/${platform}/${entry.name}/ holds a published level but no index.mdx with a ` +
            'title, which names the wargame in the sidebar and lists it on the landing. Write its hub.'
        );
      }
      return groupOver(title, `${platform}/${entry.name}`);
    })
    .sort((a, b) => a.label.localeCompare(b.label));
}
