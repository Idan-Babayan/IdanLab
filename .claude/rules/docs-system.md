---
paths:
  - "docs/**"
  - ".claude/rules/**"
  - "CLAUDE.md"
---

# How the docs are written

There are two kinds of document.

- **State documents** (`CLAUDE.md`, the spec, `docs/ROADMAP.md`) say what is true or planned now, in the present tense. They are overwritten in place and carry no history: no dates, no "until / since / was", no owner stamps, no measurement readings. History lives in git and in the ledger.
- **The log** (the decisions ledger) is append-only: an entry is never edited after it lands. It explains why. The spec is the only authority on what is true.

| Path | Job | Loads |
| --- | --- | --- |
| `CLAUDE.md` | the router: how to operate, what to load | always |
| `.claude/rules/spec/<area>.md` | the spec, one module per area | when a file its `paths:` match is read or edited |
| `.claude/rules/docs-system.md` | these rules | when a file under `docs/` or `.claude/rules/`, or `CLAUDE.md`, is read or edited |
| `docs/ROADMAP.md` | planned, in progress, deliberately deferred | on demand |
| `docs/decisions/` | the ledger: `INDEX.md` plus one file per quarter (`2026-Q4.md`) | on demand |

Areas, used as INDEX tags and as spec module names: `infra`, `css`, `design`, `chrome`, `components`, `content`, `docs`, `process` (git, release, workflow). An entry's area is the module that holds its state, so filtering INDEX by area finds every entry behind a module.

**Transition note, deleted in Phase 3:** the spec modules arrive in Phase 2 and the router in Phase 3. Until then a section of `docs/CORE_SPEC.md` whose body is a pointer line lives in the module it names, a section that keeps its body is still the spec, and CORE_SPEC and ROADMAP stay in the default load.

## Writing a decision

Only when the owner asks, and only after proposing the entry in chat.

An entry is warranted by a choice with a rejected alternative a future session might re-propose, a change readers of the site can see, or an amendment to an earlier entry. Bookkeeping and mechanical rules go straight into the spec.

1. The next ID is the last INDEX row plus one.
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

By ID only: `D041`. Never by date and title, never by position ("the entry above"), never by git hash. Entries written before the ledger still contain date-and-title references, supersession markers and `CORE_SPEC §` references. They still resolve: INDEX keeps every date and title, and git keeps the old CORE_SPEC.

## Reading decisions

Search INDEX first: a grep returns whole rows. Then read only the entries you need, from their heading (`### D041 `). Never load a quarter file whole without a reason. For broad history questions, delegate the search to a subagent.

## Writing the spec (from Phase 2)

- Present tense. Replace rather than append.
- No dates, no "until / since / was", no owner stamps. No readings unless the number is the requirement (the 320px floor, 4.5:1 on model B).
- Point to values that live in code instead of restating them.
- A contrast ratio, in the spec or a commit message, names its backdrop and model (`css.md`, "Contrast models").
- Keep facts that live nowhere else, such as Cloudflare dashboard settings and external service state.
- One fact, one home.
- Each module ends with a "Settled, do not re-propose" list: one line per rejected idea, with its ID.
- Budget: about 24,000 characters per module, hard ceiling 40,000. In 200K-context sessions, Claude Code loads only the start of a longer on-demand rule file.
- Every line passes one test: would a session make a mistake without it?

## ROADMAP

Forward-looking, present tense. A completed item is deleted on completion: its state lives in the spec and its why in the ledger.

## INDEX

One line per entry, oldest first, new rows at the bottom: `| ID | Date | Area | Title | Status |`, the title exactly as in the entry's heading. Status is `active`, `amended by D…` (every amending ID, ascending), `superseded by D…`, or a label for a record that is not a decision. A row changes only in its status cell, plus its area cell when the vocabulary changes or the entry's state moves to another module.
