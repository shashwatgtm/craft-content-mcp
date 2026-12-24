# CRAFT Content tool inventory

Registration baseline is `39c1eccabb0df0ac9eb32f0dbaa9242eb11a697b`. The stdio entry in `src/index.ts` and the hosted handler both use `createServer` in `src/server.ts`. The eight entries in `src/tools.ts` receive decision inputs before listing. Customer result registration adds the ninth. Current and slice list nine. Wave adds two checkers and one reserve tool.

The shared results registry also mentions `account_prioritization` and `pmf_scorecard`. Neither is registered here. The held names `prompt_structure_check` and `proposal_structure_check` and the adapter for `sales_sequence_check` add no tools.

## Output and display key

* **T** means one MCP text block with a nonempty string. No JSON output schema is declared. A refusal uses `isError` and text without a display payload. The six plain generators return no structured content.
* **H** means `_meta.helixResults` holds version 2, tool, title and the exact answer text. Helix results use `ui://helix/results/v1.html`. Chain results use `ui://helix/results/chains/v1.html`. Both have a full answer and copy control.
* **C** means structured checker fields with status, issues, inputMode and limitations. Status is `TOO_LITTLE_TO_CHECK`, `CHECKS_FOUND` or `NO_MECHANICAL_ISSUES`. The text renders the same fields.
* **W** means the Wave widget declares an object requiring `plainText` as a string equal to the text block. Display fields are tool, title, plainText, sections and presentation. They travel in `_meta` or in structured content for full payloads. The viewer at `ui://helix-wave3-{buildHash}/{tool}.html` shows sections, tables, filters and full text. Only the two names in `src/widget-registry.ts` get W.

## Verification

Run `npm test` for the whole repository or `node --test tests/hardening-20261224/*.test.mjs` for this suite. Profile selection happens in separate Node test processes before importing the shared server. No files are rebuilt by these tests. The current build remains on disk.

Snapshots use synthetic inputs. Text tools capture the answer. Viewers capture the DOM after executing the registered script locally with the returned payload. Tests retain stable IDs and supplied dates, normalize UUIDs and timestamps, and omit the static font notice. Both Wave payload modes must match the same DOM. To intentionally refresh snapshots, set `CRAFT_WRITE_SNAPSHOTS=1` when running the current, slice and Wave test files, review the diff, then run the full suite without that setting.

## Input rules

Required means required by the parent. A nested row uses `[]`. Objects in the chain, checkers and reserve reject additional members. Checkers accept either pasted text or the required row fields. Text limits in the tables are schema limits. For the eight generators the hardened server also enforces 4,000 characters except for `interview_notes`, `source_content` and `content` at 100,000. Hosted HTTP limits text to 4,000 except those three and `published_story` at 100,000. The tighter chain limit still applies. Required prose cannot be blank. The integer reader also accepts numeric text.

## `case_study_generator`

Current, slice and Wave. The output is T.

Text only. Full mode gives the story, evidence, quote, distribution copy and publication checks. Discovery gives the interview kit.

| Parameter | Presence | Type and constraints |
| --- | --- | --- |
| `customer_name` | Required | string |
| `customer_industry` | Optional | string |
| `mode` | Optional | string from `full`, `discovery` |
| `interview_notes` | Optional | string |
| `challenge` | Optional | string |
| `solution` | Optional | string |
| `results` | Optional | string |
| `customer_quote` | Optional | string |
| `your_product` | Required | string |
| `business_model` | Optional | string from `saas`, `services`, `connectivity`, `transactions`, `marketplace`, `hardware_software`, `investment` |
| `your_sector` | Optional | string from `logistics_tech`, `fintech`, `saas`, `vertical_saas`, `ai_native`, `ites`, `telecom`, `software`, `cybersecurity`, `other` |
| `publication_approval` | Optional | string from `approved`, `not_approved`, `unknown` |

## `content_repurposer`

Current, slice and Wave. The output is T with H.

Helix results. Source notes, extracted points, requested formats, proof, sector and audience notes, reading guide, role decisions and full answer.

