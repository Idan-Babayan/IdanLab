---
paths:
  - "src/lib/ec-terminal.mjs"
  - "src/styles/chrome.css"
---

# Code blocks

## Code-block colour roles

`src/lib/ec-terminal.mjs`, an Expressive Code plugin, gives every code token a role class, `cx-<role>`, and the roles block in `chrome.css` colours each role per theme in `@layer chrome`, without `!important`, so a keyword, a string or a flag reads the same in every language. The plugin binds to the `@expressive-code/core` that Expressive Code loads (see `infra.md`, "Dependencies and the lockfile"). See D162.

- **Token roles come from colour pairs.** Expressive Code passes a plugin no scopes, so with both themes pinned (`expressiveCode.themes`) the (dark, light) pair a token renders in, contrast adjustment and marked-line variants included, names its role; an unknown pair falls back on its dark colour alone, then stays Expressive Code's. A theme change needs a new pair table.
- **Line kinds.** A block with a prompt line is a transcript, and its lines that are neither prompt nor comment are output (`cx-out`): plain ink, with only its entities coloured. A comment in a transcript starts at column 0, and an indented `#` there is output. A shell-language block without a prompt is a script, every line a command, so output with no prompt goes in a `text` fence (see `content.md`, "Writing a writeup"). A prompt the `PROMPTS` table does not know leaves its block a script or plain code: add a new prompt style there first.
- **Commands by position, never by name:** a command is found by its place in the line, and every command is one style (`cx-cmd`). Only the privilege group is named (`cx-priv`: sudo, su, doas, runas, pkexec), in the vuln callout's magenta, its label ink on paper: change the two together (see `components.md`, "Callout"). See D136, D163.
- **Every role sets its `font-style`,** because Expressive Code's own italics do not reach a classed span: comments italic, the rest upright, commands and privilege bold.
- **Contrast.** The colours are literals in the roles block, one rule per colour and theme, grouping the roles that share it. Every light role clears 5:1 on the light frame (`--ec-frm-edBg`, model B), so a darker frame means re-measuring them all. Every role on a marked line clears 4.5:1 on its tint (model B), except comments and the privilege magenta on a dark marked line: a fence that marks such a line needs a marked-line ink first.
- **The marked line** (`{n}`, `.ec-line.mark`) takes a low lime tint under the roles; if a token ever muddies, lower the tint. Its bar is Expressive Code's own, the code cell's inline-start border, recoloured to `--sl-color-accent`: never draw a second bar, which pushes the text 2px right where Expressive Code's keeps it in line. The accent clears the 3:1 a state shape needs on the frame and the tint (model B); the light decorative lime (`--tp-deco-lime`) does not, so it stays in the tint, and a retune of that token re-measures every role on a marked line. Layer order beats Expressive Code's defaults, so no `styleOverrides`. An upgrade re-checks the bar (see `infra.md`, "Upgrade path"). See D038, D139.

## Settled, do not re-propose

- The code role rules in the unlayered tail with `!important`: rejected, the layered rules compute identically on every code span. See D162.
- Command colours by name-list category (privilege, recon, network, inspection): rejected, an unlisted tool falls through. See D162.
- sudo in the command sand: rejected, privilege keeps the vuln callout's magenta. See D162.
- Light sudo kept inside the fixed magenta anchor, which is the dark value alone: rejected, the contrast that justified it describes a background no frame paints. See D136.
- Full shell syntax colour on output lines, or one dim colour for all output: rejected, the first is noise and the second reads as a comment. See D162.
- Light prompts in `#4d5888` or `#353f66`: rejected, too tinted and too close to the body ink. See D162.
- `open` and `Enabled` in the code output ink: rejected, they keep the string green. See D163.
- A cyan bar on a marked code line, or the line's own border kept beside Expressive Code's: rejected, a marked line keeps one bar, in the accent. See D139.
