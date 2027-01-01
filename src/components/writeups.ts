/**
 * writeups.ts: the writeups as the site lists them, one module for every page that lists them.
 *
 * Each such page reads the content through here, so a landing's cards and counts and home's star map can
 * never disagree: the draft rule, what a writeup is, which entries a platform holds, where each sits on
 * its platform's axis, which is the newest, what a wargame's hub says of its levels, and the card blurb.
 * The platforms themselves are the rows of src/lib/taxonomy.mjs.
 * It imports `astro:content`, so it runs only under Vite; the modules Node also imports stay in src/lib.
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import { AXIS_GROUPS, PLATFORMS, findPlatform, type PlatformRow } from '../lib/taxonomy.mjs';
import { publicationDates } from '../lib/git-history.mjs';

export type Entry = CollectionEntry<'docs'>;
export type AxisKey = 'difficulty' | 'category';
export type Level = 1 | 2 | 3 | 4;

/** A group on an axis, as src/lib/taxonomy.mjs declares it. */
export interface Group {
	slug: string;
	label: string;
	level?: number;
}

/** A writeup's group on its platform's axis (`level` only on difficulty). */
export interface WriteupGroup {
	key: AxisKey;
	slug: string;
	label: string;
	level?: Level;
}

/** A platform's row. A name the table lacks is a typo in a page's props, and fails the build. */
export function metaOf(platform: string): PlatformRow {
	const row = findPlatform(platform);
	if (!row) {
		throw new Error(
			`writeups.ts: unknown platform "${platform}". ` +
				`Expected one of: ${PLATFORMS.map((p) => p.slug).join(', ')} (src/lib/taxonomy.mjs).`
		);
	}
	return row;
}

/**
 * Every docs entry with a route in this build: Starlight's own route filter, copied from its
 * utils/routing. A `draft: true` page has no route in production, so nothing may list it there; in dev it
 * keeps its route and its listing, which hides the break. Re-read it against Starlight's on every upgrade
 * (.claude/rules/spec/infra.md, "Upgrade path").
 */
export const routedDocs = (): Promise<Entry[]> =>
	getCollection('docs', ({ data }) => import.meta.env.MODE !== 'production' || data.draft === false);

/**
 * Whether an entry is a writeup, {platform}/{middle}/{slug}. A landing is {platform} and a wargame's hub
 * {platform}/{wargame}, and a page outside a platform sits at the root: the content loader refuses any
 * other folder.
 */
export const isWriteup = (entry: Entry): boolean => entry.id.split('/').length > 2;

/** The axis a platform groups by, or null where it has none (OverTheWire, whose middle tier is a wargame). */
export const axisOf = (platform: string): AxisKey | null => metaOf(platform).axis;

/** The groups an axis resolves against, in their canonical order. */
export const groupsOf = (axis: AxisKey): Group[] => (AXIS_GROUPS as Record<AxisKey, Group[]>)[axis];

/**
 * The entry's group on its platform's axis, from the DIRECTORY: {platform}/{group}/{slug}. The directory
 * is authoritative, as it is for the sidebar and the injected badge row, so a card, a rail count and home's
 * breakdown can never disagree. Anything else fails the build: there is no fallback tier.
 */
export function groupOf(entry: Entry, platform: string, axis: AxisKey): WriteupGroup {
	const groups = groupsOf(axis);
	const allowed = groups.map((g) => g.slug).join(', ');
	const parts = entry.id.split('/');
	if (parts.length < 3) {
		throw new Error(
			`writeups.ts: "${entry.id}" sits directly under ${platform}/ with no ${axis} directory. ` +
				`Expected ${platform}/<${axis}>/<slug>, where <${axis}> is one of: ${allowed}.`
		);
	}
	const slug = parts[1];
	const found = groups.find((g) => g.slug === slug);
	if (!found) {
		throw new Error(
			`writeups.ts: "${entry.id}" sits under unknown ${axis} directory "${slug}". ` +
				`Expected one of: ${allowed} (src/lib/taxonomy.mjs). There is no fallback tier.`
		);
	}
	return { key: axis, slug: found.slug, label: found.label, level: found.level as Level | undefined };
}

/**
 * Card copy. A PicoCTF description opens "PicoCTF <Title>: ..." because that string is the SEO and Open
 * Graph description, and it stays exactly as authored; a card, which already shows the title, does not
 * repeat it. The prefix is matched as the platform name followed by up to eighty non-colon characters and
 * a colon, NOT as the title itself, because a title can differ from what the description repeats ("EVEN
 * RSA CAN BE BROKEN???" does not match its own description prefix). HackTheBox descriptions never match
 * and pass through.
 */
