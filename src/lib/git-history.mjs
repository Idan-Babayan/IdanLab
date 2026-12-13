// src/lib/git-history.mjs
// When a writeup went live, read from the repository's history (D186): the commit that first added
// it, followed across renames. The history already records it, in public, so no writeup carries a
// date field (.claude/rules/spec/content.md, "Frontmatter").
//
// ONE PASS PER BUILD. publicationDates() runs one `git log` over HEAD's whole history, oldest commit
// first, and keeps what it read, so no page and no file costs a git call of its own. Paths are keyed
// as git prints them: from the repository's root (the Astro root), forward slashes, exact case. The
// flags pin what a git config could change: renames found at 50% similarity with no size limit, the
// root commit's files listed, no signature lines, paths never relative.
//
// A STAMP. `time` is the commit's committer time, which orders; `date` is its calendar day in the
// offset it was committed in (%cI), which places it in a month whatever the build machine's zone
// (Cloudflare's is not the owner's).
//
// FIRST ADDED, FOLLOWED ACROSS RENAMES. A rename git detects carries the stamp to the new path, and a
// writeup deleted and added back keeps its first stamp. A move that also rewrites the file is no
// rename to git, so the file dates afresh: hence the move rule, a writeup moves in a commit of its
// own (git mv, nothing else changed in it).
//
// NO CLOCK. A writeup with no commit yet (a local build only) has no stamp here: its caller files it
// as newest under `head`, HEAD's stamp, so two builds of one tree give one page
// (.claude/rules/spec/components.md, "Every component").
//
// THE FULL HISTORY OR NOTHING. With no repository, or a shallow one (Cloudflare Pages clones
// shallow, which would date every writeup at the build's own commit), checkHistory() throws naming
// the fix, and nothing guesses a date. astro.config.mjs runs it on every build, and `npm run build`
// first runs this file as a script, its prebuild step, which completes a shallow clone
// (.claude/rules/spec/infra.md, "Hosting, domain and deploys"). A tree of its own has no history:
// it builds with GIT_DIR set to the repository's .git (CLAUDE.md, "Verifying a change").
//
// CONSUMED BY BOTH NODE AND VITE: astro.config.mjs and the prebuild step load it in plain Node, and
// home's lab log reads it through Vite, by way of src/components/writeups.ts. It imports only Node's own
// modules.

import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

/** @typedef {{ commit: string, time: number, date: string }} Stamp */

/** @param {string[]} args */
const git = (args) =>
  execFileSync('git', args, { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] });

/** The first line of what git, or the system, said about a failure. @param {any} error */
const firstLine = (error) => String(error?.stderr || error?.message || error).trim().split('\n')[0];

const READS = "the build reads each writeup's publication date from git history";

/** 'complete' or 'shallow'; throws, naming the fix, when there is no git or no repository. */
const historyState = () => {
  try {
    return git(['rev-parse', '--is-shallow-repository']).trim() === 'false' ? 'complete' : 'shallow';
  } catch (error) {
    if (/** @type {any} */ (error)?.code === 'ENOENT') {
      throw new Error(`git history: git is not installed here, and ${READS}. Install git and build again.`);
    }
    throw new Error(
      `git history: no repository here (${firstLine(error)}), and ${READS}. Build in a clone of the ` +
        "repository; a tree of its own builds with GIT_DIR set to the repository's .git."
    );
  }
};

/** Throws, naming the fix, unless the repository's full history can be read. */
export function checkHistory() {
  if (historyState() === 'shallow') {
    throw new Error(
      "git history: this clone is shallow, so every writeup would date to the build's own commit. Build " +
        'with npm run build, whose prebuild step completes the clone, or run git fetch --unshallow first.'
    );
  }
}

/** @type {{ head: Stamp, byPath: Map<string, Stamp> } | undefined} */
let read;

/**
 * HEAD's stamp, and every path the history ever added with the stamp of the commit that first added
 * it, followed across renames. One `git log` pass, on the first call.
 * @returns {{ head: Stamp, byPath: Map<string, Stamp> }}
 */
export function publicationDates() {
  if (read) return read;
  checkHistory();
  const out = git([
    'log', '--reverse', '--date-order', '--root', '--no-show-signature', '--no-relative',
    '--find-renames=50%', '-l0', '--name-status', '-z', '--format=%x01%H %ct %cI', 'HEAD', '--',
  ]);
  /** @type {Map<string, Stamp>} */
  const byPath = new Map();
  /** @type {Stamp | undefined} */
  let head;
  // A record is the header, then NUL-separated status and path fields: one path, two for a rename.
  for (const record of out.split('\x01').slice(1)) {
    const fields = record.split('\0');
    const [commit, time, iso] = fields[0].split(' ');
    /** @type {Stamp} */
    const stamp = { commit, time: Number(time), date: iso.slice(0, 10) };
    for (let i = 1; i < fields.length; ) {
      const status = fields[i++].trim();
      if (!status) continue;
      if (status[0] === 'R' || status[0] === 'C') {
        const from = fields[i++];
        const to = fields[i++];
        const carried = status[0] === 'R' ? byPath.get(from) : undefined;
        if (status[0] === 'R') byPath.delete(from);
        if (carried) byPath.set(to, carried);
        else if (!byPath.has(to)) byPath.set(to, stamp);
      } else {
        const path = fields[i++];
        if (status === 'A' && !byPath.has(path)) byPath.set(path, stamp);
      }
    }
    head = stamp;
  }
  if (!head) throw new Error('git history: HEAD has no commit to read.');
  read = { head, byPath };
  return read;
}

// Run as a script, this file is `npm run build`'s prebuild step: it completes a shallow clone, so the
// build that follows reads the full history, and says in the build log what it found.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    if (historyState() === 'shallow') {
      console.log('git history: the clone is shallow, fetching the rest of its history (git fetch --unshallow).');
      try {
        execFileSync('git', ['fetch', '--unshallow'], { stdio: 'inherit' });
      } catch (error) {
        throw new Error(
          `git history: git fetch --unshallow failed (${firstLine(error)}), and ${READS}. Complete the ` +
            'clone and build again.'
        );
      }
    }
    checkHistory();
    console.log(`git history: complete, ${git(['rev-list', '--count', 'HEAD']).trim()} commits reach HEAD.`);
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}
