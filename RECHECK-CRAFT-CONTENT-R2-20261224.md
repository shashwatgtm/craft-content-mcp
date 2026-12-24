# CRAFT Content r2 recheck, 24 Dec 2026

Read only recheck for Watcher T. Branch: `release/craft-content-mcp-20261224-r2` at `430bacb205d29fc9e8110a0aa7320f43ad46b529`. git ls-remote confirmed the head had not moved before the work started. Earlier review: REVIEW-CRAFT-CONTENT-R2-20261224.md on claude/craft-content-r2-review-20261224 at 138d95f7, which reviewed 4c00396b.

## Verdict: NOT READY

| Severity | Count |
|---|---|
| BLOCKER | 0 |
| MAJOR | 1 |
| MINOR | 2 |
| NOISE | 1 |

All eight earlier findings are closed or accepted. The audit is 0 at every severity, every changed text follows the house rules, RELEASE-NOTES matches the diff exactly, all 9 answers are byte equal to 4c00396b, the build is clean and only the harness only in-field gate fails. One problem blocks READY. The case_study_generator description lost its tool choice sentence in e2f15a7. Under Watcher R's craft rule, lost tool choice wording is a MAJOR.

## Findings

| ID | Severity | Check | Status or finding | Evidence |
|---|---|---|---|---|
| F1 | was MAJOR | 2 | Closed. npm audit and npm audit --omit=dev both report 0 info, 0 low, 0 moderate, 0 high, 0 critical. | 4a703e2: linkedom 0.18.12 to 0.18.15 with the override linkedom > domutils 4.1.2 |
| F2 | was MAJOR | 9 | Closed. "draft inventory has nine tools; existing eight definitions and pinned example answers equal the base byte for byte" passes at the head. | ok 101 at 430bacb; fails at 4c00396b and 3ad643bf |
| F3 | was MAJOR | 9 | Closed. "Region wiring preserves the complete reviewed tool contract" passes. | ok 4558 at 430bacb and 3ad643bf; fails at 4c00396b |
| F4 | was MAJOR | 9 | Closed. "no ALL-CAPS word in any tool description or field hint (A17-O20)" passes. YYYY-MM-DD is gone from every hint. | ok 9988 at 430bacb |
| F5 | was MAJOR | 9 | Closed. "each tool description is one line ... (A17-O20)" passes. Descriptions are now 495 to 690 characters, inside the test window of 220 to 700. | ok 9990 at 430bacb |
| F6 | was MAJOR | 9 | Closed. "a field hint gives no figure of its own except the ones the code enforces (A17-O20)" passes. | ok 9991 at 430bacb |
| F7 | was MINOR | 1 | Closed. RELEASE-NOTES line 1: "bb225bd follows c6baed52 for panel aliases, and 9d1ec88 follows 7a49b805 for missing input prompts." | a62a6ba |
| F8 | was MINOR | 1 | Accepted, as agreed. History noise only. | unchanged |
| R1 | MAJOR | 4 | case_study_generator lost its tool choice sentence. 4c00396b ended with "Use this instead of testimonial_capture when you need a full challenge, solution and results story." The head has no "Use this instead" sentence. It is the only one of the 9 descriptions without one, which leaves case_study_generator and testimonial_capture split in one direction only. It also lost "Read-only for business data" and "It needs no sign-in", which the other 8 kept as "It reads business data without changing it. No sign in is needed." | e2f15a7 (F5 shortening); pinned by 5a08e56 and b27ba38 in tests/fixtures/reviewed-tool-text.json, so the tests now lock the loss in |
| R2 | MINOR | 4 | All 9 descriptions dropped the error behaviour sentence "Missing required fields or invalid values return an error naming what to supply or correct." customer_result_to_content also dropped "Missing or invalid brief fields return field-specific errors" and "Chat collects the facts; the results view shows them. No form." Each still says what it needs, what it returns on success and, apart from R1, when to pick it. | e2f15a7, 9f319a2 |
| R3 | MINOR | 2 | The lockfile also moves hono 4.13.23 to 4.13.28 and semver 7.8.5 to 7.8.6. These are production transitive packages with no named override in package.json, so this goes beyond "only the linkedom move and named overrides". Both are patch bumps inside the declared ranges (sdk hono ^4.11.4, @netlify/blobs semver ^7.5.3, @netlify/dev-utils semver ^7.7.2). The commit subject names them, and they cleared the earlier low and moderate advisories. | 4a703e2 |
| N1 | NOISE (old) | 9 | scripts/test-in-field.mjs fails before running any tool: "In-field suite requires HELIX_WORK pointing to the private work folder with the run20, run21 and run22 fixtures." Harness only, as in the earlier review. | test output at all three commits |

