#!/usr/bin/env node
// The docs guard: checks the rules in .claude/rules/docs-system.md.
//
// As a PostToolUse hook on Edit and Write (registered in .claude/settings.json) it reads the hook's JSON
// on stdin and checks only what that edit could have broken: the edited file, every ID citation when
// INDEX.md changes, and every pointer into a module that loses a heading. Run by hand,
// `node .claude/hooks/check-docs.mjs --all` checks the whole tree, pointers in the code included.
// Either way it prints nothing and exits 0 when clean. On a finding it writes to stderr and exits 2,
// which Claude Code shows to Claude; the edit itself stands.
//
// `--staged` is the pre-commit hook's mode (.githooks/pre-commit): the --all checks over the commit
// about to be made, every file read from the index git hands the hook, so an edit left unstaged plays no
// part, and the same checks over HEAD. A commit may not introduce a finding: one that HEAD's own check
// lacks blocks the commit (exit 2) wherever it lands, so a heading renamed in a staged module blocks on
// the pointer it breaks in a file the commit leaves alone. A finding HEAD already has prints as a
// warning and exits 0, even in a staged file, and so does a ROADMAP deadline the calendar has passed,
// however new: the calendar moved, not the commit.
//
// In hook mode a line-level finding (a date, an old reference, an unknown ID, a Settled line with no ID)
// is reported only on a line HEAD does not have, so a finding older than the edit does not nag every
// later edit to that file; --all reports them all. ROADMAP looks forward, so a date there is a deadline
// and only a past one is a finding: --all catches a deadline the calendar has overtaken. Plain Node ESM,
// no dependencies. It fails open: with no git or no HEAD it skips the checks that need them, and an
// input it cannot read is not its business.

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// The module budget and the router's length (docs-system.md, "Writing the spec"). A module's size is
// counted in code points with LF line endings, the form git stores, so every checkout agrees on it.
const TARGET = 27000;
const CEILING = 40000;
const CLAUDE_MAX_LINES = 150;

const RULES = '.claude/rules/docs-system.md';
const SPEC_DIR = '.claude/rules/spec/';
const LEDGER_DIR = 'docs/decisions/';
const INDEX = 'docs/decisions/INDEX.md';
const ROADMAP = 'docs/ROADMAP.md';
const SETTLED = '## Settled, do not re-propose';
const QUARTER = /^\d{4}-Q[1-4]\.md$/;

const ISO_DATE = /\b(?:19|20)\d{2}-(?:0[1-9]|1[0-2])(?:-(?:0[1-9]|[12]\d|3[01]))?\b/g;

// Today in the local calendar, as YYYY-MM-DD. A day before it, or a month before this one, is past.
const TODAY = (() => {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
})();
const isPast = (date) => (date.length === 7 ? date < TODAY.slice(0, 7) : date < TODAY);

const OLD_REF = /CORE_SPEC|\bDECISIONS\s+(?:19|20)\d{2}/g;
const ID = /\bD\d{3}\b/g;
const HEADING = /^### D(\d{3}) · (\d{4}-\d{2}-\d{2}|\(earlier\)) · (\S.*)$/;

// A finding's kind matters only to --staged: 'calendar' for a ROADMAP deadline the calendar has passed,
// which never blocks a commit, and null for every other finding.
const findings = [];
const report = (where, message, kind = null) => findings.push({ where, message, kind });
let root = null;
// With --staged, the tree being checked, and HEAD's (null before the first commit), each as its file
// list and the text of its text files (see loadSnapshots).
let snapshot = null;
let headSnapshot = null;

// ── Reading the tree ──────────────────────────────────────────────────────────────────────────────

function findRoot(start) {
  for (let dir = path.resolve(start); ; dir = path.dirname(dir)) {
    if (fs.existsSync(path.join(dir, '.git'))) return dir; // a directory, or a file in a worktree
    if (path.dirname(dir) === dir) return null;
  }
}

const lf = (text) => text.replace(/\r\n?/g, '\n');
const count = (text) => [...text].length;
const fmt = (n) => n.toLocaleString('en-US');

function readRaw(rel) {
  if (snapshot) return snapshot.text.get(rel) ?? null;
  try {
    return fs.readFileSync(path.join(root, rel), 'utf8');
  } catch {
    return null;
  }
}

function read(rel) {
  const raw = readRaw(rel);
  return raw === null ? null : lf(raw);
}

function git(args) {
  try {
    return execFileSync('git', args, {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      maxBuffer: 1 << 26,
      windowsHide: true,
    });
  } catch {
    return null;
  }
}