export function cardDescription(description: string | undefined, platformName: string): string | undefined {
	if (!description) return description;
	const escaped = platformName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
	const prefix = new RegExp(`^${escaped}\\s+[^:]{1,80}:\\s*`, 'i');
	const stripped = description.replace(prefix, '');
	if (stripped === description) return description;
	return capitalized(stripped);
}

const capitalized = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);

/** One slice of a platform's count: a group on its axis, or a wargame and its levels. */
export interface Slice {
	kind: AxisKey | 'wargame';
	slug: string;
	label: string;
	count: number;
	level?: Level;
}

/** A platform as home's star map shows it. `pending` is a platform with no writeups yet, never a 0. */
export interface PlatformSummary {
	slug: string;
	name: string;
	tagline: string;
	href: string;
	total: number;
	/** The unit, singular for one: machines, challenges, levels. */
	unit: string;
	pending: boolean;
	slices: Slice[];
}

/** A writeup as home's lab log lists it: its classification is its group, or the wargame it is a level of. */
export interface LoggedWriteup {
	id: string;
	platform: string;
	platformName: string;
	href: string;
	title: string;
	description?: string;
	/** When it went live: the commit that first added it (src/lib/git-history.mjs), HEAD's if none yet. */
	commit: string;
	/** That commit's time, which orders. */
	time: number;
	/** That commit's calendar day, YYYY-MM-DD, in the offset it was committed in, which gives the month. */
	date: string;
	/** Not committed yet (a local build only): counts as newest. */
	uncommitted: boolean;
	group: Omit<Slice, 'count'>;
}

/**
 * The newest writeups across every platform, newest first, by the commit that first added each (D186);
 * writeups that arrived in one commit go in title order, and one not committed yet counts as newest, under
 * HEAD's date, so two builds of one tree give one page. A writeup is every entry under a platform with an
 * axis, and every page of an OverTheWire wargame but its hub, the entries the landings and home's star map
 * count. The description is the card blurb, prefix and all stripped as on a landing card.
 */
export async function newestWriteups(count: number): Promise<LoggedWriteup[]> {
	const all = await routedDocs();
	const { head, byPath } = publicationDates();
	const hubTitle = new Map(all.filter((e) => e.id.split('/').length === 2).map((e) => [e.id, e.data.title]));
	const rows: LoggedWriteup[] = [];
	for (const { slug: platform, name, axis } of PLATFORMS) {
		for (const e of all.filter((x) => x.id.startsWith(`${platform}/`))) {
			let group: Omit<Slice, 'count'>;
			if (axis !== null) {
				const g = groupOf(e, platform, axis);
				group = { kind: axis, slug: g.slug, label: g.label, level: g.level };
			} else {
				if (!isWriteup(e)) continue; // a wargame's hub
				const wargame = e.id.split('/')[1];
				group = { kind: 'wargame', slug: wargame, label: hubTitle.get(`${platform}/${wargame}`) ?? wargame };
			}
			// The history keys a file by its path from the repository's root, as entry.filePath gives it.
			if (!e.filePath) throw new Error(`writeups.ts: "${e.id}" has no file path to find in the history.`);
			const stamp = byPath.get(e.filePath);
			rows.push({
				id: e.id,
				platform,
				platformName: name,
				href: `/${e.id.toLowerCase()}/`,
				title: e.data.title,
				description: cardDescription(e.data.description, name),
				commit: (stamp ?? head).commit,
				time: (stamp ?? head).time,
				date: (stamp ?? head).date,
				uncommitted: !stamp,
				group,
			});
		}
	}
	// The history holds writeups and none of these is among them: a path that never matches, not a lab
	// full of new work.
	const historyHasDocs = [...byPath.keys()].some((p) => p.startsWith('src/content/docs/'));
	if (historyHasDocs && rows.length > 0 && rows.every((r) => r.uncommitted)) {
		throw new Error(
			`writeups.ts: no writeup's path is in the git history (the first is "${rows[0].id}"), so the paths ` +
				"and the history's keys differ: both must run from the repository's root, with forward slashes."
		);
	}
	rows.sort(
		(a, b) =>
			Number(b.uncommitted) - Number(a.uncommitted) || b.time - a.time || a.title.localeCompare(b.title, 'en')
	);
	return rows.slice(0, count);
}

/**
 * Each platform's count and breakdown, as its landing lists the same entries: on a platform with an axis,
 * every entry under it, sliced by group in canonical order; on OverTheWire, which lists wargames, every
 * page of its wargames but the hubs, sliced by wargame in its landing's order (by title).
 */
