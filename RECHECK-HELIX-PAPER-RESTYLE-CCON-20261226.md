# Helix Paper recheck for CRAFT Content

**NOT READY** with **2 blockers, 0 majors and 1 minor** open. The widget navigation exceeds the scope documented for G2. The decorative colours exceed the core palette in this recheck. Both original majors are closed.

I read the review at `3d347e88` with `git show` and compared `073ef096` with `71ab8c7e`. Before review, `git ls-remote` returned the expected source tip and no report ref. The original review had four blockers, two majors and no minors. Counts below group repeated instances by cause.

## Findings

| ID | Grade | Status | Evidence |
| --- | --- | --- | --- |
| G1 | Blocker | Closed | The official span and computed mark match in all 16 page headers and 15 repeated footer lockups at both widths. The chain header now uses the same class. Public link names and targets are unchanged. |
| G2 | Blocker | Open | All five result views have the correct mark and one contact action. The former brand paragraph now links home and the navigation adds All tools and Guides as well. The original review required owner agreement for word or link changes. The F1 record describes the change but does not establish that agreement. |
| G3 | Blocker | Closed | On home and repurposer, all five role buttons are transparent with underlined oxblood text. Hover retains the underline and uses the darker oxblood. Selection changes the pressed state and gives cream on oxblood without an underline. Both widths passed. |
| B1 | Blocker | Left with reason | The retired font notice would describe the wrong files. The F1 record explicitly documents the exception against the older release. Both Wave views retain the complete hidden text from `073ef096`, hash `1cd594aa`, equal to the two shipped licence files joined with a newline. The comparison included that node. No open difference from this baseline. |
| M1 | Major | Closed | At 375 × 812, character centres under the launcher fell from 3 to 0 on sales enablement and from 2 to 0 on thought leadership. Both were clear at 1440 × 1024. The mobile rule in `public/assets/helix-look.css` reserves 32 px at the end of each hero paragraph. |
| M2 | Major | Closed | Default and explicit shared inputs regenerate identical output. Changes to either local template fail before output. The chain generator also rejected a changed shared source. All three generated TypeScript documents matched the committed bytes. |
| P1 | Blocker | Open, new check | The main and chain heroes and widget titles render four unlisted gradient stops. Hero dots and rose accents add other colours outside the requested palette. The earlier review allowed them. |
| S1 | Minor | Open, evidence | All 63 PNGs decode. The 14 F1 images cover seven views at two widths. The other historical views still include old marks or headers, so the combined set cannot illustrate every current state. |

## What would close the open findings

**G2.** Confirm the four destinations and their labels for all five views, or restrict the header to the approved elements. In `scripts/widget-paper.mjs`, the new navigation supplies the home, tools, guides and contact links. Each opens a new tab with opener and referrer protection. The four links are also present in the nine updated snapshots. Substituting the former brand paragraph for that navigation reproduces all nine prior snapshots exactly. The extra destinations affect rendered resources, while tool answers and listing metadata remain stable.

**P1.** Use core colours for the gradients, dots and rose treatments or record an explicit palette exception. The gradient stops are `#F2C6BF`, `#F8E1DA`, `#F3F0EB` and `#D8E8EE`. See `public/assets/helix.css` lines 157 to 163, `public/assets/chain-tools.css` lines 25 to 28 and `scripts/widget-paper.css` line 83. Dot colours use `rgba(176,52,44,.42)` and `rgba(60,38,34,.22)`. The rose surface `#F6E1DD` appears on home and FAQ. The existing palette tests explicitly allow these colours. Translucent shadows and masks also use the core ink at varying opacity.

**S1.** Keep the 49 earlier captures as history and supply current captures for the 35 states without F1 replacements. For example, the old mobile shared repurposer image is 2,021 px tall and lacks the new navigation. The fresh result is 2,093 px tall. The mobile shared and Wave improver views also gained 72 px. The earlier mobile FAQ capture is 7,704 px tall against 7,733 px now.

## Mark, icons and typography

