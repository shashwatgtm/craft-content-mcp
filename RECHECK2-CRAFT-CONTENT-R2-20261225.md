# CRAFT Content r2 recheck 2, 25 Dec 2026

Read only recheck of `release/craft-content-mcp-20261224-r2` at `6b82f4b67fdde8a7c97498cf8eaa2f0892dae8f2`. git ls-remote confirmed the head had not moved. Range reviewed: 430bacb2..6b82f4b6 (ca27602, e1670c1, e72dbc4, c5e2234, 2404446, 6b82f4b). Last recheck: RECHECK-CRAFT-CONTENT-R2-20261224.md on claude/craft-content-r2-recheck-20261224 at 89e12f36, NOT READY on 430bacb2.

## Verdict: READY WITH MINORS

| Severity | Count |
|---|---|
| BLOCKER | 0 |
| MAJOR | 0 |
| MINOR | 2 |
| NOISE | 1 |

R1, R2 and R3 are closed. All 9 descriptions carry all four functional parts. All 9 answers are byte equal at live fe1ed302, 4c00396b, 430bacb2 and the head, except customer_result_to_content against live, which is traced to reviewed commits 6b7a54a3 and 7a49b805. tools/list differs from live only in the 30 fields RELEASE-NOTES lists. Build clean, audit 0, no new test failures.

## Findings

| ID | Severity | Check | Status or finding | Evidence |
|---|---|---|---|---|
| R1 | was MAJOR | 1, 2 | Closed. case_study_generator ends with "Use this instead of testimonial_capture when you need a full challenge, solution and results story." and has "It reads business data without changing it. No sign in is needed." | ca27602 |
| R2 | was MINOR | 1, 2 | Closed. All 9 have "Missing required fields or invalid values return an error naming what to supply or correct." customer_result_to_content has "Errors name each missing or invalid brief field." and "Chat collects the facts. The results view shows them. No form." | ca27602, e72dbc4 |
| R3 | was MINOR | 1, 3 | Closed. RELEASE-NOTES line 2: "4a703e2 updated hono from 4.13.23 to 4.13.28 and semver from 7.8.5 to 7.8.6. Both patch updates stay within the declared dependency ranges." Lockfile confirms hono 4.13.28 and semver 7.8.6; package.json and package-lock.json are unchanged in this range. | c5e2234 |
| R4 | MINOR | 2 | Three choice sentences are not word for word as they stood before e2f15a7 (4c00396b). newsletter_builder "one newsletter issue" is now "a newsletter issue"; webinar_script "follow-up emails" is now "follow up emails"; customer_result_to_content "preserving one exact result sentence" is now "preserving the exact result sentence". Meaning and the target tool are unchanged, the sentence is present, and RELEASE-NOTES carries the new text. | e2f15a7 / 9f319a2, unchanged in this range |
| R5 | MINOR | 2, 3 | To make room under the limit, ca27602 also drops capability detail that 430bacb2 still had: thought_leadership_series "Each draft addresses an objection, cites supplied evidence and suggests how to test the idea."; sales_enablement_content "If you supply no objections, it suggests common ones in your sector."; content_repurposer "Keeps key points in source order"; craft_content_improver "whether a draft is ready to publish and what to fix first" and the named checks (fragments, unfilled fields, assumptions about the reader, missing evidence or calls to action); case_study_generator "Customer quotes, industry and business model add context". None is one of the four functional parts, and every loss is shown in RELEASE-NOTES (Previous at 430bacb2 against New). | ca27602 |
| N1 | NOISE (old) | 7 | scripts/test-in-field.mjs exits before any tool runs: "In-field suite requires HELIX_WORK pointing to the private work folder with the run20, run21 and run22 fixtures." Harness only. It fails the same way at 430bacb2. | test output at both commits |

Observation, not counted: the last recheck's note that this server has no email_sequence_generator is now handled. sales_enablement_content ends with "The Revenue Enablement connector provides email_sequence_generator." (e1670c1). Revenue Enablement is the owner's own connector, linked from public/connect/index.html.

## 2. Functional sentences at the head

Test limit for one line descriptions: 220 to 700 characters. All 9 are one line with no line break.

