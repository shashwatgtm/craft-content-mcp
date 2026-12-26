# Wrong numbers release recheck 8

**READY WITH MINORS** with 0 blockers, 0 majors and 1 inherited minor. No new release finding.

The complete remote head matched `827ea1cd`. I verified that `dbe1be4e` is its ancestor and the report branch was absent. I read `RECHECK7-CC-WN-20261227.md` at `a29af5cc`. The comparison uses `30b56dd6` for answers and `dbe1be4e` for the restyle. F9 and F10 remain known and excluded from the count.

## Comparison

Counts below are per profile. I made local MCP calls in the ChatGPT and Claude profiles and compared complete responses before inspecting individual fields. No markup was removed for the answer comparison.

| Check | Reference | ChatGPT | Claude |
| --- | --- | --- | --- |
| Successful answers across all nine tools | `30b56dd6` | 2,292 byte equal | 2,292 byte equal |
| Validation responses | `30b56dd6` | 295 byte equal | 295 byte equal |
| Recheck 6 and 7 inputs, included above | `30b56dd6` | 1,755 matched | 1,755 matched |
| `tools/list`, nine tools | `dbe1be4e` | `363237c4` at both | `363237c4` at both |
| `resources/list`, two resources | `dbe1be4e` | `deb99b47` at both | `deb99b47` at both |
| Public `resources/read` | `dbe1be4e` | Both byte equal | Both byte equal |

**Listing changes were zero.** There are no exceptions to enumerate. Both public listing bodies also matched `30b56dd6`. The resource addresses, order, tool descriptions, schemas and metadata were unchanged. The public result and chain documents matched the restyle at `9cea5d2e` and `b2972cf6` respectively. These document bodies differ from the earlier numbers branch, as expected for the restyle. Hashes are SHA256 prefixes of complete responses with request ID 1.

The private listings were also unchanged across all three revisions. Twelve tools matched at `cbef3562` and four resources at `adbcd02f`. All four private resource reads matched the restyle. The private launch checker stayed off both public lists.

### Answer coverage

I selected 60 successful answers per tool and kept the 292 validation responses encountered during selection. I also repeated the 949 distinct inputs from recheck 6 and the 806 additional inputs from recheck 7. Those 1,755 inputs added 1,752 successful answers and three validation responses. There was no overlap between the two sets. All 2,587 responses per profile were byte equal to the earlier numbers head.

| Tool | Successful | Validation | Differences |
| --- | ---: | ---: | ---: |
| `case_study_generator` | 60 | 23 | 0 |
| `content_repurposer` | 1,812 | 11 | 0 |
| `craft_content_improver` | 60 | 29 | 0 |
| `customer_result_to_content` | 60 | 38 | 0 |
| `newsletter_builder` | 60 | 33 | 0 |
| `sales_enablement_content` | 60 | 36 | 0 |
| `testimonial_capture` | 60 | 43 | 0 |
| `thought_leadership_series` | 60 | 44 | 0 |
| `webinar_script` | 60 | 38 | 0 |

### Findings

All previously closed findings stayed closed. Lines refer to the rebased head. Closed grades are historical.

| Finding | Grade | Status | File and lines | Evidence |
| --- | --- | --- | --- | --- |
| R4.1 Labelled proof lists | MAJOR | Closed | `src/content-repurposer.ts` 246 to 290, 371 to 387 | All 145 unsupported comparisons were withheld and 24 measured controls retained their result. |
| R4.2 Unrelated reporter | MAJOR | Closed | `src/content-repurposer.ts` 185 to 195, 246 to 290, 328 to 337 | All 145 negative prose cases withheld the figure from cards. All 24 positive controls passed. |
| R4.3 Quote cards | MAJOR | Closed | `src/content-repurposer.ts` 294 to 325, 922 | All 290 negative quote checks and 80 positive controls passed. A reporter in another sentence did not validate the decline. |
| R4.4 Modified rankings | MINOR | Closed | `src/content-repurposer.ts` 56 to 61 | All 18 rankings stayed out of the opening, subject and Core Message. Eight literal controls remained unflagged. |
| R4.5 Missing copy | MINOR | Closed | `src/content-repurposer.ts` 415 to 417, 451 to 459 | All 13 unusable cases requested source text. Both usable controls produced ten drafts. |
| R4.6 Speaker credit | MINOR | Closed | `src/content-repurposer.ts` 388 to 395 | The three original mixed lists and 32 ordering checks retained the speaker and role in four draft formats. |
| R6.1 Paired percentages | MINOR | Closed | `src/content-repurposer.ts` 148 to 156, 165 to 171, 328 to 337 | All 21 previously lost valid comparisons remained available. |
| R7.1 Incident classification | MINOR | Open, inherited | `src/draft.ts` 309, 362 to 363 | A power cut still becomes a customer result in labelled proof. The equivalent outage wording stays out. The unrelated percentage was withheld. |