| Parameter | Presence | Type and constraints |
| --- | --- | --- |
| `source_content` | Required | string |
| `source_type` | Required | string from `blog_post`, `webinar_transcript`, `podcast_transcript`, `whitepaper`, `case_study`, `research_report`, `presentation` |
| `target_formats` | Optional | string |
| `brand_voice` | Optional | string from `professional`, `casual`, `authoritative`, `friendly`, `bold` |
| `key_message` | Optional | string |
| `your_sector` | Optional | string from `logistics_tech`, `fintech`, `saas`, `vertical_saas`, `ai_native`, `ites`, `telecom`, `software`, `cybersecurity`, `other` |
| `publication_approval` | Optional | string from `approved`, `not_approved`, `unknown` |

## `craft_content_improver`

Current, slice and Wave. The output is T with H in current. W in Wave. T alone in slice.

Helix results in current, Wave viewer in Wave, text only in slice. Purpose, evidence, scores, readability, detailed issues, marked text, suggested changes, comparison, tone and checklist.

| Parameter | Presence | Type and constraints |
| --- | --- | --- |
| `content` | Required | string |
| `content_type` | Required | string from `blog_post`, `email`, `landing_page`, `social_post`, `sales_email`, `product_description`, `press_release`, `case_study` |
| `goal` | Optional | string |
| `audience` | Optional | string |
| `tone_preference` | Optional | string from `more_formal`, `more_casual`, `more_urgent`, `more_friendly`, `more_authoritative`, `keep_same` |
| `your_sector` | Optional | string from `logistics_tech`, `fintech`, `saas`, `vertical_saas`, `ai_native`, `ites`, `telecom`, `software`, `cybersecurity`, `other` |

## `customer_result_to_content`

Current, slice and Wave. The output is T with H and a structured chain mirrored in `_meta.helixResults.chain`. It has `tool`, `status` (held, pass or fail), `proof_card` pairs, `gaps` strings, `assets` (name and text), `checks` (asset, status, sentence, missing_view, derived_numbers, date_issues and flags), `steps` (tool and passed) and `actions` (label and prompt). A software referral is text only.

Chain results. Answer card, proof and gaps, checks, handoffs, drafts, lines to review, chat actions and full answer. A hold suppresses drafts. Published stories bypass the case study draft.

| Parameter | Presence | Type and constraints |
| --- | --- | --- |
| `exact_sentence` | Required | string of 1 to 4000 characters |
| `source_url` | Required | string of 1 to 4000 characters |
| `source_date` | Required | string of 1 to 4000 characters |
| `source_checked_date` | Optional | string of 1 to 4000 characters |
| `source_kind` | Required | string from `company_reported`, `second_hand`, `customer_record` |
| `source_label` | Required | string of 1 to 4000 characters |
| `measured_result` | Required | boolean |
| `buyer_role` | Required | string from `vendor`, `outside_writer` |
| `relationship` | Required | string from `own_customer`, `public_example` |
| `approval` | Required | object |
| `approval.status` | Required | string from `written`, `public_page`, `none` |
| `approval.approver` | Optional | string of 1 to 4000 characters |
| `approval.date` | Optional | string of 1 to 4000 characters |
| `approval.uses` | Optional | array of 1 to 4 string entries from `case study`, `post`, `newsletter section`, `newsletter issue` |
| `proof_details` | Optional | object |
| `proof_details.qualifier` | Optional | string of 1 to 4000 characters |
| `proof_details.counted` | Optional | string of 1 to 4000 characters |
| `proof_details.definition` | Optional | string of 1 to 4000 characters |
| `proof_details.denominator` | Optional | string of 1 to 4000 characters |
| `proof_details.period` | Optional | string of 1 to 4000 characters |
| `proof_details.before` | Optional | string of 1 to 4000 characters |
| `proof_details.fell_out` | Optional | string of 1 to 4000 characters |
| `proof_details.reporter` | Optional | string of 1 to 4000 characters |
| `proof_details.review_by` | Optional | string of 1 to 4000 characters |
| `as_of_date` | Required | string of 1 to 4000 characters |
| `story_published` | Required | boolean |
| `published_story` | Optional | string of 1 to 16000 characters |
| `customer_name` | Required | string of 1 to 4000 characters |
| `product` | Required | string of 1 to 4000 characters |
| `challenge` | Optional | string of 1 to 4000 characters |
| `solution` | Optional | string of 1 to 4000 characters |
| `buyer_view` | Optional | string of 0 to 4000 characters |
| `call_to_action` | Required | string of 1 to 4000 characters |
| `headline` | Optional | string of 1 to 4000 characters |

## `newsletter_builder`

Current, slice and Wave. The output is T.

Text only. Issue draft, subject options, notes, reader guidance and role decisions.

