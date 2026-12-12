# Fix round 2 for item 12

## Discovery and quote cards

The registry now contains both the website and the remote endpoint, up from 0 of those 2 fields. All 12 sitemap entries still point to the reviewed destinations. The worked example uses an anonymous seller and identifies the writer and their view.

A named speaker with a job title produced 0 quote cards before and 1 after. A partner statement produced 1 before and 0 after. An unsigned quote containing a figure produced 1 statistical card before and 0 after. A measured pilot produced 1 statistical card in both runs. Its separate warning about unmeasured savings appeared 0 times before and 1 time after.

Both tools already linked to the shared results view on main. Both still show the full answer. The web framework, Node server adapter and process launcher stay at 4.13.23, 2.1.11 and 7.1.2 respectively. The synced function supplied the reference for all checks.

## Checks against main

Base `fe1ed30` was the synced release on 12 December 2026. The full offline suite ran with `npm test` on Node 24.19.0.

| Check | Main | Branch |
| --- | --- | --- |
| Passed | 7567 | 8086 |
| Failed | 20 | 0 |
| Existing private skips | 3 | 3 |
| Cancelled | 0 | 0 |
| Pending | 0 | 0 |
| Tools listed | 9 | 9 |
| Successful complete calls | 9 | 9 |

All 7567 tests that passed on main passed here. All 30 customer result cases ran with hard assertions. No new skip or pending marker was added.

The offline checks from item 15 run independently on this branch. They use the reviewed 12 December inventory, verify both shared result links and inspect the shipped JavaScript. The description checks keep the original length and figure limits on the task wording and verify the complete text including disclosures against the reviewed inventory. The private release check still refuses missing fixtures.

The no build check passed. Main had 60 JavaScript files in `dist/`. This branch passed syntax checks for all 60 files and the local function. The profile is current with metadata only and the domain option off. Its identifier went from `4211b0bed2c9` to `1dc2735bf5bf`.

The profile identifier uses the first 12 hexadecimal digits of the SHA256 digest of the JSON array containing the profile, payload, domain flag and sorted JavaScript filename and content pairs. The profile file itself is excluded.

## Local function comparison

Both local `initialize` replies reported version 2.2.25. The complete `tools/list` replies were identical, including descriptions, schemas and metadata. There were 0 changed definitions. Each side received 17 real `tools/call` requests through the local function.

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
| `customer_result_to_content` | 18799 | 18799 | Identical |

## Seen, not touched

The source tree and private evaluation files are absent on main. The same 3 private scenarios stayed unavailable. No source build or private release approval is claimed.

The other outcome changes belong to item 13. The editor and region changes remain separate.