export async function platformSummaries(): Promise<PlatformSummary[]> {
	const all = await routedDocs();
	return PLATFORMS.map(({ slug: platform, name, axis, tagline, unit }): PlatformSummary => {
		const entries = all.filter((e) => e.id.startsWith(`${platform}/`));
		let slices: Slice[];
		if (axis !== null) {
			const counts = new Map<string, number>();
			for (const e of entries) {
				const g = groupOf(e, platform, axis);
				counts.set(g.slug, (counts.get(g.slug) ?? 0) + 1);
			}
			slices = groupsOf(axis)
				.filter((g) => counts.has(g.slug))
				.map((g): Slice => ({ kind: axis, slug: g.slug, label: g.label, count: counts.get(g.slug) ?? 0, level: g.level as Level | undefined }));
		} else {
			slices = entries
				.filter((e) => e.id.split('/').length === 2)
				.sort((a, b) => a.data.title.localeCompare(b.data.title))
				.map((hub): Slice => ({
					kind: 'wargame',
					slug: hub.id.split('/')[1],
					label: hub.data.title,
					count: entries.filter((e) => e.id.startsWith(`${hub.id}/`)).length,
				}))
				.filter((s) => s.count > 0);
		}
		const total = slices.reduce((n, s) => n + s.count, 0);
		return {
			slug: platform,
			name,
			tagline,
			href: `/${platform}/`,
			total,
			unit: total === 1 ? unit[0] : unit[1],
			pending: total === 0,
			slices,
		};
	});
}

/** A stretch of a wargame's levels: what its hub calls it, the numbers it runs between, its first level's page. */
export interface Stretch {
	title: string;
	href: string;
	from: number;
	to: number;
	description: string;
}

/** A wargame as its platform's landing lists it. */
export interface Wargame {
	id: string;
	href: string;
	title: string;
	description?: string;
	/** How many of its levels have a page. */
	levels: number;
	stretches: Stretch[];
}

/**
 * A wargame's stretches, read from the cards its own hub shows them on, so each is written in one place:
 * <LinkCard title="Files and the shell" href="/overthewire/bandit/0-1/" description="Levels 0 to 4: ..." />.
 * A hub that names none, or writes one any other way, fails the build: nothing else would say that the
 * landing had lost a stretch.
 */
function stretchesOf(hub: Entry, pages: ReadonlySet<string>): Stretch[] {
	const refuse = (what: string): never => {
		throw new Error(
			`writeups.ts: ${hub.filePath ?? hub.id} ${what}. The landing takes a wargame's stretches from its hub, ` +
				`each from a card written <LinkCard title="Files and the shell" href="/${hub.id}/0-1/" ` +
				`description="Levels 0 to 4: reading files, hidden files" />.`
		);
	};
	const source = (hub.body ?? '').replace(/\{\/\*[\s\S]*?\*\/\}/g, ''); // a card in a comment is no card
	const cards = [...source.matchAll(/<LinkCard((?:\s+[\w-]+=(?:"[^"]*"|'[^']*'))*)\s*\/>/g)].map((m) => m[1]);
	if (cards.length === 0) refuse('names no stretch of its levels');
	if (cards.length !== source.split(/<LinkCard\b/).length - 1) refuse('has a LinkCard with more than plain text in it');
	return cards.map((card): Stretch => {
		const written = new Map(
			[...card.matchAll(/([\w-]+)=(?:"([^"]*)"|'([^']*)')/g)].map((m): [string, string] => [m[1], m[2] ?? m[3] ?? ''])
		);
		const title = written.get('title') ?? '';
		const href = written.get('href') ?? '';
		const described = written.get('description') ?? '';
		const [, from = '', to = '', words = ''] = /^Levels (\d+) to (\d+): (\S.*)$/.exec(described) ?? [];
		if (!title || !words || Number(from) > Number(to)) refuse(`has a card ("${title || described}") without a title or its levels`);
		if (/&#?\w+;/.test(title + words)) refuse(`writes a character as a code in "${title}": type the character itself`);
		if (!pages.has(href)) refuse(`sends "${title}" to ${href || 'no page'}, which this build does not have`);
		return {
			title,
			href,
			from: Number(from),
			to: Number(to),
			description: capitalized(words) + (/[.!?]$/.test(words) ? '' : '.'),
		};
	});
}

/** A platform's wargames, by title. Their levels are counted here and listed only in the sidebar. */
export async function wargamesOn(platform: string): Promise<Wargame[]> {
	const all = await routedDocs();
	const pages = new Set(all.map((e) => `/${e.id.toLowerCase()}/`));
	return all
		.filter((e) => e.id.startsWith(`${platform}/`) && !isWriteup(e))
		.sort((a, b) => a.data.title.localeCompare(b.data.title))
		.map((hub): Wargame => ({
			id: hub.id,
			href: `/${hub.id.toLowerCase()}/`,
			title: hub.data.title,
			description: cardDescription(hub.data.description, metaOf(platform).name),
			levels: all.filter((e) => e.id.startsWith(`${hub.id}/`)).length,
			stretches: stretchesOf(hub, pages),
		}));
}