Observation, not counted: sales_enablement_content says "Use this instead of email_sequence_generator", but this server has no tool by that name. The sentence is the same at the head, at 4c00396b and live fe1ed302, so it is older than this release.

## Check by check

### 1. Earlier findings: F1 to F7 closed, F8 accepted
See the table. F2 to F6 fail at 4c00396b. At 3ad643bf, F3 passes but F2, F4, F5 and F6 still fail. At the head all of them pass.

### 2. Audit: PASS with R3
* npm audit: `{"info":0,"low":0,"moderate":0,"high":0,"critical":0,"total":0}`. npm audit --omit=dev gives the same.
* package.json: linkedom 0.18.12 to 0.18.15 (devDependency) and `"overrides": {"linkedom": {"domutils": "4.1.2"}}`. Nothing else changed.
* Lockfile: the dev tree under linkedom changes (css-select 7.0.0, css-what 8.1.0, domutils 4.1.2, dom-serializer 3.2.0, entities 9.0.0, nth-check 3.0.1, boolbase 2.0.0, cssom replaced by cssomnom 0.1.12, nested domhandler 6.0.1 and domelementtype 3.0.0). Production changes are hono and semver only (R3).
* "libc" field count is 0 at 4c00396b and 0 at the head, so it is unchanged.

### 3. Text round rules: PASS
I checked every changed string from tools/list against the rules with a script.
* No all caps words, no dashes as punctuation, no exclamation marks, no line breaks. The only figures are "1 to 5" in num_articles, which the schema enforces (minimum 1, maximum 5).
* Descriptions are one line, 495 to 690 characters, inside the test limit of 220 to 700.
* Every hint that had "Format is text" still has it. The object and array hints changed from "Format is a JSON object" or "a JSON array" to "Format is an object" or "a list", which were not "Format is text" hints.
* "thought leadership": the term is removed from no line in src (0 removed lines contain it). The thought_leadership_series description now opens with "Plans a thought leadership series". No framework text changed.
* RELEASE-NOTES lists 30 entries. A script parsed every Old and New block and compared it with tools/list at 4c00396b and at the head. 30 of 30 match exactly, all character counts match, and the set of 30 equals the set of fields that differ in git diff 4c00396b..HEAD. None are missing and none are extra. In src, 16 changed lines in src/tools.ts and 14 in src/customer-result-content.ts carry exactly these 30 fields.

### 4. Craft check: FAIL (R1, R2)
Tool choice sentences, 4c00396b to head:
* case_study_generator: "Use this instead of testimonial_capture when you need a full challenge, solution and results story." becomes nothing (R1). Head text: "Creates a case study or an interview guide from the customer name and your product. Full mode needs the challenge, solution and results. Optional interview notes can fill gaps. Customer quotes, industry and business model add context. Returns a headline, the customer story, social and email copy, or discovery questions to collect missing facts. It stores no inputs or outputs. Hosted usage metadata is recorded."
* newsletter_builder: kept, with "one newsletter issue" now "a newsletter issue".
* webinar_script: kept, with "follow-up emails" now "follow up emails".
* content_repurposer, thought_leadership_series, testimonial_capture, sales_enablement_content and craft_content_improver: kept word for word.
* customer_result_to_content: kept, with "one exact result sentence" now "the exact result sentence".

Each of the 9 still says what it needs and what it returns. The losses besides tool choice are listed in R2.

### 5. Eight example answer pins: PASS
The comment added in eb0c9d2 cites fe1ed302 for all eight and b46b2c4d for content_repurposer. I ran the eight cases from tests/fixtures/chain-existing-baseline.json through netlify/functions/mcp.mjs at each commit:

| Commit | Result |
|---|---|
| 1325c0a9 (parent of fe1ed302) | all 8 equal the old pins |
| fe1ed302 | 7 equal the new pins; content_repurposer is an intermediate hash 504357c219a7 |
| 8275b0e2 (parent of b46b2c4d) | same as fe1ed302 |
| b46b2c4d | all 8 equal the new pins |
| 4c00396b | all 8 equal the new pins |
| head | all 8 equal the new pins |

Both cited commits are ancestors of the head. Each answer at the head is byte equal to 4c00396b.

