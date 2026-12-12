# Fix round 2 for item 19

## Country coverage

The reader now recognizes Tunisia, Algeria, Thailand, Vietnam, Ireland, Denmark and Iceland. The 8 tools that read a market each received 7 country calls. Correct market headings rose from 0 of 56 to 56 of 56. Explicit notices that a local source was unavailable rose from 0 to 56. Borrowed citations stayed at 0.

A North America request now explains that only the United States is covered. Seven denied markets and one absent market kept all 8 expected prompts. The old draft label was removed. For the 4 reviewed sets of existing country notes, removing that label was the only change.

## Checks against main

Base `fe1ed30` was the synced release on 12 December 2026. The full offline suite ran with `npm test` on Node 24.19.0.

| Check | Main | Branch |
| --- | --- | --- |
| Passed | 7567 | 8083 |
| Failed | 20 | 0 |
| Existing private skips | 3 | 3 |
| Cancelled | 0 | 0 |
| Pending | 0 | 0 |
| Tools listed | 9 | 9 |
| Successful complete calls | 9 | 9 |

All 7567 tests that passed on main passed here. All 30 customer result cases ran with hard assertions. No new skip or pending marker was added.

The offline checks from item 15 run independently on this branch. They use the reviewed 12 December inventory, verify both shared result links and inspect the shipped JavaScript. The description checks keep the original length and figure limits on the task wording and verify the complete text including disclosures against the reviewed inventory. The private release check still refuses missing fixtures.

The no build check passed. Main had 60 JavaScript files in `dist/`. This branch passed syntax checks for all 60 files and the local function. The profile is current with metadata only and the domain option off. Its identifier went from `4211b0bed2c9` to `faed78bdc2a1`.

The profile identifier uses the first 12 hexadecimal digits of the SHA256 digest of the JSON array containing the profile, payload, domain flag and sorted JavaScript filename and content pairs. The profile file itself is excluded.

## Local function comparison

Both local `initialize` replies reported version 2.2.25. The complete `tools/list` replies were identical, including descriptions, schemas and metadata. There were 0 changed definitions. Each side received 65 real `tools/call` requests through the local function.

The character counts cover the returned text for one complete request per tool. The comparison uses the entire response, including structured data and view metadata.

| Tool | Characters before | Characters after | Full response | Markets before | Markets after |
| --- | --- | --- | --- | --- | --- |
| `case_study_generator` | 7942 | 7942 | Identical | 0 | 7 |
| `newsletter_builder` | 6648 | 6648 | Identical | 0 | 7 |
| `webinar_script` | 9860 | 9860 | Identical | 0 | 7 |
| `content_repurposer` | 4787 | 4787 | Identical | 0 | 7 |
| `thought_leadership_series` | 13808 | 13808 | Identical | 0 | 7 |
| `testimonial_capture` | 11048 | 11048 | Identical | 0 | 7 |
| `sales_enablement_content` | 11048 | 11048 | Identical | 0 | 7 |
| `craft_content_improver` | 8718 | 8718 | Identical | 0 | 7 |
| `customer_result_to_content` | 18799 | 18799 | Identical | Not applicable | Not applicable |

## Seen, not touched

The source tree and private evaluation files are absent on main. The same 3 private scenarios stayed unavailable. No source build or private release approval is claimed.

No local source material was added for the seven countries.

The remote reported 1 moderate dependency alert on main. No dependency was changed.