| Parameter | Presence | Type and constraints |
| --- | --- | --- |
| `topic` | Required | string |
| `key_points` | Optional | string |
| `cta_goal` | Required | string |
| `audience_segment` | Optional | string from `executives`, `practitioners`, `technical`, `general`, `prospects`, `customers` |
| `newsletter_type` | Optional | string from `educational`, `product_update`, `industry_news`, `thought_leadership`, `curated_links` |
| `tone` | Optional | string from `professional`, `conversational`, `authoritative`, `friendly`, `urgent` |
| `previous_topics` | Optional | string |
| `your_product` | Optional | string |
| `your_sector` | Optional | string from `logistics_tech`, `fintech`, `saas`, `vertical_saas`, `ai_native`, `ites`, `telecom`, `software`, `cybersecurity`, `other` |
| `publication_approval` | Optional | string from `approved`, `not_approved`, `unknown` |

## `sales_enablement_content`

Current, slice and Wave. The output is T.

Text only. Reference card, value, pitch, objections, pricing, discovery, follow up, call preparation and proof.

| Parameter | Presence | Type and constraints |
| --- | --- | --- |
| `product` | Required | string |
| `target_persona` | Required | string |
| `proof_points` | Required | string |
| `common_objections` | Optional | string |
| `value_props` | Optional | string |
| `competitor_objections` | Optional | string |
| `price_context` | Optional | string |
| `sales_stage` | Optional | string from `prospecting`, `discovery`, `demo`, `negotiation`, `closing` |
| `business_model` | Optional | string from `saas`, `services`, `connectivity`, `transactions`, `marketplace`, `hardware_software`, `investment` |
| `your_sector` | Optional | string from `logistics_tech`, `fintech`, `saas`, `vertical_saas`, `ai_native`, `ites`, `telecom`, `software`, `cybersecurity`, `other` |

## `testimonial_capture`

Current, slice and Wave. The output is T.

Text only. Permission, profile, story, request, interview, templates, process and usage.

| Parameter | Presence | Type and constraints |
| --- | --- | --- |
| `customer_status` | Optional | string from `active`, `cancelled`, `unknown` |
| `customer_name` | Required | string |
| `customer_company` | Required | string |
| `customer_role` | Optional | string |
| `relationship_context` | Optional | string |
| `success_story` | Required | string |
| `testimonial_type` | Required | string from `written_quote`, `video_interview`, `case_study_interview`, `g2_review`, `reference_call` |
| `use_case` | Optional | string |
| `incentive` | Optional | string |
| `your_product` | Optional | string |
| `business_model` | Optional | string from `saas`, `services`, `connectivity`, `transactions`, `marketplace`, `hardware_software`, `investment` |
| `your_sector` | Optional | string from `logistics_tech`, `fintech`, `saas`, `vertical_saas`, `ai_native`, `ites`, `telecom`, `software`, `cybersecurity`, `other` |
| `publication_approval` | Optional | string from `approved`, `not_approved`, `unknown` |

## `thought_leadership_series`

Current, slice and Wave. The output is T.

Text only. Article drafts, promotions, order, proof, notes and reader guidance.

| Parameter | Presence | Type and constraints |
| --- | --- | --- |
| `topic` | Required | string |
| `your_take` | Required | string |
| `target_reader` | Required | string |
| `proof_points` | Optional | string |
| `author_background` | Optional | string |
| `num_articles` | Optional | integer from 1 to 5 |
| `article_type` | Optional | string from `contrarian`, `how_to`, `lessons_learned`, `prediction`, `framework` |
| `your_sector` | Optional | string from `logistics_tech`, `fintech`, `saas`, `vertical_saas`, `ai_native`, `ites`, `telecom`, `software`, `cybersecurity`, `other` |
| `publication_approval` | Optional | string from `approved`, `not_approved`, `unknown` |

## `webinar_script`

Current, slice and Wave. The output is T.

Text only. Preparation, takeaways, schedule, spoken script, optional polls, follow up and notes.

