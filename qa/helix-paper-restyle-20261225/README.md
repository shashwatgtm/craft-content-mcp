# Helix Paper review for CRAFT Content

**[Read the F1 findings, verification and screenshots](f1/README.md)** for the current branch. The original review below records the earlier implementation at `073ef096`. F1 supersedes its mark, widget navigation, role button and hidden notice findings.

The comparison uses release `6b82f4b67fdde8a7c97498cf8eaa2f0892dae8f2` and the application files in `6a2256d392741591461c062e3972115719409e5c`. The [file manifest](files.txt) lists the application, generator and test changes. The review files are outside the app and npm package.

## Screenshots and DOM comparison

Chromium 154.0.8037.57 rendered the local pages with their CSP, assistant launcher and reduced motion at 375 × 812 and 1440 × 1024. External requests were blocked. The full page PNGs include each available header, card, button and footer. Extra captures show the menu, cookie controls and assistant. The shared view shows two tools. The chain view and the two Wave views complete the five widget examples. All five use responses from the local server. Content examples use the public proof guidance and the sourced example about an unnamed bank.

The comparison covered 69 states across both widths. It found zero differences in 16,662 text nodes, 13,778 visible text nodes, 3,202 link and form targets, 1,586 headings, 1,290 ordered sections and landmarks, and 1,896 labels and attributes. Each row below reports the number of nonempty text nodes, links, headings and ordered sections at desktop width, followed by differences at both widths. It also checked visible text, page titles and form or accessibility labels. Each screenshot link opens its PNG. Widget waiting and expanded views were also compared. The [state digests](dom.json) compare the same ordered data for all 69 states.

| Page or result | Text | Links | Headings | Sections | Differences | 375 px | 1440 px |
| --- | ---: | ---: | ---: | ---: | ---: | --- | --- |
| Home | 294 | 88 | 22 | 20 | 0 | [375](375/home.png) | [1440](1440/home.png) |
| 404 | 84 | 58 | 2 | 10 | 0 | [375](375/404.png) | [1440](1440/404.png) |
| Connect | 337 | 81 | 25 | 27 | 0 | [375](375/connect.png) | [1440](1440/connect.png) |
| Docs | 639 | 77 | 25 | 26 | 0 | [375](375/docs.png) | [1440](1440/docs.png) |
| FAQ | 202 | 79 | 13 | 16 | 0 | [375](375/faq.png) | [1440](1440/faq.png) |
| Privacy | 170 | 68 | 13 | 13 | 0 | [375](375/privacy.png) | [1440](1440/privacy.png) |
| Terms | 144 | 67 | 17 | 12 | 0 | [375](375/terms.png) | [1440](1440/terms.png) |
| Tool • case study generator | 412 | 90 | 40 | 30 | 0 | [375](375/tools-case-study-generator.png) | [1440](1440/tools-case-study-generator.png) |
| Tool • content repurposer | 420 | 92 | 38 | 31 | 0 | [375](375/tools-content-repurposer.png) | [1440](1440/tools-content-repurposer.png) |
| Tool • CRAFT Content improver | 502 | 90 | 46 | 30 | 0 | [375](375/tools-craft-content-improver.png) | [1440](1440/tools-craft-content-improver.png) |
| Tool • customer result to content | 166 | 34 | 14 | 17 | 0 | [375](375/tools-customer-result-to-content.png) | [1440](1440/tools-customer-result-to-content.png) |
| Tool • newsletter builder | 390 | 91 | 31 | 30 | 0 | [375](375/tools-newsletter-builder.png) | [1440](1440/tools-newsletter-builder.png) |
| Tool • sales enablement content | 489 | 91 | 50 | 30 | 0 | [375](375/tools-sales-enablement-content.png) | [1440](1440/tools-sales-enablement-content.png) |
| Tool • testimonial capture | 490 | 91 | 48 | 30 | 0 | [375](375/tools-testimonial-capture.png) | [1440](1440/tools-testimonial-capture.png) |
| Tool • thought leadership series | 469 | 91 | 63 | 30 | 0 | [375](375/tools-thought-leadership-series.png) | [1440](1440/tools-thought-leadership-series.png) |
| Tool • webinar script | 621 | 91 | 51 | 30 | 0 | [375](375/tools-webinar-script.png) | [1440](1440/tools-webinar-script.png) |
| Widget • content repurposer | 80 | 1 | 11 | 13 | 0 | [375](375/widget-content-repurposer.png) | [1440](1440/widget-content-repurposer.png) |
| Widget • CRAFT Content improver | 106 | 1 | 23 | 25 | 0 | [375](375/widget-craft-content-improver.png) | [1440](1440/widget-craft-content-improver.png) |
| Widget • customer result to content | 104 | 1 | 8 | 10 | 0 | [375](375/widget-customer-result-to-content.png) | [1440](1440/widget-customer-result-to-content.png) |
| Wave widget • CRAFT Content improver | 229 | 0 | 40 | 22 | 0 | [375](375/widget-wave-craft-content-improver.png) | [1440](1440/widget-wave-craft-content-improver.png) |
| Wave widget • handcrafted voice check | 120 | 0 | 15 | 11 | 0 | [375](375/widget-wave-handcrafted-voice-check.png) | [1440](1440/widget-wave-handcrafted-voice-check.png) |
| Home assistant | 294 | 88 | 22 | 20 | 0 | [375](375/home-assistant.png) | [1440](1440/home-assistant.png) |
| Home consent | 298 | 89 | 22 | 20 | 0 | [375](375/home-consent.png) | [1440](1440/home-consent.png) |
| Home menu | 294 | 88 | 22 | 20 | 0 | [375](375/home-menu.png) | Mobile only |
| Tool • content repurposer assistant | 420 | 92 | 38 | 31 | 0 | [375](375/tools-content-repurposer-assistant.png) | [1440](1440/tools-content-repurposer-assistant.png) |

