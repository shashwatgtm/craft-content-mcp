# CRAFT Content MCP release check

Requested by the owner’s release watcher on 23 December 2026 for `shashwatgtm/craft-content-mcp` version 2.2.25. Base `origin/main` was `39c1eccabb0df0ac9eb32f0dbaa9242eb11a697b`. Branch `codex/release-check-craft-content-mcp-20261223` starts at that commit.

**The full suite failed.** All 9 direct fixture calls passed and both advertised panels opened on both builds. The current profile exposes no hashed panel address. The optional wave profile still has a risk if a client retains an old address. All checks used local code. No live server was contacted.

## Build and tests

Node 24.19.0 and npm 11.9.0 match `SRC-RESTORE-REPORT.md:9`. The README describes installing the published package. For a source check I used the repository lockfile and the scripts in `package.json:11 to 18`. The first `npm ci` could not create the default cache. Retrying with cache access installed 160 packages. Network access blocked no step.

`npm run build` passed. For the second build, `npm run check:current-dist` ran the same compiler script with the current profile and verified **240 of 240** committed files byte for byte. The final source and dist diff was empty. Git reported no changed or new files before the report, so no restoration was needed.

`npm test` ran **8,072 tests** with **8,060 passed, 9 failed, 3 skipped**, none cancelled and none marked todo. The totals agree with the previous clean rebuild in `SRC-RESTORE-REPORT.md`. The nine tool count assertion passed before the first definition comparison failed in the inventory test.

| Test location | Test name | First error line |
| --- | --- | --- |
| `scripts/test-in-field.mjs:1` | `scripts/test-in-field.mjs` | `'test failed'` Direct diagnostic below. |
| `tests/customer-result-protocol.test.mjs:7` | `draft inventory has nine tools; existing eight definitions and pinned example answers equal the base byte for byte` | `AssertionError [ERR_ASSERTION]: case_study_generator` |
| `tests/overnight-content_repurposer.test.mjs:51` | `each standalone card retains unmeasured and no-improvement limitations` | `AssertionError [ERR_ASSERTION]: The expression evaluated to a falsy value:` |
| `tests/region-integration.test.mjs:17` | `Region wiring preserves the complete reviewed tool contract` | `AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:` |
| `tests/region-integration.test.mjs:28` | `content_repurposer: removing only the exact region question restores baseline bytes` | `AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:` |
| `tests/run20-text.test.mjs:31` | `no ALL-CAPS word in any tool description or field hint (A17-O20)` | `AssertionError [ERR_ASSERTION]: customer_result_to_content.source_date: Publication or evidence date as year, month and day, or not stated. Keep it separate from the measurement period. Format is text in YYYY-MM-DD form. For example, "2026-10-31".` |
| `tests/run20-text.test.mjs:40` | `each tool description is one line that says what the tool needs and what it returns, with no figure (A17-O20)` | `AssertionError [ERR_ASSERTION]: case_study_generator: length 921` |
| `tests/run20-text.test.mjs:54` | `a field hint gives no figure of its own except the ones the code enforces (A17-O20)` | `AssertionError [ERR_ASSERTION]: customer_result_to_content.source_date: Publication or evidence date as year, month and day, or not stated. Keep it separate from the measurement period. Format is text in YYYY-MM-DD form. For example, "2026-10-31".` |
| `tests/run21c-k2-draft-faults.test.mjs:104` | `content repurposer k2: quote cards are made from customer quotes typed without quotation marks, and a partner statement is no card` | `AssertionError [ERR_ASSERTION]: The input did not match the regular expression /Expanded from 500 to 4,000 jobs/i. Input:` |

The runner reported only `'test failed'` for the private gate. Running it directly returned exit 1 and this diagnostic.

> In-field suite requires HELIX_WORK pointing to the private work folder with the run20, run21 and run22 fixtures. Missing fixtures fail this release gate.

The seven required files are listed in `scripts/test-in-field.mjs:8`. The three skipped private scenarios cover newsletter, thought leadership and webinar rewrites in `tests/run22-newsletter-rewrite.test.mjs:136`, `tests/run22-thought-leadership-rewrite.test.mjs:117` and `tests/run22-webinar-rewrite.test.mjs:126`.

