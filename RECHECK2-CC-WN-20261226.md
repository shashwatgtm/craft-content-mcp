# Wrong numbers release recheck 2

**NOT READY** with 0 blockers, 1 major and 2 minors.

I verified the remote head at `e9e57333` and read `RECHECK-CC-WN-20261226.md` at `6cb08a38`. The comparison base is `0c69a09f`. The new report branch was absent. F9 and F10 are excluded. The existing styling waiver is unchanged.

## Findings

| Severity | File | Lines | Finding |
| --- | --- | --- | --- |
| MAJOR | `src/content-repurposer.ts` | 201 to 210, 224 to 233 | F6 remains open. A labelled proof list still turns a plan, schedule, target or forecast into a usable result and stat card. A comparison with no reporter can also reach the card through the general parser. Require a reporter for each comparison before accepting it as proof. |
| MINOR | `src/content-repurposer.ts` | 56 to 57 | F5 regression. A top ranking with a modifier before the category now passes into draft copy. Both the mapping service case from the first recheck and a delivery platform case were withheld at the base. Both now reach the opening, email subject and Core Message. |
| MINOR | `src/content-repurposer.ts` | 182 to 195 | F5 remains open for metadata alone. When the source contains only a sender or reader action, the tool still produces ten sections and opens with a full stop. Request usable source text whenever extraction leaves no copy. |

## Major checks

**F4 is closed for the reported shapes.** At the base a role separated by a line break or markup, a channel label or an incomplete delimiter could supply the hook, subject or Core Message. A bare fragment also reached the guide. At the head none of the 83 marker checks per client left a fragment in any response value. I inspected the complete answer including the results panel data. Both clients kept the ordinary sentence, held the instructions once and requested source material when nothing usable remained.

The checks included headers at the start, middle and end, roles inside markup, separate lines, partial openers, bracketed instructions, standalone delimiters, channels, combinations with instructions and the requested format notice. The base leaked fragments in 57 of these 83 checks.

**F6 is partially fixed.** At the base a reference to a plan or schedule could qualify an ordinary comparison for a card. At the head the single comparison cases are correctly withheld. The same comparison can still qualify in a list. I tested rates and elapsed time separately in both clients. The table counts answers with a stat card per client. Every card counted here also marked a result usable.

| Form | Reporter | Inputs | Base cards | Head cards |
| --- | --- | ---: | ---: | ---: |
| Ordinary sentence | Absent | 2 | 1 | 1 |
| Single labelled proof | Absent | 2 | 2 | 2 |
| Labelled list | Absent | 2 | 2 | 2 |
| Ordinary sentence | Invalid | 10 | 5 | 0 |
| Single labelled proof | Invalid | 10 | 7 | 0 |
| Labelled list | Invalid | 10 | 10 | 10 |
| All three forms | Identified | 18 | 18 | 18 |

To reproduce, put a scoped comparison with a period in a labelled proof paragraph in `source_content`. Attribute it to a plan, schedule, target, forecast or unknown team. Follow it with a semicolon and a separate ordinary observation. The list bypasses the check for a single comparison and reaches the general proof parser. All ten invalid list cases produced cards. Without any reporter, five of six comparisons produced cards. Even an ordinary elapsed time comparison could lose its scope and become a card. These paths also failed at the base.

All 18 positive controls preserved the supplied comparison and attribution. They covered the reporting team, the operations lead and uppercase measurement wording.

## Other checks

| Item | Result in both clients |
| --- | --- |
| F5 literal numbers | The bus route, instruction to write a numeral and ordinary clinic count survived in both `source_content` and `key_message`. Direct rankings and first place claims were withheld. The modified category regression is listed above. |
| F5 source request | Removing the sole claim, multiple unsupported claims or a mix of instructions and claims produced a short source request without draft sections. The standard reading guide still follows. Punctuation alone was rejected by input validation. Metadata alone still fails. |
| F4 video | No duration or section timing appeared for ordinary or recovered copy without a supplied time. An expressly supplied duration survived without extra timings. |
| F7 and F8 | Reporter and observation window checks, withholding controls and group sizes with one member's result still passed. |
| F11 | The private checker retained its source and truth limitations. Both public calls still refused it. No public listing or page exposed it. |

