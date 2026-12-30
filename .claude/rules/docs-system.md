---
paths:
  - "docs/**"
  - ".claude/rules/**"
  - "CLAUDE.md"
---

# How the docs are written

There are two kinds of document.

- **State documents** (`CLAUDE.md`, the spec, `docs/ROADMAP.md`) say what is true or planned now, in the present tense. They are overwritten in place and carry no history: no dates (a ROADMAP deadline aside, below), no "until / since / was", no owner stamps, no measurement readings. History lives in git and in the ledger.
- **The log** (the decisions ledger) is append-only: an entry is never edited after it lands. It explains why. The spec is the only authority on what is true.

| Path | Job | Loads |
| --- | --- | --- |
| `CLAUDE.md` | the router: identity, the docs map, commands, global rules, git policy | at startup, the only project file that does |
| `.claude/rules/spec/<area>.md` | the spec, one module per area | when a file its `paths:` match is opened or edited (below) |
| `.claude/rules/docs-system.md` | these rules | when a file under `docs/` or `.claude/rules/`, or `CLAUDE.md`, is opened or edited (below) |
| `docs/ROADMAP.md` | planned, in progress, deliberately deferred | on demand: when planning, or when a task completes an item |
| `docs/decisions/` | the ledger: `INDEX.md` plus one file per quarter (`2026-Q4.md`) | on demand, and written only when the owner asks |

A rule file loads when Claude opens a matching file with the Read tool, changes one with Edit or Write, or views one with a Bash command made only of single-file views, the forms `CLAUDE.md`'s docs map lists. A shell command of any other shape, the PowerShell tool, and the Grep and Glob tools load nothing.

`CLAUDE.md` holds only what a session can get wrong before it opens a file, or in every area, in 150 lines or fewer. Anything that belongs to one area goes in that area's module.

A PostToolUse hook, `.claude/hooks/check-docs.mjs`, checks these rules after every Edit or Write to `CLAUDE.md`, `.claude/rules/` or `docs/` (an edit made through the shell escapes it); `node .claude/hooks/check-docs.mjs --all` checks the whole tree, the spec pointers in the code included. `.githooks/pre-commit` runs the same checks over the commit about to be made, `--staged`, once the clone sets `git config core.hooksPath .githooks`: every file is read from the index, so an edit left unstaged plays no part, and HEAD is checked under the same rules. A commit may not introduce a finding: one HEAD lacks blocks it wherever it lands, so a renamed heading blocks on the pointer it breaks in a file the commit leaves alone. A finding HEAD already has prints as a warning, even in a staged file, a passed ROADMAP deadline is never more than a warning, and a guard that cannot run only warns.

Areas, used as INDEX tags and as spec module names: `infra`, `css`, `design`, `chrome`, `code`, `components`, `content`, `marketing`, `landings`, `docs`, `process` (git, release, workflow). An entry's area is the module that holds its state, so filtering INDEX by area finds every entry behind a module. `docs` and `process` have no module: their state is these rules and `CLAUDE.md`.

## Writing a decision

Only when the owner asks, and only after proposing the entry in chat.

An entry is warranted by a choice with a rejected alternative a future session might re-propose, a change readers of the site can see, or an amendment to an earlier entry. A bug fix takes no entry, even when it changes what an earlier entry describes or what readers see, unless the way it fixes rejects an alternative a future session might re-propose (D216). Bookkeeping and mechanical rules go straight into the spec.

1. A proposed entry carries no ID. The ID is assigned when the entry is written: the last INDEX row plus one.
2. Append the entry to the current quarter's file (at a quarter boundary, create the file with the same two-line header as the others), and append its INDEX row.
3. If it changes an earlier decision, the new entry says `Amends: D… (what changes)` or `Supersedes: D…`, and the only other edit is the old row's status cell in INDEX. Never edit an old entry.
4. In the same change, patch the spec so it states the new truth. If it completes a ROADMAP item, delete that item.

## Entry template

```markdown
### Dnnn · YYYY-MM-DD · <the decision, in one line>
- **Area:** <one area>
- **Amends:** D041 (what changes)
- **Supersedes:** D040
- **Decision:** present tense, about 80 words at most.
- **Why:** about 120 words at most.
- **Rejected:**
  - <alternative>: <its reason>, one line each.
- **Evidence:** 3 lines at most: what was checked, where, the result.
```

Leave out `Amends:` and `Supersedes:` when there is nothing to name. The step-by-step verification belongs in the commit message, not the entry.

## References

- **To the ledger, by ID only:** `D041`. Never by date and title, never by position ("the entry above"), never by git hash.
- **Into the spec, by module and heading:** `css.md`, "Theme behavior" inside `.claude/rules/` and `CLAUDE.md`, and the full path everywhere else (`.claude/rules/spec/css.md, "Theme behavior"`). Renaming a heading means updating every pointer to it.
- **Entries written before the ledger** still carry date-and-title references, supersession markers and section numbers of the single-file spec that came before the modules. They still resolve: INDEX keeps every date and title, and git keeps the deleted file (`git log --diff-filter=D -- <its path>` finds the commit that removed it; read the file at that commit's parent).

## Reading decisions

Search INDEX first: a grep returns whole rows. Then read only the entries you need, from their heading (`### D041 `). Never load a quarter file whole without a reason. For broad history questions, delegate the search to a subagent.

## Writing the spec

- Present tense. Replace rather than append.
- No dates, no "until / since / was", no owner stamps. No readings unless the number is the requirement (the 320px floor, 4.5:1 on model B).
- Point to values that live in code instead of restating them.
- A contrast ratio, in the spec or a commit message, names its backdrop and model (`css.md`, "Contrast models").
- Keep facts that live nowhere else, such as Cloudflare dashboard settings and external service state.
- One fact, one home.
- Each module ends with a "Settled, do not re-propose" list: one line per rejected idea, with its ID.
- **Frontmatter:** each module opens with a `paths:` list, and every pattern matches a tracked file. A frontmatter that does not parse loads the module in every session; a pattern that matches nothing never loads it.
- **One limit per module: 40,000 characters,** counted in code points with LF line endings. It is the most Claude Code loads whole in a 200K-context session; a 1M-context session takes more (D234).
  - Below the limit a module may grow, and a rule that still holds is never cut to make room.
  - A section moves to a module of its own only when most sessions that load it do not need it, never for its size.
  - A module at the limit first drops Settled lines nobody would propose again, each only once you have seen that its ledger entry holds the rejection. If that is not enough, ask the owner. Never trim instead.
- Every line passes one test: would a session make a mistake without it? That test, not the limit, is what keeps a module short.

## ROADMAP

Forward-looking, present tense. A date in it is a deadline, so it never lies in the past: a past date is history or a missed deadline, and the guard reports both. A completed item is deleted on completion: its state lives in the spec and its why in the ledger.

## INDEX

One line per entry, oldest first, new rows at the bottom: `| ID | Date | Area | Title | Status |`, the title exactly as in the entry's heading. Status is `active`, `amended by D…` (every amending ID, ascending), `superseded by D…`, or, for a record that is not a decision, a label ending `, not a decision` (`git-process record, not a decision`); the guard rejects anything else. A row changes only in its status cell, plus its area cell when the vocabulary changes or the entry's state moves to another module.
