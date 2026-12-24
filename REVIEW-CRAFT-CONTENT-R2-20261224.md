# CRAFT Content r2 review, 24 Dec 2026

Read only release review for Watcher T. Branch under review: `release/craft-content-mcp-20261224-r2` at `4c00396ba34391f2169aaa4f511591a512dfa409`. The head had not moved when the review started (confirmed with git ls-remote).

## Verdict: NOT READY

| Severity | Count |
|---|---|
| BLOCKER | 0 |
| MAJOR | 6 |
| MINOR | 2 |
| NOISE | 1 |

The fold itself is sound. Scope is clean, both parents are ancestors, tools/list is unchanged, no head test fails that passed on a parent, the 7a49b805 regression fix works and the 318 aliases resolve without being listed. The verdict is NOT READY for two reasons. The full npm audit at the head still shows 4 high advisories, which fails the dependency gate. Under Watcher W's rule, 5 of the 6 old failures touch tool definitions that users' hosts receive, so each one counts as MAJOR.

## Findings

| ID | Severity | Check | Finding | Evidence |
|---|---|---|---|---|
| F1 | MAJOR | 13 | Dependency gate fails. The full audit at the head reports 4 high, 2 moderate, 1 low, 0 critical. The 4 high are linkedom 0.18.12 (a devDependency used only by tests) and its chain css-select, htmlparser2 and domutils. The fix is linkedom 0.18.15. This is not new: main shows the same 7, because package.json and package-lock.json at the head equal main byte for byte. | `npm audit --json` at 39c1ecc and 4c00396 |
| F2 | MAJOR (old) | 12 | tests/customer-result-protocol.test.mjs, "draft inventory has nine tools; existing eight definitions and pinned example answers equal the base byte for byte". The case_study_generator definition hash differs from the pinned base. | Description and hint text rewritten in cf59f3e (17 Nov, Glama descriptions); the pin is older. Touches tools/list. |
| F3 | MAJOR (old) | 12 | tests/region-integration.test.mjs, "Region wiring preserves the complete reviewed tool contract". tools/list descriptions and field hints differ from the reviewed contract (for example "Format is text. For example, ..." suffixes). | Same cause, cf59f3e. Touches tools/list. |
| F4 | MAJOR (old) | 12 | tests/run20-text.test.mjs, "no ALL-CAPS word in any tool description or field hint (A17-O20)". The customer_result_to_content.source_date hint contains "YYYY-MM-DD". | User visible hint text. Touches tools/list. |
| F5 | MAJOR (old) | 12 | tests/run20-text.test.mjs, "each tool description is one line that says what the tool needs and what it returns, with no figure (A17-O20)". The case_study_generator description is 921 characters, over the limit. | User visible description. Touches tools/list. |
| F6 | MAJOR (old) | 12 | tests/run20-text.test.mjs, "a field hint gives no figure of its own except the ones the code enforces (A17-O20)". The source_date hint gives the figure "2026-10-31". | User visible hint text. Touches tools/list. |
| F7 | MINOR | 2 | Two test commits do not cite a cause commit. bb225bd (alias read test) does not cite c6baed52. 9d1ec88 changes the 7a49b805 assertion in tests/missing-input-rule.test.mjs line 130 and adds a new test without citing 7a49b805. Neither change loosens anything: both make the assertions stricter. | `git log -1 bb225bd 9d1ec88` |
| F8 | MINOR | 1, 2 | Churn. 438d737 changed the hardening tests to accept the 7a49b805 paragraphs, and 9d1ec88 then reverted that byte for byte. The net effect on contracts.mjs and matrix.mjs is zero, so this is history noise only. | `git diff 5c17cb7 4c00396 -- tests/hardening-20261224/contracts.mjs tests/hardening-20261224/matrix.mjs` shows no change |
| N1 | NOISE (old) | 12 | scripts/test-in-field.mjs fails because HELIX_WORK does not point to the private run20, run21 and run22 fixtures. It exits before running any tool. The 3 skipped pool scenario tests are the same gate. | Its own message: "In-field suite requires HELIX_WORK pointing to the private work folder". Harness only. |

## Check by check

### 1. Scope (INT): PASS
The diff from `3db4a51` to the head holds the hardening merge 50d5746, the regenerated build ab2d595, the test commits 31eae73, c7499e0, 438d737, bb225bd and 9d1ec88, the src commits 9c3694a (aliases) and fd4288b (7a49b805 fix), and the rebuild 4c00396. Test and src fixes are in separate commits. No files were added outside src, dist and tests, and no report, receipt or archive files were added (the hardening INVENTORY.md sits under tests). package.json and package-lock.json are unchanged.

