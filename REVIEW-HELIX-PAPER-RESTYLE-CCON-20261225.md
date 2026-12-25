# Helix Paper review for CRAFT Content

**NOT READY**

4 blockers in total, including 3 brand gate blockers, plus 2 majors and 0 minors. Counts group repeated instances by cause. G2 applies the stated header requirement to widgets. G3 applies the button rule to role toggles because the gate gives neither an exemption.

I compared release `6b82f4b6` with the dispatched head `073ef096`. Both exact remote branches matched. The application changes are in `6a2256d3`, tests in `b6f707d7` and review evidence in `073ef096`.

## Findings

| ID | Severity | Evidence and impact | Required resolution |
| --- | --- | --- | --- |
| G1 | Brand blocker | All 16 public headers draw a live h. On 15 pages, `public/assets/helix.css` and `public/assets/helix-look.css` change its type and foreground. The chain page uses a separate oxblood tile in `public/assets/chain-tools.css`. Neither uses the unchanged mark file. | Use the official mark unchanged in headers and repeated footer lockups. Preserve the accessible link name. |
| G2 | Brand blocker | All five result views have text headers without the required mark or contact action. See `scripts/chain-results-base.html`, `scripts/widget-base.html` and `scripts/widget-paper.css`. This predates the restyle. | Supply the unchanged mark. Resolve the missing action with the owner before changing any words or links. The two instructions conflict on these existing widgets. |
| G3 | Brand blocker | The five unselected role buttons in `public/assistant/launcher.css` have cream fill and oxblood type, with sand on hover. They use neither specified button treatment. Both assistant panels show this at both widths. | Use the underlined secondary treatment for unselected buttons or obtain an explicit exception for toggle controls. Keep the selected state distinct. |
| B1 | Blocker | Both Wave views change one hidden text node in the footer. The font licence text in `scripts/widget-base.html` comes from `scripts/widget-paper.mjs` and ships in `src/widget-document.ts` and `dist/widget-document.js`. The comparison in `qa/helix-paper-restyle-20261225/README.md` excluded it. The exact DOM gate includes it. | Keep accurate licences with the new fonts. Resolve the hidden notice exception explicitly before accepting DOM parity. |
| M1 | Major | At 375 by 812, the fixed launcher newly obscures three character centres on the sales enablement audience line and two on the thought leadership line. The base obscured zero on either line. See `public/tools/sales-enablement-content/index.html`, `public/tools/thought-leadership-series/index.html`, `public/assistant/launcher.css` and `public/assets/helix-look.css`. | Reserve space for the launcher or move it away from the text. Retest both pages at the same viewport. |
| M2 | Major | `scripts/sync-helix-results.mjs` previously checked every source against a pinned digest. It now accepts `scripts/chain-results-base.html` by default while rejecting that same file when passed explicitly. The default generation path loses the source check. The generated shared view preserved its text. | Pin the reviewed local template as well, or require the verified input again. Test rejection of unexpected template changes. |

## Brand inventory

I scanned all nine public stylesheets, the 16 HTML documents, inline and script styles, encoded SVG colours, generator inputs, source exports, generated JavaScript, declarations and maps. I used the role declarations in `qa/helix-paper-restyle-20261225/README.md`. The three regenerated documents matched the submitted sources. All 12 head builds contained the same three runtime documents. The inline script and stylesheet integrity checks matched the served bytes.

| Role | Complete authored inventory |
| --- | --- |
| Page, second band and footer, cards and fields | `#FBF7F1`, `#F3EADF`, `#FFFDF9` |
| Ink and muted copy | `#1D1416`, `#5A4B4E` |
| Links, primary actions and hover | `#641220`, `#4D0D18` |
| Lines | `#EADFD6`, `#E3D3CA` |
| Hero and widget title gradient only | `#F2C6BF`, `#F8E1DA`, `#F3F0EB`, `#D8E8EE` |
| Hero dots only | `rgba(176,52,44,.42)`, `rgba(60,38,34,.22)` |
| Rose status and hover surface | `#F6E1DD` |
| Error border, chart series and mark tile | `#C1121F` |
| Card shadow, raised panel or focus shadow, hero mask | `rgba(29,20,22,.06)`, `rgba(29,20,22,.16)`, `rgba(29,20,22,.55)` |
| Inherited and clear paint | `currentColor`, `transparent` |
| Text families and generic fallbacks | Fraunces with serif, Instrument Sans with sans-serif |

The canvas uses ink, muted and oxblood with animation opacity. No unlisted styling pigment, blue below the hero, pure white or black, or near copy remains. The earlier paper `#FAF8F6` maps to `#FBF7F1`, white and `#FFF8F4` to `#FFFDF9`, black and `#1A0E10` to `#1D1416`, `#625154` to `#5A4B4E`, `#8A1C2B` to `#641220` and `#4A0C17` to `#4D0D18`. Earlier band and line variants map to the sand and two line values above. Chart strokes use the declared warm roles.