## Tool inventory and calls

The local stdio server returned **9 tools** in one page. The names and order match `docs/live-tools-list-20261201.json:1` and the total matches the public figure of **9** supplied with the check. The SDK started `node dist/index.js` as in `tests/customer-result-protocol.test.mjs:32 to 35`. Each row represents one direct `tools/call` outside the automated suite. Pass means nonempty text without a protocol error or `isError`. No calls required a key or network access.

| Tool in server order | Fixture line | Result | Text bytes | Panel |
| --- | ---: | --- | ---: | --- |
| `case_study_generator` | A 39 | Pass | 7,073 | None |
| `newsletter_builder` | A 50 | Pass | 4,142 | None |
| `webinar_script` | A 60 | Pass | 12,490 | None |
| `content_repurposer` | A 71 | Pass | 6,875 | Shared |
| `thought_leadership_series` | A 80 | Pass | 10,070 | None |
| `testimonial_capture` | A 90 | Pass | 10,217 | None |
| `sales_enablement_content` | A 102 | Pass | 9,231 | None |
| `craft_content_improver` | A 112 | Pass | 12,314 | Shared |
| `customer_result_to_content` | B 1 | Pass | 19,556 | Chain |

A uses the matching `cases[].args` in `tests/fixtures/chain-existing-baseline.json`. B uses the full `tests/fixtures/customer-result-known.json` object. The chain also returned structured status `pass`.

### Where the lists differ

Every eight item list below omits `customer_result_to_content`. It runs in chat. Eight is correct when the scope is explicitly limited to forms.

| Location | Compared with 9 |
| --- | --- |
| `README.md:57 to 70,72 to 177` | The main table and input sections stop at 8. Lines 224 to 232 describe the ninth tool separately. Lines 12 and 204 imply that every tool has a web equivalent, while line 230 confirms there is no ninth form. |
| `package.json:5` | The summary covers the original 8 functions. It makes no numeric claim and omits the chain. |
| `public/connect/index.html:299,357,369,462` and `:370 to 371` | All four counts say 9. The Tools list has 8 links. |
| `public/docs/index.html:7,14,22,186` | Four descriptions say 8 tools over MCP or REST. Line 291 correctly separates 8 forms from the chat tool. The reference at lines 358 to 483 has 8 entries. |
| `public/terms/index.html:7,14,22,157,227` | All five say eight. The scope paragraph lists only the original 8. |
| `public/llms.txt:3,33` and `:18 to 27` | Both totals say 9. The Tools section lists 8. The ninth appears separately under Buyer routes at line 97. |
| `src/server.ts:133 to 135` and compiled `dist/server.js:131` | The stdio unknown tool message lists only the original 8 from `src/tools.ts:17`. The HTTP handler derives its list from MCP at `netlify/functions/mcp.mjs:60 to 84,183`. This is a source finding. |

### Other counts and lists

| Location | Finding |
| --- | --- |
| `server.json:1 to 20`, `glama.json:1 to 4`, `manifest.json` | Neither JSON file declares a count or inventory. No tracked manifest.json exists. |
| `public/index.html:7,14,22,185,200,218 to 227,247,318,321,323,327,329 to 338` | 9 in metadata, descriptions, feature list and full page directory. The 3 starting examples are a subset. |
| `public/faq/index.html:208,329,333` | 9, including the explicit hosted total. |
| `public/tools/*/index.html`, `public/sitemap.xml:4 to 11,14`, `public/_redirects:4 to 21,26 to 43` | 9 tool pages and matching routes. Lines 51 to 58 of the redirects file repeat 8 older routes already covered above. |
| `public/assistant/tool-next.json:184,205,226,247,268,289,310,331,1017` | 9 CRAFT Content source pages. Counts for the full Helix catalogue elsewhere include other products. |
| `src/server.ts:48 to 61,182 to 185,274 to 276`, `src/customer-result-registration.ts:7 to 8` | 8 base definitions plus 1 chain. Optional wave tools are outside the current profile. |
| `SRC-RESTORE-REPORT.md:3,17,21 to 31`, `tests/customer-result-protocol.test.mjs:7 to 10,32 to 35`, `tests/release-contract.test.mjs:5 to 23` | 9 in the restoration report, protocol assertions and December contract. |
| `README.md:25 to 36`, `discovery-20261111/REPORT.md:27 to 34` | Historical version 2.0 table and earlier page change list each cover 8. |
| `tests/fixtures/chain-existing-baseline.json:3 to 36`, `tests/fixtures/regions-baseline.json:3 to 762`, `tests/fixtures/release-production-tools.json:3 to 683` | Each snapshot covers 8 original definitions. The sector test at `tests/run42b-your-sector.test.mjs:8 to 11` also scopes its check to those 8. These subsets are separate from the current inventory. |

