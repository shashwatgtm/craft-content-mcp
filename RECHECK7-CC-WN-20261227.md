# Wrong numbers release recheck 7

**READY WITH MINORS** with 0 blockers, 0 majors and 1 minor.

All four open findings from recheck 6 are closed. The three earlier closures held. Both profiles rejected every unsupported comparison in the fresh checks. One inherited wording fault remains. A power cut can be presented as a customer result in a labelled proof list.

I verified the full remote head at `30b56dd6`, confirmed the new report branch was absent and read `RECHECK6-CC-WN-20261226.md` at `37dd8cbf`. The comparison starts at `7b823fc0`. F9 and F10 are excluded.

## Findings

Lines refer to the new head. Closed grades are historical. All counts are per profile. ChatGPT and Claude agreed. No finding was deferred with a reason.

| ID | Grade | Status | File and lines | Evidence |
| --- | --- | --- | --- | --- |
| R4.1 Labelled proof lists | MAJOR | Closed | `src/content-repurposer.ts` 246 to 290, 371 to 387 | Neither “as” nor “until” turned the unrelated report into evidence. All 145 fresh negative list cases withheld the percentage and all 24 positive controls retained it. |
| R4.2 Unrelated reporter | MAJOR | Closed | `src/content-repurposer.ts` 185 to 195, 246 to 290, 328 to 337 | The report of a different event no longer supports the decline. All 145 fresh negative prose cases withheld the figure from cards. All 24 direct controls passed. |
| R4.3 Quote cards | MAJOR | Closed | `src/content-repurposer.ts` 294 to 325, 922 | Both quote forms rejected a reporter from another sentence. Across standalone and listed quotes, all 290 fresh negatives withheld the percentage and all 80 positive controls retained it. |
| R4.4 Modified rankings | MINOR | Closed | `src/content-repurposer.ts` 56 to 61 | All 18 rankings stayed out of the opening, subject and Core Message. Eight literal controls retained their wording without warnings. |
| R4.5 Missing copy | MINOR | Closed | `src/content-repurposer.ts` 415 to 417, 451 to 459 | Thirteen unusable inputs requested source text. Both usable controls produced ten drafts. |
| R4.6 Speaker credit | MINOR | Closed | `src/content-repurposer.ts` 388 to 395 | The three earlier lists and 32 ordering checks kept the speaker and role in LinkedIn, email, quote cards and newsletter. Each list counted two items. |
| R6.1 Valid comparisons | MINOR | Closed | `src/content-repurposer.ts` 148 to 156, 165 to 171, 328 to 337 | All 21 lost results returned. Both percentages remained together on measured cards. |
| R7.1 Incident described as a result | MINOR | Open, inherited | `src/draft.ts` 309, 362 to 363 | In a proof list, “power cut” becomes a customer result. Equivalent descriptions of the outage stay out. The unsupported percentage still stays off cards. |

### R7.1

I isolated the incident from the comparison and changed only the wording of the incident. In both profiles the tool counted a power cut as one usable result and promoted it as proof and a lead figure. This happened with the incident alone, before the decline, after it and as a separate list item. Substituting “power outage”, “outage” or “power failure” gave zero usable results in all four positions.

The result classifier accepts “cut” as an outcome verb even in a noun phrase. This behaviour was byte equal at both revisions. It deserves a separate text correction because the incident appears in drafts. I graded it MINOR because the unsupported numeric claim was withheld and the tool invented no figure. Check the grammatical use of “cut” before treating it as a reduction.

## Independent checks

I made local MCP tool calls through the current handler for both profiles. I repeated all 949 distinct inputs from recheck 6 and added 708 fresh cases and 106 follow up checks. The combined set contained 1,755 distinct inputs after removing duplicates.

The fresh set used 145 negative phrasings in each of four forms. Each column below counts a different form of the same underlying checks. For a negative case I checked the specific comparison in the card and the proof notes. A separate event credited in error is recorded above.

| Fresh negative checks | Labelled list | Ordinary prose | Standalone quote | Listed quote |
| --- | ---: | ---: | ---: | ---: |
| Active report with 48 connectors | 48 | 48 | 48 | 48 |
| Passive report before or after the result | 36 | 36 | 36 | 36 |
| Report in a separate sentence or clause | 24 | 24 | 24 | 24 |
| Other event orders and missing or invalid sources | 25 | 25 | 25 | 25 |
| Two percentages without a reporter | 12 | 12 | 12 | 12 |
| Unsupported comparisons reaching cards | 0 | 0 | 0 | 0 |

The connectors included “as”, “until”, “while”, “before”, “after”, “since”, “when”, “following”, “whereas”, “even though” and longer phrases. I moved the pilot details, reversed the order of the events and varied the person or team reporting the unrelated event. Direct team attribution, an operations lead and uppercase measurement still worked.

