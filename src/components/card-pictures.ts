/**
 * card-pictures.ts: the picture a landing's card hangs on its wall, found for each writeup at build time,
 * so a new writeup brings its own and its platform's page is never edited
 * (.claude/rules/spec/landings.md, "The picture on a card").
 *
 * What a platform hangs is its row's `picture` in src/lib/taxonomy.mjs: a machine's first screenshot, or a
 * challenge's sticker, `sticker.svg` in the writeup's own image folder. OverTheWire hangs level numbers,
 * which its hubs give (writeups.ts). A writeup with no picture wears the plain flag in its group's hue, and
 * the build log names it: a picture is never a reason for a build to fail.
 */
import { getImage } from 'astro:assets';
import path from 'node:path';
import type { ImageMetadata } from 'astro';
import { screenshotCrop, type Crop } from '../lib/screenshot-crop.mjs';
import FLAG from '../assets/flag.svg?raw';
import { metaOf, type Entry } from './writeups';

/** A whole screenshot at the card's size, and the part of it the card shows, in the file's own pixels. */
export interface Screenshot {
	kind: 'screenshot';
	src: string;
	srcset: string;
	/** The file's own size, which `crop` is measured in. */
	width: number;
	height: number;
	crop: Crop;
}
/** A drawing on the 120 by 120 square, as the markup inside its <svg>. */
export interface Sticker {
	kind: 'sticker';
	drawing: string;
}
export interface Levels {
	kind: 'levels';
	from: number;
	to: number;
}
export type CardPicture = Screenshot | Sticker | Levels;

// How wide the picture is on a card in the landing's widest common layout, in CSS pixels. A screenshot is
// served whole, at the size that makes the part the card shows this wide, and at twice it.
const CARD_WIDTH = 321;

const SCREENSHOTS = import.meta.glob<{ default: ImageMetadata }>('/src/assets/*/*/*/*.{png,jpg,jpeg,webp,avif}');
const STICKERS = import.meta.glob<string>('/src/assets/*/*/*/sticker.svg', { query: '?raw', import: 'default' });

/** The writeup's file from the repository's root, src/content/docs/<platform>/<middle>/<slug>.mdx. */
function fileOf(entry: Entry): string {
	if (!entry.filePath) throw new Error(`card-pictures.ts: "${entry.id}" has no file path to find its pictures by.`);
	return entry.filePath;
}

/** The first image the writeup shows that is a screenshot (any raster file in its image tree). */
async function screenshotOf(entry: Entry): Promise<Screenshot | undefined> {
	const source = (entry.body ?? '').replace(/\{\/\*[\s\S]*?\*\/\}/g, ''); // a picture in a comment is not shown
	for (const [, target] of source.matchAll(/\]\(\s*((?:\.\.\/)+assets\/[^)\s]+)/g)) {
		const file = path.posix.join(path.posix.dirname(fileOf(entry)), target);
		const load = SCREENSHOTS[`/${file}`];
		if (!load) continue;
		const { default: image } = await load();
		const crop = await screenshotCrop(file);
		const sized = (density: number) =>
			getImage({ src: image, width: Math.min(image.width, Math.round((density * CARD_WIDTH * image.width) / crop.width)) });
		const [one, two] = await Promise.all([sized(1), sized(2)]);
		return {
			kind: 'screenshot',
			src: one.src,
			srcset: `${one.src} 1x, ${two.src} 2x`,
			width: image.width,
			height: image.height,
			crop,
		};
	}
	return undefined;
}

/**
 * The markup inside a drawing's <svg>, which the card draws twice, the second time as the sticker's paper
 * edge. Every drawing shares one square, or its edge and its size on the card would be its own, and carries
 * no id, because the page inlines every drawing on it.
 */
function drawingIn(svg: string, file: string): string {
	const [, attributes, drawing] = /<svg\b([^>]*)>([\s\S]*)<\/svg>\s*$/.exec(svg) ?? [];
	if (!drawing || !/\bviewBox="0 0 120 120"/.test(attributes) || /\sid=/.test(drawing)) {
		throw new Error(
			`card-pictures.ts: ${file} is no sticker. A sticker is an <svg viewBox="0 0 120 120"> with no id in it ` +
				'(.claude/rules/spec/landings.md, "Stickers").'
		);
	}
	return drawing;
}

const stickerFile = (entry: Entry): string => fileOf(entry).replace(/^src\/content\/docs\/(.+)\.mdx$/, 'src/assets/$1/sticker.svg');

async function stickerOf(entry: Entry): Promise<Sticker | undefined> {
	const file = stickerFile(entry);
	const load = STICKERS[`/${file}`];
	return load && { kind: 'sticker', drawing: drawingIn(await load(), file) };
}

/** What a writeup's card hangs. */
export async function pictureOf(entry: Entry, platform: string): Promise<CardPicture> {
	const hangsSticker = metaOf(platform).picture === 'sticker';
	const picture = hangsSticker ? await stickerOf(entry) : await screenshotOf(entry);
	if (picture) return picture;
	const missing = hangsSticker ? `there is no ${stickerFile(entry)}` : 'it shows no screenshot';
	console.warn(`[landings] ${fileOf(entry)} has no picture (${missing}), so its card wears the plain flag.`);
	return { kind: 'sticker', drawing: drawingIn(FLAG, 'src/assets/flag.svg') };
}
