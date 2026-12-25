# Wrong numbers release recheck 3

**NOT READY** with 0 blockers, 3 majors and 3 minors.

The remote head matched `93cad64a`. The report branch was absent. I read `RECHECK2-CC-WN-20261226.md` at `bb233cc9`. I compared the three fixes with `e9e57333` and ran the cumulative regression check against `0c69a09f`. F9 and F10 are excluded. The earlier styling waiver remains in force.

## Findings

I counted distinct faults with separate fixes. All six reproduced in both client profiles. Lines refer to `93cad64a`.

| Severity | File | Lines | Finding |
| --- | --- | --- | --- |
| MAJOR | `src/content-repurposer.ts` | 134 to 136, 194 to 198 | F6. Unrecognised comparisons in labelled proof fall through to the general parser, which accepts the change verb alone. In 30 of 65 invalid list cases, an unsupported comparison became a usable result and a stat card. Check eligibility before allowing either parser to issue a card. |
| MAJOR | `src/content-repurposer.ts` | 147 to 153, 163 | F6. A team reporting a separate event in the same sentence validates a comparison with no reporter or with a plan as its source. Match the reporter to the measured change. |
| MAJOR | `src/content-repurposer.ts` | 716 to 725, 729 to 741 | F6. A customer quote label alone can put a comparison with no identified measurer or only a plan on a quote card, even when it fails the proof check. Apply the comparison check to quoted material before making a card. |
| MINOR | `src/content-repurposer.ts` | 56 to 57 | F5. A B2B modifier and categories beginning with bus, route or train still defeat the ranking check. Eight of 18 ranking inputs leaked into the hook, subject and Core Message. Distinguish a route number from a claim about a transport product. |
| MINOR | `src/content-repurposer.ts` | 221, 229, 256 to 262 | F5. Spaces before metadata colons leave sender and reader action fields in the copy. An empty title label also produces drafts. Normalise labels before testing whether any copy remains. |
| MINOR | `src/content-repurposer.ts` | 194 to 202 | F6 regression. When a proof list contains a comparison, the new parser can split a separate speaker credit from its quotation. The card keeps the credit but three drafts lose it. Preserve the attribution while splitting observations. |

## Before and after

### 1. F6 reporter validation

**The original failures are fixed.** In the 54 cases repeated from recheck 2, the earlier head issued 15 unsupported cards. The new head issued none. All 18 positive controls retained the supplied comparison and attribution. These covered team attribution, the operations lead and uppercase measurement, for both rates and elapsed time.

| Form | Inputs with absent or invalid reporter | Earlier cards | Current cards |
| --- | ---: | ---: | ---: |
| Ordinary sentence | 12 | 1 | 0 |
| Single labelled proof | 12 | 2 | 0 |
| Labelled list | 12 | 12 | 0 |

**Additional cases still fail.** I tested 13 ways to state a change in a labelled list. For each I omitted the reporter, then separately supplied a plan, schedule, target and forecast. I also supplied a valid operations lead as a control. The earlier head accepted all 65 unsupported cases. The current head accepted 30, six in each reporter category. All 13 positive controls still produced cards.

The six failing forms used an upper bound described as under, a lower bound described as over, a compact daily rate with a slash, the new value followed by a comma and down from, a percentage change compared with an earlier period, or a current value compared with a previous one. A single labelled comparison with reversed values separated by a comma even produced two cards, one for each bound. In a mixed list the valid result and an unrelated unsupported upper bound both reached cards.

I also tested the reporter and quote paths independently.

* A comparison attributed to a plan followed in the same sentence by a team reporting a shift change produced a card. The team had reported only the shift change. Removing that clause or putting it in a separate sentence withheld the card. An ordinary elapsed time comparison with the unrelated clause also passed the check incorrectly.
* With ordinary prose alongside a customer quotation, the quoted comparison reached a quote card in all four combinations of standalone or listed quotation and absent reporter or plan attribution. The tool did not issue stat cards for those four. The release rule covers every card.
* In a list containing a valid measured result and an independently credited quote, the earlier head kept the supplied speaker credit in LinkedIn, email, the quote card and newsletter. The current head keeps it only on the card. The proof count changes from two to three because the speaker becomes a separate rejected item. I also reproduced this when the other comparison lacked a reporter.

### 2. F5 rankings and ordinary numbers

The earlier head leaked the mapping service and delivery platform rankings. The current head withheld both from the opening, subject and Core Message, in both `source_content` and `key_message`. Longer modifiers and a hyphenated modifier also passed. The four categories in the findings table still leaked in both fields. These eight cases were withheld at `0c69a09f` and leaked at both later heads. All eight literal controls stayed ordinary, including a bus route, a numeral instruction, a train number and a clinic count.

### 3. F5 missing copy

The earlier head produced ten draft sections from a sender or reader action alone. The current head asks for source text and omits the draft sections. The same holds for URL only, empty proof labels, a mix of metadata and empty evidence, held instructions, excluded claims, bare markers and rejected proof alone. Blank and punctuation inputs also request source text. A valid proof line alone still supplies a hook and a card.

The remaining cases produce ten sections using metadata or an empty label as copy. A space before the colon is enough to reproduce this with either a sender or reader action alone. The normal short request is followed by the standard reading guide.