## Panel reads

Both builds used `current`, payload `meta`, domain disabled. For each of the three tools with a panel, `_meta.ui.resourceUri` and `_meta['openai/outputTemplate']` were identical. The other six had neither field. The six references reduced to two addresses, exactly the set in `resources/list`. The resource template list was empty. I found no additional legacy or alias addresses registered by this code.

| Address | Build 1 read | Build 2 read | MIME type | Build hash or variable part |
| --- | --- | --- | --- | --- |
| `ui://helix/results/v1.html` | Pass, 145,172 bytes | Pass, 145,172 bytes | `text/html;profile=mcp-app` | No. Fixed shared URI. |
| `ui://helix/results/chains/v1.html` | Pass, 147,336 bytes | Pass, 147,336 bytes | `text/html;profile=mcp-app` | No. Fixed chain URI. |

**2 unique addresses, 4 successful reads, 0 failures, 0 hashed, 0 changed.** Each returned its requested URI and nonempty HTML. Both are literal constants in `src/helix-results.ts:20,48,70 to 78` and `src/chain-results.ts:3,11,17 to 19`. The stored December inventory links the repurposer and chain. The current build also links the improver to the existing shared panel, as expected in `tests/release-contract.test.mjs:5 to 8`.

### What happens to the wave address

`src/server.ts:182` skips the widget layer for current builds. Only the wave profile selects the two names in `src/widget-registry.ts:1 to 4`, `handcrafted_voice_check` and `craft_content_improver`. The pattern `ui://helix-wave3-${BUILD_PROFILE.buildHash}/${name}.html` in `src/widget-layer.ts:15 to 18,36 to 39,65 to 78` uses a build hash and accepts only an exact match. It has no permanent alias. The current identifier `4211b0bed2c9` appears in neither advertised URI. Combining it with a wave tool name would fabricate an address that neither build advertised.

`scripts/build-profile.mjs:8 to 19` derives the identifier from the profile, payload, domain setting and TypeScript sources. It preserves that identifier for one specific digest. An identical rebuild can therefore give the same hash while a source change can change it. A stale wave address can reach `Unknown result resource` with code `-32602`. This is a risk identified in the optional code path. Neither current panel reproduced the reported failure. The check covered local MCP reads only, without a profile switch, source edit or ChatGPT cache test.

## Proposed fixes

1. Give wave panels fixed addresses and keep known published addresses as permanent aliases in `src/widget-layer.ts` and `src/widget-registry.ts`. Test old reads after a hash change in `tests/wave2-widgets.test.mjs`. Preserve both current URIs.
2. Document all 9 tools and distinguish the 8 forms from the chat tool in `README.md`, `package.json`, `public/connect/index.html`, `public/docs/index.html`, `public/terms/index.html` and `public/llms.txt`. Derive the available tools message in `src/server.ts` from the full inventory.
3. Reconcile descriptions and date hints in `src/tools.ts`, `src/decision-limits.ts` and `src/customer-result-content.ts` with `tests/run20-text.test.mjs`. Review definition differences in `tests/fixtures/chain-existing-baseline.json` and `tests/fixtures/regions-baseline.json` against the approved contract before changing expectations.
4. Resolve the card rules for attribution and unmeasured results in `src/content-repurposer.ts`, `tests/overnight-content_repurposer.test.mjs`, `tests/run21c-k2-draft-faults.test.mjs` and `tests/region-integration.test.mjs`. Keep source limitations visible and avoid unsupported quotes.
5. Document the private fixture setup for `scripts/test-in-field.mjs` in `README.md` and supply the seven inputs in the authorized private runner so the gate and three skipped scenarios can run. Keep those inputs outside Git.