The replays covered 48 connectors, changes of word order, active and passive reports, separate sentences and quotes with two observations. The earlier marker, role, video timing and currency checks also returned identical answers. I found no new default currency or invented figure.

## Restyle

I rendered local files in Chromium with reduced motion, the public content security policy and external requests blocked. I used the same tool results in corresponding widget views to isolate the presentation. I checked the rendered layout, header destinations, mark, typefaces, token values and horizontal overflow.

| Check against `dbe1be4e` | Desktop 1440 × 1024 | Mobile 375 × 812 |
| --- | --- | --- |
| Public pages | 16 of 16 matched | 16 of 16 matched |
| Populated widget views | 5 of 5 matched | 5 of 5 matched |
| `hx9-mark` | 40 × 40 px | 34 × 34 px |
| Public header and footer lockups | Passed | Passed |
| Widget header | One contact link | One contact link |
| Horizontal page overflow | None | None |

All 42 viewport screenshot pairs matched pixel for pixel. The 16 pages covered the home page, 404, connect, docs, FAQ, privacy, terms and all nine tools. The five widget views covered the repurposer, improver, customer result chain and two private views. Each widget had a plain brand label and one contact action pointing to the reviewed destination. The mobile contact action wrapped inside the header. The mark kept its signal red background, white italic letter and rounded corners. All public pages referenced the hub SVG, which matched `43403cc6` byte for byte.

The 13 shared CSS values for paper, clay, white, ink, muted, oxblood, hover, line, edge, link, signal, rose and mid rose matched the restyle. The nine core colours and four approved gradient stops were unchanged. I checked the values used by the separate chain stylesheet and widget templates against their own live counterparts. Fraunces and Instrument Sans remained in use. All public files and all three generated widget documents were byte equal to the restyle.

## Rebase scope

All 45 commits in `dbe1be4e..827ea1cd` ended with `[skip netlify] [skip ci]`. The sequence of commit subjects and the 47 changed paths matched the earlier series. I compared the patches for application source, tests and documentation separately from generated build profiles and the restyled snapshot. All 45 matched.

Only three of the 47 paths differed in their final bytes from `30b56dd6`. In `src/build-profile.ts` and `dist/build-profile.js` only the build identifier changed. In `tests/hardening-20261224/snapshots/content_repurposer.helix.normal.snap` the reviewed widget navigation replaced the original brand paragraph. The manifest and lockfile were unchanged.
## Regression tests

| Revision | Total | Passed | Failed | Skipped |
| --- | ---: | ---: | ---: | ---: |
| Live restyle `dbe1be4e` | 11,592 | 11,588 | 1 | 3 |
| Numbers before rebase `30b56dd6` | 13,590 | 13,586 | 1 | 3 |
| Rebased head `827ea1cd` | 13,602 | 13,598 | 1 | 3 |

I compared test names and occurrence counts. The head retained every pass from both reference revisions. It added 12 passes over the earlier numbers head and 2,010 over the live restyle. The same three tests were skipped throughout.

The sole failure in all three runs was `scripts/test-in-field.mjs` at line 10, class NOISE. The required private HELIX_WORK fixtures were unavailable, so this private gate remains unverified. No new failures appeared.

Both `npm audit` and `npm audit --omit=dev` found zero vulnerabilities at all three revisions. The rebased head passed `npm run check:current-dist` with `PASS 252 committed dist files equal a fresh current build`.
