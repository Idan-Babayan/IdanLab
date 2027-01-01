// src/lib/screenshot-crop.mjs
// Where a landing card cuts a writeup's screenshot, worked out from the pixels at build time, so a new
// writeup's picture needs no one to frame it (.claude/rules/spec/landings.md, "The picture on a card").
//
// A whole screenshot is unreadable at a card's size, and most of it is a browser's own bar and empty
// margins. So the box starts as a window a quarter closer than the whole, aimed low to leave that bar
// outside, then gives up the empty margins inside it, up to three times over, because a white page can
// hold a photo with black bars of its own. What is left is centred and widened to the card's shape. A
// subject that runs past the window's side is looked at again across the whole width.
//
// The card shows the box and nothing else of the image (WallCard.astro), so nothing here writes a
// picture: this only measures one. Every number is in the file's own pixels. `sharp` is the repository's
// direct dependency and the only import, and this runs in Node alone, never in a browser.
import sharp from 'sharp';

/**
 * @typedef {object} Crop
 * @property {number} x
 * @property {number} y
 * @property {number} width
 * @property {number} height
 */
/** @typedef {[number, number, number, number]} Edges left, top, right, bottom */
/** @typedef {{ data: Uint8Array, width: number, height: number }} Pixels RGB, three bytes a pixel */

// The card's picture, width over height, in the landing's widest common layout.
const SHAPE = 321 / 165;
// Two pixels this close, per channel, are one colour.
const SAME = 26;

// A half rounds to the even number beside it, so a box never leans one way along a row of them.
/** @param {number} n */
const round = (n) => (n - Math.floor(n) === 0.5 ? 2 * Math.round(n / 2) : Math.round(n));

/**
 * The box inside an area's empty margin, in pixels from the area's corner, or null when its four corners
 * differ and there is no margin to speak of.
 * @param {Pixels} image @param {Edges} area whole pixels @returns {Edges | null}
 */
function content({ data, width }, [left, top, right, bottom]) {
	/** @param {number} x @param {number} y */
	const at = (x, y) => (y * width + x) * 3;
	const ground = at(left + 2, top + 2);
	const corners = [at(right - 3, top + 2), at(left + 2, bottom - 3), at(right - 3, bottom - 3)];
	if (corners.some((c) => [0, 1, 2].some((k) => Math.abs(data[c + k] - data[ground + k]) > SAME))) return null;
	let [x0, y0, x1, y1] = [right, bottom, left - 1, top - 1];
	for (let y = top; y < bottom; y++) {
		for (let x = left; x < right; x++) {
			const p = at(x, y);
			// How far this pixel stands off the ground, as one grey (ITU-R 601, in 16 bits).
			const off =
				(Math.abs(data[p] - data[ground]) * 19595 +
					Math.abs(data[p + 1] - data[ground + 1]) * 38470 +
					Math.abs(data[p + 2] - data[ground + 2]) * 7471 +
					0x8000) >>
				16;
			if (off <= SAME) continue;
			if (x < x0) x0 = x;
			if (x > x1) x1 = x;
			if (y < y0) y0 = y;
			if (y > y1) y1 = y;
		}
	}
	return x1 < x0 ? null : [x0 - left, y0 - top, x1 + 1 - left, y1 + 1 - top];
}

/** @param {Pixels} image @param {number} [side] the share of the width left out on each side @returns {Crop} */
function cropBox(image, side = 0.1) {
	const { width: w, height: h } = image;
	const [left, top, right, bottom] = [w * side, h * 0.176, w * (1 - side), h * 0.976];
	const [across, down] = [right - left, bottom - top];
	/** @type {Edges} */
	let box = [left, top, right, bottom];
	let trims = 0;
	while (trims < 3) {
		const area = /** @type {Edges} */ (box.map(round));
		const inner = content(image, area);
		if (!inner || (inner[2] - inner[0]) * (inner[3] - inner[1]) > 0.93 * (area[2] - area[0]) * (area[3] - area[1])) break;
		box = [box[0] + inner[0], box[1] + inner[1], box[0] + inner[2], box[1] + inner[3]];
		trims++;
		if (box[2] - box[0] < 0.3 * across || box[3] - box[1] < 0.3 * down) break;
	}
	if (trims > 0 && side > 0.02 && (box[0] < left + 3 || box[2] > right - 3)) return cropBox(image, 0.01);

	const [bw, bh] = [box[2] - box[0], box[3] - box[1]];
	const shape = bw / bh;
	let [nw, nh] = [0, 0];
	if (trims > 0 && shape / SHAPE > 0.84 && shape / SHAPE < 1.19) {
		// A photo already close to the card's shape fills it.
		[nw, nh] = shape > SHAPE ? [bh * SHAPE, bh] : [bw, bw / SHAPE];
	} else {
		// Anything else keeps some air, and never less than half the window.
		const air = trims > 0 ? 1.14 : 1;
		[nw, nh] = shape > SHAPE ? [bw * air, (bw * air) / SHAPE] : [bh * air * SHAPE, bh * air];
		let k = Math.max(1, (0.5 * across) / nw);
		k *= Math.min(1, across / (nw * k), down / (nh * k));
		[nw, nh] = [nw * k, nh * k];
	}
	const x = Math.min(Math.max((box[0] + box[2]) / 2 - nw / 2, left), right - nw);
	const y = Math.min(Math.max((box[1] + box[3]) / 2 - nh / 2, top), bottom - nh);
	return { x: round(x), y: round(y), width: round(x + nw) - round(x), height: round(y + nh) - round(y) };
}

/**
 * The part of a screenshot a card shows.
 * @param {string} file @returns {Promise<Crop>}
 */
export async function screenshotCrop(file) {
	const { data, info } = await sharp(file)
		.flatten({ background: '#ffffff' })
		.toColourspace('srgb')
		.raw()
		.toBuffer({ resolveWithObject: true });
	if (info.channels !== 3) throw new Error(`screenshot-crop.mjs: ${file} reads as ${info.channels} channels, not three.`);
	return cropBox({ data, width: info.width, height: info.height });
}
