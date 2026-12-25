# Helix Paper recheck 2 for CRAFT Content

**READY** with **0 blockers, 0 majors and 0 minors** open.

Before testing, `git ls-remote` returned `dbe1be4e` for the source branch and no ref for the new report branch. I read the prior report with `git show` at `c120f66a`. It reviewed F1 at `71ab8c7e`. I used `073ef096` for answer and browser parity and compared the full suite with both prior revisions.

## Findings

| ID | Grade | Status | Mobile at 375 × 812 | Desktop at 1440 × 1024 |
| --- | --- | --- | --- | --- |
| G2 | Blocker | Closed | All five widget headers display the official mark, plain brand text and one contact link. | All five have the same single destination. The home, tools and guides links are gone. |
| P1 | Blocker | Closed | All 16 public heroes and five widget titles use the four permitted gradient stops. The dots use oxblood and ink. | The same 21 gradients pass. Home and FAQ use the permitted pale pink accent. No unapproved colour roles were found. |
| S1 | Minor | Closed | All 25 current PNGs match fresh renders, including the menu, consent and both assistant panels. | All 24 current PNGs match fresh renders. Both widths now cover all 35 states missing from F1. |

### G2 and the official mark

In `scripts/widget-paper.mjs` the brand is a span. The only header anchor points to the existing contact route and retains opener and referrer protection. Replacing just the approved header navigation with the original brand paragraph reproduces all nine earlier renderer snapshots. All three generated documents match fresh generator output. The widget scripts are unchanged.

The source is `gtmhelix-main` at `b53242a2`. The exact markup is `<span class="hx9-mark" aria-hidden="true">h</span>`. The base and responsive rules match `public/assets/helix.css`, with the 9 px radius from `helix-look.css`. The mark uses a centred grid, 3 px bottom padding, white on `#C1121F` and italic 700 Georgia, "DejaVu Serif", serif at line height 1. Desktop uses a 40 px box and 30 px type. At 900 px and below these become 34 px and 26 px. All 16 page headers, 15 repeated footer marks and five result headers passed. I also checked all five widgets at 900 and 901 px. No live Fraunces or cream h remains.

| Asset | Official repository revision | SHA256 prefix | Comparison |
| --- | --- | --- | --- |
| `favicon.svg` | `gtmhelix-tools-hub` master `0aaaf573` | `43403cc6` | Byte equal |
| `favicon.ico` | `gtmhelix-main` `b53242a2` | `51ca84ab` | Byte equal |
| `apple-touch-icon.png` | `gtmhelix-main` `b53242a2` | `d1caed5a` | Byte equal |

### P1 and the corrected palette

I applied all 13 approved tokens. The four stops flagged in the first recheck are permitted. They are `#F2C6BF`, `#F8E1DA`, `#F3F0EB` and `#D8E8EE`. F2 also replaced the former rose accent with `#F8E1DA`. In `public/assets/helix.css` and `public/assets/chain-tools.css` the two dot layers now render `#641220` at 42 percent opacity and `#1D1416` at 22 percent. Shadows and masks use translucent ink.

The public CSS, HTML, scripts and generated widget styles use signal red only for the mark, focus indicators, error borders and chart labels, bars, arcs and funnels. White is confined to the official mark rule. I compared the icon artwork separately against its source. The six local font files identify as Fraunces or Instrument Sans. Embedded font bytes and inline integrity checks passed.

### S1 and browser parity

All 49 images in `qa/helix-paper-restyle-20261225/f2` are tracked, decode successfully and match the recorded dimensions and digests. I compared their pixels with fresh Chromium 154 captures using reduced motion, local content security policies and blocked external requests. Matching the pointer position on the home assistant and waiting for the FAQ image to decode resolved the initial differences. The original and F1 folders remain historical.

I checked 87 paired browser states, including waiting and expanded views, filters, role and format choices, both assistant panels, consent and the mobile menu. After checking the approved navigation separately, text including both hidden Wave notices, controls, labels, headings, links and section order matched the baseline. All 128 mark observations passed. No document overflow appeared.

## Regression guard

All 12 combinations of profile, payload mode and domain setting returned byte equal `tools/list` and `resources/list` responses with matching request IDs. The four canonical resources kept their metadata and addresses. The 504 Wave tests and 576 additional alias reads passed.

I replayed 10,436 repository calls divided across the three profiles plus 2,052 examples and input variations across all 12 configurations. All 12,488 complete response lines matched `073ef096`, including 6,675 successes and 5,813 refusals or errors. The comparison includes repeated calls.

| Revision | Total | Passed | Failed | Skipped |
| --- | ---: | ---: | ---: | ---: |
| Original `073ef096` | 11,582 | 11,578 | 1 | 3 |
| F1 `71ab8c7e` | 11,589 | 11,585 | 1 | 3 |
| F2 `dbe1be4e` | 11,592 | 11,588 | 1 | 3 |

I ran the full F2 suite with two workers and compared names and repeat counts against the saved full runs from the first recheck. Every previous pass was retained. The only failure on all three revisions is `scripts/test-in-field.mjs`, which needs unavailable private fixtures. The same three private rewrite pools were skipped. Those scenarios remain unverified. The requested no new failures condition passed.

The fresh build passed `npm run check:current-dist` with all 252 tracked files byte equal. Both `npm audit` and `npm audit --omit=dev` returned zero vulnerabilities.