let hasHead;
// The file as HEAD has it: '' when HEAD lacks the file, null when there is no git or no HEAD.
function headText(rel) {
  if (snapshot) return headSnapshot ? lf(headSnapshot.text.get(rel) ?? '') : null;
  if (hasHead === undefined) hasHead = git(['rev-parse', '--verify', '--quiet', 'HEAD']) !== null;
  if (!hasHead) return null;
  const out = git(['show', `HEAD:${rel}`]);
  return out === null ? '' : lf(out);
}

let trackedCache;
function tracked() {
  if (snapshot) return snapshot.files;
  if (trackedCache === undefined) {
    const out = git(['ls-files', '-z']);
    trackedCache = out === null ? null : out.split('\0').filter(Boolean);
  }
  return trackedCache;
}

// The trees --staged compares, each as { files, text }: the index git hands the hook, and HEAD (null
// before the first commit). GIT_INDEX_FILE names the index a commit will land, so a pathspec commit is
// checked without the other work staged beside it. Every text blob of both trees is read in one
// `git cat-file` call, and most are shared. Null when git cannot say.
function loadSnapshots() {
  const index = git(['ls-files', '-s', '-z']);
  if (index === null) return null;
  const head = git(['rev-parse', '--verify', '--quiet', 'HEAD']) === null ? '' : git(['ls-tree', '-r', '-z', 'HEAD']);
  if (head === null) return null;
  // ls-files -s writes "<mode> <sha> <stage>\t<path>", ls-tree "<mode> <type> <sha>\t<path>".
  const entries = (out, re, pick) => out.split('\0').map((r) => r.match(re)).filter(Boolean).map(pick);
  const staged = entries(index, /^(\d{6}) ([0-9a-f]+) (\d)\t(.+)$/s, (m) => ({ mode: m[1], sha: m[2], stage: m[3], rel: m[4] }));
  const committed = head === '' ? null : entries(head, /^(\d{6}) \w+ ([0-9a-f]+)\t(.+)$/s, (m) => ({ mode: m[1], sha: m[2], stage: '0', rel: m[3] }));
  // The text the checks read: regular files at stage 0, so no symlink, submodule or unmerged entry.
  const isText = (e) => /^100(644|755)$/.test(e.mode) && e.stage === '0' && !BINARY.test(e.rel) && e.rel !== 'package-lock.json';
  const blobs = catBlobs([...new Set([...staged, ...(committed ?? [])].filter(isText).map((e) => e.sha))]);
  if (!blobs) return null;
  const tree = (list) => ({
    files: [...new Set(list.map((e) => e.rel))],
    text: new Map(list.filter((e) => isText(e) && blobs.has(e.sha)).map((e) => [e.rel, blobs.get(e.sha)])),
  });
  return { staged: tree(staged), head: committed && tree(committed) };
}

// Each blob's text by its hash, from one `git cat-file --batch`. Null when git fails.
function catBlobs(shas) {
  const blobs = new Map();
  if (!shas.length) return blobs;
  let out;
  try {
    out = execFileSync('git', ['cat-file', '--batch'], {
      cwd: root,
      input: `${shas.join('\n')}\n`,
      stdio: ['pipe', 'pipe', 'ignore'],
      maxBuffer: 1 << 28,
      windowsHide: true,
    });
  } catch {
    return null;
  }
  // Each answer is "<sha> blob <size>\n<content>\n", or "<sha> missing\n".
  let at = 0;
  for (const sha of shas) {
    const eol = out.indexOf(0x0a, at);
    if (eol === -1) break;
    const [, type, size] = out.toString('latin1', at, eol).split(' ');
    at = eol + 1;
    if (type !== 'blob') continue;
    blobs.set(sha, out.toString('utf8', at, at + Number(size)));
    at += Number(size) + 1;
  }
  return blobs;
}

// With --staged, the files under dir in the tree being checked, sorted: the file lists come from it too.
const listedUnder = (dir) => (snapshot ? snapshot.files.filter((f) => f.startsWith(dir)).sort() : null);

let idsCache;
function indexIds() {
  if (idsCache === undefined) {
    const text = read(INDEX);
    idsCache = text === null ? null : new Set(indexRows(text).map((row) => row.id));
  }
  return idsCache;
}

let areasCache;
// The area vocabulary, read from docs-system.md so it has one home. The line names `docs` and `process`
// a second time after the list, so each area is kept once.
function areas() {
  if (areasCache === undefined) {
    const line = (read(RULES) ?? '').split('\n').find((l) => l.startsWith('Areas, used as INDEX tags'));
    areasCache = line ? [...new Set([...line.matchAll(/`([a-z]+)`/g)].map((m) => m[1]))] : null;
    if (areasCache && !areasCache.length) areasCache = null;
  }
  return areasCache;
}