### 2. Trace commits: PASS with F7 and F8
* c6baed52, "Keep wave result panels readable across rebuilds and profiles", adds `widgetUri` = `ui://helix/<name>/v1.html` and legacy aliases. 31eae73 cites it and replaces the build hash normaliser with exact stable addresses, which makes the test stricter. Judged intended.
* 6b7a54a3, "Keep approved wording, check individual outcomes and correct report headings". c7499e0 cites it and updates exactly 3 snapshots (customer_result_to_content helix fail, normal and published). The changes are the "Reported wording" and "What the customer reported" headings and the removal of the "Result:" duplicate. Snapshot comparison stays exact. Judged intended.
* 7a49b805, "Give specific MISSING prompts ...". 438d737 cited it and adapted the tests, then 9d1ec88 restored the parent assertions. The src fix is fd4288b. Judged a regression, now fixed (see check 8).
* No test was deleted or skipped. The skip count is 3 at every commit.

### 3. Merges with conflicts: PASS
50d5746 had conflicts in src/build-profile.ts, src/wave2-checkers.ts and generated dist files. In src/wave2-checkers.ts the resolution keeps both imports (`invalidDate` from the release fix and `neutraliseDeep, neutraliseText` from hardening). build-profile is generated and was regenerated in ab2d595 and 4c00396. Both parents' tests pass at the head, apart from the common old failures.

### 4. Generated files: PASS
Node 24.24.0, npm 10.9.9, HELIX_PROFILE unset. `npm ci` then `npm run build` left git status clean. `npm run check:current-dist`: "PASS 252 committed dist files equal a fresh current build".

### 5. Tests: PASS (no new failures)
| Commit | Tests | Pass | Fail | Skip |
|---|---|---|---|---|
| main 39c1ecc | 8072 | 8060 | 9 | 3 |
| release fix 3db4a51 | 8711 | 8702 | 6 | 3 |
| hardening 5c17cb7 | 10938 | 10925 | 10 | 3 |
| head 4c00396 | 11579 | 11570 | 6 | 3 |

The 6 head failures are exactly the 6 the two parents share. Hardening's extra 4 failures (2 cleared by the release fix side, 1 overnight repurposer card, and the timing test "large and adversarial inputs run quickly", which ran under load) all pass at the head.