| Tool | Length | Tool choice sentence | Read only and no sign in | Error sentence | Matches pre e2f15a7 choice |
|---|---|---|---|---|---|
| case_study_generator | 664 | "Use this instead of testimonial_capture when you need a full challenge, solution and results story." | yes | yes | exact |
| newsletter_builder | 650 | "Use this instead of thought_leadership_series when you need a newsletter issue with a reader action." | yes | yes | "one" became "a" (R4) |
| webinar_script | 678 | "Use this instead of thought_leadership_series when you need a live session script, polls and follow up emails." | yes | yes | "follow-up" became "follow up" (R4) |
| content_repurposer | 654 | "Use this instead of thought_leadership_series when you already have source copy to adapt into other formats." | yes | yes | exact |
| thought_leadership_series | 678 | "Use this instead of newsletter_builder when you need a sequence of articles developing a supplied point of view." | yes | yes | exact |
| testimonial_capture | 682 | "Use this instead of case_study_generator when you need a testimonial request, interview questions and quote approval." | yes | yes | exact |
| sales_enablement_content | 657 | "Use this instead of email_sequence_generator when you need seller messaging, objection responses and discovery prompts." | yes | yes | exact |
| craft_content_improver | 618 | "Use this instead of content_repurposer when you need to review and edit an existing draft for quality." | yes | yes | exact |
| customer_result_to_content | 689 | "Use this instead of case_study_generator when you need a proof card and several drafts preserving the exact result sentence." | yes | yes | "one" became "the" (R4) |

"Read only and no sign in" means the description contains both "It reads business data without changing it." and "No sign in is needed." "Error sentence" means it contains "Missing required fields or invalid values return an error naming what to supply or correct." customer_result_to_content also has the two extra lines: "Chat collects the facts. The results view shows them. No form." and "Errors name each missing or invalid brief field." The approval reminder "Ask whether written customer approval covers the exact material and intended use." is still appended to the same six tools as at 4c00396b.

## 3. House rules and RELEASE-NOTES: PASS

* Checked by script on the 9 changed descriptions (no hint changed in this range): no all caps words, no digits, no em or en dashes, no hyphens, no exclamation marks, no line breaks.
* "thought leadership" is kept: thought_leadership_series opens "Plans a thought leadership series". No removed line in the range contains the term.
* RELEASE-NOTES has 30 entries. A script compared every Old block with tools/list at 4c00396b, every New block with the head and every "Previous at 430bacb2" block with 430bacb2, text and character counts: 0 mismatches. The 30 entries equal the 30 fields that differ 4c00396b..head. The 9 Previous entries equal the 9 fields that differ 430bacb2..head (the 9 descriptions). Nothing missing, nothing extra. The hono and semver patch moves are on line 2.
* In src, the range changes 8 lines in src/tools.ts, 1 in src/customer-result-content.ts (the 9 descriptions) and the build hash in src/build-profile.ts.

## 4. Answers over stdio: PASS

Harness spawns dist/index.js, runs initialize, tools/list, resources/list and one tools/call per tool with the examples in tests/hardening-20261224/fixtures.mjs (taken from the head for all commits). SHA-256 of JSON.stringify(result):

| Tool | live fe1ed302 | 4c00396b and 430bacb2 | head 6b82f4b6 |
|---|---|---|---|
| case_study_generator | 2cde3c73db09a5349d3d2b80de254fdbbe9ac735f9f916f2fb9e3093f50c4c2f | same | same |
| newsletter_builder | 58fb9ab396f57e971ba16c0e81979094cb01c9d44efd48cb4df37cde285892b9 | same | same |
| webinar_script | 719a826d47b1bf0eecbce45829f9563cc2ffc1bc15e350d66bc35162c4148891 | same | same |
| content_repurposer | 11ec218a32da516222e0d273eab60fecfffce5ef34b3bd399c607d4e8c0836fa | same | same |
| thought_leadership_series | e48d767cebc21beaf1cee9ca8542998cc0ea00be7968f2d54a75338bfecf6b8e | same | same |
| testimonial_capture | b5d302efc34c4d7a3ea3ea3d8edc1e11301362f7472910243dbaadde6ef01258 | same | same |
| sales_enablement_content | 749aa616890fa88f8868c1383898364fa106f5ae52f63900dde0a63468707386 | same | same |
| craft_content_improver | c9ced3ded772fa5c08434d7d618afe91aa07847c25b13cf38b9a0a0a56a76af2 | same | same |
| customer_result_to_content | ea4b9b37ab4b84e43691eeab261e1144c5abc981b72045942313c8c05222d680 | ed8449155f03d8cd7e95db564d95d52cdc83484183634c140806d77093f6c43f | ed8449155f03d8cd7e95db564d95d52cdc83484183634c140806d77093f6c43f |

