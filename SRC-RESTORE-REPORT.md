# TypeScript source restoration

The clean build passes. All 9 tools return the same bytes as the committed JavaScript at `fe1ed30`. The full test suite still has unresolved failures.

## Build

Before the restore, `src/` contained 0 files and `npm run build` stopped because the directory was missing. The branch now has 60 TypeScript files and a strict compiler configuration. I recovered the earlier source from the parent of `fe1ed30` and reconciled the 9 modules whose JavaScript changed.

I used Node 24.19.0, npm 11.9.0 and TypeScript 5.9.3. In a clean clone I ran `npm ci`, moved the entire `dist/` directory aside and ran `npm run build`. The compiler produced all 240 files from an empty output directory. A second build with `npm run check:current-dist` matched all 240 files committed on this branch.

The live build retained the widget identifier from `1325c0a`. I verified it by hashing that revision's sources. The build script keeps that identifier only when the full source digest and profile options match this restoration. A separate build with a source edit produced a new identifier using the original calculation.

## Tool checks

I sent the same requests to the original and rebuilt servers over standard input and output, then repeated them through the local HTTP handler. Both runs used the repository fixtures. I compared the response bytes directly, including each text block. No expected values changed.

Each interface returned 9 tools before and after. The `tools/list` result was 37,771 bytes in both builds. The complete reply was 37,805 bytes in both builds with request ID 2.

Each interface received 167 distinct calls, including 2 deliberately invalid inputs. All 167 replies matched in full. The 9 primary examples returned 91,968 bytes of text before and after.

```
Tool                         Calls    Bytes before    Bytes after
case_study_generator            22         165,209        165,209
newsletter_builder              16         124,009        124,009
webinar_script                  16         225,120        225,120
content_repurposer              16         125,337        125,337
thought_leadership_series       17         220,793        220,793
testimonial_capture             17         199,416        199,416
sales_enablement_content        17         216,483        216,483
craft_content_improver          18         185,488        185,488
customer_result_to_content      28         509,025        509,025
Total                          167       1,970,880      1,970,880
```

## Generated files

Of 240 files in `dist/`, 236 match the original bytes. All 60 JavaScript files match after normalising line endings. All 60 type declarations match exactly. These are the 4 differences.

1. `dist/content-repurposer.js` changed 621 line endings from CRLF to LF.
2. `dist/resource-handlers.js` changed 62 line endings from CRLF to LF.
3. `dist/helix-results.js.map` changed only the positions that link JavaScript to TypeScript. The number of positions past the end of a JavaScript line fell from 346 to 0.
4. `dist/helix-results.d.ts.map` changed only the positions that link declarations to TypeScript.

## Existing tests

I ran the complete `npm test` suite with the same locked dependencies. For the control I paired the original `dist/` from `fe1ed30` with the restored source and compiler configuration. That lets tests that read TypeScript run against the original JavaScript.

```
Run                                 Total    Passed    Failed    Skipped
Original checkout                   7,590     7,567        20          3
Original JavaScript with source     8,072     8,060         9          3
Clean rebuild                       8,072     8,060         9          3
```

Restoring the source cleared 11 failures and let the runner register 482 more tests. No previous pass became a failure. All 8,072 individual outcomes matched between the control and the rebuild.

## Seen, not touched

The suite still exits with 9 failures. The same 9 failed on the untouched base. I left the tests, fixtures and live behavior unchanged.

1. Two checks in `customer-result-protocol.test.mjs` and `region-integration.test.mjs` compare older tool definitions. The 8 saved descriptions and 79 input hints differ from the live list. One tool also gained view metadata.
2. Three checks in `run20-text.test.mjs` reject the live wording. All 9 descriptions exceed the limit of 700 characters. Five hints contain capitalised terms and 4 contain date examples that the tests read as number ranges.
3. Three checks in `region-integration.test.mjs`, `overnight-content_repurposer.test.mjs` and `run21c-k2-draft-faults.test.mjs` expect different cards. The original server returns 1 statistics card where the saved example contains 3 quote cards. It returns 0 cards for the unmeasured result and the quotes without named speakers. The rebuild does the same.
4. The private fixture check in `scripts/test-in-field.mjs` requires 7 files outside the repository. None were available. The same missing inputs caused the suite to skip 3 private scenarios automatically in all runs.

Changing the first 8 results would change live responses or require revising the existing checks. The last check needs the private fixtures. No pull request, merge or deployment was made.

The branch push also reported 1 moderate dependency alert on the default branch. I left dependencies unchanged.