All six WOFF2 files identify as the two approved families. Public pages use local files. The widgets register the same normal font bytes offline. No external font requests occurred. Archivo, VT323, IBM Plex Mono, Unbounded and monospace are absent from shipped styles and font files. The retired licence is gone. No named CSS fallback remains. I excluded a geographic reference in `dist/region-reader.js` and a numeric entity for a vertical bar in the Wave renderer. Headings use Fraunces, audience lines use italic Fraunces and body text and actions use Instrument Sans. No uppercase text transform was active. Existing abbreviations and generated answers retain their case.

The separate `public/favicon.svg` is unchanged from the release. Its own `#C1121F`, `#FAF8F6` and Georgia with serif are artwork. It matches the official site checkout at `b53242a2` after normalizing line endings. `public/favicon.ico` matches byte for byte. This comparison uses repository assets. The network proxy returned HTTP 403 for the live asset, so current live identity remains unverified. The visible header glyphs are separate from those assets. The shared header changed from Georgia and pure white to Fraunces and cream. The chain mark remains oxblood with a different glyph.

## Screenshots and component checks

I made 49 independent Chromium captures locally with external requests blocked, the public content security policy applied and the local launcher included under its delivery rules. I compared the release and head at 375 by 812 and 1440 by 1024 with reduced motion. Each column describes a separate capture. No review images are committed.

The 15 shared public headers have a cream bar, one oxblood contact action and a compact menu at 375. Plain navigation links appear at 1440. The chain header drops its link row at 375. Public footers and second bands use sand. Standard primary corners measure 8 px and chain and widget actions 10 px. Secondary actions are underlined. Standard cards have cream fill, a thin warm border, 14 px corners and a soft shadow. Chain cards use 16 px. Widget sections use 14 px. G1 through G3 cover the exceptions.

| Surface | 375 px | 1440 px |
| --- | --- | --- |
| Home | Two line heading and stacked 335 px cards | Single line heading, example at right and 367 px cards |
| 404 | Short sky panel, stacked recovery links and sand band | Recovery actions share a row above the app section |
| Connect | Four line title and stacked setup panels | Three line title with wide setup panels below |
| Docs | Single line heading, narrow example and scrollable tables | Wide reference panel and single line heading |
| FAQ | Three line title above a vertical question list | Two line title with wide disclosure rows |
| Privacy | Single line title, launcher touches copy as at base | Wide reading column and clear introduction |
| Terms | One line heading and wrapped legal text | Single line title with wide sand section |
| Case study generator | Two line heading, tall 335 px input panel | Two line heading, example at right and wide form |
| Content repurposer | Three line title above stacked actions | Two line title beside the branching diagram |
| Content improver | Three line heading and stacked review form | Two line title and compact score example |
| Customer result to content | Compact dark mark, two line heading and 343 px cards | Two column hero with three 359 px cards below |
| Newsletter builder | Two line heading and tall form | Two line heading with issue example at right |
| Sales enablement content | Three line heading and audience line partly covered | Two line title with a comparison card at right |
| Testimonial capture | Two line heading above stacked actions | Two line title and request example at right |
| Thought leadership series | Three line title and audience line partly covered | Two line heading with a stacked series diagram |
| Webinar script | Two line heading and contained wide table | Two line heading and horizontal timeline |
| Shared repurposer widget | Single line title, full width selector and stacked cards | Centred 980 px view with compact controls |
| Shared improver widget | Wrapped title and long review cards | Single line title, wide review sections and copy action |
| Chain widget | Wrapped heading, tabular fields stack vertically | Wide answer table and grouped action controls |
| Wave improver widget | Short title, stacked review cards and full width actions | Centred cards, filter and compact full text action |
| Wave voice widget | Single line heading with stacked detail sections | Wide table with filter and full text control below |
| Home assistant | Compact panel with five role choices | Right side panel over the example |
| Repurposer assistant | Dialog over the hero with a wide primary action | Right side dialog over the diagram |
| Consent | Cream panel with two oxblood buttons at the bottom | Wide centred panel with the same button pair |
| Menu | Open cream navigation panel below the header | Desktop navigation replaces the menu, no separate capture |

No document overflow or external font loads occurred. The launcher spans x 331 to 375 and y 384 to 428 on phones. I checked character centres against the topmost element at initial load. Privacy retained one covered character. The chain introduction improved from two to zero. No launcher covered a character centre at 1440. M1 covers the new losses.

## DOM and accessibility

All 16 public files match after normalizing only local stylesheet and script cache versions. Across 49 paired states, 12,161 visible text observations, 3,153 link and form observations, 1,384 headings, 1,094 ordered sections and landmarks and 492 label observations matched. Of 14,889 nonblank body text observations, the only differences were the hidden notice in two Wave views at two widths. There were no new visible words. The code and styles are excluded from text counts. Heading levels and order matched. Another 22 widget comparisons covered expanded details, format and role selectors, full text, filtering and clearing. After excluding only the identified licence notice from those follow ups, all compared fields matched.