### 6. Behaviour over stdio: PASS
I ran initialize, tools/list, resources/list and one tools/call per tool with tests/hardening-20261224/fixtures.mjs, at 4c00396b, the head and fe1ed302.
* Head against 4c00396b: initialize is equal and resources/list is equal. All 9 tools/call answers are byte equal, none isError. tools/list differs in exactly 30 leaf fields, all of them description strings, and they are exactly the 30 in RELEASE-NOTES.
* Head against live fe1ed302: initialize and resources/list are equal. tools/list differs in the same 30 fields, because tools/list at 4c00396b equals live. Field by field:
  * Stage 1 (e2f15a7): case_study_generator.description, customer_result_to_content.source_date.
  * Stage 2 (9f319a2): case_study_generator results and customer_quote; newsletter_builder.description; webinar_script.description and duration; content_repurposer.description; thought_leadership_series description, target_reader, proof_points and num_articles; testimonial_capture description and success_story; sales_enablement_content description and proof_points; craft_content_improver.description; customer_result_to_content description, exact_sentence, source_checked_date, approval, approval.date, approval.uses, proof_details, proof_details counted, denominator, period, before and review_by, and as_of_date.
  * Old and new text for each field is in RELEASE-NOTES. I verified it against both builds as described in check 3.
* tools/call against live: 8 of 9 are byte equal. customer_result_to_content differs from live in the same way at 4c00396b (for example the headings "Reported wording" and "Lead result | see The Results"). The earlier review traced this to 6b7a54a3 and 7a49b805, so it is older than this recheck's range.

### 7. Panels: PASS
* resources/list is the same at 4c00396b and the head: ui://helix/results/v1.html and ui://helix/results/chains/v1.html.
* f1b6e60 adds "Wave 3 accepts only twelve lowercase hex digits and a known panel path without listing aliases" to tests/wave2-widgets.test.mjs. It refuses with -32602 "Unknown result resource": 11 hex, 13 hex, uppercase, newsletter_builder (no wave panel), the helix-wave2 prefix, `/../`, an extra segment and `?preview=true`. It serves a random valid hash from randomBytes(6) for handcrafted_voice_check and craft_content_improver, and checks that resources/list is unchanged. It passes at the head (ok 10689).

### 8. Generated files: PASS
Node 24.24.0, npm 11.21.3, HELIX_PROFILE unset. npm ci then npm run build left git status clean. `npm run check:current-dist`: "PASS 252 committed dist files equal a fresh current build".

### 9. Tests: PASS (only N1 fails)
| Commit | Tests | Pass | Fail | Skip |
|---|---|---|---|---|
| 4c00396b | 11579 | 11570 | 6 | 3 |
| 3ad643bf | 11580 | 11572 | 5 | 3 |
| head 430bacb | 11580 | 11576 | 1 | 3 |

No test that passed at 4c00396b fails at the head. Failures at the head:

| Test | File | Cause | Class |
|---|---|---|---|
| scripts/test-in-field.mjs | scripts/test-in-field.mjs | HELIX_WORK private run20, run21 and run22 fixtures are absent, so it exits before any tool runs | NOISE (N1) |

### 10. Parity and outbound: PASS
* `git rev-list fe1ed302 ^HEAD` is empty.
* `git grep -n 'fetch(' -- src ':!src/vendor'` and `git grep -n 'lookup(' -- src` return nothing.
* Outbound paths in the repository: scripts/check-panel-addresses line 10 fetches an operator supplied MCP URL by hand. Netlify Blobs getStore writes in netlify/lib/usage-count.mjs (usage store) and netlify/edge-functions/_ai-bot/core.js. src has no outbound network call.

### 11. Safety: PASS
The added lines in src, tests, package.json and RELEASE-NOTES contain no secrets or tokens, no client or prospect names, no em or en dashes and no exclamation marks. The new examples are generic, such as "The finance team cleared its invoice backlog before close." and "We now approve invoices before the weekly close."

## What would clear R1
Restore a tool choice sentence to case_study_generator, for example "Use this instead of testimonial_capture when you need a full challenge, solution and results story.". At 495 characters the description has room under the 700 limit. Then add the same sentence to RELEASE-NOTES and to tests/fixtures/reviewed-tool-text.json.

## Method
I cloned into a scratch folder and fetched branches by exact name. I used one worktree each for the head, 4c00396b, 3ad643bf and fe1ed302, each with Node 24.24.0 and npm ci. For the pin trace only, I used worktrees at 1325c0a9, 8275b0e2 and b46b2c4d with the head's node_modules. The stdio checks used a scratch harness that spawns dist/index.js. Nothing was merged, tagged or deployed, and no netlify command was run.
