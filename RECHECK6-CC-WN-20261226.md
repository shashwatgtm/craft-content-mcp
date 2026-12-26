# Wrong numbers release recheck 6

**NOT READY** with 0 blockers, 3 majors and 1 minor.

Both profiles now withhold all the unsupported cards from the original recheck 5 examples. A report of an unrelated event can still supply the apparent reporter for a change. This affects labelled proof, ordinary prose and customer quotes. I kept the three output findings from recheck 5 and counted a new regression in valid comparisons once.

I confirmed the full remote head at `7b823fc0`, confirmed the report branch was absent and read `RECHECK5-CC-WN-20261226.md` at `69aad21c`. The comparison starts at `7d69bfa4`. F9 and F10 are excluded.

## Findings

All line numbers refer to `src/content-repurposer.ts` at `7b823fc0`. Counts are per profile. No finding was deferred with a reason. Grades for closed findings are historical.

| ID | Grade | Status | Lines | Evidence |
| --- | --- | --- | --- | --- |
| R4.1 Labelled proof lists | MAJOR | Still open | 249, 261, 292 to 308 | All five earlier cases with the previous month first now produce no usable result. With “as” or “until”, the report of a till fault still makes an unrelated decline usable and creates a stat card. |
| R4.2 Unrelated reporter | MAJOR | Still open | 176 to 185, 249, 261 | Both earlier failures using “after” are fixed. With “as” or “until” the team reporting the fault still appears to have measured a separate change in ordinary and labelled prose. |
| R4.3 Quote cards | MAJOR | Still open | 249, 843 to 844 | The ten previous unsupported quotes are withheld. The new wording still produces standalone and listed quote cards. The reporter can even come from a separate sentence inside the quote. |
| R4.4 Modified rankings | MINOR | Closed | 56 to 61 | All 18 rankings stayed out of the opening, email subject and Core Message. Eight literal controls retained their wording without a warning. |
| R4.5 Missing copy | MINOR | Closed | 336 to 338, 372 to 380 | All 13 unusable inputs requested source text. Both usable controls produced ten drafts. The distinct regression in recognising valid evidence is below. |
| R4.6 Speaker credit | MINOR | Closed | 309 to 316 | The three original mixed lists and 32 ordering controls retained the speaker and role in LinkedIn, email, quote cards and newsletter. Each list counted two items. |
| R6.1 Valid comparisons | MINOR | New | 157 to 162, 257 to 258, 295 to 308, 843 to 844 | Two percentages linked by “versus” or “compared with” can be rejected as two separate comparisons. Three previous controls and 18 new ones lost valid output. |

## Evidence from actual tool calls

I called the local MCP handler in both the ChatGPT and Claude profiles. I repeated the 637 distinct inputs from recheck 5 and added 344 probe runs, including paired controls. Across the combined 949 distinct inputs the profiles agreed.

### Word order and reporter checks

The original five unsupported changes with the reference period first now produce zero stat cards, zero standalone quote cards and zero listed quote cards. The 18 directly attributed controls still work in both orders. The earlier route change reported by a team no longer supports a separate result with either “following” or “after”.

I tested 12 fresh arrangements of a single percentage change and its reference period. They covered “compared with”, “versus”, “since”, a relative phrase in the middle, the month before, the prior month and the previous month first and last. For each I checked a proof list, a standalone quote and a listed quote. All 72 cases with no reporter or only a plan were withheld. All 36 controls with an operations lead kept their measured result.

I then varied which event the team reported. The team reported a till fault. The second event was a decrease in incorrect refunds during a trial at several stores. The reporter, inputs, observation period and scope stayed fixed within each pair. The comparison had either a starting and ending percentage or a single percentage relative to the previous month.

| Connection between the fault and the decline | Ordinary prose, two values | Labelled list, either form | Standalone and listed quotes, either form |
| --- | --- | --- | --- |
| As | Unsupported stat card | Usable and on a stat card | Unsupported quote cards |
| While | Withheld | Withheld | Withheld |
| Until | Unsupported stat card | Usable and on a stat card | Unsupported quote cards |
| Before | Withheld | Withheld | Withheld |
| After or since | Withheld | Withheld | Withheld |
| Report removed | Withheld | Withheld | Withheld |

The other checks placed the report before or after the decline using “before”, “after”, “since” and “following”. The original negative cases stayed out. Direct team attribution, measurement by an operations lead and uppercase attribution worked for the ordinary range controls.

Line 176 leaves both events together for “as” and “until”. Line 249 accepts a reporting verb anywhere before the figure in that text. The list and quote checks reuse the decision. With the two events in separate complete sentences inside a customer quote, all four combinations of comparison and quote placement still made a quote card. The report of the fault did not establish who measured refunds. Check which event the reporting verb describes and validate each quoted comparison in its own sentence.

### R6.1

Three previously passing comparisons lost a valid card. In one case the supported result was the only usable source and the tool requested more text. I repeated the check with two percentages, two connectors, three identified reporters and four output paths.

| Path | Valid results at the previous head | Valid results at the new head |
| --- | ---: | ---: |
| Ordinary prose, stat card | 6 | 6 |
| Labelled list, stat card | 6 | 0 |
| Standalone quote, quote card | 6 | 0 |
| Listed quote, quote card | 6 | 0 |