All 16 public HTML documents also matched byte for byte after excluding only cache versions on local CSS and JavaScript assets. The site caches those assets for one year. Navigation targets and form actions are unchanged. Code, styles and the hidden Wave font license text were excluded from the user text comparison. The hidden notices now identify the two fonts shipped with the widget. Existing capitalization and examples in the copy are unchanged.

No document overflow or blocked inline style was found in the final checks. The wide tables in Docs and Webinar Script remain horizontally scrollable within their containers on phones. The phone launcher preserves its accessible text while showing the icon. Headings keep their levels and order.

## Visual checks

Computed styles confirmed cream headers and sand footers in all 69 states. Checks of 103 primary actions confirmed oxblood fills, cream text and 8 to 12 px corners, including four observations in the hover state. All 275 sampled cards had cream surfaces, 1 px warm rules, 12 to 16 px corners and shadows. Counts include repeated observations at both widths.

All 16 public headers keep the existing h and one Work with Shashwat action. Header links use oxblood, secondary actions are underlined and the second band uses sand. Widget headers retain their text and have a cream bar with a sky title area. No new links, logos or buttons were added to the widgets.

**Logo exception.** The official site returned HTTP 403 twice. The existing text marks remain in place, with the permitted page fonts. The favicon SVG is unchanged, including its own Georgia declaration, signal red `#C1121F` and lettering `#FAF8F6`. No replacement asset was drawn or recoloured.

### Shipped palette

The [asset inventory](colours.json) covers public CSS, HTML and scripts, including encoded SVG colours, and the three generated HTML documents. Each document was checked against the JavaScript and declaration in dist. The allowed families are Fraunces with generic serif and Instrument Sans with generic sans-serif. The page styles use the normal and italic local WOFF2 files. The CSP hashed widget script loads normal WOFF2 bytes through FontFace without network requests. Public pages and widgets use `font-src 'self'`.

| Role | Exact value |
| --- | --- |
| Paper, sand, cream | `#FBF7F1`, `#F3EADF`, `#FFFDF9` |
| Ink and muted text | `#1D1416`, `#5A4B4E` |
| Oxblood and hover | `#641220`, `#4D0D18` |
| Thin rules and stronger rules | `#EADFD6`, `#E3D3CA` |
| Hero gradient only | `#F2C6BF`, `#F8E1DA`, `#F3F0EB`, `#D8E8EE` |
| Hero dots only | `rgba(176,52,44,.42)`, `rgba(60,38,34,.22)` |
| Rose status tint and hover surface | `#F6E1DD` |
| Signal red for the existing mark, error borders and chart series | `#C1121F` |
| Ink for soft card shadows | `rgba(29,20,22,.06)` |
| Ink for elevated panels, button shadows and focus halos | `rgba(29,20,22,.16)` |
| Ink for the hero texture mask | `rgba(29,20,22,.55)` |

