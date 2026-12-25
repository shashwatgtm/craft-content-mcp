# Wrong numbers release recheck 4

**NOT READY** with 0 blockers, 3 majors and 0 minors.

The remote head matched `ab7b2aa2` and the report branch was absent. I read `RECHECK3-CC-WN-20261226.md` at `8b6c09ed`. The finding comparison starts at `93cad64a`. The cumulative regression base is `0c69a09f`. F9 and F10 are excluded.

The new head passed the original checks for all six findings. Three findings remain open because equivalent wording still produces unsupported cards. I counted the same three output paths as in recheck 3. The first and third share a comparison detector. No finding was deferred with a builder explanation.

## Finding status

All references below are to `src/content-repurposer.ts` at the new head. Counts are per client. ChatGPT and Claude agreed.

| ID | Previous grade | Status | Lines | Evidence |
| --- | --- | --- | --- | --- |
| R4.1 Labelled proof lists | MAJOR | Still open | 142 to 148, 220 to 223 | The original 30 unsupported cards fell to zero across 65 negative cases. All 13 measured controls passed. A change expressed relative to a previous month still becomes usable proof and a stat card with no reporter or only a plan. |
| R4.2 Unrelated reporter | MAJOR | Still open | 159 to 181, 189 | The original shift report no longer validates the change. A staffing event before the change or a later reference to a staffing change reported by the team still supplies the apparent reporter in both ordinary and labelled prose. |
| R4.3 Quote cards | MAJOR | Still open | 142 to 148, 761 to 764 | All four earlier unsupported quotes are withheld. A change expressed relative to a previous month still reaches a quote card with no reporter or only a plan, both alone and in a proof list. |
| R4.4 Modified rankings | MINOR | Closed | 56 to 61 | All 18 rankings were withheld from the hook, email subject and Core Message, including the eight earlier B2B and transport failures. All eight literal number controls survived without a claim warning. |
| R4.5 Missing copy | MINOR | Closed | 257 to 260, 295 to 302 | Sender and reader action labels with spaces before the colon and an empty title now request source text. None produce empty draft sections. Usable text and a supported result alone still produce drafts. |
| R4.6 Speaker credit | MINOR | Closed | 220 to 233 | The credit and role stayed with the quote in LinkedIn, email, quote cards and newsletter. The proof count returned from three to two whether the comparison was measured, unreported or attributed to a plan. |

## Evidence for the three majors

I called the local MCP handler with synthetic inputs. I used the same numbers, observation period and scope when varying the wording. These results were identical across both client profiles.

### R4.1 and R4.3

The input gave a percentage decrease relative to the previous month. The only difference within each pair was replacing **compared with** by **relative to**. I tested no reporter, attribution to a plan and measurement by an operations lead. I checked the stat card, quote card and usable proof count separately.

| Form | Attribution | Compared with | Relative to |
| --- | --- | --- | --- |
| Labelled list | None or plan | No usable result or stat card | Usable result and stat card in both cases |
| Standalone customer quote | None or plan | No quote card | Quote card in both cases |
| Customer quote in a proof list | None or plan | No usable result or quote card | Usable result and quote card in both cases |
| All three forms | Operations lead | Supplied result kept | Supplied result kept |

The comparison detector recognises some baseline phrases and misses the second wording. An unrecognised list item goes to the general parser. A quote skips measurement validation unless the same detector recognises a comparison. Both paths should verify the reporter before using a numeric comparison. A quote label alone cannot establish who measured the result.

### R4.2

The team reported a staffing change. A separate clause described a decline in late arrivals. The team did not report the decline. I placed the staffing event before the decline using **before**, then after the decline using **following** and a passive reporting clause.

| Source form | Event in same sentence | Event removed | Separate sentence |
| --- | ---: | ---: | ---: |
| Ordinary prose | 2 unsupported cards | 0 | 0 |
| Labelled proof | 2 unsupported cards | 0 | 0 |

The detector still accepts a reporting verb attached to the staffing event. Require the reporting clause to refer to the comparison. Direct attribution to the team, operations lead and uppercase measurement remained valid.

These remaining cases reproduced at the earlier head and cumulative base too. The new commits fixed the original examples without closing every route to the same errors.

## Regression guard

I repeated the earlier 149 comparison, ranking and metadata cases, nine quote and credit cases, and 192 other focused cases. The responses at `93cad64a` matched the records from recheck 3. I also ran 87 closely related cases and 30 paired checks to isolate the remaining faults. The repeated client response pairs and the paired check outcomes agreed across profiles.