| Parameter | Presence | Type and constraints |
| --- | --- | --- |
| `topic` | Required | string |
| `target_audience` | Required | string |
| `webinar_type` | Required | string from `educational`, `product_demo`, `panel_discussion`, `customer_story`, `workshop`, `ama` |
| `duration` | Optional | string from `30_min`, `45_min`, `60_min`, `90_min` |
| `key_takeaways` | Optional | string |
| `speakers` | Optional | string |
| `include_polls` | Optional | boolean |
| `product_mention_level` | Optional | string from `none`, `subtle`, `moderate`, `heavy` |
| `your_product` | Optional | string |
| `business_model` | Optional | string from `saas`, `services`, `connectivity`, `transactions`, `marketplace`, `hardware_software`, `investment` |
| `your_sector` | Optional | string from `logistics_tech`, `fintech`, `saas`, `vertical_saas`, `ai_native`, `ites`, `telecom`, `software`, `cybersecurity`, `other` |
| `publication_approval` | Optional | string from `approved`, `not_approved`, `unknown` |

## `launch_copy_check`

Wave checker only. The output is T with C and `counts` (label, characters, words, limit), `dates` (date, weekday, actual), `quoteStatuses` and `claimCount`.

Text only. Findings, counts, dates, quote status, evidence count and limits.

| Parameter | Presence | Type and constraints |
| --- | --- | --- |
| `pasted_text` | Paste mode | string of 0 to 20000 characters |
| `as_of` | Optional | string of 0 to 20000 characters |
| `assets` | Row mode | array of 1 to 200 object entries |
| `assets[].label` | Required | string of 0 to 20000 characters |
| `assets[].text` | Required | string of 0 to 20000 characters |
| `assets[].character_limit` | Optional | number at least 0 |
| `claims` | Row mode | array of 0 to 200 object entries |
| `claims[].id` | Required | string of 0 to 20000 characters |
| `claims[].claim` | Required | string of 0 to 20000 characters |
| `claims[].source` | Required | string of 0 to 20000 characters |
| `claims[].source_type` | Optional | string from `url`, `interview`, `document`, `internal_record` |
| `claims[].source_date` | Required | string of 0 to 20000 characters |
| `claims[].excerpt` | Required | string of 0 to 20000 characters |
| `claims[].status` | Required | string from `verified_opened`, `as_pasted`, `user_supplied`, `unverified`, `conflicting` |
| `dates` | Row mode | array of 0 to 200 object entries |
| `dates[].date` | Required | string of 0 to 20000 characters |
| `dates[].weekday` | Required | string of 0 to 20000 characters |
| `quotes` | Row mode | array of 0 to 200 object entries |
| `quotes[].text` | Required | string of 0 to 20000 characters |
| `quotes[].approval` | Required | string from `approved_by_speaker`, `draft_for_approval`, `unknown` |
| `quotes[].source` | Required | string of 0 to 20000 characters |

## `newsletter_source_check`

Wave checker only. The output is T with C and `items` (index, title, date, url, quoteMatches, status) and `leadIndex`.

Text only. Findings, story rows, lead index and limits.

| Parameter | Presence | Type and constraints |
| --- | --- | --- |
| `pasted_text` | Paste mode | string of 0 to 20000 characters |
| `cutoff` | Row mode | string of 0 to 20000 characters |
| `issue_date` | Row mode | string of 0 to 20000 characters |
| `items` | Row mode | array of 1 to 200 object entries |
| `items[].title` | Required | string of 0 to 20000 characters |
| `items[].url` | Optional | string of 0 to 20000 characters |
| `items[].date` | Optional | string of 0 to 20000 characters |
| `items[].excerpt` | Required | string of 0 to 20000 characters |
| `items[].quote` | Optional | string of 0 to 20000 characters |
| `items[].take` | Optional | string of 0 to 20000 characters |
| `items[].why_it_matters` | Optional | string of 0 to 20000 characters |
| `items[].status` | Optional | string from `verified_opened`, `as_pasted`, `user_supplied`, `unverified`, `conflicting` |
| `lead_index` | Row mode | number at least 0 |

## `handcrafted_voice_check`

Wave reserve only. The output is W with `report` (title, summary, sections, data and limitations) and `reportStringEncoding` in the display payload.

Wave viewer. Summary, flagged spans, decisions, scan, proposed revision, limits and full answer.

| Parameter | Presence | Type and constraints |
| --- | --- | --- |
| `draft` | Required | string of 0 to 50000 characters |
| `audience` | Optional | string from `frontline`, `functional_leaders`, `specialist_buyers`, `board_long_form`, `unspecified` |
| `skip_quotes` | Optional | boolean |
| `allowed_words` | Optional | array of 0 to 100 string entries up to 8000 characters each |
| `proposed_revision` | Optional | string of 0 to 50000 characters |