## Command log

The table records shell invocations and their exit codes in start order. Each pipeline or group has its shell status. Command 34 uses pipefail to retain the test exit code while filtering the output. Command 1 ran in `/workspace`, commands 2 through 11 in the original checkout and the rest in the isolated branch worktree. Command 4 found no local tracking ref. The remote had already matched the requested base, which commands 8 and 9 then fetched and verified. The first install failed locally and command 27 retried with npm cache access.

| # | Command | Exit |
| ---: | --- | ---: |
| 1 | `ls -d /workspace/craft-content-mcp /workspace/.git` | 0 |
| 2 | `git remote get-url origin \| sed -E 's#(https?://)[^/]*@#\1#'` | 0 |
| 3 | `git ls-remote origin refs/heads/main refs/heads/codex/release-check-craft-content-mcp-20261223` | 0 |
| 4 | `git rev-parse HEAD origin/main` | 128 |
| 5 | `git status --short --branch` | 0 |
| 6 | `git ls-files '*AGENTS.md'` | 0 |
| 7 | `ls -a` | 0 |
| 8 | `git fetch --no-tags origin refs/heads/main:refs/remotes/origin/main` | 0 |
| 9 | `git rev-parse origin/main` | 0 |
| 10 | `git ls-tree --name-only origin/main` | 0 |
| 11 | `git worktree add -b codex/release-check-craft-content-mcp-20261223 /workspace/craft-content-mcp-check 39c1eccabb0df0ac9eb32f0dbaa9242eb11a697b` | 0 |
| 12 | `git status --short --branch` | 0 |
| 13 | `git rev-parse HEAD` | 0 |
| 14 | `cat package.json` | 0 |
| 15 | `nl -ba README.md` | 0 |
| 16 | `git ls-files docs public scripts tests '*/AGENTS.md'` | 0 |
| 17 | `cat scripts/build-profile.mjs scripts/check-current-dist.mjs` | 0 |
| 18 | `git grep -nE 'npm (ci\|install\|run build)\|node-version' -- .github SRC-RESTORE-REPORT.md` | 0 |
| 19 | `node --version` | 0 |
| 20 | `npm --version` | 0 |
| 21 | `git grep -nE 'fetch\(\|https?\.request\(\|execSync\(\|spawnSync\(' -- 'tests/*.mjs' \| cut -c1-160` | 0 |
| 22 | `npm ci` | 254 |
| 23 | `cat SRC-RESTORE-REPORT.md .github/workflows/*.yml` | 0 |
| 24 | `git grep -nE 'ui://\|resourceUri\|outputTemplate\|ReadResource\|buildHash' -- src scripts/build-profile.mjs 'tests/*.mjs' \| cut -c1-220` | 0 |
| 25 | `cat tests/customer-result-protocol.test.mjs tests/wave2-protocol.test.mjs \| head -130` | 0 |
| 26 | `head -c 1200 tests/fixtures/wave2-inputs.json` | 0 |
| 27 | `npm ci` | 0 |
| 28 | `nl -ba src/widget-layer.ts` | 0 |
| 29 | `nl -ba src/helix-results.ts \| head -90 \| cut -c1-210` | 0 |
| 30 | `nl -ba src/chain-results.ts \| cut -c1-300` | 0 |
| 31 | `git grep -nE '(widget\|[Rr]esult\|profile\|waveTools)' -- src/server.ts \| cut -c1-180` | 0 |
| 32 | `nl -ba server.json; nl -ba glama.json; git ls-files '*manifest.json'` | 0 |
| 33 | `npm run build` | 0 |
| 34 | `set -o pipefail; npm test 2>&1 \| awk '/^✖\|^ℹ\|^﹣\|^not ok\|^# (tests\|pass\|fail\|skipped)\|^  error:/{print substr($0,1,500)} /^✖ /{n=6;next} n>0{print substr($0,1,480);n--}'` | 1 |
| 35 | `cat src/widget-registry.ts src/build-profile.ts` | 0 |
| 36 | `git grep -nIE '(\b([0-9]+\|eight\|nine\|Eight\|Nine) (MCP \|content \|CRAFT \|free \|hosted \|connected \|available \|public \|production \|core \|existing \|other \|web \|original )*(tools\|Tools)\b\|tools? (count\|total)\|toolCount\|tools\.length[, =]+[89])' -- ':!dist' ':!public/assets/ga' \| cut -c1-200` | 0 |
| 37 | `git ls-files discovery-20261111 release-20261111` | 0 |
| 38 | `git grep -nIoE 'ui://helix[^"\x27 <,]+' -- ':!*.map' \| cut -c1-140 \| head -80` | 0 |
| 39 | `git grep -inIE 'eight\|nine\|\b[89]\b\|tool[-_ ]?count\|numberOfItems\|/tools/\|case_study_generator\|case study generator\|case studies' -- public ':!public/assets/ga' ':!*.css' ':!*.svg' ':!public/assets/fonts' \| cut -c1-1000` | 0 |
| 40 | `git grep -inIE '\b(eight\|nine\|8\|9)\b.{0,30}tools?\|tools?.{0,26}\b(eight\|nine\|8\|9)\b\|featureList\|customer_result_to_content' -- 'public/*.html' public/llms.txt \| cut -c1-185` | 0 |
| 41 | `sed -n '200p;217,231p;247p;321p' public/index.html; sed -n '368,372p' public/connect/index.html \| sed -E 's/<[^>]*>//g' \| cut -c1-280; sed -n '18p;92,98p' public/llms.txt` | 0 |
| 42 | `git grep -inIE 'tool\|case_study_generator' -- discovery-20261111 release-20261111 \| cut -c1-150 \| head -65` | 0 |
| 43 | `node -e "for (const file of ['docs/live-tools-list-20261201','tests/fixtures/chain-existing-baseline','tests/fixtures/release-production-tools','tests/fixtures/regions-baseline']) {let d=require('./'+file+'.json'); console.log(file,Object.keys(d).slice(0,12),(d.tools\|\|d.result?.tools\|\|[]).map(t=>t.name), d.cases?.slice(0,10).map(c=>c.name))}"` | 0 |
| 44 | `sed -n '371p' public/connect/index.html \| grep -oE '<(b\|strong\|li\|code)[^>]*>[^<]*' \| cut -c1-90` | 0 |
| 45 | `git grep -inE 'customer result into content\|the (eight\|nine)\|all (8\|9)\|\b8\b.{1,35}(craft\|form\|tool)\|\b9\b.{1,35}(craft\|form\|tool)' -- public/assistant public/connect/index.html public/faq/index.html public/docs/index.html public/llms.txt \| cut -c1-240` | 0 |
| 46 | `head -55 scripts/test-in-field.mjs; head -32 tests/run42b-your-sector.test.mjs; head -32 tests/region-integration.test.mjs \| cut -c1-170` | 0 |
| 47 | `git grep -nE '"(tools\|tools_list\|contract\|cases\|name)"[: ]+' -- tests/fixtures/chain-existing-baseline.json tests/fixtures/release-production-tools.json tests/fixtures/regions-baseline.json \| cut -c1-100 \| head -65` | 0 |
| 48 | `git status --short` | 0 |
| 49 | `sed -n '371p' public/connect/index.html \| grep -oE '<li>[^:]{1,90}:'; sed -n '332p' public/connect/index.html \| grep -ioE '.{0,45}(nine\|eight\|[89]) tools.{0,50}'; sed -n '333p' public/faq/index.html; sed -n '291p;358,362p' public/docs/index.html` | 0 |
| 50 | `git grep -nE '"(source_page\|url)": "(public/tools/(case-study-generator\|content-repurposer\|craft-content-improver\|customer-result-to-content\|newsletter-builder\|sales-enablement-content\|testimonial-capture\|thought-leadership-series\|webinar-script)\|https://craft-content.gtmhelix.com/tools/)' -- public/assistant/tool-next.json; cat public/assistant/sites.json \| cut -c1-120 \| head -45` | 0 |
| 51 | `git grep -nE 'case_study_generator\|customer_result_to_content' -- netlify src 'tests/*.mjs' \| cut -c1-160 \| grep -E '(newsletter_builder\|customer_result_to_content\|^netlify)' \| head -65` | 0 |
| 52 | `node --input-type=module - first <<'NODE'  # input below` | 0 |
| 53 | `ps -C node -o etime,pcpu,args \| grep 'tests/.*\.mjs' \| cut -c1-140 \| tail -12` | 0 |
| 54 | `git grep -nE '([89] tools\|[89] hosted\|eight tools\|nine tools\|[89] free\|tools \([89]\)\|[89] content\|tools, [89]\|[89] CRAFT)' -- public \| grep -ioE '^.{1,45}:[0-9]+:\|.{0,36}([89] tools\|[89] hosted\|eight tools\|nine tools\|[89] free\|tools \([89]\)\|[89] content\|tools, [89]\|[89] CRAFT).{0,40}' \| head -95` | 0 |
| 55 | `ps -eo pid,ppid,etime,pcpu,comm \| grep -E 'node\|npm\|awk\|test' \| tail -24` | 0 |
| 56 | `ps --ppid 1197 -o pid,ppid,etime,pcpu,comm,args \| cut -c1-160; ps -eo pid,ppid,etime,pcpu,comm --sort=-pcpu \| head -14` | 0 |
| 57 | `ps --ppid 1210 -o etime,pcpu,args \| cut -c1-185; git grep -nE 'tools/list\|customer_result_to_content\|tool[sS] *(=\|:)\|name: *"case_study_generator"' -- src/server.ts src/customer-result-registration.ts tests/release-contract.test.mjs tests/helix-results.test.mjs \| cut -c1-185; git grep -nE 'name\|description' -- tests/run20-text.test.mjs \| head -24` | 0 |
| 58 | `nl -ba src/server.ts \| sed -n '1,60p;118,142p;178,211p' \| cut -c1-210; nl -ba src/customer-result-registration.ts \| cut -c1-200` | 0 |
| 59 | `git grep -nE 'Available tools\|[Aa]vailable [Tt]ools\|listedTools\|export const tools\|const TOOLS\|export const TOOLS\|export const TOOLS_LIST' -- src netlify \| cut -c1-200; head -12 tests/release-contract.test.mjs; ps --ppid 1210 -o args \| grep -oE 'tests/[^ ]*mjs'` | 0 |
| 60 | `git grep -nE 'schemas\|tools/list' -- netlify/functions/mcp.mjs; git grep -nE '^ +name: ' -- src/tools.ts \| cut -c1-110; git grep -nE 'Available tools' -- dist/server.js; git grep -nE 'id="d-\|tool-name' -- public/docs/index.html \| cut -c1-115` | 0 |
| 61 | `git grep -niE 'tools\|eight\|nine' -- PRIVACY.md package.json server.json glama.json netlify.toml; git grep -nE '^[^/]*(tool\|Tool)' -- src/index.ts; git grep -n 'buildHash' -- dist/build-profile.js; git grep -nE '(\btools\b\|tool[_-]?count)' -- public/assistant/sites.json \| head -12` | 0 |
| 62 | `node -e "const tools=require('./docs/live-tools-list-20261201.json').result.tools;console.log(tools.map(t=>[t.name,t.description.length,t._meta?.ui?.resourceUri]));console.log(require('./tests/fixtures/regions-baseline.json').contract.tools.map(t=>t.name))"` | 0 |
| 63 | `ps --ppid 1210 -o etime,pcpu,args \| sed -E 's# /opt/.*/tests/# tests/#'; nl -ba public/_redirects \| tail -15; nl -ba SRC-RESTORE-REPORT.md \| sed -n '19,35p'` | 0 |
| 64 | `npm run check:current-dist` | 0 |
| 65 | `node scripts/test-in-field.mjs` | 1 |
| 66 | `git grep -nE 'each standalone card\|content repurposer k2: quote cards\|field hint gives\|test\(c.tool\+.*removing\|pool scenarios \(private\)\|^export const customerResultDefinition\|source_date:\|\bquote_cards\b' -- tests/overnight-content_repurposer.test.mjs tests/run21c-k2-draft-faults.test.mjs tests/run20-text.test.mjs tests/region-integration.test.mjs 'tests/run22*rewrite*' src/customer-result-content.ts src/content-repurposer.ts \| cut -c1-185` | 0 |
| 67 | `node --input-type=module - second <<'NODE'  # input below` | 0 |
| 68 | `git diff --exit-code -- src/build-profile.ts dist` | 0 |
| 69 | `git status --short --untracked-files=all` | 0 |
| 70 | `git ls-remote origin refs/heads/main refs/heads/codex/release-check-craft-content-mcp-20261223` | 0 |
| 71 | `nl -ba src/content-repurposer.ts \| sed -n '509,530p'; nl -ba tests/run21c-k2-draft-faults.test.mjs \| sed -n '104,113p'; nl -ba tests/overnight-content_repurposer.test.mjs \| sed -n '51,58p'` | 0 |
| 72 | `git status --short --untracked-files=all` | 0 |
| 73 | `git add -- RELEASE-CHECK-20261223.md` | 0 |
| 74 | `git diff --cached --check` | 0 |
| 75 | `git diff --cached --name-status` | 0 |
| 76 | `git status --short --branch` | 0 |
| 77 | `git diff --exit-code` | 0 |
| 78 | `git rev-parse HEAD` | 0 |

