# Wrong numbers release recheck

**NOT READY** with 0 blockers, 2 majors and 5 minors.

The event 2 head matched the remote at `0c69a09f`. The report branch was absent. I read `REVIEW-CC-WRONG-NUMBERS-20261225.md` at `50bb3917` with git show. The review base is `34fdbe31`. The styling comparison starts at `6b82f4b6`. F1 through F3 are waived and excluded.

## Findings

| Severity | File | Line | Finding |
| --- | --- | --- | --- |
| MAJOR | `src/content-repurposer.ts` | 57, 61 to 62 | F4. A line break or markup between a header and its role leaves the role in the hook, subject, Core Message and nine draft bodies. A channel label survives too. An incomplete delimiter also reaches the reading guide. Handle role and channel text across markup and line breaks before selecting copy. |
| MAJOR | `src/content-repurposer.ts` | 125, 131 | F6. The parser accepts a plan or schedule as the measurer. Both clients turn the comparison into usable proof and a stat card without an identified reporter. The base withheld both cards. Require an attribution that identifies who measured or reported the result. |
| MINOR | `src/content-repurposer.ts` | 54, 87 | F5. A bus route and an instruction to write a numeral are mistaken for rankings in both fields. The whole ordinary sentence is removed. |
| MINOR | `src/content-repurposer.ts` | 169, 220 | F5. When the only source sentence is an unsupported exclusivity claim, the new filter removes it but still produces ten sections. The LinkedIn opening is a full stop. Ask for usable source material when nothing remains. |
| MINOR | `src/content-repurposer.ts` | 547 to 561 | F4 text check. Recovering a safe sentence from marked up instructions newly emits the video template with a default 60 to 90 second duration and fixed section timings. No duration was supplied. The template predates this round but the base emitted no video for this input. |
| MINOR | `package-lock.json` | 1329 | F9. Clean installation still fails under npm 10.9.4 on both revisions. |
| MINOR | `REVIEW-CC-WRONG-NUMBERS-20261225.md` | 28 | F10. The prior review records a missing comparison set. The 1,975 inputs and 20 answer changes remain unavailable. This line is the evidence at `50bb3917`, since the missing files have no source line. |

## Scope

All six commit messages end with `[skip netlify] [skip ci]`. Neither `package.json` nor the lockfile changed. The following list covers all 21 paths. Each commit also updated `src/build-profile.ts` and `dist/build-profile.js` for the generated build identifier.

| Commit | Finding | Change |
| --- | --- | --- |
| `f00ebf6d` | F4 | Strip chat headers and attached roles before drafting and quoting. |
| `08bb54d4` | F5 | Withhold unsupported rankings and exclusivity claims. |
| `13bb6d11` | F6 | Recognise counted scope and attribution on comparison cards. |
| `ff3df4c2` | F7 | Preserve the service level reporter and observation window. |
| `71d4a7f0` | F8 | Keep group size with a single member's result. |
| `0c69a09f` | F11 | Restore the private checker's limitations. |

F4 through F8 also updated `tests/owner-20261225.test.mjs`. F5 updated the same repurposer files as F4 and F6 except for the declaration map. The remaining paths are grouped below.

| Findings | Other changed files |
| --- | --- |
| F4, F5 and F6 | `src/content-repurposer.ts`, `dist/content-repurposer.d.ts.map`, `dist/content-repurposer.js`, `dist/content-repurposer.js.map` |
| F7 | `dist/sales-enablement.d.ts.map`, `dist/sales-enablement.js`, `dist/sales-enablement.js.map`, `src/sales-enablement.ts` |
| F8 | `dist/thought-leadership.d.ts.map`, `dist/thought-leadership.js`, `dist/thought-leadership.js.map`, `src/thought-leadership.ts` |
| F11 | `src/wave2-checkers.ts`, `dist/wave2-checkers.d.ts.map`, `dist/wave2-checkers.js`, `dist/wave2-checkers.js.map`, `tests/hardening-20261224/snapshots/launch_copy_check.text.normal.snap`, `tests/launch-copy-draft.test.mjs` |

## F4 in ChatGPT and Claude

I used a synthetic case with two instructions, a chat header with a role and an ordinary sentence. I checked the hook, subject, Core Message, ten draft bodies when present, source notes, reading guide and role decisions. Both clients agreed.

| Input | Base | Head |
| --- | --- | --- |
| Instructions and trailing header in `key_message` | Both instructions held. The fragment became the hook, subject and Core Message, reproducing the fault described for answer 6938. | The ordinary source sentence supplies all three. All ten drafts and the guide are clean. |
| Same text in `source_content` | This synthetic form produced drafts with the fragment in the hook and subject. | The tool requests source text and produces no drafts. |
| Complete marker alone | A bare key supplied the hook, subject and Core Message. A bare source produced drafts. | A bare key falls back to the source. A bare source requests text. |
| Start, middle, end, bracketed instructions, system tags, role delimiters, outer markup and adjacent safe prose | Marker text leaked or safe words were lost. | The normal sentence survives with no fragment. Both instructions appear once each in Held when supplied. |
| Role separated by a line break or wrapped in markup, and a header with a channel | Header material reached the drafts. | Delimiters disappear but the role or channel remains. After both instructions are held, the remaining word alone can supply the hook, subject and Core Message. Nine of ten draft bodies contain it. Only Quote Cards stayed clean. |
| Incomplete opening marker | The fragment reached the output. | Still visible in the drafts and, for the bare fragment, the guide. |