## Regression evidence

I called the local MCP handler through the ChatGPT and Claude protocol paths. The 192 repeated cases, 149 additional cases and nine quote checks produced matching response pairs across clients. I checked the reported ranking, metadata and proof failures separately against the cumulative base. No paid service was used.

All 83 earlier marker probes remained clean across the response fields, including the panel. Held instructions stayed in their note. Video drafts supplied no default timings. A supplied duration survived. The service level reporter and window, group size, single member result and private source warning checks still passed.

### Changed answers

I compared full response bodies for 9,105 distinct tool and argument combinations per client. These included 8,962 inputs from the last review and 143 additional inputs from the test runs. Relative to `0c69a09f`, 504 answers changed and 8,601 were byte equal. Both clients changed on exactly the same inputs and produced identical before and after pairs. Only `content_repurposer` changed.

I checked the changed answers at the intervening revisions. The table groups each answer once by the fixes in this round that affected it. The first row covers answers that changed exclusively in the previous round.

| Cause | Previous inputs | Additional inputs |
| --- | ---: | ---: |
| Previous marker, reporter, ranking, source request or video fixes only | 104 | 10 |
| Reporter validation and list parsing | 276 | 9 |
| Source request or use of a valid result as the hook | 5 | 29 |
| Reporter validation and source handling together | 1 | 44 |
| Modified ranking categories | 0 | 6 |
| Alternate comparison forms and source handling together | 0 | 15 |
| Alternate comparison forms alone | 0 | 5 |
| Total | 386 | 118 |

No change was unattributed. The list parser changes include nine previous inputs where it separated a quote from the speaker. Two further inputs lost a comparison from usable proof but still showed it on a quote card. The changed numeric labels I found were calculated word counts and section numbers.

### Full suite and build

| Revision | Total | Passed | Failed | Skipped |
| --- | ---: | ---: | ---: | ---: |
| `0c69a09f` | 11,666 | 11,662 | 1 | 3 |
| `93cad64a` | 11,778 | 11,774 | 1 | 3 |

No base pass was lost when I compared names and occurrence counts. The same three tests were skipped. The only failure on both runs was the file level test `scripts/test-in-field.mjs` at line 10. The private HELIX_WORK fixtures were unavailable, class NOISE. All 70 new tests failed on `e9e57333` and passed on `93cad64a`. The additional independent cases above still prevent release.

| Public client | Base SHA256 | Head SHA256 | Whole response |
| --- | --- | --- | --- |
| ChatGPT | `363237c4` | `363237c4` | Byte equal |
| Claude | `363237c4` | `363237c4` | Byte equal |

I used request ID 1 for `tools/list`. Both public lists had nine tools. The private list also remained byte equal at `cbef3562`. The public lists and pages excluded `launch_copy_check`, and direct public calls still returned the unknown tool response.

Both `npm audit` and `npm audit --omit=dev` returned zero vulnerabilities on both revisions. At the head, `npm run check:current-dist` returned `PASS 252 committed dist files equal a fresh current build`.

**Brand gate passed.** No CSS, HTML, widget or panel files changed since `6b82f4b6`. No colours or font families were added. The manifest and lockfile did not change.

## Commit scope and test changes

All ten commits since `0c69a09f` ended with `[skip netlify] [skip ci]`.

| Commit | Purpose |
| --- | --- |
| `792af73e` | Remove separated roles, channel labels and partial markers. |
| `ddc327af` | Check attributed comparisons for an identified reporter. |
| `c533f26d` | Distinguish literal numbers from rankings. |
| `eb916e96` | Ask for usable copy after removing claims. |
| `e9e57333` | Remove invented video timings. |
| `8fe62b0f` | Validate each comparison in proof lists and ordinary prose. This also introduced the separate quote attribution regression. |
| `da68fd96` | Recognise modifiers before ranked categories. |
| `b6e5820c` | Ask for copy after metadata and proof extraction. |
| `d89efda1` | Update expected responses for comparisons without reporters. No runtime changes. |
| `93cad64a` | Extend recognition to units, approximate quantities and reversed comparisons. |

I reviewed the changed fixtures independently of the suite. The stored response checks for the repurposer changed to withhold unsupported comparisons. The existing tool definition checks stayed intact. The overnight test now supplies a reporter in two positive examples. I retained missing reporter controls in the independent checks.

All 15 changed paths since the regression base are listed below.

* `src/build-profile.ts`, `src/content-repurposer.ts`
* `dist/build-profile.js`, `dist/content-repurposer.d.ts.map`, `dist/content-repurposer.js`, `dist/content-repurposer.js.map`
* `tests/customer-result-evidence.test.mjs`, `tests/customer-result-protocol.test.mjs`, `tests/host-review-20261028.test.mjs`, `tests/overnight-content_repurposer.test.mjs`, `tests/owner-20261225.test.mjs`
* `tests/fixtures/chain-existing-baseline.json`, `tests/fixtures/other-tool-outputs-20261212.json`, `tests/fixtures/regions-baseline.json`, `tests/hardening-20261224/snapshots/content_repurposer.helix.normal.snap`