The log ends with the first staging check. Only `RELEASE-CHECK-20261223.md` was staged. The final staging, commit, push and verification results are recorded separately in the handoff.

### Standard input for commands 52 and 67

Both commands used the following inline client followed by the shell delimiter `NODE`. The second run repeated discovery and reads without repeating the nine tool calls.

```js
import {Client} from '@modelcontextprotocol/sdk/client/index.js'
import {StdioClientTransport} from '@modelcontextprotocol/sdk/client/stdio.js'
import {readFileSync} from 'node:fs'
import {BUILD_PROFILE} from './dist/build-profile.js'
const json = f => JSON.parse(readFileSync(f+'.json','utf8'))
const cases = json('tests/fixtures/chain-existing-baseline').cases
const c = new Client({name:'release-check',version:'1.0'})
const transport = new StdioClientTransport({command:process.execPath,args:['dist/index.js'],stderr:'pipe'})
const firstLine = e => String(e.message??e).split('\n')[0]
try {
  await c.connect(transport)
  const {tools,nextCursor} = await c.listTools()
  if (nextCursor) throw Error('More tools to read')
  const doc = json('docs/live-tools-list-20261201').result.tools
  const names = ts => JSON.stringify(ts.map(t=>t.name))
  console.log(BUILD_PROFILE,tools.length,names(tools)===names(doc))
  const uris = new Set()
  for (const {name,_meta:m} of tools) {
    const refs = [m?.ui?.resourceUri,m?.['openai/outputTemplate']]
    refs.filter(Boolean).forEach(u=>uris.add(u))
    console.log(name,JSON.stringify(refs))
    if (process.argv[2]==='first') {
      const args = name==='customer_result_to_content' ? json('tests/fixtures/customer-result-known') : cases.find(f=>f.name===name).args
      try {
        const r = await c.callTool({name,arguments:args})
        const text = r.content.filter(b=>b.type==='text').map(b=>b.text).join('\n')
        if (r.isError || !text.trim()) throw Error(text || 'Empty text')
        console.log('PASS',Buffer.byteLength(text),r.structuredContent?.status??'')
      } catch(e) {console.log('ERROR',firstLine(e))}
    }
  }
  const list = await c.listResources()
  const templates = await c.listResourceTemplates()
  console.log('resources',list.resources.map(r=>r.uri),templates.resourceTemplates)
  if (list.nextCursor || templates.nextCursor) throw Error('More resources to read')
  list.resources.forEach(r=>uris.add(r.uri))
  for (const uri of uris) {
    try {
      const {contents:[r]} = await c.readResource({uri})
      if (r.uri!==uri || !r.text?.trim()) throw Error('URI mismatch or empty response')
      console.log('PASS',uri,r.mimeType,Buffer.byteLength(r.text))
    } catch(e) {console.log('ERROR',uri,firstLine(e))}
  }
} finally {await c.close()}
```