The standalone quote still supplied a stat card. Removing the baseline percentage or using a range with “from” and “to” preserved the expected cards. The new period pattern matches the two percentages separately. Line 258 rejects the second match even though both values describe one observation. Recognise both bounds of the same change together before checking for a second observation. I graded this MINOR because it suppresses valid evidence without inventing a result.

## Regression guard

### Suite replay

I compared full responses across 12 tools for 9,533 distinct inputs per profile. There were 9,446 byte equal answers and 87 changes. Only `content_repurposer` changed. The changed inputs and full response pairs agreed across profiles. I replayed each change at the intervening revisions to attribute it.

| Cause | Answers |
| --- | ---: |
| R4.1 at `57a070ed` withheld ten unsupported results and restored one measured result | 11 |
| R4.2 at `db8a4e21` separated the reporter or period from another event | 26 |
| R4.2 at `8873ba4b` checked the subject of a passive report and the baseline metric | 12 |
| R4.2 at `3f369282` checked restrictions on the reporter | 16 |
| R4.3 at `519d8485` withheld unsupported quotes | 11 |
| R4.1 and R4.3 at `57a070ed` and `519d8485` corrected listed quotes and proof counts together | 11 |

One of the 9,328 prior inputs changed. It lost a card and quote that borrowed their period from a different metric. The other 86 changes came from 205 new inputs. There were no unattributed changes. I found no invented figure or default currency. New numbers beyond the prior answer and input were a zero in proof counts and a tweet index. There were no new punctuation dashes or exclamation marks in changed copy.

### Independent checks

Of 949 distinct inputs, 819 answers stayed byte equal. I traced the 130 changes through intermediate builds. Each answer is counted once.

| Cause | Answers | Commit |
| --- | ---: | --- |
| Withheld an unsupported result | 26 | `57a070ed` |
| Kept the parts of a valid observation together in the proof count | 9 | `57a070ed` |
| Withheld an unsupported standalone quote | 21 | `519d8485` |
| Withheld a listed quote and corrected its proof count | 21 | `57a070ed` and `519d8485` |
| Separated an unrelated report | 32 | 28 at `db8a4e21` and 4 at `8873ba4b` |
| R6.1 lost a valid comparison | 21 | 8 at `57a070ed`, 7 at `519d8485` and 6 at both |

The earlier 83 marker and role checks, 36 negative and 18 positive reporter controls and video timing checks were byte equal. No default video duration appeared. Costs without a currency remained unmarked. Euro, pound and rupee controls kept the supplied amounts and units.

### Full suite

| Revision | Total | Passed | Failed | Skipped |
| --- | ---: | ---: | ---: | ---: |
| `0c69a09f` | 11,666 | 11,662 | 1 | 3 |
| `7d69bfa4` | 11,848 | 11,844 | 1 | 3 |
| `7b823fc0` | 11,952 | 11,948 | 1 | 3 |

I compared the full head run with the recorded results for both earlier revisions by test name and occurrence count. Every previous pass remained a pass and the skips were unchanged. The sole failure at all three revisions was `scripts/test-in-field.mjs` at line 10. It requires the absent private HELIX_WORK fixtures, class NOISE.

All 104 added tests passed on the head. Separately, 92 failed and 12 passed against the previous head. The existing test in `tests/run21c-k2-draft-faults.test.mjs` now checks that a period describing another metric cannot support a result and retains a control with its own period.

### Listings, build and style

| Client | Previous SHA256 | Head SHA256 | Public listing |
| --- | --- | --- | --- |
| ChatGPT | `363237c4` | `363237c4` | Nine tools, byte equal |
| Claude | `363237c4` | `363237c4` | Nine tools, byte equal |

I compared full `tools/list` responses with request ID 1. The private listing was also byte equal at `cbef3562`. Public listings and pages excluded `launch_copy_check`. Direct public calls still returned the unknown tool response.

Both `npm audit` and `npm audit --omit=dev` reported zero vulnerabilities at both revisions. The head passed `npm run check:current-dist` with `PASS 252 committed dist files equal a fresh current build`.

No CSS, HTML, widget or panel file changed since `6b82f4b6`. No colour or font family was added. The manifest and lockfile stayed unchanged.

### Scope

All six commits ended with `[skip netlify] [skip ci]`.

| Commit | Change |
| --- | --- |
| `57a070ed` | R4.1 Check the reference period in either order. |
| `db8a4e21` | R4.2 Check the metric, period and reporter together. |
| `519d8485` | R4.3 Apply the observation check to quotes. |
| `8873ba4b` | R4.2 Check passive attribution and explicit baseline metrics. |
| `3f369282` | R4.2 Check restrictions on the reporter in both positions. |
| `7b823fc0` | R4.2 Test a period attached to another metric. Only tests changed. |

The eight paths were `src/content-repurposer.ts`, `src/build-profile.ts`, `dist/content-repurposer.js`, `dist/content-repurposer.js.map`, `dist/content-repurposer.d.ts.map`, `dist/build-profile.js`, `tests/owner-20261225.test.mjs` and `tests/run21c-k2-draft-faults.test.mjs`.