All 83 marker checks remained clean, including the panel. Instructions remained in Held. The earlier 36 negative reporter controls produced no cards and all 18 valid comparisons kept their supplied attribution. No default video timings returned. The earlier service level, observation window, group size and private source warning checks passed.

### Answer comparison

I replayed 9,294 distinct inputs per client through the local MCP handler. I compared complete responses at `0c69a09f` and `ab7b2aa2`. Of these, 659 differed and 8,635 were byte equal. Both profiles changed on exactly the same inputs and produced identical before and after pairs. Only `content_repurposer` changed.

I checked intermediate revisions to attribute the differences. Each changed answer appears once below. Where an earlier fix also contributed, the table lists the change in this round.

| Cause | Previous 9,105 inputs | Additional 189 inputs |
| --- | ---: | ---: |
| Earlier fixes alone | 493 | 10 |
| R4.1 Comparison eligibility and prior values | 0 | 86 |
| R4.2 Reporter and event separation | 0 | 36 |
| R4.3 Quote eligibility | 2 | 8 |
| R4.1 and R4.3 together | 0 | 4 |
| R4.5 Metadata and empty titles | 0 | 10 |
| R4.6 Speaker credit | 2 | 8 |
| Total | 497 | 162 |

The earlier fixes cover markers, reporter validation, list parsing, rankings, source requests and video timings. No difference was unattributed. New numeric labels were word counts, proof counts and tweet numbers. The ranking cases corrected in this round returned to the cumulative base behaviour, so they do not add a row to the difference count.

Among the 9,105 previous inputs, 11 answers changed since recheck 3. Two dropped unsupported quote cards. Nine restored the quote credit at `807ab67f`. Seven of those nine returned exactly to the cumulative base responses and two kept other prior fixes.

### Full suite

| Revision | Total | Passed | Failed | Skipped |
| --- | ---: | ---: | ---: | ---: |
| `0c69a09f` | 11,666 | 11,662 | 1 | 3 |
| `ab7b2aa2` | 11,828 | 11,824 | 1 | 3 |

I compared test names and occurrence counts. The head retained every base pass and added 162. The same three tests were skipped. The only failure at both revisions was `scripts/test-in-field.mjs` at line 10. The private HELIX_WORK fixture set was absent, class NOISE.

All 50 added owner tests failed when run separately against `93cad64a` and passed on `ab7b2aa2`. The revised unmarked quote test also checks that an unsupported comparison is withheld while a supported comparison and an ordinary quote remain. The paired checks above explain the three findings that remain open despite those passes.

### Listings, dependencies and styling

| Client | Base SHA256 | Head SHA256 | Whole response |
| --- | --- | --- | --- |
| ChatGPT | `363237c4` | `363237c4` | Byte equal |
| Claude | `363237c4` | `363237c4` | Byte equal |

I used request ID 1 to compare the full `tools/list` body. Both public profiles listed nine tools. The private list was byte equal at `cbef3562`. Public listings and pages excluded `launch_copy_check`. Direct public calls still returned the unknown tool response.

Both `npm audit` and `npm audit --omit=dev` reported zero vulnerabilities at both revisions. The head passed `npm run check:current-dist` with `PASS 252 committed dist files equal a fresh current build`.

**Brand gate passed.** No CSS, HTML, widget or panel file changed since `6b82f4b6`. No colours or font families were added. The manifest and lockfile did not change.

## Scope

All 19 commits since `0c69a09f` ended with `[skip netlify] [skip ci]`. This round comprised nine commits after `93cad64a`.

| Commit | Finding and purpose |
| --- | --- |
| `e2f0dc36` | R4.1 Check comparison eligibility before proof parsing. |
| `1df08f9f` | R4.2 Limit reporter matching to the change clause. |
| `82a679d9` | R4.3 Check comparisons before adding quote cards. |
| `aade5125` | R4.4 Distinguish ranked products from transport numbers. |
| `728eee08` | R4.5 Normalise spaced metadata and remove empty titles. |
| `807ab67f` | R4.6 Preserve the speaker and job title in mixed lists. |
| `6d70ab57` | R4.1 Recognise explicitly labelled previous values. |
| `9733c030` | R4.2 Exclude leading reports of unrelated events. |
| `ab7b2aa2` | R4.3 Test unmarked quotes with and without a reporter. Only tests changed. |

The eight paths changed this round were `src/content-repurposer.ts`, `src/build-profile.ts`, `dist/content-repurposer.js`, `dist/content-repurposer.js.map`, `dist/content-repurposer.d.ts.map`, `dist/build-profile.js`, `tests/owner-20261225.test.mjs` and `tests/run21c-k2-draft-faults.test.mjs`.
