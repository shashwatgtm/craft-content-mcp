# Content fix round 2

All 7 branches passed the offline suite and the no build check. Each starts directly from the synced main commit `fe1ed30`. All 7567 cases that passed on main passed on every branch. Failures fell from 20 to 0 on each branch.

Each item number opens its report. The call count is the number of local tool calls on each side of the comparison. It excludes initialization and listing the tools.

| Item | Commit | Passed | Failed | Calls per side | Result |
| --- | --- | --- | --- | --- | --- |
| [3](https://github.com/shashwatgtm/craft-content-mcp/blob/codex/fix2-craft-content-3-20261212/FIX2-REPORT.md) | `54afd74d` | 8069 | 0 | 9 | Under load 13 of 14 checks passed before and 14 of 14 after. |
| [4](https://github.com/shashwatgtm/craft-content-mcp/blob/codex/fix2-craft-content-4-20261212/FIX2-REPORT.md) | `31f53ef7` | 8111 | 0 | 9 | All 28 saved texts matched. The editor passed at 3 widths in a simulated host and stays off by default. |
| [12](https://github.com/shashwatgtm/craft-content-mcp/blob/codex/fix2-craft-content-12-20261212/FIX2-REPORT.md) | `d6ff3dee` | 8086 | 0 | 17 | Named quote cards rose from 0 to 1. Partner cards fell from 1 to 0. Registry fields rose from 0 to 2. |
| [13](https://github.com/shashwatgtm/craft-content-mcp/blob/codex/fix2-craft-content-13-20261212/FIX2-REPORT.md) | `45423bcd` | 8116 | 0 | 13 | The approved sentence survived in 2 of 4 drafts before and 4 of 4 after. Skipped heading levels fell from 4 to 0. |
| [14](https://github.com/shashwatgtm/craft-content-mcp/blob/codex/fix2-craft-content-14-20261212/FIX2-REPORT.md) | `1a03b895` | 8142 | 0 | 22 | Clear prompts for missing facts rose from 0 to 9 tools. This includes the work in item 13. |
| [15](https://github.com/shashwatgtm/craft-content-mcp/blob/codex/fix2-craft-content-15-20261212/FIX2-REPORT.md) | `1b98afb9` | 8069 | 0 | 13 | All 30 result checks passed before and after with 0 pending assertions. The offline suite now passes. |
| [19](https://github.com/shashwatgtm/craft-content-mcp/blob/codex/fix2-craft-content-19-20261212/FIX2-REPORT.md) | `b1957db6` | 8083 | 0 | 65 | Correct country headings rose from 0 to 56 in 56 calls. Borrowed citations stayed at 0. |

## Checks and overlap

The local function handled 148 comparison calls on main and 148 on the fix branches. It returned version 2.2.25 throughout. All 9 definitions matched main in every comparison, including descriptions, schemas and metadata. Each comparison included a complete call to each of the 9 tools. The reports give the before and after text lengths and compare the full responses.

Every branch includes the offline checks from item 15 so it can run independently. Those checks use the reviewed 12 December inventory, verify the shipped JavaScript and keep the private release check separate. Item 14 already includes item 13. Runtime changes use the current profile with metadata only. The dependency lock stayed unchanged.

## Seen, not touched

The release has no TypeScript source. Verification used the shipped JavaScript. The same 3 private cases stayed unavailable on main and each branch. There were 0 new skips and 0 pending tests.

The editor still needs acceptance in the actual host. The remote reported 1 moderate dependency alert on main. The 4 closure candidates were left alone. No pull request, merge, deployment or live site change was made.