`transparent` clears a surface and `currentColor` inherits its foreground. Neither adds a pigment. Canvas strokes use the listed ink, muted and oxblood values with the existing animation opacity.

### Changes from r2

| Earlier values or role | Replacement |
| --- | --- |
| `#FAF8F6` | Paper `#FBF7F1` |
| `#FFF`, `#FFFFFF`, `white`, `#FFF8F4`, `#FFF4EE` | Cream `#FFFDF9` |
| `#EAD9D5`, `#F8F2E9`, `#EFE2D4`, `#F1E7E5`, `#EEE5E3`, `#E6EAF2` on bands and fills | Sand `#F3EADF` |
| `#000`, `#1A0E10`, `#1A1A1A`, `#301D22`, `#3C2622` | Ink `#1D1416` for text and masks. Actions use `#641220`. |
| `#625154`, `#8F7C7E` | Muted `#5A4B4E` |
| `#8A1C2B`, `#A73347`, `#0B57D0` | Oxblood `#641220` |
| `#4A0C17` | Hover `#4D0D18` |
| `#D0D0D0`, `#D9CBC2`, `#DCCBCC`, `#E4D6D6`, `#EAD9D5` on borders, `#746873` on cards | Rules `#EADFD6` or `#E3D3CA`. Editable field outlines use `#5A4B4E`. |
| `#F2AAB3`, `#F6D4D8`, `#F6D9D2`, `#EDBEB4`, `#EBC6BE` | Rose `#F6E1DD` or sand `#F3EADF` for bands |
| `#F4B9C0`, `#F8DADD`, `#EEF1F6`, `#CFE6F5` | Hero stops `#F2C6BF`, `#F8E1DA`, `#F3F0EB`, `#D8E8EE` in that order |
| `#14213D`, `#A85660` | Navy removed. Drawing strokes use `#5A4B4E`, labels use `#1D1416` and the second chart series uses `#C1121F`. |
| `#1A0E102B`, `#1A0E1033`, `#64122008` and older translucent shadows | Ink at .06 or .16 |
| Caption override `#FFF8F2` | Removed. Captions inherit the background of their section. |
| Dark paper `#211B20`, `#1A0E10` and panels `#30282E`, `#392D34`, `#261619` | Removed the alternative palette. Paper uses `#FBF7F1` and cards use `#FFFDF9`. |
| Dark table and highlight fills `#3A2226`, `#2A1216` | Removed the overrides. Bands use `#F3EADF`. |
| Night text `#FFF4EF`, `#FAF8F6` and secondary text `#E2D2D2`, `#CBB9BC` | Ink `#1D1416` and muted `#5A4B4E` |
| Night link `#FFC6BE`, hover `#553B46` and focus `#FFD699` | Oxblood `#641220` for links and focus, `#4D0D18` for hover |
| Night rules `#AA959E`, `#BAABB1` | Removed. The light rules are `#EADFD6` and `#E3D3CA`. |
| Night series `#F2AAB3`, `#E0303D`, `#9A8A8D` and signal `#EE6A76` | Series use `#641220`, `#C1121F`, `#5A4B4E`. Signal uses `#C1121F`. |
| Dark gradient `#3A0F1A`, `#2A1020`, `#15182A`, `#0E1B2B` | Removed. The four hero stops use the same sky colours under either device preference. |

The inventory retains each previous alpha value by file. Coloured washes and translucent text gave way to the solid surface and text roles above. Transparent gradient ends use `transparent`, underlines inherit `currentColor` and translucent borders use the warm rules. Hero dots, masks and shadows use only the five alpha values in the palette.

### Contrast

Chromium supplied the computed foreground and background values. WCAG relative luminance was compared at each solid colour and each gradient stop. The lowest text ratio was 5.33 to 1. The following pairs include both normal and hover controls.

