# Fix round 2 for item 13

## Approved results and report headings

The approved sentence reporting three outcomes appeared in 2 of 4 drafts on main and 4 of 4 here. A quoted result stayed intact in 4 of 4 drafts. A pilot across 38 locations now raises 1 missing measurement warning instead of 0. When only two of three outcomes have figures, the unmeasured middle outcome now gets 1 warning instead of 0.

One shared renderer now orders headings on all 15 pages that use it. Across 8 saved examples the number of skipped heading levels fell from 4 to 0. The wording stayed the same.

## Checks against main

Base `fe1ed30` was the synced release on 12 December 2026. The full offline suite ran with `npm test` on Node 24.19.0.

| Check | Main | Branch |
| --- | --- | --- |
| Passed | 7567 | 8116 |
| Failed | 20 | 0 |
| Existing private skips | 3 | 3 |
| Cancelled | 0 | 0 |
| Pending | 0 | 0 |
| Tools listed | 9 | 9 |
| Successful complete calls | 9 | 9 |

All 7567 tests that passed on main passed here. All 30 customer result cases ran with hard assertions. No new skip or pending marker was added.

The offline checks from item 15 run independently on this branch. They use the reviewed 12 December inventory, verify both shared result links and inspect the shipped JavaScript. The description checks keep the original length and figure limits on the task wording and verify the complete text including disclosures against the reviewed inventory. The private release check still refuses missing fixtures.

The no build check passed. Main had 60 JavaScript files in `dist/`. This branch passed syntax checks for all 60 files and the local function. The profile is current with metadata only and the domain option off. Its identifier went from `4211b0bed2c9` to `e6515aa346fc`.

The profile identifier uses the first 12 hexadecimal digits of the SHA256 digest of the JSON array containing the profile, payload, domain flag and sorted JavaScript filename and content pairs. The profile file itself is excluded.

## Local function comparison

Both local `initialize` replies reported version 2.2.25. The complete `tools/list` replies were identical, including descriptions, schemas and metadata. There were 0 changed definitions. Each side received 13 real `tools/call` requests through the local function.

The character counts cover the returned text for one complete request per tool. The comparison uses the entire response, including structured data and view metadata.

| Tool | Characters before | Characters after | Full response |
| --- | --- | --- | --- |
| `case_study_generator` | 7942 | 7942 | Identical |
| `newsletter_builder` | 6648 | 6648 | Identical |
| `webinar_script` | 9860 | 9860 | Identical |
| `content_repurposer` | 4787 | 4787 | Identical |
| `thought_leadership_series` | 13808 | 13808 | Identical |
| `testimonial_capture` | 11048 | 11048 | Identical |
| `sales_enablement_content` | 11048 | 11048 | Identical |
| `craft_content_improver` | 8718 | 8718 | Identical |
| `customer_result_to_content` | 18799 | 16786 | Changed |

## Seen, not touched

The source tree and private evaluation files are absent on main. The same 3 private scenarios stayed unavailable. No source build or private release approval is claimed.

The additional missing input prompts belong to item 14.

The remote reported 1 moderate dependency alert on main. No dependency was changed.