### 6. Behaviour over stdio: PASS
I ran initialize, tools/list, resources/list and one tools/call per tool with tests/hardening-20261224/fixtures.mjs, at 3db4a51 and at the head.
* initialize is equal (craft-content-mcp 2.2.25). tools/list is equal, with 9 tools, and also equals the live build fe1ed30.
* All 9 tools/call responses with the normal fixture are byte equal.
* Differences, all named to commits:
  * customer_result_to_content with a missing or blank challenge, solution or buyer_view, and an empty buyer_view: still held, but each MISSING prompt is a bullet again instead of a paragraph. fd4288b, intended fix of the 7a49b805 regression.
  * customer_result_to_content with an empty challenge or solution: now a refusal (isError, one bullet per missing fact) instead of a held answer. fd4288b, intended. This matches the live build, which also refuses empty challenge and solution, and the hardening parent's schema rule (minLength).
  * resources/read now answers 4 more historical addresses (ui://helix-wave2/* and the two older Content Repurposer views). 9c3694a, intended.

### 7. Aliases: PASS
* resources/list size: 2 at 3db4a51 and 2 at the head (ui://helix/results/v1.html, ui://helix/results/chains/v1.html). None of the 318 historical addresses are listed.
* resources/read at the head answers all 318, each with its own uri and the current view. The Wave panels share the hash of ui://helix/&lt;name&gt;/v1.html, and the two Content Repurposer addresses share the hash of ui://helix/results/v1.html. At 3db4a51 it answered 314 and failed 4. The live build fe1ed30 answers none of them.

### 8. 7a49b805 regression fix: PASS
At the head, the answer text has one `- MISSING: ...` bullet per missing fact for missing, empty and blank challenge, solution and buyer_view, and for all three together. To prove the tests catch it, I reverted fd4288b locally and rebuilt. tests/missing-input-rule.test.mjs plus tests/hardening-20261224/current.test.mjs then gave 13 failures out of 1905: 9 hardening cases for the three fields in the missing, empty and blank states, 3 "drafts are held" tests and the new exact bullet test. After restoring and rebuilding, 1905 of 1905 pass and git status is clean.

### 9. Commit 1790409f: PASS
Against fe1ed30, dist/content-repurposer.js and dist/resource-handlers.js are identical after removing CR characters: fe1ed30 has CRLF endings (621 and 62 lines) and 1790409 has LF. The two maps, dist/helix-results.d.ts.map and dist/helix-results.js.map, differ only in their `mappings` string. Nothing loads source maps at runtime (no enable-source-maps flag or source-map-support anywhere), so this has no runtime effect.

### 10. Parity gate: PASS
`git rev-list fe1ed302 ^HEAD` is empty. Panel files from fe1ed30 to the head:
* View HTML: dist/helix-results-html.js, dist/chain-results-html.js and dist/widget-document.js are unchanged.
* Alias list: dist/legacy-panel-addresses.js is new. It came in c6baed52 and was widened in 9c3694a.
* dist/widget-layer.js and dist/widget-registry.js: stable Wave addresses and an alias read handler on every profile, from c6baed52.
* dist/helix-results.js: the two older Content Repurposer addresses are readable, from 9c3694a.
* dist/server.js panel part: attachWidgets now runs on every profile, from c6baed52. The other server.js changes are not panel related: requiredInputMessages (7a49b805), invalidDate (6cf0117), the code marker refusal (c1a3a85) and the stdio limits and scalar types (fcf6dff, 26768d1).
* dist/resource-handlers.js: line endings only (1790409).
* Error log: neither fe1ed30 nor the head has an error log file.

### 11. Outbound paths: PASS
`git grep -n 'fetch(' -- src ':!src/vendor'` and `git grep -n 'lookup(' -- src` both return nothing. src makes no outbound network call. Outside src, scripts/check-panel-addresses fetches an operator supplied MCP URL by hand, and the Netlify edge counter uses Netlify Blobs getStore. No lookup then fetch pattern exists, so there is no DNS rebinding risk.

### 12. Old failures: 6 at the head, common to both parents
| Test | File | Cause | Class |
|---|---|---|---|
| draft inventory has nine tools; existing eight definitions and pinned example answers equal the base byte for byte | tests/customer-result-protocol.test.mjs | Definition hash pinned before cf59f3e rewrote the descriptions | MAJOR (F2) |
| Region wiring preserves the complete reviewed tool contract | tests/region-integration.test.mjs | Reviewed contract predates cf59f3e hint suffixes | MAJOR (F3) |
| no ALL-CAPS word in any tool description or field hint (A17-O20) | tests/run20-text.test.mjs | "YYYY-MM-DD" in the source_date hint | MAJOR (F4) |
| each tool description is one line that says what the tool needs and what it returns, with no figure (A17-O20) | tests/run20-text.test.mjs | case_study_generator description is 921 characters | MAJOR (F5) |
| a field hint gives no figure of its own except the ones the code enforces (A17-O20) | tests/run20-text.test.mjs | "2026-10-31" example in the source_date hint | MAJOR (F6) |
| scripts/test-in-field.mjs | scripts/test-in-field.mjs | Private HELIX_WORK fixtures absent; exits before any tool runs | NOISE (N1) |

### 13. Dependency gate: FAIL (F1)
| Run | Critical | High | Moderate | Low |
|---|---|---|---|---|
| main full | 0 | 4 | 2 | 1 |
| main omit dev | 0 | 0 | 1 | 1 |
| head full | 0 | 4 | 2 | 1 |
| head omit dev | 0 | 0 | 1 | 1 |

Every advisory on main remains at the head, because the lockfile is unchanged:
* linkedom, css-select, htmlparser2 (high, via domutils), domutils (high: GHSA-42h4-gpjh-8xhf, GHSA-qx47-vpjg-465w, GHSA-f3vc-4w2g-4762, GHSA-5pwf-qwq7-cwxj, GHSA-pvqx-4ghw-x6gp, GHSA-67qx-9g9r-35qr) and css-what (moderate: GHSA-4x64-245j-54h4, GHSA-2xp8-p559-r942, GHSA-9j36-46c5-8qff). Remaining, because linkedom stays pinned at 0.18.12. These are dev only, used by tests.
* hono (low, GHSA-fchq-xxfc-3c5m), via @modelcontextprotocol/sdk. Remaining, because the lockfile is unchanged. It affects only the AWS Lambda adapter, which this server does not use.
* semver (moderate, GHSA-rfgr-cjwv-66j6), via @netlify/blobs and @netlify/dev-utils. Remaining, because the lockfile is unchanged.

package.json and package-lock.json are identical between 3db4a51 and the head, so there is no unexplained bump.

### 14. Safety: PASS
The 121 added src lines contain no secrets, no client or prospect names, no dashes used as punctuation (only markdown table rules) and no exclamation marks in user facing text. The new user facing strings are "Supply plain text without code markers.", "Shorten ... to ... characters or fewer.", "Invalid input. Supply ... for ...." and the bulleted MISSING prompts. Test fixtures use synthetic names only.

## Method
I cloned into a scratch folder, fetched branches by exact name, and used one worktree per commit (main, 3db4a51, 5c17cb7, the head, and fe1ed30 for live parity). Every worktree used Node 24.24.0 with npm ci. Nothing was merged, tagged or deployed, and no netlify command was run.