| Text | Background | Ratio |
| --- | --- | ---: |
| `#5A4B4E` | `#F2C6BF` | 5.33 to 1 |
| `#FFFDF9` | `#C1121F` | 6.13 to 1 |
| `#5A4B4E` | `#D8E8EE` | 6.54 to 1 |
| `#5A4B4E` | `#F8E1DA` | 6.57 to 1 |
| `#5A4B4E` | `#F3EADF` | 6.92 to 1 |
| `#5A4B4E` | `#F3F0EB` | 7.24 to 1 |
| `#5A4B4E` | `#FBF7F1` | 7.71 to 1 |
| `#5A4B4E` | `#FFFDF9` | 8.10 to 1 |
| `#641220` | `#F2C6BF` | 8.25 to 1 |
| `#641220` | `#D8E8EE` | 10.12 to 1 |
| `#641220` | `#F8E1DA` | 10.17 to 1 |
| `#641220` | `#F3EADF` | 10.70 to 1 |
| `#641220` | `#F3F0EB` | 11.20 to 1 |
| `#1D1416` | `#F2C6BF` | 11.69 to 1 |
| `#641220` | `#FBF7F1` | 11.93 to 1 |
| `#4D0D18` | `#F6E1DD` | 12.07 to 1 |
| `#641220` | `#FFFDF9` | 12.53 to 1 |
| `#FFFDF9` | `#641220` | 12.53 to 1 |
| `#1D1416` | `#D8E8EE` | 14.35 to 1 |
| `#1D1416` | `#F8E1DA` | 14.41 to 1 |
| `#4D0D18` | `#FFFDF9` | 14.91 to 1 |
| `#FFFDF9` | `#4D0D18` | 14.91 to 1 |
| `#1D1416` | `#F3EADF` | 15.16 to 1 |
| `#1D1416` | `#F3F0EB` | 15.87 to 1 |
| `#FBF7F1` | `#1D1416` | 16.91 to 1 |
| `#1D1416` | `#FBF7F1` | 16.91 to 1 |
| `#1D1416` | `#FFFDF9` | 17.76 to 1 |

## Tool and resource comparisons

The [comparison data](parity.json) includes both sets of hashes, answer counts by tool and the four sets of HTML hashes. No fixture input or response text is included.

Across six builds, 10,528 answers were compared byte for byte and **zero differed**. The checks also compared the entire JSON results, including errors and metadata. The set included 10,436 calls observed during repository tests, including repeats, 48 additional fixture cases and 44 custom invalid input probes. All 44 probes were refused on both revisions. They covered blank and missing inputs, incorrect types, invalid dates, counts, prices and durations, an oversized value, an unsupported placeholder and an unknown tool. No number, date, currency or other default was added.

The counts include 6,418 successes and 4,110 refusals. All 6,982 HTTP, 2,884 in memory and 662 stdio responses matched. The 360 Wave 4 sector cases were present in order. The release tests were observed with a temporary Node preload. Requests were then replayed on unmodified builds. The direct region helper test could not load TypeScript in the temporary capture directory under node_modules. It makes no tool calls. Its nine checks passed in the normal release and branch runs.

The repository supports `HELIX_PROFILE`, `WAVE_PAYLOAD` and `WIDGET_UI_DOMAIN`. There is no `HELIX_CLIENT_PROFILE=claude` build. In every configuration, `tools/list` was identical across the two revisions and between HTTP and stdio. There were no `_meta` changes. The default list SHA256 was `3269eb78fe3bdb104e1bcdcb58b16a1e57d4171c8e60cc85e3f65f077457e575`.

| Profile | Payload | Domain | Tools | List bytes | Release build hash | Branch build hash | Answers | Different |
| --- | --- | --- | ---: | ---: | --- | --- | ---: | ---: |
| current | meta | off | 9 | 35,729 | `f0abcd056cda` | `4f821ad44001` | 9,486 | 0 |
| wave | meta | off | 12 | 41,489 | `fb57e036011f` | `71c499189140` | 808 | 0 |
| wave | meta | on | 12 | 41,489 | `0db89cd29746` | `1670c7a08cb4` | 2 | 0 |
| wave | full | off | 12 | 41,489 | `d1597aa640c1` | `c010069c555b` | 229 | 0 |
| wave | full | on | 12 | 41,489 | `02fc56b23e29` | `dd0b2a692c4e` | 2 | 0 |
| slice | meta | off | 9 | 35,616 | `57e21c278a73` | `918dff5e5844` | 1 | 0 |