## Answer comparison

I replayed 8,877 distinct inputs from the first review and 85 additional test inputs through the local MCP handler for each client. The calls used the supported and compatibility protocol paths. I compared complete responses for the same input. Of 8,962 inputs per client, 110 changed and 8,852 were byte equal. The same 110 changed for both clients, all in `content_repurposer`. The private checkers were unchanged.

| Cause | Previous inputs changed | Additional inputs changed |
| --- | ---: | ---: |
| Role, channel or delimiter handling alone | 1 | 12 |
| Role handling and removal of video timings | 0 | 44 |
| Reporter validation | 0 | 9 |
| Literal number and ranking check | 0 | 6 |
| Request for usable source text | 1 | 2 |
| Removal of video timings alone | 30 | 5 |
| Total | 32 | 78 |

For timing changes I checked that removing the old video heading and section durations accounted for the entire difference. I compared the other changes at the intermediate commits as well. Every difference traced to the five fixes. Newly visible numbers were word counts and section labels.

Separately I ran 192 focused repurposing checks per client. The full response pairs were identical across clients. They included the original marker and ranking probes and the expanded reporter checks above. The ranking regression appeared at `c533f26d`. I also repeated the earlier service level, group size and private warning checks.

## Tests and release checks

| Revision | Total | Passed | Failed | Skipped |
| --- | ---: | ---: | ---: | ---: |
| `0c69a09f` | 11,666 | 11,662 | 1 | 3 |
| `e9e57333` | 11,708 | 11,704 | 1 | 3 |

The only failure was the file level test `scripts/test-in-field.mjs` at line 10, class NOISE. The required private HELIX_WORK fixture set was absent on both runs. I compared the names and occurrence counts of passing tests. Every base pass remained a pass. The same three tests were skipped.

All 42 new tests failed against the base and passed at the head. They covered 24 marker cases, 10 reporter checks, 4 literal number checks, 2 empty source checks and 2 video checks. I ran them separately from the full suites. Two prior assertions changed to check the source request and the untimed video heading. The test for the warning in the video body remains in place.

| Client | Base public list | Head public list | Comparison |
| --- | --- | --- | --- |
| ChatGPT | `363237c4` | `363237c4` | Byte equal |
| Claude | `363237c4` | `363237c4` | Byte equal |

The values are SHA256 prefixes of the full `tools/list` response using request ID 1. Both clients listed nine public tools. The private list was also byte equal at `cbef3562`. The public lists excluded `launch_copy_check`.

Both `npm audit` and `npm audit --omit=dev` found zero vulnerabilities at both revisions. At the head, `npm run check:current-dist` returned `PASS 252 committed dist files equal a fresh current build`.

**Brand gate passed.** No CSS, HTML, widget or panel file changed in this round or since `6b82f4b6`. No colours or font families were added. Neither package manifest nor lockfile changed.

## Scope

All five commit messages end with `[skip netlify] [skip ci]`.

| Commit | Change |
| --- | --- |
| `792af73e` | F4 role and channel handling |
| `ddc327af` | F6 reporter validation |
| `c533f26d` | F5 literal numbers and rankings |
| `eb916e96` | F5 request for usable source text |
| `e9e57333` | F4 removal of video timings |

The eight changed files were `src/content-repurposer.ts`, `src/build-profile.ts`, `dist/content-repurposer.js`, `dist/content-repurposer.js.map`, `dist/content-repurposer.d.ts.map`, `dist/build-profile.js`, `tests/owner-20261225.test.mjs` and `tests/host-review-20261028.test.mjs`.