// Line numbers HEAD does not have, or null (meaning every line) when there is nothing to compare with.
function newLines(rel, text) {
  const head = headText(rel);
  if (head === null) return null;
  const old = new Set(head.split('\n'));
  const fresh = new Set();
  text.split('\n').forEach((line, i) => {
    if (!old.has(line)) fresh.add(i + 1);
  });
  return fresh;
}

// ── Frontmatter and paths patterns ────────────────────────────────────────────────────────────────

// A YAML scalar as a rule file's paths list holds it: quoted, or plain and free of YAML's indicators.
function scalar(raw) {
  const s = raw.trim();
  let m;
  if ((m = s.match(/^"([^"\\]*)"$/))) return m[1];
  if ((m = s.match(/^'((?:[^']|'')*)'$/))) return m[1].replace(/''/g, "'");
  if (/^["']/.test(s)) return { error: `${s} has unbalanced quotes` };
  if (/^[,[\]{}#&*!|>%@`]/.test(s) || /^[-?:](\s|$)/.test(s)) return { error: `${s} starts with a character YAML reserves: quote it` };
  if (/:\s|\s#/.test(s)) return { error: `${s} holds ": " or " #": quote it` };
  return s;
}

// Split on commas outside quotes and braces.
function splitList(s) {
  const parts = [];
  let depth = 0;
  let quote = null;
  let cur = '';
  for (const c of s) {
    if (quote) {
      if (c === quote) quote = null;
    } else if (c === '"' || c === "'") quote = c;
    else if (c === '{') depth++;
    else if (c === '}') depth--;
    else if (c === ',' && depth === 0) {
      parts.push(cur);
      cur = '';
      continue;
    }
    cur += c;
  }
  parts.push(cur);
  return parts.map((p) => p.trim()).filter(Boolean);
}

function parseFrontmatter(text) {
  if (text.startsWith('\uFEFF')) return { error: 'the file starts with a byte-order mark' };
  const lines = text.split('\n');
  if (lines[0] !== '---') return { error: 'no frontmatter: the first line is not ---' };
  const end = lines.indexOf('---', 1);
  if (end === -1) return { error: 'the frontmatter never closes with ---' };
  const body = lines.slice(1, end);
  // Any line, list items and comments included: YAML rejects a tab in indentation, and a frontmatter
  // that fails to parse loads the rule in every session.
  const tab = body.findIndex((l) => l.includes('\t'));
  if (tab !== -1) return { error: `frontmatter line ${tab + 2} holds a tab, which YAML rejects in indentation: use spaces` };
  let paths = null;
  for (let i = 0; i < body.length; ) {
    const line = body[i];
    const at = `frontmatter line ${i + 2}`;
    if (!line.trim() || line.trim().startsWith('#')) {
      i++;
      continue;
    }
    const key = line.match(/^([A-Za-z_][\w-]*):(?:\s+(.*))?$/);
    if (!key) return { error: `${at} is not a "key:" line: ${line.trim()}` };
    i++;
    const items = [];
    while (i < body.length && (!body[i].trim() || /^\s+\S/.test(body[i]) || /^-(\s|$)/.test(body[i]))) {
      if (body[i].trim()) items.push(body[i]);
      i++;
    }
    if (key[1] !== 'paths') continue;
    if (paths) return { error: 'paths: appears twice' };
    const inline = (key[2] ?? '').trim();
    if (inline && items.length) return { error: 'paths: has both an inline value and list items' };
    if (inline.startsWith('[')) {
      if (!inline.endsWith(']')) return { error: 'the paths: list does not close with ]' };
      paths = splitList(inline.slice(1, -1)).map(scalar);
    } else if (inline) {
      const value = scalar(inline);
      paths = typeof value === 'string' ? splitList(value) : [value];
    } else {
      paths = items.map((l) => {
        const m = l.match(/^\s*-\s+(.+)$/);
        return m ? scalar(m[1]) : { error: `"${l.trim()}" is not a list item` };
      });
    }
  }
  if (paths === null) return { error: 'the frontmatter has no paths: key' };
  const bad = paths.find((p) => typeof p !== 'string' || !p);
  if (bad !== undefined) return { error: bad?.error ?? 'paths: holds an empty pattern' };
  if (!paths.length) return { error: 'paths: is empty' };
  return { paths };
}

function expandBraces(pattern) {
  const m = pattern.match(/\{([^{}]*)\}/);
  if (!m) return [pattern];
  const head = pattern.slice(0, m.index);
  const tail = pattern.slice(m.index + m[0].length);
  return m[1].split(',').flatMap((alt) => expandBraces(head + alt + tail));
}

function globToRegExp(glob) {
  const g = glob.replace(/^\.?\//, '');
  let re = '';
  for (let i = 0; i < g.length; i++) {
    const c = g[i];
    if (c === '*' && g[i + 1] === '*') {
      i++;
      if (g[i + 1] === '/') {
        i++;
        re += '(?:[^/]*/)*';
      } else re += '.*';
    } else if (c === '*') re += '[^/]*';
    else if (c === '?') re += '[^/]';
    else re += /[\\^$.|+()[\]{}]/.test(c) ? `\\${c}` : c;
  }
  return new RegExp(`^${re}$`);
}

function checkFrontmatter(rel, text) {
  const fm = parseFrontmatter(text);
  if (fm.error) {
    report(rel, `${fm.error}. A rule file without a valid paths: list loads in every session`);
    return;
  }
  const files = tracked();
  if (!files) return;
  for (const pattern of fm.paths) {
    const res = expandBraces(pattern).map(globToRegExp);
    if (!files.some((f) => res.some((re) => re.test(f)))) {
      report(rel, `the paths pattern "${pattern}" matches no tracked file, so it never loads the rule`);
    }
  }
}

// ── Line-level checks ─────────────────────────────────────────────────────────────────────────────

// `deadlines` is ROADMAP's mode: a date there is a deadline, so only a past one is reported.
function checkLines(rel, text, only, { settled = false, idsOnly = false, deadlines = false } = {}) {
  const ids = indexIds();
  let inSettled = false;
  text.split('\n').forEach((line, i) => {
    if (line.startsWith('## ')) inSettled = line.trim() === SETTLED;
    if (only && !only.has(i + 1)) return;
    const at = `${rel}:${i + 1}`;
    if (!idsOnly) {
      for (const m of line.matchAll(ISO_DATE)) {
        if (!deadlines) {
          report(at, `a date (${m[0]}): state documents carry no dates; history lives in git and the ledger`);
        } else if (isPast(m[0])) {
          report(at, `a past date (${m[0]}): a ROADMAP date is a deadline, so a past one is history (delete it) or a missed deadline (move or drop it)`, 'calendar');
        }
      }
      for (const m of line.matchAll(OLD_REF)) {
        report(at, `"${m[0]}": cite the module and heading, or the ledger ID, instead`);
      }
    }
    if (ids) {
      for (const m of line.matchAll(ID)) if (!ids.has(m[0])) report(at, `${m[0]} is not in ${INDEX}`);
    }
    if (settled && inSettled && /^\s*- /.test(line) && !/\bD\d{3}\b/.test(line)) {
      report(at, 'a "Settled, do not re-propose" line carries no ledger ID');
    }
  });
}

// ── Pointers into the spec ────────────────────────────────────────────────────────────────────────

// A pointer names a module and one of its ## or ### headings: `css.md`, "Theme behavior" in the docs,
// .claude/rules/spec/css.md, "Theme behavior" everywhere else. A pointer may wrap onto the next line.
const FULL_POINTER = /\.claude\/rules\/spec\/([\w-]+)\.md/g;
const SHORT_POINTER = /`([\w-]+)\.md`/g;
const BINARY = /\.(png|jpe?g|gif|webp|avif|ico|woff2?|ttf|otf|pdf|zip)$/i;

const headingsOf = (text) =>
  text
    .split('\n')
    .filter((l) => /^#{2,3} /.test(l))
    .map((l) => l.replace(/^#{2,3} /, '').trim());

const moduleHeadings = new Map();
function headingsOfModule(name) {
  if (!moduleHeadings.has(name)) {
    const text = read(`${SPEC_DIR}${name}.md`);
    moduleHeadings.set(name, text === null ? null : headingsOf(text));
  }
  return moduleHeadings.get(name);
}

function checkPointers(rel, text, only, into = null) {
  const lines = text.split('\n');
  lines.forEach((line, i) => {
    if (only && !only.has(i + 1)) return;
    for (const [re, full] of [[FULL_POINTER, true], [SHORT_POINTER, false]]) {
      re.lastIndex = 0;
      let m;
      while ((m = re.exec(line))) {
        const name = m[1];
        if (into && name !== into) continue;
        const heads = headingsOfModule(name);
        if (!heads) {
          if (full) report(`${rel}:${i + 1}`, `points at ${SPEC_DIR}${name}.md, which does not exist`);
          continue;
        }
        const next = (lines[i + 1] ?? '').replace(/^\s*(?:\/\/+|#+|\*+|<!--|\{\/\*|-\s)?\s*/, '');
        const rest = `${line.slice(m.index + m[0].length)} ${next}`.replace(/\s+/g, ' ');
        const open = rest.match(full ? /^`?,? ?\(?"/ : /^, "/);
        if (!open) continue; // it names the module, not a heading
        const after = rest.slice(open[0].length);
        if (!heads.some((h) => after.startsWith(`${h}"`))) {
          report(`${rel}:${i + 1}`, `no heading "${after.split('"')[0].slice(0, 70)}" in ${name}.md`);
        }
      }
    }
  });
}

// Every tracked text file outside the ledger, whose old references are frozen history.
function checkAllPointers(into = null) {
  const files = tracked();
  if (!files) return;
  for (const rel of files) {
    if (rel.startsWith(LEDGER_DIR) || BINARY.test(rel) || rel === 'package-lock.json') continue;
    const text = read(rel);
    if (text === null || !(text.includes('rules/spec/') || text.includes('.md`, "'))) continue;
    checkPointers(rel, text, null, into);
  }
}

// ── Per-file checks ───────────────────────────────────────────────────────────────────────────────

function checkModule(rel, only) {
  const raw = readRaw(rel);
  if (raw === null) return;
  const text = lf(raw);
  checkFrontmatter(rel, text);
  const name = path.posix.basename(rel, '.md');
  const vocabulary = areas();
  if (vocabulary && !vocabulary.includes(name)) {
    report(rel, `"${name}" is not an area listed in ${RULES}, and a module is named after its area`);
  }
  const size = count(text);
  // The ceiling also counts the working file as read, carriage returns included, to stay on the safe side.
  if (Math.max(size, count(raw)) > CEILING) {
    report(rel, `${fmt(size)} characters, over the ${fmt(CEILING)} ceiling: past it a 200K-context session loads only the start of the module`);
  } else if (size > TARGET) {
    const head = headText(rel);
    const before = head === null ? null : count(head);
    if (before !== null && size > before) {
      report(rel, `${fmt(size)} characters, over the ${fmt(TARGET)} target and ${fmt(size - before)} more than at HEAD: a module over target may not grow, so replace or remove at least as much as you add`);
    }
  }
  checkLines(rel, text, only, { settled: true });
}

function checkClaude(only) {
  const text = read('CLAUDE.md');
  if (text === null) return;
  const lines = text.replace(/\n$/, '').split('\n').length;
  if (lines > CLAUDE_MAX_LINES) {
    report('CLAUDE.md', `${lines} lines, over ${CLAUDE_MAX_LINES}: area material belongs in its module`);
  }
  checkLines('CLAUDE.md', text, only);
}

function checkRoadmap(only) {
  const text = read(ROADMAP);
  if (text !== null) checkLines(ROADMAP, text, only, { deadlines: true });
}

function checkRuleFile(rel) {
  const text = read(rel);
  if (text !== null) checkFrontmatter(rel, text);
}

// ── The ledger ────────────────────────────────────────────────────────────────────────────────────

function indexRows(text) {
  const rows = [];
  text.split('\n').forEach((line, i) => {
    if (!/^\|\s*D\d{3}\s*\|/.test(line)) return;
    const cells = line.replace(/^\|\s*/, '').replace(/\s*\|\s*$/, '').split(/\s+\|\s+/);
    const at = `${INDEX}:${i + 1}`;
    if (cells.length < 5) {
      rows.push({ id: cells[0], num: Number(cells[0].slice(1)), at, broken: true });
      return;
    }
    rows.push({
      id: cells[0],
      num: Number(cells[0].slice(1)),
      date: cells[1],
      area: cells[2],
      title: cells.slice(3, -1).join(' | '),
      status: cells[cells.length - 1],
      at,
    });
  });
  return rows;
}

function quarterFiles() {
  const listed = listedUnder(LEDGER_DIR);
  if (listed) return listed.map((f) => f.slice(LEDGER_DIR.length)).filter((f) => QUARTER.test(f));
  try {
    return fs
      .readdirSync(path.join(root, LEDGER_DIR))
      .filter((f) => QUARTER.test(f))
      .sort();
  } catch {
    return [];
  }
}

// Each entry's text, by ID, across the quarter files.
function entryBlocks(texts) {
  const map = new Map();
  for (const text of texts) {
    let id = null;
    let buf = [];
    const flush = () => {
      if (id) map.set(id, buf.join('\n').trimEnd());
    };
    for (const line of text.split('\n')) {
      const m = line.match(/^### (D\d{3}) /);
      if (m) {
        flush();
        id = m[1];
        buf = [line];
      } else if (id) buf.push(line);
    }
    flush();
  }
  return map;
}

function checkLedger() {
  const quarters = quarterFiles();
  if (!quarters.length) return;
  const entries = [];
  let lastDate = '';
  let dated = false;
  for (const f of quarters) {
    const rel = LEDGER_DIR + f;
    const [, year, q] = f.match(/^(\d{4})-Q([1-4])/);
    (read(rel) ?? '').split('\n').forEach((line, i) => {
      if (!line.startsWith('### ')) return;
      const at = `${rel}:${i + 1}`;
      const m = line.match(HEADING);
      if (!m) {
        report(at, 'an entry heading reads "### Dnnn · YYYY-MM-DD · <title>", with "(earlier)" for the date only on the undated entries that open the ledger');
        return;
      }
      const [, num, date, title] = m;
      if (date === '(earlier)') {
        if (dated) report(at, '"(earlier)" marks only the undated entries at the very start of the ledger');
      } else {
        dated = true;
        if (date < lastDate) report(at, `D${num} is dated ${date}, before the entry above it (${lastDate}): the ledger runs oldest first`);
        else lastDate = date;
        if (date.slice(0, 4) !== year || Math.ceil(Number(date.slice(5, 7)) / 3) !== Number(q)) {
          report(at, `D${num} is dated ${date}, outside ${f.slice(0, -3)}`);
        }
      }
      entries.push({ id: `D${num}`, num: Number(num), date, title, at });
    });
  }

  const byId = new Map();
  entries.forEach((e, k) => {
    if (byId.has(e.id)) report(e.at, `a second ${e.id} (the first is at ${byId.get(e.id).at})`);
    else {
      byId.set(e.id, e);
      if (k && e.num <= entries[k - 1].num) report(e.at, `${e.id} follows ${entries[k - 1].id}: entries run in ID order`);
    }
  });
  const max = Math.max(0, ...entries.map((e) => e.num));
  for (let n = 1; n <= max; n++) {
    const id = `D${String(n).padStart(3, '0')}`;
    if (!byId.has(id)) report(LEDGER_DIR, `no entry ${id}: IDs run from D001 with no gaps`);
  }

  const indexText = read(INDEX);
  if (indexText === null) {
    report(INDEX, 'missing');
    return;
  }
  const vocabulary = areas();
  const rows = indexRows(indexText);
  const rowIds = new Map();
  rows.forEach((r, k) => {
    if (r.broken) {
      report(r.at, 'a row has five cells: | ID | Date | Area | Title | Status |');
      return;
    }
    if (rowIds.has(r.id)) report(r.at, `a second row for ${r.id}`);
    else {
      rowIds.set(r.id, r);
      if (k && r.num <= rows[k - 1].num) report(r.at, `${r.id} follows ${rows[k - 1].id}: rows run in ID order`);
    }
    const e = byId.get(r.id);
    if (!e) report(r.at, `${r.id} has no entry in the quarter files`);
    else {
      if (e.date !== r.date) report(r.at, `${r.id}'s date (${r.date}) differs from its heading's (${e.date})`);
      if (e.title !== r.title) report(r.at, `${r.id}'s title differs from its heading's`);
    }
    if (vocabulary && !vocabulary.includes(r.area)) report(r.at, `the area "${r.area}" is not one of ${vocabulary.join(', ')}`);
    const named = [...r.status.matchAll(ID)].map((m) => m[0]);
    for (const s of named) {
      if (!byId.has(s)) report(r.at, `the status names ${s}, which has no entry`);
      else if (Number(s.slice(1)) <= r.num) report(r.at, `the status names ${s}, which is not later than ${r.id}`);
    }
    if (/^(amended|superseded) by\b/.test(r.status)) {
      if (!/^(amended|superseded) by D\d{3}(, D\d{3})*$/.test(r.status)) {
        report(r.at, `the status "${r.status}" reads "amended by D…" or "superseded by D…"`);
      } else if (named.some((s, j) => j && s <= named[j - 1])) {
        report(r.at, 'the IDs in a status run in ascending order');
      }
    } else if (r.status !== 'active' && !/\S, not a decision$/.test(r.status)) {
      report(r.at, `the status "${r.status}" is not active, "amended by D…", "superseded by D…", or a label ending ", not a decision"`);
    }
  });
  for (const e of entries) if (!rowIds.has(e.id)) report(e.at, `${e.id} has no row in ${INDEX}`);

  // Append-only, against HEAD: an entry never changes after it lands, and an INDEX row changes only in
  // its area and status cells.
  if (headText(INDEX) === null) return;
  const was = entryBlocks(quarters.map((f) => headText(LEDGER_DIR + f) ?? ''));
  const now = entryBlocks(quarters.map((f) => read(LEDGER_DIR + f) ?? ''));
  for (const [id, text] of was) {
    if (!now.has(id)) report(LEDGER_DIR, `${id} is gone: the ledger is append-only`);
    else if (now.get(id) !== text) report(byId.get(id)?.at ?? LEDGER_DIR, `${id} changed since HEAD: an entry never changes after it lands; amend it with a new entry`);
  }
  for (const r of indexRows(headText(INDEX))) {
    const n = rowIds.get(r.id);
    if (!n) report(INDEX, `${r.id}'s row is gone`);
    else if (!r.broken && (n.date !== r.date || n.title !== r.title)) {
      report(n.at, `${r.id}'s date or title changed since HEAD: a row changes only in its area and status cells`);
    }
  }
}

// ── What an edit could break ──────────────────────────────────────────────────────────────────────

function checkEdit(rel) {
  const key = process.platform === 'win32' ? rel.toLowerCase() : rel;
  if (key === 'claude.md') {
    const text = read('CLAUDE.md');
    if (text === null) return;
    const only = newLines('CLAUDE.md', text);
    checkClaude(only);
    checkPointers('CLAUDE.md', text, only);
  } else if (key.startsWith(SPEC_DIR) && key.endsWith('.md') && !key.slice(SPEC_DIR.length).includes('/')) {
    const module = SPEC_DIR + path.posix.basename(key);
    const text = read(module);
    if (text === null) return;
    const only = newLines(module, text);
    checkModule(module, only);
    checkPointers(module, text, only);
    // A heading that went away can strand a pointer anywhere in the tree.
    const head = headText(module);
    const now = new Set(headingsOf(text));
    if (head && headingsOf(head).some((h) => !now.has(h))) checkAllPointers(path.posix.basename(module, '.md'));
  } else if (key.startsWith('.claude/rules/') && key.endsWith('.md')) {
    checkRuleFile(rel);
    const text = read(rel);
    if (text !== null) checkPointers(rel, text, newLines(rel, text));
  } else if (key === INDEX.toLowerCase()) {
    checkLedger();
    // A row that went away can strand a citation in any state document.
    for (const doc of ['CLAUDE.md', ...modules(), ROADMAP]) {
      const text = read(doc);
      if (text !== null) checkLines(doc, text, null, { idsOnly: true });
    }
  } else if (key.startsWith(LEDGER_DIR) && /^\d{4}-q[1-4]\.md$/i.test(key.slice(LEDGER_DIR.length))) {
    checkLedger();
  } else if (key === ROADMAP.toLowerCase()) {
    const text = read(ROADMAP);
    if (text === null) return;
    const only = newLines(ROADMAP, text);
    checkRoadmap(only);
    checkPointers(ROADMAP, text, only);
  }
}

function modules() {
  const listed = listedUnder(SPEC_DIR);
  if (listed) return listed.filter((f) => f.endsWith('.md') && !f.slice(SPEC_DIR.length).includes('/'));
  try {
    return fs
      .readdirSync(path.join(root, SPEC_DIR))
      .filter((f) => f.endsWith('.md'))
      .sort()
      .map((f) => SPEC_DIR + f);
  } catch {
    return [];
  }
}

function checkAll() {
  checkClaude(null);
  for (const m of modules()) checkModule(m, null);
  const walk = (dir) => {
    let names;
    try {
      names = fs.readdirSync(path.join(root, dir), { withFileTypes: true });
    } catch {
      return;
    }
    for (const d of names) {
      const rel = `${dir}${d.name}`;
      if (d.isDirectory()) {
        if (`${rel}/` !== SPEC_DIR) walk(`${rel}/`);
      } else if (d.name.endsWith('.md')) checkRuleFile(rel);
    }
  };
  const listed = listedUnder('.claude/rules/');
  if (listed) {
    for (const rel of listed) if (!rel.startsWith(SPEC_DIR) && rel.endsWith('.md')) checkRuleFile(rel);
  } else walk('.claude/rules/');
  checkRoadmap(null);
  checkLedger();
  checkAllPointers();
}

// ── What a commit introduces (--staged) ───────────────────────────────────────────────────────────

// HEAD's own findings, under the same rules: the measure of what the commit adds.
let atHead = [];

// The caches built from one tree, cleared before the next tree is checked.
function forgetTree() {
  idsCache = undefined;
  areasCache = undefined;
  moduleHeadings.clear();
}

// A finding is known by its file and its message with positions and sizes left out, so one that only
// moved, or a module that only changed size while it stays over a limit, still matches HEAD's.
const fileOf = (where) => where.replace(/:\d+$/, '');
const identity = (f) =>
  `${fileOf(f.where)}\n${f.message
    .replace(/\b\d{1,3}(?:,\d{3})*(?= (?:characters|lines)\b)/g, '#')
    .replace(/(\.md):\d+/g, '$1:#')
    .replace(/\bline \d+/g, 'line #')}`;

// The findings the commit introduces. Each of HEAD's findings answers for one staged finding of the same
// identity, and a finding on a line HEAD lacks is answered for last, so an extra one is blamed on new text.
function introduced(now, before) {
  const left = new Map();
  for (const f of before) left.set(identity(f), (left.get(identity(f)) ?? 0) + 1);
  const lines = new Map();
  const headLines = new Map();
  const onNewLine = (f) => {
    const m = f.where.match(/:(\d+)$/);
    if (!m) return 0;
    const file = fileOf(f.where);
    if (!lines.has(file)) lines.set(file, lf(snapshot.text.get(file) ?? '').split('\n'));
    if (!headLines.has(file)) headLines.set(file, new Set(lf(headSnapshot?.text.get(file) ?? '').split('\n')));
    const line = lines.get(file)[Number(m[1]) - 1];
    return line !== undefined && !headLines.get(file).has(line) ? 1 : 0;
  };
  const fresh = new Set();
  const order = now.map((f) => ({ f, late: onNewLine(f) })).sort((a, b) => a.late - b.late);
  for (const { f } of order) {
    const key = identity(f);
    const n = left.get(key) ?? 0;
    if (n) left.set(key, n - 1);
    else fresh.add(f);
  }
  return fresh;
}

// ── Main ──────────────────────────────────────────────────────────────────────────────────────────

const args = process.argv.slice(2);
try {
  if (args.includes('--all') || args.includes('--staged')) {
    root = findRoot(process.cwd()) ?? findRoot(path.dirname(fileURLToPath(import.meta.url)));
    if (!root) {
      console.error(`check-docs: no repository above ${process.cwd()}`);
      process.exit(1);
    }
    if (args.includes('--staged')) {
      const trees = loadSnapshots();
      if (!trees) {
        console.error('check-docs: --staged could not read the index and HEAD through git');
        process.exit(1);
      }
      headSnapshot = trees.head;
      if (headSnapshot) {
        snapshot = headSnapshot;
        checkAll();
        atHead = findings.splice(0);
        forgetTree();
      }
      snapshot = trees.staged;
    }
    checkAll();
  } else {
    if (process.stdin.isTTY || args.includes('--help')) {
      console.log('usage: node .claude/hooks/check-docs.mjs --all | --staged\n       (or as a PostToolUse hook, with the tool call as JSON on stdin)');
      process.exit(0);
    }
    let input;
    try {
      input = JSON.parse(fs.readFileSync(0, 'utf8'));
    } catch {
      process.exit(0);
    }
    const file = input?.tool_input?.file_path;
    if (typeof file !== 'string' || !file) process.exit(0);
    const abs = path.resolve(process.platform === 'win32' ? file.replace(/\//g, '\\') : file);
    root = findRoot(path.dirname(abs));
    if (!root) process.exit(0);
    const rel = path.relative(root, abs).split(path.sep).join('/');
    if (rel.startsWith('../')) process.exit(0);
    checkEdit(rel);
  }
} catch (err) {
  // A fault in the guard itself: shown to the user, never to Claude, and never blocking.
  console.error(`check-docs: internal error: ${err?.stack ?? err}`);
  process.exit(1);
}

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const printed = (list) => list.map((f) => `  ${f.where}: ${f.message}\n`).join('');

if (snapshot) {
  const fresh = introduced(findings, atHead);
  const blocks = (f) => f.kind !== 'calendar' && fresh.has(f);
  const errors = findings.filter(blocks);
  const warnings = findings.filter((f) => !blocks(f));
  if (errors.length) {
    process.stderr.write(`check-docs: ${plural(errors.length, 'finding')} this commit introduces (the rules: ${RULES})\n${printed(errors)}`);
  }
  if (warnings.length) {
    process.stderr.write(`check-docs: ${plural(warnings.length, 'warning')} that cannot block this commit: already at HEAD, or a deadline the calendar has passed\n${printed(warnings)}`);
  }
  process.exit(errors.length ? 2 : 0);
}
if (findings.length) {
  process.stderr.write(`check-docs: ${plural(findings.length, 'finding')} (the rules: ${RULES})\n${printed(findings)}`);
  process.exit(2);
}
process.exit(0);
