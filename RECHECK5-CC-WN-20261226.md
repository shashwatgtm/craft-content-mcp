# Wrong numbers release recheck 5

**NOT READY** with 0 blockers, 3 majors and 0 minors.

The three fixes pass the original examples. The same three problems remain with small changes in word order or phrasing. They allow an unsupported result to appear as measured evidence or as a customer quote. All three previously closed minors stayed closed. F9 and F10 are excluded.

I confirmed the full remote head at `7d69bfa4` and the absence of the new report branch. I read `RECHECK4-CC-WN-20261226.md` at `662be645`. I compared the actual local MCP responses at `ab7b2aa2` and `7d69bfa4` in the ChatGPT and Claude profiles. All probe counts below are per profile. Both profiles agreed.

## Findings

All lines refer to `src/content-repurposer.ts` at `7d69bfa4`. Grades for closed findings are historical. No finding was deferred with a reason.

| ID | Grade | Status | Lines | Evidence |
| --- | --- | --- | --- | --- |
| R4.1 Labelled proof lists | MAJOR | Still open | 151, 225 to 229 | Putting the previous month first made all five unsupported changes usable and produced five stat cards. Putting it after the figure produced none. |
| R4.2 Unrelated reporter | MAJOR | Still open | 167 to 179, 194 | The team reported a route change. Using “after” attached that report to a separate decline and produced a stat card in both ordinary and labelled text. |
| R4.3 Quote cards | MAJOR | Still open | 151, 771 to 777 | Putting the previous month first produced five unsupported standalone quote cards and five in lists. The lists counted the quotes as usable. |
| R4.4 Modified rankings | MINOR | Closed | 56 to 61 | All 18 rankings stayed out of the opening, subject and Core Message. Eight literal controls kept their wording without a claim warning. |
| R4.5 Missing copy | MINOR | Closed | 265 to 269, 302 to 310 | All 13 empty or unusable cases requested source text, including spaced action labels and an empty title. Both usable controls produced ten drafts. |
| R4.6 Speaker credit | MINOR | Closed | 231 to 246 | The speaker and role stayed together in LinkedIn, email, quote cards and newsletter. The original three mixed lists still counted two items. The same credit survived 32 fresh checks with either item first. |

## Paired checks

### R4.1 and R4.3

In the original probes, both unsupported relative changes stopped producing stat cards. Both unsupported quotations stopped producing cards in each of the two formats. The operations lead controls still worked. The earlier comparisons using “compared with” also passed.

For a fresh pair I used a percentage decline in damaged shipments during a trial at several depots. I moved “relative to the previous month” from after the percentage to the beginning. The figure, scope, period and attribution stayed the same. The five unsupported cases had no reporter or credited a plan, schedule, target or forecast.

| Form | Previous head, period after figure | New head, period after figure | Previous head, period first | New head, period first |
| --- | ---: | ---: | ---: | ---: |
| Labelled list, unsupported stat cards | 5 | 0 | 5 | 5 |
| Standalone, unsupported quote cards | 5 | 0 | 5 | 5 |
| Listed, unsupported quote cards | 5 | 0 | 5 | 5 |

All 18 direct attribution controls kept the supplied result across both positions and all three forms. These covered the team, an operations lead and uppercase measurement wording.

Line 151 recognises the relative comparison when a quantity precedes the phrase. When the phrase comes first, line 226 sends the list to the general parser and line 773 skips the measurement check for the quote. Recognise the baseline in either position and validate the result before counting proof or making a card.

### R4.2

The four earlier staffing cases now produce zero unsupported stat cards. In a fresh pair, the team reported a route change. A separate clause described a decline in damaged shipments. Changing only “following” to “after” brought back the unsupported card.

| Wording | Previous head, ordinary and labelled | New head, ordinary and labelled |
| --- | ---: | ---: |
| Following the event reported by the team | 2 | 0 |
| After the event reported by the team | 2 | 2 |
| Event removed | 0 | 0 |
| Event in a separate sentence | 0 | 0 |

The six direct attribution controls passed. The boundary at line 167 separates “following” but leaves “after” in the clause searched for a reporter. Check that the reporter measured the result itself before accepting the comparison.

## Regression guard

I repeated the 149 comparison, ranking and metadata cases, nine quote and credit cases, 192 focused cases, 87 variants and 30 paired checks. I added 126 fresh cases and 80 checks of word order and speaker credit. These counts describe probe runs and include overlapping inputs.