I varied the comparison link across “versus”, “compared with”, “compared to”, two forms of the abbreviation for “versus” and “against”. I placed the previous value first and last. All 48 measured rate controls passed and all 48 controls without a reporter withheld the claim. These are included in the fresh counts.

I also checked 32 quotes with an independently measured result and a separate remark before or after it. The quote could keep the surrounding words without adding them to a stat card. Follow up checks included 48 sentence boundary cases in both orders and 18 cases with two comparisons in one quote. All 12 quotes with a missing attribution withheld the unsupported figure. All six with two supported comparisons retained the quoted result.

Of the 949 earlier inputs, 49 changed. Twenty eight concerned the reporter and quote fixes. The other 21 restored the lost paired comparisons. Of 806 additional distinct inputs, 209 changed. These comprised 117 negative cases about reporting, 50 controls for measured observations and quote handling, and 42 paired rate cases.

## Regression guard

### Attribution of answer changes

I compared whole MCP responses for 10,352 distinct suite inputs per profile across 12 tools. All 9,533 earlier suite inputs stayed byte equal. Of 819 additional inputs, 285 changed. The remaining 534 stayed byte equal, bringing the unchanged total to 10,067. Only `content_repurposer` changed. Both profiles returned identical changed response pairs.

I checked each change at the intermediate builds. The first and last commits changed tests only. The table counts each changed answer once within its set. The independent probes and suite replay are separate sets.

| Commits affecting the answer | Cause | Suite | Independent |
| --- | --- | ---: | ---: |
| `c750e770` | Reporter and result in lists and prose | 81 | 104 |
| `5f5f8481` | Sentence checks inside a quote | 31 | 33 |
| `c750e770` and `5f5f8481` | Reporter and quote checks together | 3 | 18 |
| `5f5f8481` and `0fed36a9` | Quote checks and the measured sentence on the stat card | 34 | 40 |
| `02c21533` | Paired rates | 95 | 44 |
| `5f5f8481` and `02c21533` | Quote checks and paired rates together | 41 | 19 |
| Total | | 285 | 258 |

The three major fixes alone do not explain every change. The requested R6.1 repair also contributed to 136 suite answers and 63 independent answers. No change fell outside those four items.

I found no invented figure or default currency. Newly visible numbers came from proof and word counts, section numbering and the existing character limits in the reading guide. Unmarked costs stayed unmarked. Euro, pound and rupee controls kept the supplied amounts and units. I found no new punctuation dashes or exclamation marks in changed copy. The earlier marker, role and video timing responses were byte equal.

### Full suite

| Revision | Total | Passed | Failed | Skipped |
| --- | ---: | ---: | ---: | ---: |
| `0c69a09f` | 11,666 | 11,662 | 1 | 3 |
| `7b823fc0` | 11,952 | 11,948 | 1 | 3 |
| `30b56dd6` | 13,590 | 13,586 | 1 | 3 |

I compared test names and occurrence counts with the saved results for both earlier revisions. Every previous pass was retained. The three skips were unchanged. The sole failure at each revision was `scripts/test-in-field.mjs` at line 10. This requires the absent private HELIX_WORK fixtures, class NOISE.

In isolation, the 1,638 new tests produced 1,100 passes and 538 failures at the previous head. All 1,638 passed at the new head.

### Listings, build and styling

| Client | Previous SHA256 | Head SHA256 | Public listing |
| --- | --- | --- | --- |
| ChatGPT | `363237c4` | `363237c4` | Nine tools, byte equal |
| Claude | `363237c4` | `363237c4` | Nine tools, byte equal |

I compared complete `tools/list` responses using request ID 1. The private listing was also byte equal at `cbef3562`. Public listings and pages excluded `launch_copy_check`. Direct public calls still returned the unknown tool response.

Both `npm audit` and `npm audit --omit=dev` found zero vulnerabilities at both revisions. The head passed `npm run check:current-dist` with `PASS 252 committed dist files equal a fresh current build`.

The brand gate passed. No CSS, HTML, widget or panel file changed since `6b82f4b6`. No colours or font families were added. The manifest and lockfile stayed unchanged.

### Scope

All six commits ended with `[skip netlify] [skip ci]`.

| Commit | Change |
| --- | --- |
| `de442fb4` | Tests for the three majors and R6.1. |
| `c750e770` | R4.1 and R4.2 check what the reporter measured in lists and prose. |
| `5f5f8481` | R4.3 check each sentence in a customer quotation. |
| `02c21533` | R6.1 treat linked percentages as one observation. |
| `0fed36a9` | R4.3 limit the stat card to the measured sentence. |
| `30b56dd6` | R6.1 test the complete stat with an abbreviated comparison. Only tests changed. |

The seven changed paths were `src/content-repurposer.ts`, `src/build-profile.ts`, `dist/content-repurposer.js`, `dist/content-repurposer.js.map`, `dist/content-repurposer.d.ts.map`, `dist/build-profile.js` and `tests/repurposer-evidence-recheck6.test.mjs`.
