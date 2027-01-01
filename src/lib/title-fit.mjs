// src/lib/title-fit.mjs
// How wide a title is in its own display face, in em, added up by the build from the face's letter widths.
// A style divides the title's column by that number, so a title shrinks only as far as it needs to and never
// breaks inside a word, with no script and nothing moving after the first paint (D232;
// .claude/rules/spec/design.md, "Prose and chrome type"). The page's title reads Syne 800
// (overrides/PageTitle.astro), and so does a landing's name (PlatformIndex.astro); a landing's cards read
// Syne 700 (WallCard.astro). A new one needs nothing.
//
// The sum leaves out letter-spacing and kerning. Both only make a word narrower here.

// The widths in thousandths of an em, for printable ASCII in code order, space to ~. Read in headless Chrome
// from the weight's file in public/fonts/, each character alone at 1000px with letter-spacing 0 and
// font-kerning none. Firefox and WebKit read the same. A new file means reading its table again.
/** @type {readonly number[]} */
export const SYNE_700 = [
  241, 305, 414, 909, 559, 948, 779, 230, 336, 336, 503, 560, 231, 494, 271, 481, //   ! " # $ % & ' ( ) * + , - . /
  738, 390, 624, 641, 711, 685, 689, 643, 675, 697, 299, 273, 532, 586, 538, 626, // 0 to 9, : ; < = > ?
  1073, 789, 780, 885, 879, 769, 741, 914, 895, 324, 683, 814, 687, 1099, 901, 924, // @, A to O
  784, 924, 826, 694, 722, 881, 775, 1300, 780, 740, 821, 408, 481, 410, 587, 849, // P to Z, [ \ ] ^ _
  508, 723, 744, 686, 745, 678, 446, 671, 702, 268, 268, 649, 271, 1127, 693, 704, // `, a to o
  724, 745, 401, 564, 434, 693, 627, 988, 657, 639, 622, 483, 323, 483, 311, // p to z, { | } ~
];
/** @type {readonly number[]} */
export const SYNE_800 = [
  310, 394, 604, 1392, 857, 1297, 1220, 300, 405, 405, 666, 780, 303, 590, 354, 622, //   ! " # $ % & ' ( ) * + , - . /
  1066, 529, 1003, 1055, 1094, 1015, 1133, 1153, 1081, 1158, 354, 354, 532, 840, 552, 864, // 0 to 9, : ; < = > ?
  1498, 1160, 1140, 1316, 1302, 1140, 1128, 1340, 1280, 420, 1004, 1215, 943, 1580, 1300, 1330, // @, A to O
  1177, 1330, 1232, 1056, 1100, 1289, 1160, 1882, 1140, 1070, 1200, 550, 622, 550, 587, 980, // P to Z, [ \ ] ^ _
  722, 1063, 1098, 994, 1098, 994, 674, 969, 1008, 364, 364, 942, 360, 1654, 998, 1016, // `, a to o
  1063, 1098, 563, 842, 628, 998, 918, 1462, 980, 930, 896, 623, 440, 623, 414, // p to z, { | } ~
];
// Any other character: wider than every letter above, so a text that holds one is never counted too narrow.
const OTHER = 1900;

/** @param {string} text @param {readonly number[]} face */
const widthOf = (text, face) => [...text].reduce((sum, char) => sum + (face[char.charCodeAt(0) - 0x20] ?? OTHER), 0);

/** A whole text's width in em, for one that has to stay on one line. @param {string} text @param {readonly number[]} face */
export const textEm = (text, face) => widthOf(text.trim(), face) / 1000;

/**
 * The width of a text's longest word in em, for one that may wrap. A line can break at a space and after a
 * hyphen, so a word ends there. A number that ends the text counts as part of the word before it, so the two
 * share a line ("Metasploitable 3").
 * @param {string} text @param {readonly number[]} face
 */
export const longestWordEm = (text, face) =>
  Math.max(...text.trim().split(/(?:\s+|(?<=-))(?!\s*\d[\d.]*$)/).map((word) => widthOf(word, face))) / 1000;