The reference was `gtmhelix-main` at `b53242a2`. The exact span is `<span class="hx9-mark" aria-hidden="true">h</span>`. The base rule and small screen rule match the source. The radius from `helix-look.css` is 9 px. The centred grid has 3 px bottom padding, white `#FFFFFF` on `#C1121F` and italic 700 type in Georgia, "DejaVu Serif", serif with line height 1. The 40 px box and 30 px type become 34 px and 26 px at 900 px and below. All five widget headers passed, including at 900 and 901 px. No live Fraunces or cream h remains. The official SVG retains its own original artwork.

| File | Compared with | SHA256 prefix | Bytes |
| --- | --- | --- | --- |
| `favicon.svg` | `gtmhelix-tools-hub` master `0aaaf573` | `43403cc6` | Equal |
| `favicon.ico` | `gtmhelix-main` `b53242a2` | `51ca84ab` | Equal |
| `apple-touch-icon.png` | `gtmhelix-main` `b53242a2` | `d1caed5a` | Equal |

Outside the official artwork and mark, signal red resolves to focus indicators, error borders and chart elements including series labels, bars, arcs and funnels. All six local font files identify as Fraunces or Instrument Sans. The embedded normal font bytes match the local files. All three generated documents passed their inline style and script integrity checks.

## Browser evidence

Chromium 154 rendered 16 public pages and five result views at 375 × 812 and 1440 × 1024 with reduced motion, external requests blocked, local content security policies and the launcher included under its delivery rules. I repeated affected comparisons after waiting for the launcher to finish loading. The character check used the topmost element at each nonblank character centre with the panel closed. No new obstruction or horizontal document overflow appeared.

Across 87 paired states, all 128 F1 mark observations passed. The gradient appeared on all 21 main surfaces at both widths. The comparison included the mobile menu, consent, both assistant panels and their selected states, waiting views, details, format and role changes, full text, filtering and clearing. With the new widget navigation checked separately and replaced by the previous paragraph for comparison, the two revisions matched on 20,050 text observations including hidden text, 16,023 visible observations, 4,346 links and controls, 1,985 headings, 1,594 ordered sections and landmarks and 1,499 labels or labelled elements. The public HTML files also match after normalizing only local CSS cache versions and the chain mark class.

All 42 header action hover checks returned cream on the prescribed dark oxblood. Contrast was 14.91 to 1 on hover, 12.53 to 1 on normal oxblood and 6.22 to 1 on the mark. Muted copy against the darkest hero stop measures 5.33 to 1.

I compared 49 fresh captures with the newest available PNG per state in `qa/helix-paper-restyle-20261225`. Twelve of 14 F1 captures matched pixel for pixel. The two home assistant captures differed only within a small link area, with identical text and geometry. The other 35 comparisons used the historical set. All 35 differed. Six still show the former widget header, covering the shared repurposer and both improver views at each width.

## Regression checks

I built both revisions for current, slice and Wave, each with both payload modes and both domain settings. In all 12 pairs the complete stdio responses to `tools/list` and `resources/list` were byte equal with identical request IDs. Current and slice each listed nine tools and two resources. Wave listed twelve tools and four resources. All four canonical resources remained readable in each configuration with unchanged metadata. Result scripts and body content outside the new header matched. All 576 additional alias reads resolved to their canonical panels. The Wave 2 and 3 tests passed 504 of 504.

I replayed 10,436 suite calls across the three profiles, including repetitions and early HTTP refusals, and another 2,052 examples and input variations across all 12 build pairs. The suite corpus was divided among profiles. All 12,488 complete response lines matched byte for byte, including 6,675 successes and 5,813 refusals or errors. Private scenarios were outside this comparison.

| Full default suite with two workers | Total | Passed | Failed | Skipped |
| --- | ---: | ---: | ---: | ---: |
| `073ef096` | 11,582 | 11,578 | 1 | 3 |
| `71ab8c7e` | 11,589 | 11,585 | 1 | 3 |

All earlier passing names and repeat counts were retained. The only failure on each revision was `scripts/test-in-field.mjs`, which needs unavailable private inputs for runs 20, 21 and 22. The same three private rewrite pools were skipped. This satisfies the no new failures rule. Private coverage remains unverified.

Both revisions passed `npm ci`, `npm run build` and `npm run check:current-dist` with all 252 tracked distribution files equal to a fresh build. Both `npm audit` and `npm audit --omit=dev` reported zero vulnerabilities on each revision. The manifests and lockfile were unchanged.
