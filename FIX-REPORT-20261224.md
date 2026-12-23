# Content repurposer card fix

24 December 2026

All three card tests failed on `8275b0e2333cb4134907536479dff352f49084c3` and passed after the fix. The remote head of `codex/release-check-craft-content-mcp-20261223` matched that commit. The code and generated files are in `b46b2c4db88c5ae78da8971b9bd34103280e37ec` on `codex/craft-content-mcp-fix-1-20261224`.

## Card tests

| Test | Why it failed | What now passes |
| --- | --- | --- |
| `tests/overnight-content_repurposer.test.mjs:51` | The denial correctly yielded no measured proof. The renderer had no card to carry the two limits. | The card quotes “The result is unmeasured” directly from the post. It carries “No numerical improvement may be claimed.” It gives no statistic. |
| `tests/run21c-k2-draft-faults.test.mjs:104` | The extractor required a personal name even when the source explicitly labelled a customer quote. | Both supplied statements appear verbatim with the customer label. Neither gets an invented name. The partner statement stays out. |
| `tests/region-integration.test.mjs:28` for `content_repurposer` | The renderer produced one statistic and omitted the other two passages. | All three excerpts match complete sentences from the supplied blog post. They carry no speaker attribution. The pilot limitation appears on each card. The full response matches the fixture after removal of the region question. |

## Expectation questions

None. Each quoted passage in the regional example is present in the source. No test or fixture changed.

## Scope and checks

The only hand edited implementation file was `src/content-repurposer.ts`. The normal build regenerated `src/build-profile.ts` and four tracked files in `dist`. The build identifier changed from `4211b0bed2c9` to `a39bccf39e59`. Panel code, the private gate, documentation and public pages are unchanged.

The card logic treats an explicit lack of measurement as a source limitation. In a source with several results this can also withhold a separate measured statistic. The additional checks in command 37 cover verbatim excerpts, a denied improvement, a withdrawn figure, named speech, unnamed customer words, partner exclusion, an unattributed transcript and a prediction.

## Full suite

The release check and both local full runs used Node 24.19.0 and npm 11.9.0. Both local runs used the repository test script with the same output filter and pipeline status check.

| Run | Tests | Passed | Failed | Skipped | Exit |
| --- | ---: | ---: | ---: | ---: | ---: |
| Release report on 23 December | 8,072 | 8,060 | 9 | 3 | 1 |
| Local base, command 6 | 8,072 | 8,059 | 10 | 3 | 1 |
| Local fix, command 39 | 8,072 | 8,062 | 7 | 3 | 1 |
| Fix with the timing file run separately, commands 48 and 49 | 8,072 | 8,063 | 6 | 3 | 0 and 1 |

The only change in the failure list between the two ordinary runs was the removal of the three card failures. No tests were cancelled or marked todo. The same three private scenarios for newsletter, thought leadership and webinar rewrites were skipped.

**Timing variation.** `tests/run22-echo-gaps.test.mjs:199`, `large and adversarial inputs run quickly`, failed in both ordinary runs. The runner recorded 5,841 ms before and 7,155 ms after. This test measures the echo safeguard against a 4,000 ms limit. The release report did not list it. The test and its echo module are unchanged. Two isolated base checks also failed, measuring 4,338 ms and 4,419 ms. The isolated check after the fix passed in 3,536 ms.

For a further complete run I ran the entire timing file on its own, then ran all other files including the private gate. The first group passed all 14 tests, including the timing check in 3,996 ms. The second ran 8,058 tests with 8,049 passes, six failures and three skips. No assertion, timeout or threshold changed. The timing check remains sensitive to runtime conditions.

## Six failures from the release report

1. `scripts/test-in-field.mjs:1` `scripts/test-in-field.mjs`
2. `tests/customer-result-protocol.test.mjs:7` `draft inventory has nine tools; existing eight definitions and pinned example answers equal the base byte for byte`
3. `tests/region-integration.test.mjs:17` `Region wiring preserves the complete reviewed tool contract`
4. `tests/run20-text.test.mjs:31` `no ALL-CAPS word in any tool description or field hint (A17-O20)`
5. `tests/run20-text.test.mjs:40` `each tool description is one line that says what the tool needs and what it returns, with no figure (A17-O20)`
6. `tests/run20-text.test.mjs:54` `a field hint gives no figure of its own except the ones the code enforces (A17-O20)`