The build hash changed because it covers the TypeScript source. The four resource addresses stayed fixed. All four served the revised documents with unchanged metadata. The default and slice profiles list the first two addresses. Wave lists all four.

* `ui://helix/results/v1.html`
* `ui://helix/results/chains/v1.html`
* `ui://helix/handcrafted_voice_check/v1.html`
* `ui://helix/craft_content_improver/v1.html`

Each profile served the matching canonical document at 318 historical aliases and 12 further valid Wave addresses, and refused ten malformed or unknown addresses. The existing Wave 2 and Wave 3 suites passed 48 of 48 checks across the six builds. The only compiled JavaScript changes were the generated build profile and the three HTML modules. Widget markup matched after removing the styles, scripts, CSP hashes, font directive, hidden font notices and outer whitespace. Renderer logic matched after accounting for the local font loader and a single chart fill changed from `#1A0E10` to `#1D1416`.

## Files and build

The [manifest](files.txt) covers 47 modified files, four additions and ten deletions before these review files. The changes include the 16 page asset versions, nine stylesheets, the consent asset version in analytics, the canvas and launcher styling in look.js, the widget sources and generators, the regression test and regenerated TypeScript and dist. The deleted assets were two Archivo, six IBM Plex Mono and one VT323 WOFF2 file plus the VT323 font notice. No dependencies changed.

The shared view now uses the local results template by default. The optional external input still requires its original pinned digest. The Wave template comes from the r2 document. Both generators apply the shared stylesheet, register the local fonts and recompute script and style CSP hashes. Repeating generation and the current build produced identical files.

```sh
node scripts/sync-helix-results.mjs
python scripts/build-chain-view.py
npm run build
node --test tests/helix-paper.test.mjs
npm run check:current-dist
```

## Test results

The [test record](tests.json) includes the pass list digests, skipped tests and reruns. The comparison used Node 24.19.0. The two new checks failed against r2 before the restyle and passed on the branch. The release did not declare the required normal and italic files in fonts.css, and the old Wave view contained IBM Plex Mono.

| Run | Total | Passed | Failed | Skipped |
| --- | ---: | ---: | ---: | ---: |
| Isolated r2 with two workers | 11,580 | 11,576 | 1 | 3 |
| Branch with two workers | 11,582 | 11,578 | 1 | 3 |
| Branch timing file alone | 14 | 14 | 0 | 0 |
| Wave 2 and 3 across six builds | 48 | 48 | 0 | 0 |
| New palette and font checks on r2 | 2 | 0 | 2 | 0 |
| New palette and font checks on branch | 2 | 2 | 0 | 0 |

All 11,576 passing release tests passed on the branch, including repeated names. The only remaining failure on both revisions was `scripts/test-in-field.mjs`. It requires private run20, run21 and run22 data under `HELIX_WORK`. Those files were unavailable. The private newsletter, thought leadership and webinar rewrite scenarios were skipped on both revisions. No tests were disabled or altered to bypass this gate.

Three earlier runs recorded timing failures. The initial release run passed 11,216 of 11,221, with three skips and two failures. Along with the private fixture check, `tests/wave4-fix5-sector-craft-content-mcp.test.mjs` exceeded its ten second initialization deadline while other jobs ran. The separate r2 run completed all 360 sector cases. The first branch run passed 11,577 of 11,582, with three skips and two failures. Along with the private check, the growth assertion in `tests/run22-echo-gaps.test.mjs` measured 4.92 and 47.90 ms for input 3. The complete timing file passed alone with a 2,373.91 ms total for 16 inputs. A branch run with three workers passed 11,577 of 11,582, with the same three skips and two failures. The timing case exceeded its 4,000 ms budget at 5,656.87 ms.

Both revisions were compared with `npm test -- --test-concurrency=2`. The timing check passed on both, measuring 2,564.09 ms on r2 and 2,674.68 ms on the branch. The tested `dist/echo-safe.js` had identical SHA256 `de01a820bf1e2cfe34e64db9b20d8848b23d08b66d448218f27c1c5e35929f7a`. Neither the test nor its timing helpers changed.

Both `npm audit` and `npm audit --omit=dev` found zero vulnerabilities.
