# CRAFT Content F1 review

This follow up covers the six findings in Watcher R2 report `3d347e8817e5beeceb20e6ab5d8103ea26b53fec`. The comparison starts at `073ef096f9818894ee818f4dc48b7593d1233791`. Application changes end at `401f53b` and the regenerated snapshots are in `c7e3275`.

## Findings and checks

| Finding | Commit | Change and evidence |
| --- | --- | --- |
| G1 | `1e3c38f` | The 16 public headers and 15 repeated footer marks use the official span and mark rule. The original accessible names are intact. All three favicon files match the official sources. |
| G2 | `401f53b`, `c7e3275` | All five result views use the same header with one official mark, two plain navigation links and one contact action. The four fixed addresses and their metadata are unchanged. |
| G3 | `c88e057` | The five role choices in both assistant panels are underlined oxblood links in appearance. They retain their button semantics and pressed state. The selected button has oxblood fill and cream text. |
| B1 | `401f53b` | The full hidden licence text is now part of the comparison. Both Wave views retain the complete, accurate Fraunces and Instrument Sans notices from the reviewed branch. |
| M1 | `f923b34` | Mobile hero paragraphs reserve 32 px inside their existing gutter. At 375 × 812 the covered character count fell from three to zero for Sales Enablement Content and from two to zero for Thought Leadership Series. |
| M2 | `c1fc666` | The generators verify the local shared and Wave template bytes against pinned SHA256 values before writing. Passing the shared source explicitly produces the same output as the default. The original external pin remains. A one byte change to either template fails the regression test before any output is written. |

### Official assets and palette

The reference for the span, 40 px box, 34 px small screen box and 9 px radius was `shashwatgtm/gtmhelix-main` at `b53242a2`, using public/index.html, public/assets/helix.css and public/assets/helix-look.css. The mark uses white `#FFFFFF` on `#C1121F` with Georgia, DejaVu Serif and generic serif, italic at 700. All other styled text uses Fraunces or Instrument Sans with generic fallbacks. Signal red outside the artwork is confined to keyboard focus outlines, error borders and chart series including bars, arcs and funnels. The page palette otherwise follows the [original inventory](../README.md#shipped-palette).

| Asset | Official repository and revision | SHA256 |
| --- | --- | --- |
| favicon.svg | gtmhelix-tools-hub master `0aaaf573` | `43403cc661d58cf12ec4c8bdfbf1a1f2aa8999b0cdfcb42f2cee04568a43c27b` |
| favicon.ico | gtmhelix-main `b53242a2` | `51ca84ab6f66054702c28be90735bdf86e26c1a74dbbc10a9defb67cbaced28e` |
| apple-touch-icon.png | gtmhelix-main `b53242a2` | `d1caed5a0aaa89087377c923a117a8c68733725ddffe2cd2652bb4d8a3e820d3` |

The ICO and Apple icon already matched. The SVG retains the source line endings, original artwork and lettering colour. Git now preserves its exact bytes.

### DOM comparison

The new widget navigation links the existing Helix GTM Consulting name to [home](https://gtmhelix.com/). It adds [All tools](https://tools.gtmhelix.com/tools/), [Guides](https://gtmhelix.com/guides/) and [Work with Shashwat](https://gtmhelix.com/lets-get-started/). The result titles, data, controls and footers remain unchanged. Nine stored renderer snapshots were regenerated with `CRAFT_WRITE_SNAPSHOTS=1`. Replacing just the new navigation in each snapshot with the former brand paragraph reproduced the prior snapshot bytes.

**Licence exception relative to r2.** The old hidden Wave text node in `6b82f4b6` had SHA256 `da1801631e95cdd2a678a85c847e112508ec7c636522b91265f4ce26b1c43181`. It described the retired fonts. Both `073ef096` and F1 have SHA256 `1cd594aa4f24371fca6e252db53c3a0283e8714fefdc8df58cf784890b9dc7c3`. This is an explicit difference from r2. The F1 comparison includes the entire hidden text and verifies both local licence files.

Chromium 154.0.8037.57 checked 73 paired states across 16 pages and five result views. After validating the new widget navigation separately, the [DOM comparison](browser.json) found no other changes to text, headings, labels, targets or section order. All 114 mark observations matched the reference style. The mobile check used character centres and the topmost element at initial load. Every checked hero paragraph and heading was clear of the tab. The minimum measured text contrast was 5.33 to 1 and the mark measured 6.22 to 1.

## Screenshots

| View | 375 × 812 | 1440 × 1024 |
| --- | --- | --- |
| Home assistant | [Mobile](375/home-assistant.png) | [Desktop](1440/home-assistant.png) |
| Content repurposer assistant | [Mobile](375/tools-content-repurposer-assistant.png) | [Desktop](1440/tools-content-repurposer-assistant.png) |
| Customer result to content | [Mobile](375/tools-customer-result-to-content.png) | [Desktop](1440/tools-customer-result-to-content.png) |
| Sales enablement content | [Mobile](375/tools-sales-enablement-content.png) | [Desktop](1440/tools-sales-enablement-content.png) |
| Thought leadership series | [Mobile](375/tools-thought-leadership-series.png) | [Desktop](1440/tools-thought-leadership-series.png) |
| Widget customer result to content | [Mobile](375/widget-customer-result-to-content.png) | [Desktop](1440/widget-customer-result-to-content.png) |
| Widget wave handcrafted voice check | [Mobile](375/widget-wave-handcrafted-voice-check.png) | [Desktop](1440/widget-wave-handcrafted-voice-check.png) |

## MCP verification

Across 12 build configurations, 10,664 responses matched byte for byte. These included 10,436 repository calls with repetitions, 130 additional fixture checks and 98 invalid input probes. All probes were refused. The [protocol record](protocol.json) contains the hashes and counts. The complete stdio responses to `tools/list` and `resources/list` matched with identical request IDs. No tool metadata changed. All four resource URIs served the updated HTML. Each configuration resolved 342 aliases and refused ten malformed or unknown addresses.

## Test comparison

The [test record](tests.json) compares passing test names with repeat counts. Both full runs used `npm test -- --test-concurrency=2`. All 11,578 previous passes were retained. Seven regression checks were added across the six findings.

| Revision | Total | Passed | Failed | Skipped |
| --- | ---: | ---: | ---: | ---: |
| Reviewed branch | 11,582 | 11,578 | 1 | 3 |
| F1 | 11,589 | 11,585 | 1 | 3 |

The sole failure on both revisions was `scripts/test-in-field.mjs`. The private run20, run21 and run22 inputs required by `HELIX_WORK` were unavailable. The private newsletter, thought leadership and webinar rewrite scenarios were skipped on both revisions.

Before snapshot regeneration, 12 renderer comparisons failed against the nine old header snapshots. All passed with snapshot writing disabled after regeneration. The Wave 2 and 3 suites also passed 504 of 504 checks across the 12 configurations. Both `npm audit` and `npm audit --omit=dev` reported zero vulnerabilities.