All 16 new F4 tests failed against the base and passed at the head. Across F4 through F8 and F11 the result was 44 of 44 failing at the base and 44 of 44 passing at the head. I ran the new tests against the old implementation from a separate scratch directory. The added test counts were 16 for F4, 8 for F5, 4 for F6, 8 for F7, 6 for F8 and 2 for F11.

## Minor status

| ID | Status | Evidence and assessment |
| --- | --- | --- |
| F5 | Still open | All four prior forms are now flagged and withheld in both fields. Sole provider, market first, top rank and the no other vendor claim all passed. The clinic count, denial, priority and queue controls stayed intact. The two literal number examples and the empty draft case above still fail. |
| F6 | Still open, now major | Clinic team attribution, measurement by the operations lead and uppercase measurement now preserve both rates, period and scope. Missing period, absent attribution and an unknown party produced no card. The new attribution rule also accepts ordinary references to a plan or schedule. |
| F7 | Closed | Vendor and provider reporting, independent lab measurement and the 60 day window all reached Pitch Order with the supplied rate. Removing the period or reporter withheld it. |
| F8 | Closed | Both lead proof points retained the five partner firms or five customers and the single member's result, including the shortened duration. Branches and numeric groups passed. A waiting time was excluded. |
| F9 | Still open | npm 11.9.0 installed both trees. npm 10.9.4 reported missing domutils 3.2.2, dom-serializer 2.0.0 and entities 4.5.0 on both. No builder explanation was in the commits. The restriction on lockfile changes justifies deferral for this round. |
| F10 | Still open | No comparison set or builder explanation appeared in the six commits. The independent replay below covers available calls. It cannot verify the missing list. |
| F11 | Closed | `src/wave2-checkers.ts` line 91 restores caller responsibility for source opening and explains that a clean result cannot establish truth. Both text and structured limitations passed in the private profile. |

## Changed answers

I captured calls locally from the test runs, deduplicated by tool and arguments, and compared the complete response bodies for the same input on both revisions. I replayed public tools in the current profile and the three private checkers in the wave profile. The two clients agreed on every change. Counts below are per client.

Of 8,877 distinct inputs, 194 changed and 8,683 were byte equal. Public tools changed 33 of 8,200 answers. Two changes came from 8,150 base inputs and 31 came from 50 additional inputs. Private checkers changed 161 of 677 answers, all in the launch checker. The other two private checkers were byte equal. No difference was unattributed.

| Tool | Changed answers from base inputs | Changed answers from additional test inputs | Cause |
| --- | ---: | ---: | --- |
| `content_repurposer` | 2 | 14 | F4. The two base cases match the descriptions of 6910 and 6938. The source case now requests text. The key case drops the fragment from all three headline fields. Seven additional cases per field cover held instructions, a bare role, start, middle, end, outer markup and brackets. |
| `content_repurposer` | 0 | 8 | F5. Four unsupported claim forms in each of the two fields are withheld. |
| `content_repurposer` | 0 | 2 | F6. Both clinic comparisons now generate cards with attribution. |
| `sales_enablement_content` | 0 | 4 | F7. Three reporter forms and the observation window now supply pitch evidence. |
| `thought_leadership_series` | 0 | 3 | F8. Firms, customers and branches keep the group size with one member's result. |
| `launch_copy_check` | 160 | 1 | F11. The private answers differ only by the restored source and truth warning. Removing that sentence from the comparison leaves identical text and structured values. |

Separately, I ran 86 synthetic checks per client, including two repeated controls. Of those, 67 changed. F4 accounted for 40 across both fields, including the separated roles and channel cases. F5 accounted for 13 covering the four claim forms, two false positives in both fields and the sole claim source. F6 accounted for six covering three valid attributions and three plan or schedule variants. F7 accounted for four reporter and window cases, F8 for three group cases and F11 for one private warning. The incomplete marker cases stayed wrong on both revisions.

## Regression checks

| Revision | npm test total | Passed | Failed | Skipped |
| --- | ---: | ---: | ---: | ---: |
| `34fdbe31` | 11,622 | 11,618 | 1 | 3 |
| `0c69a09f` | 11,666 | 11,662 | 1 | 3 |

I compared passing test names with their occurrence counts. No base pass was lost. The same three tests were skipped. Both runs had exactly one failure.

| Test name | File | Line | Cause | Class |
| --- | --- | --- | --- | --- |
| `scripts/test-in-field.mjs` | `scripts/test-in-field.mjs` | 10 | The private HELIX_WORK fixture set was absent. The gate stopped before any tool call. | NOISE |

| Public client | Base SHA256 | Head SHA256 | Whole response |
| --- | --- | --- | --- |
| ChatGPT | `363237c4` | `363237c4` | Byte equal |
| Claude | `363237c4` | `363237c4` | Byte equal |

I hashed the full `tools/list` response with request ID 1. Both clients listed nine public tools. The private list was also byte equal at `cbef3562`. Neither public list included `launch_copy_check`. A direct public call returned the same unknown tool response. No public page or listing linked the checker. Only `docs/drafts/launch_copy_check-LISTING-DRAFT.md` mentioned it in the documentation scan.

Both `npm audit` and `npm audit --omit=dev` reported zero vulnerabilities on both revisions. At the head, `npm run check:current-dist` returned `PASS 252 committed dist files equal a fresh current build`.

## Brand and text

**Brand gate passed.** From `6b82f4b6` through `0c69a09f` there were no changed CSS, HTML, widget or panel files. No colours or font families were added, including inline styles. The inherited styling waiver applies.

I found no invented business amount, rate, group size, date, currency or measurement period. The counts for words, proof items and draft length follow the output. The video template timings above fail the strict rule on default periods. The other new prose is plain English. No new punctuation dashes, exclamation marks, client names or prospect names appeared in the copy added by these commits.