None is isError. 8 of 9 are byte equal to live. customer_result_to_content differs from live but is byte equal at 4c00396b, 430bacb2 and the head. The difference is named to 6b7a54a3 ("Keep approved wording, check individual outcomes and correct report headings") and 7a49b805 ("Give specific MISSING prompts for required facts..."). Both are after fe1ed302 and inside 4c00396b, and were reviewed in REVIEW-CRAFT-CONTENT-R2-20261224.md. Not a MAJOR.

tools/list, field by field against live fe1ed302: 30 leaf differences, all description strings, all listed in RELEASE-NOTES:
case_study_generator description, results, customer_quote; newsletter_builder description; webinar_script description, duration; content_repurposer description; thought_leadership_series description, target_reader, proof_points, num_articles; testimonial_capture description, success_story; sales_enablement_content description, proof_points; craft_content_improver description; customer_result_to_content description, exact_sentence, source_date, source_checked_date, approval, approval.date, approval.uses, proof_details, proof_details.counted, proof_details.denominator, proof_details.period, proof_details.before, proof_details.review_by, as_of_date.
Against 430bacb2: 9 differences, the 9 descriptions. initialize is equal at all commits.

## 5. Panels and alias pattern: PASS

* resources/list is byte equal at fe1ed302, 4c00396b, 430bacb2 and the head.
* tests/wave2-widgets.test.mjs line 119, "Wave 3 accepts only twelve lowercase hex digits and a known panel path without listing aliases", refuses 11 hex, 13 hex, uppercase, newsletter_builder (no wave panel), the helix-wave2 prefix, `/../`, an extra segment and `?preview=true`, and serves a randomBytes(6) hash for every wave panel. It passes in the full run and in 3 further runs, each with a fresh random hash. The file is unchanged in this range.

## 6. Generated files: PASS

Node 24.24.0, npm 11.21.3, HELIX_PROFILE unset. npm ci then npm run build left git status clean. `npm run check:current-dist`: "PASS 252 committed dist files equal a fresh current build".

## 7. Tests: PASS (only N1)

| Commit | Tests | Pass | Fail | Skip |
|---|---|---|---|---|
| 430bacb2 | 11580 | 11576 | 1 | 3 |
| head 6b82f4b6 | 11580 | 11576 | 1 | 3 |

The set of passing test names is identical at both commits, so no test that passed at 430bacb2 fails at the head.

| Test | File | Cause | Class |
|---|---|---|---|
| scripts/test-in-field.mjs | scripts/test-in-field.mjs | HELIX_WORK private run20, run21 and run22 fixtures are absent, so it exits before any tool runs | NOISE (N1) |

## 8. Audit: PASS

npm audit and npm audit --omit=dev at the head: `{"info":0,"low":0,"moderate":0,"high":0,"critical":0,"total":0}`.

## 9. Safety: PASS

Added lines outside dist and the lockfile contain no tokens, keys or secrets, no client or prospect names, no em or en dashes and no exclamation marks. All 6 commit messages end with "[skip netlify] [skip ci]". `git rev-list fe1ed302 ^HEAD` is empty.

## What would clear the minors

R4: restore "one newsletter issue" and "one exact result sentence" if the exact pre e2f15a7 wording matters (the hyphen in "follow-up" was removed for the dash rule). R5: accept, or restore the dropped capability lines where room allows under 700 characters.

## Method

Cloned into a scratch folder, fetched the release branch and the last recheck branch by exact name. One worktree each for fe1ed302, 4c00396b, 430bacb2 and the head, each with Node 24.24.0 and npm ci. Nothing was merged, tagged or deployed, no pull request was opened and no netlify command or deploy script was run.
