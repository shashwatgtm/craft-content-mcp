# Fix round 2 for item 14

## Missing inputs and approved results

All 9 tools now name the missing field and say what to supply, up from 0 of 9 with both lines. The table uses one omitted field per tool. An absent writer returns an input error. An absent point of view holds all drafts. The same rule covers blank and null values. The nested approval status has its own prompt.

This branch includes the approved result and heading changes from item 13. A sentence with three outcomes survived in 2 of 4 drafts before and 4 of 4 after. An approved quotation stayed intact in 4 of 4. The other 8 complete responses stayed identical.

## Checks against main

Base `fe1ed30` was the synced release on 12 December 2026. The full offline suite ran with `npm test` on Node 24.19.0.

| Check | Main | Branch |
| --- | --- | --- |
| Passed | 7567 | 8142 |
| Failed | 20 | 0 |
| Existing private skips | 3 | 3 |
| Cancelled | 0 | 0 |
| Pending | 0 | 0 |
| Tools listed | 9 | 9 |
| Successful complete calls | 9 | 9 |

All 7567 passing cases on main passed again. Of these, 7560 kept their names. The other 7 covered the same missing fact combinations with updated titles. They checked the full prompts, the complete discovery kit and agreement with the web form. All 30 customer result cases ran with hard assertions. No new skip or pending marker was added.

The offline checks from item 15 run independently on this branch. They use the reviewed 12 December inventory, verify both shared result links and inspect the shipped JavaScript. The description checks keep the original length and figure limits on the task wording and verify the complete text including disclosures against the reviewed inventory. The private release check still refuses missing fixtures.

The no build check passed. Main had 60 JavaScript files in `dist/`. This branch passed syntax checks for all 61 files and the local function. The profile is current with metadata only and the domain option off. Its identifier went from `4211b0bed2c9` to `00eaba1ce383`.

The profile identifier uses the first 12 hexadecimal digits of the SHA256 digest of the JSON array containing the profile, payload, domain flag and sorted JavaScript filename and content pairs. The profile file itself is excluded.

## Local function comparison

Both local `initialize` replies reported version 2.2.25. The complete `tools/list` replies were identical, including descriptions, schemas and metadata. There were 0 changed definitions. Each side received 22 real `tools/call` requests through the local function.

The character counts cover the returned text for one complete request per tool. The comparison uses the entire response, including structured data and view metadata.

| Tool | Characters before | Characters after | Full response | Missing prompts before | Missing prompts after |
| --- | --- | --- | --- | --- | --- |
| `case_study_generator` | 7942 | 7942 | Identical | 0 | 1 |
| `newsletter_builder` | 6648 | 6648 | Identical | 0 | 1 |
| `webinar_script` | 9860 | 9860 | Identical | 0 | 1 |
| `content_repurposer` | 4787 | 4787 | Identical | 0 | 1 |
| `thought_leadership_series` | 13808 | 13808 | Identical | 0 | 1 |
| `testimonial_capture` | 11048 | 11048 | Identical | 0 | 1 |
| `sales_enablement_content` | 11048 | 11048 | Identical | 0 | 1 |
| `craft_content_improver` | 8718 | 8718 | Identical | 0 | 1 |
| `customer_result_to_content` | 18799 | 16786 | Changed | 0 | 1 |

## Seen, not touched

The source tree and private evaluation files are absent on main. The same 3 private scenarios stayed unavailable. No source build or private release approval is claimed.

Item 13 overlaps this branch. Its result and heading changes are already included here.

The remote reported 1 moderate dependency alert on main. No dependency was changed.