| Foreground and background | WCAG contrast |
| --- | ---: |
| Ink `#1D1416` on paper `#FBF7F1` | 16.91 to 1 |
| Ink on cream `#FFFDF9` | 17.76 to 1 |
| Muted `#5A4B4E` on paper | 7.71 to 1 |
| Muted on sand `#F3EADF` | 6.92 to 1 |
| Muted on the lowest contrast hero stop `#F2C6BF` | 5.33 to 1 |
| Oxblood `#641220` on paper | 11.93 to 1 |
| Cream on oxblood and the inverse | 12.53 to 1 |
| Cream on hover `#4D0D18` | 14.91 to 1 |

All measured body and button colours clear AA. All 42 primary hover checks returned cream on the prescribed hover colour. The lowest measured text ratio was 5.33 to 1 on both revisions. The shared header action rises from 12.12 and consent buttons fall from 17.76. Both now measure 12.53 to 1, above AAA. I assessed contrast regressions by conformance level. The visual obstruction in M1 remains even when the colour pair passes.

## Protocol and resources

I compared complete listing responses over stdio with matching request IDs. The build supports three profiles. It has no separate client specific build. I tested all four combinations of the payload and domain switches per profile. The table gives the size of the tools/list result in bytes.

| Profile | Tools | Result bytes | Listed resources | Listing or metadata changes |
| --- | ---: | ---: | ---: | ---: |
| Default | 9 | 35,729 | 2 | 0 |
| Slice | 9 | 35,616 | 2 | 0 |
| Wave | 12 | 41,489 | 4 | 0 |

The following addresses are stable. All four remain readable in each profile, including the two Wave panels when omitted from listings. Each returns fresh HTML with the same resource metadata. There are no old and new `_meta` entries to report.

* `ui://helix/results/v1.html`
* `ui://helix/results/chains/v1.html`
* `ui://helix/handcrafted_voice_check/v1.html`
* `ui://helix/craft_content_improver/v1.html`

All 504 Wave 2 and Wave 3 tests passed across 12 head builds, 42 per build. Coverage included 316 historical Wave aliases, two earlier shared addresses, valid unlisted aliases, malformed paths and unknown panel refusals. I also checked 576 alias reads over stdio. Both panel names resolved with all 24 base and head build identifiers in each of the 12 head builds. HTML and metadata matched the canonical panels.

### Tool answers

I collected the release suite inputs in scratch space, supplemented them with early refusals from the unchanged HTTP tests and replayed them on clean processes through `dist/index.js`. The corpus contained 10,307 calls reaching the SDK plus 129 additional inputs rejected earlier in HTTP handling. Each profile received all 10,436 over stdio, including repeated cases and inputs outside that profile's tool set. I repeated the full corpus on the second Wave payload format. I also ran 63 direct fixture cases, one example per listed tool and my own valid and invalid probes on every configuration. The additional probes varied inputs and field types, omitted fields, used blank strings and invalid dates, counts and durations, and included an unknown tool.

| Profile across four builds | Responses compared | Successful | Refusals or errors | Custom probes included | Differences |
| --- | ---: | ---: | ---: | ---: | ---: |
| Default | 11,539 | 6,534 | 5,005 | 428 | 0 |
| Slice | 11,539 | 6,534 | 5,005 | 428 | 0 |
| Wave | 21,954 | 13,248 | 8,706 | 524 | 0 |
| Total | 45,032 | 26,316 | 18,716 | 1,380 | 0 |

The custom probes produced 576 successes and 804 refusals or errors. Each build had at least 36 successful and 36 unsuccessful probes.

The comparison kept the order and exact bytes of text blocks, including refusal text, and separately checked entire response lines, including protocol errors. It excludes the unavailable private scenarios described below.

## Tests, build and safety

| Default suite | Tests | Passed | Failed | Skipped |
| --- | ---: | ---: | ---: | ---: |
| Release | 11,580 | 11,576 | 1 | 3 |
| Head | 11,582 | 11,578 | 1 | 3 |

I compared passing test names with repeat counts from the two worker runs. All 11,576 release passes were present on the head.

The only reproducible failure on both revisions was `scripts/test-in-field.mjs`. It requires private evaluation inputs from three earlier runs that are absent in this workspace. The same three private pool tests were skipped on both in `tests/run22-newsletter-rewrite.test.mjs`, `tests/run22-thought-leadership-rewrite.test.mjs` and `tests/run22-webinar-rewrite.test.mjs`. The missing inputs keep this gate unverified. No existing test file, fixture or package script changed. `tests/helix-paper.test.mjs` adds two passing checks. M2 concerns the generator's precondition, separate from the test assertions.

Both revisions completed `npm ci` and the default `npm run build` with clean Git status. On each revision, `npm run check:current-dist` passed with all 252 committed distribution files byte equal to the fresh build. Both `npm audit` and `npm audit --omit=dev` returned zero vulnerabilities on each revision. The manifest and lockfile are unchanged. There is no new dependency.

The source diff and added review records showed no new credential material or newly introduced client or prospect names. Existing public copy is unchanged. The head already contains 49 QA screenshots. This review adds no images. All three reviewed commits end with `[skip netlify] [skip ci]`. Only the requested implementation branch advertised a tip at any of those three commits. Current refs cannot prove the absence of past pushes or deleted refs. I made no application changes and ran no deployment commands.
