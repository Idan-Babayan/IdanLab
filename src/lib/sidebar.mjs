// src/lib/sidebar.mjs
// The sidebar's platform groups, read from the platform table and the content when astro.config.mjs
// loads, so a folder's first writeup reaches the sidebar with no edit anywhere.
//
// A PLATFORM OPENS ON ITS LANDING, then lists the groups its content earns: never one autogenerate over
// its whole directory, which would list the landing as a second entry of the platform's name and label
// each group with its raw directory name ("binary-exploitation"). The landing's entry names what the
// platform holds (`holds`), never the platform itself, which the group heading above already does. Every
// label is distinct because each is also the pager's link text, where no heading sits above it. The
// entry is a slug, not a link, so a platform with no landing fails the build.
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
import { AXIS_GROUPS, PLATFORMS } from './taxonomy.mjs';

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
 * The groups after a platform's landing, one per tier, category or wargame folder that holds a published
 * writeup.
 * @param {import('./taxonomy.mjs').PlatformRow} platform
 */
const writeupGroups = ({ slug, axis }) => {
  const root = path.join(DOCS, slug);
  if (axis !== null) {
    return AXIS_GROUPS[axis]
      .filter((group) => holdsWriteup(path.join(root, group.slug)))
      .map((group) => groupOver(group.label, `${slug}/${group.slug}`));
  }
  if (!fs.existsSync(root)) return [];
  return fs
    .readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && holdsWriteup(path.join(root, entry.name)))
    .map((entry) => {
      const { title } = frontmatterOf(path.join(root, entry.name, 'index.mdx'));
      if (typeof title !== 'string') {
        throw new Error(
          `sidebar: src/content/docs/${slug}/${entry.name}/ holds a published level but no index.mdx with a ` +
            'title, which names the wargame in the sidebar and lists it on the landing. Write its hub.'
        );
      }
      return groupOver(title, `${slug}/${entry.name}`);
    })
    .sort((a, b) => a.label.localeCompare(b.label));
};

/** Every platform's sidebar group, in the table's order. */
export const platformGroups = () =>
  PLATFORMS.map((platform) => ({
    label: platform.name,
    collapsed: true,
    items: [{ label: platform.holds, slug: platform.slug }, ...writeupGroups(platform)],
  }));