The first requires private inputs. The next two compare tool definitions. The last three check description and field wording. These are outside proposed fix 4.

## Build verification

`npm run build` exited 0. After the code commit, `npm run check:current-dist` exited 0 and verified all 240 tracked files against a fresh current build. The resulting working tree was clean.

## Command log

Shell invocations appear in start order. Each entry gives the exit code of the invocation. Both ordinary suite pipelines used `pipefail` to preserve the test runner status. Command 1 ran in `/workspace`. All others ran in `/workspace/craft-content-mcp`. Source edits used the patch tool. The base run used the original compiled files throughout. The source patch was held aside for the source inspection test until the base run finished.

Command 2 found the requested commit absent locally. Command 3 fetched the verified ref and read the report. Command 32 could not create the npm cache. The retry in command 33 used temporary Node 22 for the timing diagnostic. Command 34 tried a Node engine option for that diagnostic alone. Neither changed project dependencies or full suite settings. Command 41 encountered the ignore rule for dist. Command 42 staged the tracked changes and committed them. The log ends with the scope check before adding this report.

```sh
# 1    exit 0
ls -d /workspace/craft-content-mcp /workspace/.git 2>/dev/null; git ls-remote --heads https://github.com/shashwatgtm/craft-content-mcp.git refs/heads/codex/release-check-craft-content-mcp-20261223 refs/heads/codex/craft-content-mcp-fix-1-20261224

# 2    exit 128
git rev-parse --show-toplevel HEAD; git remote get-url origin | sed -E 's#://[^/]+@#://#'; git status -sb; git cat-file -t 8275b0e2333cb4134907536479dff352f49084c3

# 3    exit 0
git fetch --no-tags origin refs/heads/codex/release-check-craft-content-mcp-20261223 && test "$(git rev-parse FETCH_HEAD)" = "8275b0e2333cb4134907536479dff352f49084c3" && git show FETCH_HEAD:RELEASE-CHECK-20261223.md

# 4    exit 0
git switch -c codex/craft-content-mcp-fix-1-20261224 8275b0e2333cb4134907536479dff352f49084c3 && git status -sb && git rev-parse HEAD && git ls-files '*AGENTS.md' && cat package.json scripts/build-profile.mjs scripts/check-current-dist.mjs && node --version && npm --version && ls -d node_modules

# 5    exit 0
npm ls --depth=0; cat tests/overnight-content_repurposer.test.mjs; sed -n '90,135p' tests/run21c-k2-draft-faults.test.mjs; head -80 tests/region-integration.test.mjs; wc -l src/content-repurposer.ts

# 6    exit 1
set -o pipefail; npm test 2>&1 | grep -E '^✖ |^ℹ |^﹣|^not ok|^# (tests|pass|fail|skipped)|^test at'

# 7    exit 1
node --test --test-name-pattern='^each standalone card|^content repurposer k2: quote cards|^content_repurposer: removing only' tests/overnight-content_repurposer.test.mjs tests/run21c-k2-draft-faults.test.mjs tests/region-integration.test.mjs

# 8    exit 0
sed -n '72,90p' tests/run21c-k2-draft-faults.test.mjs; nl -ba src/content-repurposer.ts | sed -n '1,246p;480,565p'

# 9    exit 0
nl -ba src/content-repurposer.ts | sed -n '246,350p;562,620p'; git grep -inE 'stat card|quote card|no cards are ready|source limit:' -- 'tests/*.mjs' | cut -c1-240

# 10    exit 0
node -e "console.log(require('./tests/fixtures/regions-baseline.json').cases.find(x=>x.tool==='content_repurposer').args)"; sed -n '339,362p' tests/run20-r1b-drafts.test.mjs; sed -n '82,110p' tests/run21c-draft-content-repurposer.test.mjs; git grep -inE 'speaker.s name|only (named|real) (quotes|speakers)|quote.cards|unmeasured' -- '*.md' 'tests/*.mjs' | grep -iE 'card|repurpos|speaker' | cut -c1-300 | head -75; git log -6 --oneline -- src/content-repurposer.ts; grep -nE 'function (parseProof|splitProof)|quote|result' src/draft.ts | head -62

# 11    exit 0
cat tests/overnight-independent-provenance.test.mjs; sed -n '58,69p' SRC-RESTORE-REPORT.md; git show 3a081f7:src/content-repurposer.ts | grep -A46 'function extractCards'; grep -A16 'function sentencesOf' src/sector.ts; node --input-type=module -e "import {splitProof} from './dist/draft.js'; import {readFileSync} from 'node:fs';console.log(splitProof(readFileSync('tests/run21c-k2-draft-faults.test.mjs','utf8').match(/^Proof: Customer quote:.+/m)[0].slice(7,-2)))"

# 12    exit 0
git grep -inE 'quote card|attribut|quotes? (with|without)|named speaker' -- src/tools.ts src/decision-limits.ts tests/release-contract.test.mjs | cut -c1-800; git show 3a081f7:src/content-repurposer.ts | grep -i -A27 'quote_cards: ()'; git grep -inE 'named speaker|quote card|stat card' -- src | cut -c1-320 | head -45; node -e "console.log(require('./tests/fixtures/chain-existing-baseline.json').cases.find(x=>x.name==='content_repurposer').args)"

# 13    exit 0
git show 3a081f7:src/content-repurposer.ts | grep -A50 'function extractQuotes'; sed -n '1,40p' tests/customer-result-protocol.test.mjs; cat tests/host-review-20261028.test.mjs | head -45; git grep -in 'quote card\|speaker.s name' -- 'tests/*.mjs' | grep -i 'speaker\|named\|attribut\|unsupported' | cut -c1-250

# 14    exit 0
node --input-type=module -e "import {generateContentRepurposer as generate} from './dist/content-repurposer.js'; import {createRequire} from 'node:module';const c=createRequire(import.meta.url)('./tests/fixtures/regions-baseline.json').cases.find(x=>x.tool==='content_repurposer'); for (const a of [c.args,{source_content:'One customer pilot did not reduce dispatch exceptions from four to three hours. The result is unmeasured. No numerical improvement may be claimed.',source_type:'blog_post'}])console.log(generate({...a,target_formats:'quote_cards'}).split('## Sector Notes')[0]);"; grep -A46 'function pickKeyPoints' src/sector.ts; git status -sb

# 15    exit 0
ps -C node -o etime,pcpu,args | cut -c1-165 | head -20; sed -n '327,370p' src/draft.ts; git grep -inE 'not (yet )?(been )?measured|no numerical improvement' -- 'tests/*mjs' | grep -iE 'repurpos|result is|pilot|the result|source_content' | head -30 | cut -c1-220

# 16    exit 0
ps -eo pid,ppid,etime,pcpu,comm,args --sort=-pcpu | head -18 | cut -c1-155; git status --short

# 17    exit 0
ps --ppid 995 -o etime,args | sed -E 's# /opt/.*/tests/# tests/#'; grep -n 'missingEvidence\|k.source\b\|k.content' src/content-repurposer.ts; sed -n '113,126p' src/tools.ts; head -28 tests/run21c-draft-content-repurposer.test.mjs

# 18    exit 0
git diff -- src/content-repurposer.ts; ps --ppid 995 -o etime,args | awk '{print $1,$NF}'

# 19    exit 0
sed -n '252,303p' src/draft.ts; grep -n 'missing:' src/draft.ts; git diff --name-only; ps --ppid 995 -o etime,args | awk '{print $1,$NF}'

# 20    exit 0
ps --ppid 995 -o etime,args | awk '{print $1,$NF}'; git diff --check; git status --short

# 21    exit 0
git grep -nE 'src/content-repurposer|build-profile.mjs|check:current-dist|npm run build' -- 'tests/*.mjs' | grep -vE '//|^.+:[0-9]+:\s*\*' | head -15; git diff --stat; cat tsconfig.json; git ls-files 'tests/*test.mjs' | awk '{if ($0>"tests/rfix") rest++} END{print NR,rest}'

# 22    exit 0
sed -n '123,142p' tests/run21c-draft-content-repurposer.test.mjs; ps --ppid 995 -o etime,args | awk '{print $1,$NF}'

# 23    exit 0
git diff -- src/content-repurposer.ts

# 24    exit 0
git diff --exit-code; ps --ppid 995 -o etime,args | awk '{print $1,$NF}'; git ls-files 'tests/*test.mjs' | tail -45

# 25    exit 0
ps --ppid 995 -o etime,args | awk '{print $1,$NF}'

# 26    exit 0
wc -l tests/qfix-input-evidence.test.mjs tests/rfix-routing.test.mjs; head -20 tests/qfix-input-evidence.test.mjs | cut -c1-170; ps --ppid 995 -o etime,pcpu,args | awk '{print $1,$2,$NF}'

# 27    exit 0
ps --ppid 995 -o etime,pcpu,args | awk '{print $1,$2,$NF}'

# 28    exit 0
ps --ppid 995 -o etime,pcpu,args | awk '{print $1,$2,$NF}'

# 29    exit 0
ps --ppid 995 -o etime,pcpu,args | awk '{print $1,$2,$NF}'; git status --short --branch

# 30    exit 1
sed -n '189,239p' tests/run22-echo-gaps.test.mjs; cat /sys/fs/cgroup/cpu.max; node --test --test-name-pattern='^large and adversarial inputs run quickly' tests/run22-echo-gaps.test.mjs

# 31    exit 1
head -20 tests/run22-echo-gaps.test.mjs; git grep -n 'function neutraliseText' -- src; which -a node; node --version; node --test --test-name-pattern='^large and adversarial inputs run quickly' tests/run22-echo-gaps.test.mjs

# 32    exit 1
sed -n '209,287p' src/echo-safe.ts; npm exec --yes --package=node@22 -- node --test --test-name-pattern='^large and adversarial inputs run quickly' tests/run22-echo-gaps.test.mjs

# 33    exit 1
npm exec --yes --package=node@22 -- node --test --test-name-pattern='^large and adversarial inputs run quickly' tests/run22-echo-gaps.test.mjs

# 34    exit 1
node --enable-experimental-regexp-engine-on-excessive-backtracks --test --test-name-pattern='^large and adversarial inputs run quickly' tests/run22-echo-gaps.test.mjs

# 35    exit 0
npm run build

# 36    exit 0
node --test --test-name-pattern='^each standalone card|^content repurposer k2: quote cards|^content_repurposer: removing only' tests/overnight-content_repurposer.test.mjs tests/run21c-k2-draft-faults.test.mjs tests/region-integration.test.mjs

# 37    exit 0
node --input-type=module <<'NODE'
import assert from 'node:assert/strict';
import {generateContentRepurposer as generate} from './dist/content-repurposer.js';
import {createRequire} from 'node:module';
const fixture = createRequire(import.meta.url)('./tests/fixtures/regions-baseline.json').cases.find(c => c.tool === 'content_repurposer');
function cards(source_content, source_type='blog_post') {
  return generate({source_content,source_type,target_formats:'quote_cards'}).split('### Quote Cards')[1].split('## Source Notes')[0];
}
const blog = fixture.args.source_content;
const excerpts = [...cards(blog).matchAll(/^> "(.+)"$/gm)];
assert.equal(excerpts.length, 3);
for (const [,text] of excerpts) assert.ok(blog.includes(text+'.'));
const limit = 'The result is unmeasured. No numerical improvement may be claimed.';
const denial = cards('One customer pilot did not reduce dispatch exceptions from four to three hours. '+limit);
assert.doesNotMatch(denial,/Stat Card|four to three/);
assert.match(denial,/The result is unmeasured/);
assert.match(denial,/No numerical improvement may be claimed/);
const withdrawn = cards('Proof: The customer reduced costs by 28%.\n'+limit);
assert.doesNotMatch(withdrawn,/Stat Card|28%/);
const named = cards('Dana Whitfield said "We saved time."\n'+limit);
assert.match(named,/> "We saved time\."\n>\n> Dana Whitfield/);
assert.match(named,/unmeasured/);
assert.match(named,/No numerical improvement/);
const labelled = cards('Proof: Customer quote: We used one queue for all sites.\nPartner quote: We launched together.');
assert.match(labelled,/> "We used one queue for all sites\."\n>\n> Customer quote/);
assert.doesNotMatch(labelled,/launched together/);
assert.doesNotMatch(cards('Someone said "We saved time."','webinar_transcript'),/\*\*Quote Card/);
assert.doesNotMatch(cards('A customer pilot could reduce dispatch time from four to three hours.'),/\*\*(Stat|Quote) Card/);
console.log('Card checks passed');
NODE

# 38    exit 0
git diff --stat && git status --short --branch && git diff --check

# 39    exit 1
set -o pipefail; npm test 2>&1 | grep -E '^✖ |^ℹ |^﹣|^not ok|^# (tests|pass|fail|skipped)|^test at'

# 40    exit 0
git diff -- src/content-repurposer.ts src/build-profile.ts; git diff --exit-code -- tests scripts docs public src/widget-layer.ts src/widget-registry.ts; git ls-remote origin refs/heads/codex/release-check-craft-content-mcp-20261223 refs/heads/codex/craft-content-mcp-fix-1-20261224

# 41    exit 1
git add -- src/content-repurposer.ts src/build-profile.ts dist/content-repurposer.js dist/content-repurposer.js.map dist/content-repurposer.d.ts.map dist/build-profile.js && git diff --cached --check && git diff --cached --name-status && git diff --exit-code && git commit -m 'Keep source limits and attribution on repurposed cards [skip netlify] [skip ci]' && git log -1 --format='%H %P %s'

# 42    exit 0
git add -u -- src/content-repurposer.ts src/build-profile.ts dist && git diff --cached --check && git diff --cached --name-status && git diff --exit-code && git commit -m 'Keep source limits and attribution on repurposed cards [skip netlify] [skip ci]' && git log -1 --format='%H %P %s'

# 43    exit 0
ps -eo etime,pcpu,args | awk '/^ *[0-9:]+ +[0-9.]+ +[^ ]*node / {print $1,$2,$NF}' | head -8; git status --short --branch

# 44    exit 0
ps -eo etime,pcpu,args | awk '/^ *[0-9:]+ +[0-9.]+ +[^ ]*node / {print $1,$2,$NF}' | head -8

# 45    exit 0
node --test --test-name-pattern='^large and adversarial inputs run quickly' tests/run22-echo-gaps.test.mjs

# 46    exit 0
npm run check:current-dist

# 47    exit 0
git ls-files | grep -E '(^|/)(test/.*|test|test-.*|.*[.-_]test)\.[cm]?js$' | grep -vE '^tests/.*\.test\.mjs$' | head -60; git status -sb; git diff --exit-code HEAD

# 48    exit 0
set -o pipefail; node --test tests/run22-echo-gaps.test.mjs 2>&1 | grep -E '^✖ |^ℹ |^﹣|^test at|large and adversarial inputs|too slow'

# 49    exit 1
set -o pipefail; npm test -- scripts/test-in-field.mjs $(git ls-files 'tests/*.test.mjs' | grep -vxF 'tests/run22-echo-gaps.test.mjs') 2>&1 | grep -E '^✖ |^ℹ |^﹣|^not ok|^# (tests|pass|fail|skipped)|^test at'

# 50    exit 0
git ls-remote --heads origin refs/heads/codex/release-check-craft-content-mcp-20261223 refs/heads/codex/craft-content-mcp-fix-1-20261224 && git status -sb && git diff --check 8275b0e2333cb4134907536479dff352f49084c3 HEAD && git diff --name-status 8275b0e2333cb4134907536479dff352f49084c3 HEAD && git diff --exit-code 8275b0e2333cb4134907536479dff352f49084c3 HEAD -- tests scripts docs public src/widget-layer.ts src/widget-registry.ts src/echo-safe.ts dist/echo-safe.js
```
