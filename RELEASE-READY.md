# CRAFT Content release review

12 December 2026  ·  Main `39c1ecca`  ·  Release code `ef623867`

**NOT READY**

All 8,059 tests that passed on main passed again. There were 0 new failures. The private release check still cannot run its 3 cases because the 7 required files from runs 20, 21 and 22 are unavailable. The check returned exit code 1 on both revisions.

All 9 tools answered on both servers. 8 answers matched and 1 changed as intended. No definition changed. All 7 requested site routes were present on both sides.

## Scope

Branch `codex/release-wave2-craft-content-mcp-20261212`

6 of 7 items included. **Held item [4](https://github.com/shashwatgtm/craft-content-mcp/blob/31f53ef7c561dc2c739cc2c5132890a712fcf0c8/FIX2-REPORT.md).** The report records 42 local checks and a simulated host test. It explicitly leaves acceptance in the actual chat host open. The editor was excluded. No separate dependency branch was present.

I ported the compiled changes from the older branches into the restored TypeScript on main. Shared changes appear once. No old branch was merged.

The [summary](https://github.com/shashwatgtm/craft-content-mcp/blob/f3fd7248e883db6d9e5525c2b6e575031824d07f/FIX2-REPORT.md) lists the original work. Each item below links to its individual FIX2 report.

| Item | Included work |
| --- | --- |
| [3](https://github.com/shashwatgtm/craft-content-mcp/blob/54afd74d6a668a4b5438fae1814806036e34f5e0/FIX2-REPORT.md) | Measure the CPU cost and growth of the echo checks. |
| [12](https://github.com/shashwatgtm/craft-content-mcp/blob/d6ff3dee352ba3c3a091c4f8ab35993b755c1043/FIX2-REPORT.md) | Attribute quotes to speakers and update discovery. |
| [13](https://github.com/shashwatgtm/craft-content-mcp/blob/45423bcda00ade1ceb0b3c998f5f96ca665603c3/FIX2-REPORT.md) | Keep the exact approved result and order page headings. |
| [14](https://github.com/shashwatgtm/craft-content-mcp/blob/1a03b895a74fc86dee85c1da25cacfddd3d91b63/FIX2-REPORT.md) | Request each missing fact. This includes 13. |
| [15](https://github.com/shashwatgtm/craft-content-mcp/blob/1b98afb9a4ad3cde012179d923d4ecf7d9ff750d/FIX2-REPORT.md) | Verify the current inventory and keep the private check separate. |
| [19](https://github.com/shashwatgtm/craft-content-mcp/blob/b1957db6c3c18135de80f76808dda908717c7f23/FIX2-REPORT.md) | Read 7 additional markets without borrowing other countries’ sources. |

## Build and deployment files

Both revisions passed `npm ci` and `npm run build` on Node 24.19.0. The settings in `netlify.toml` select the `current` profile, `meta` payload and widget domain `off`. The release build identifier is `3a630d71f6e2`.

| Directory | Tracked files | Git tree |
| --- | --- | --- |
| `dist` | 244 | `894fb1662318e2fc3432f646e57e5460525924a8` |
| `public` | 85 | `6d13f0772aac651b48f2a0b685821e947be95572` |
| `netlify/functions` | 3 | `7e91770505f5b2bce8cefcf7bc6c899e971a4b86` |

A clean build with an empty output directory reproduced all 244 compiled files byte for byte. All tracked text uses LF. The publish directory is `public`. The function entries are `api.mjs`, `mcp.mjs`, `usage-prune.mjs`.

All 3 local function archives passed integrity checks. The packaging tool `@netlify/zip-it-and-ship-it` 16.8.0 automatically uses Node File Trace for version 2 functions even with `esbuild` configured. I ran the packaged MCP handler locally. Its complete results matched the branch handler. The compiled standard input server returned the same tool text. Nothing was deployed.

## Test comparison

Main ran `npm test` with automatic discovery. The release ran `npm test` for all 134 test files and ran `node scripts/test-in-field.mjs` separately. The totals below count the private check once on each side.

| Measure | Main | Release |
| --- | --- | --- |
| All cases including the private check | 8,072 | 8,193 |
| Cases run by `npm test` | 8,072 | 8,192 |
| Failures in `npm test` | 10 | 0 |
| Passed | 8,059 | 8,189 |
| Failed offline | 9 | 0 |
| Failed private check | 1 | 1 |
| Skipped | 3 | 3 |
| Pending | 0 | 0 |
| Cancelled | 0 | 0 |

Offline failures fell from 9 to 0. All 121 added tests passed. I compared test names and duplicate occurrences, including 8 verified title changes. No previous pass was lost. Skips and pending cases were unchanged.

The full suite ran at `351f40d`. The only subsequent edit used a generic speaker in one test file. All 15 tests in that file passed again at `ef62386`. One focused CPU growth check initially exceeded the limit. The unchanged retry and full run passed. The full run measured 1,362.16 ms of peak CPU time across the inputs.

### Every failure on main

The numbers identify cases in run order. A range pairs each case with the corresponding case in the other column. The private script remains a separate failure.

| Main | Release | Check | Release result |
| --- | --- | --- | --- |
| 1 | Separate check | Private evaluation files | Blocked |
| 54 | 96 | Inventory and 8 saved examples | Pass |
| 301 | 394 | Limits on unmeasured claims in standalone cards | Pass |
| 1057 | 1164 | Regional tool contract | Pass |
| 1081 | 1188 | Repurposed text without region guidance | Pass |
| 6487 | 6600 | Capital letters in descriptions and hints | Pass |
| 6489 | 6602 | Single line descriptions and figures | Pass |
| 6490 | 6603 | Figures in field hints | Pass |
| 6730 | 6845 | Customer and partner quote attribution | Pass |
| 6771 | 6886 | CPU cost and growth on large inputs | Pass |

## Live and local MCP

I compared `https://craft-content.gtmhelix.com/mcp` and the local HTTP server with `Accept: application/json, text/event-stream`. Both sides negotiated `2025-11-25` and returned version 2.2.25. The rebuilt main also matched live on initialization, listing and every call.

**Tool changes.** Both lists contain 9 entries in the same order. There are 0 additions, 0 removals, 0 renames, 0 description changes, 0 schema changes and 0 metadata changes. There are no changed definitions to attribute to a FIX2 report.

The SHA256 values cover the exact response body with request ID 1 for `initialize` and 2 for `tools/list`. The result hashes cover just the compact JSON result in received order, encoded as UTF8.

| SHA256 | Live | Build |
| --- | --- | --- |
| `initialize` raw | `d0638defe39658bd660c14a77fc5225737e1cc4f1c5449615e3f20b46cdf9d40` | `d0638defe39658bd660c14a77fc5225737e1cc4f1c5449615e3f20b46cdf9d40` |
| `initialize` result | `fe0f74cf1a8d62b92ce61906ae943aac6e71b695ebd99708fc382deb5c63f3ac` | `fe0f74cf1a8d62b92ce61906ae943aac6e71b695ebd99708fc382deb5c63f3ac` |
| `tools/list` raw | `0ec3e57778707147db9b604060e464a1d2dbe40b54ea7b60e06bdd76059abed2` | `0ec3e57778707147db9b604060e464a1d2dbe40b54ea7b60e06bdd76059abed2` |
| `tools/list` result | `3537291ed546b6b23b5635ea0ff9a69870da0efb32363aadadb674d261ca1579` | `3537291ed546b6b23b5635ea0ff9a69870da0efb32363aadadb674d261ca1579` |

### One real call per tool

Each pair used the identical request body. I joined the returned text blocks with LF, masked timestamps and compared the complete text. No timestamp required masking. Counts below are UTF8 bytes. Every changed result also matched the complete response from the individual FIX2 implementation named below.

The requests used the complete synthetic arguments in `tests/fixtures/missing-input-cases.json` from item 14. No fields were removed.

| Tool | Live | Build | Text comparison |
| --- | --- | --- | --- |
| `case_study_generator` | 7970 | 7970 | Identical |
| `newsletter_builder` | 6680 | 6680 | Identical |
| `webinar_script` | 9888 | 9888 | Identical |
| `content_repurposer` | 4811 | 4811 | Identical |
| `thought_leadership_series` | 13840 | 13840 | Identical |
| `testimonial_capture` | 11074 | 11074 | Identical |
| `sales_enablement_content` | 11084 | 11084 | Identical |
| `craft_content_improver` | 8742 | 8742 | Identical |
| `customer_result_to_content` | 18799 | 16786 | Intended by 13 and 14. Keeps approved wording intact. |

Item 13 is included in 14. The case study uses a neutral heading and a single reported wording section. The post and newsletter drafts separate the writer’s view from the approved sentence and remove repeated promotional snippets. The same sentence survived in all 4 drafts on both sides. The new result matched item 14 exactly.

## Site checks

All 7 routes returned HTTP 200 with the expected content on both sides. Live docs followed 1 redirect to the canonical address. The local check read the published files directly.

| Route | Live bytes | Local file bytes |
| --- | --- | --- |
| `/connect/` | 46627 | 46565 |
| `/faq/` | 32449 | 32387 |
| `/docs/` | 52158 | 50987 |
| `/privacy/` | 21902 | 21840 |
| `/terms/` | 20820 | 20758 |
| `/sitemap.xml` | 1421 | 1421 |
| `/llms.txt` | 9365 | 9365 |

The existing edge function adds the launcher to connect, FAQ, privacy and terms. After applying it locally, only the script version in those 4 pages differed from live. This is the item 13 heading update. The sitemap and `llms.txt` matched directly. Production redirects docs to the canonical site.

## Risks

The private check requires `HELIX_WORK` to point to all 7 evaluation files. It verified 0 of 3 private cases. The public suite cannot establish those results.

The 3 existing skips cover newsletter, webinar and thought leadership scenarios that need private inputs.

## Seen, not touched

The remote reported 1 moderate dependency alert on main.

No change was made to main or any live site. No pull request, merge or deployment was made during this run.
