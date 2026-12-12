# Fix round 2 for item 3

## Echo timing under load

The timing test now measures the CPU used by the echo function. It sums the slower of two full measurements for each of 16 inputs. The combined limit stays at 4000 ms. All workers share one 15000 ms deadline. The test also checks how much more time a longer input takes.

With four busy processes sharing the same CPU, main passed 13 of 14 checks and this branch passed 14 of 14. Main took 6421 ms of elapsed time and failed the old limit. The branch used 974 ms of measured CPU over 7036 ms of elapsed time. In a quiet run both passed 14 of 14.

All 4 deliberately broken versions failed as intended. They covered incorrect output, steep growth, excess CPU use and a blocked worker. A native absolute path containing a space and a number sign passed all 14 checks on Linux.

## Checks against main

Base `fe1ed30` was the synced release on 12 December 2026. The full offline suite ran with `npm test` on Node 24.19.0.

| Check | Main | Branch |
| --- | --- | --- |
| Passed | 7567 | 8069 |
| Failed | 20 | 0 |
| Existing private skips | 3 | 3 |
| Cancelled | 0 | 0 |
| Pending | 0 | 0 |
| Tools listed | 9 | 9 |
| Successful complete calls | 9 | 9 |

All 7567 tests that passed on main passed here. All 30 customer result cases ran with hard assertions. No new skip or pending marker was added.

The offline checks from item 15 run independently on this branch. They use the reviewed 12 December inventory, verify both shared result links and inspect the shipped JavaScript. The description checks keep the original length and figure limits on the task wording and verify the complete text including disclosures against the reviewed inventory. The private release check still refuses missing fixtures.

The no build check passed. Main had 60 JavaScript files in `dist/`. This branch passed syntax checks for all 60 files and the local function. The profile is current with metadata only and the domain option off. Its identifier went from `4211b0bed2c9` to `4211b0bed2c9`.

## Local function comparison

Both local `initialize` replies reported version 2.2.25. The complete `tools/list` replies were identical, including descriptions, schemas and metadata. There were 0 changed definitions. Each side received 9 real `tools/call` requests through the local function.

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

The path checks ran on Linux. A native Windows run remains unverified.