The first three groups returned byte identical answers across revisions. All 83 marker checks stayed clean across the returned fields. Instructions stayed in Held. The 36 unsupported reporter controls stayed out and all 18 valid ones passed. The service level, period, group size and private source warning checks held. No default video timing appeared.
### Answer changes

I compared full response bodies for each profile. I also replayed changed inputs at `769fc82c` and `9c2751da` to identify which commit changed the answer. The columns below describe separate sets and should not be added together.

| Cause | Suite replay | Independent probes |
| --- | ---: | ---: |
| R4.1 at `769fc82c` withheld an unsupported result in a proof list | 4 | 42 |
| R4.2 at `9c2751da` separated a report of another event | 4 | 8 |
| R4.3 at `7d69bfa4` withheld a standalone quote | 2 | 17 |
| R4.1 and R4.3 together withheld a listed quote and corrected its proof count | 2 | 17 |
| Changed answers | 12 | 84 |
| Byte equal answers | 9,316 | 553 |
| Distinct inputs | 9,328 | 637 |

The suite replay covered 12 tools. Every one of the 9,294 prior inputs stayed byte equal. Of 34 additional inputs, 12 changed. The only affected tool was `content_repurposer`. Both profiles changed on exactly the same inputs and returned identical response pairs. There were no unexplained differences.

Of the four R4.1 suite changes, two removed the sole unsupported stat card. Two removed an unsupported card while retaining an independently measured result. The four R4.2 changes removed cards in both ordinary and labelled prose. The remaining four changes removed unsupported customer quotes, two standalone and two listed.

I found no invented figure or default currency. The only numeric value newly present in changed answers beyond the input and prior answer was zero in proof counts. Costs without a currency stayed unmarked. Euro, pound and rupee controls kept the supplied units and amounts. No new punctuation dashes or exclamation marks appeared in changed copy.

### Suite and build

| Revision | Total | Passed | Failed | Skipped |
| --- | ---: | ---: | ---: | ---: |
| `0c69a09f` | 11,666 | 11,662 | 1 | 3 |
| `ab7b2aa2` | 11,828 | 11,824 | 1 | 3 |
| `7d69bfa4` | 11,848 | 11,844 | 1 | 3 |

The table uses the clean head rerun. The first head run with call capture passed 11,843 tests, failed two and skipped three. The additional failure was `large and adversarial inputs run quickly` at `tests/run22-echo-gaps.test.mjs` line 203. One sample exceeded the CPU growth ratio. The test, timing helpers and `dist/echo-safe.js` were byte equal to the base. The test passed three isolated runs and the clean full rerun. I classify this as timing NOISE.

I compared names and occurrence counts against the saved `0c69a09f` results and the fresh `ab7b2aa2` run. The clean rerun retained every prior pass. The only failure at all three revisions was `scripts/test-in-field.mjs` at line 10. It requires the absent private HELIX_WORK fixtures, class NOISE. The three skips were unchanged. In isolation, all 20 added tests failed on the previous head and passed on the new head.

Both `npm audit` and `npm audit --omit=dev` reported zero vulnerabilities at both tested revisions. The head passed `npm run check:current-dist` with `PASS 252 committed dist files equal a fresh current build`.

### Listings and styling

| Client | Previous SHA256 | Head SHA256 | Public listing |
| --- | --- | --- | --- |
| ChatGPT | `363237c4` | `363237c4` | Nine tools, byte equal |
| Claude | `363237c4` | `363237c4` | Nine tools, byte equal |

I compared whole `tools/list` responses using request ID 1. The private list was also byte equal at `cbef3562`. Public listings and pages excluded `launch_copy_check`. Direct public calls still returned the unknown tool response.

The brand gate passed. No CSS, HTML, widget or panel file changed since `6b82f4b6`. No colours or font families were added. The manifest and lockfile stayed unchanged.

### Scope

The three commits since `ab7b2aa2` ended with `[skip netlify] [skip ci]`. The seven changed paths were `src/content-repurposer.ts`, `src/build-profile.ts`, `dist/content-repurposer.js`, `dist/content-repurposer.js.map`, `dist/content-repurposer.d.ts.map`, `dist/build-profile.js` and `tests/owner-20261225.test.mjs`.
