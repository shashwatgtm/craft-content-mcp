HOLDS WITH FAULTS

The phone fix and all 18 destinations hold. The private fixtures required by `scripts/test-in-field.mjs:7–10` were unavailable. All browser traffic was intercepted, so external delivery and the booking site were untested.

**Faults**

1. `public/tools/customer-result-to-content/index.html:1–2` omits analytics.js. The FAQ opens booking but recorded zero leads in four checks, even with consent. LIVE also lacks the script. `tests/public-booking.test.mjs:39` samples only home and Case Study.
2. `tests/mobile-styles.test.mjs:13–24` replaces NEXT’s test requiring the broken in-flow position. It strengthens size and label checks but drops explicit panel position and border checks. No test was removed or newly skipped. No visual regression was seen.

**Scope and tests**

The verified NEW head is one commit directly on NEXT, which contains LIVE. The 13 changed files are `public/assistant/launcher.css`, `public/index.html`, the nine `public/tools/{slug}/index.html` files below, `tests/mobile-styles.test.mjs` and the new `tests/public-booking.test.mjs`.

| npm test | Pass | Fail | Skip | TODO |
|---|---:|---:|---:|---:|
| LIVE | 13,598 | 1 | 3 | 0 |
| NEXT | 13,606 | 2 | 3 | 0 |
| NEW | 13,613 | 1 | 3 | 0 |

By name, NEW retains every LIVE pass and adds 15. Zero new failures. All three failed the private fixture check and skipped the same three private scenarios. Only NEXT also failed `long text craft_content_improver.content: 20,000 and 99,000 characters answer within 8 seconds; 100,001 refused` with `99000 characters took 8212 ms` at `tests/mcp-limits.test.mjs:155`. All 15 checks in that file passed on each separate rerun.

All three `npm ci --ignore-scripts` installs succeeded with a writable cache after two attempts hit `ENOENT: no such file or directory, mkdir '/home/agent/.npm/_cacache'`. NEW built cleanly with zero changed files.

| Check | Expected | Observed | Verdict |
|---|---|---|---|
| 1 | LIVE launcher.css | Bytes and supplied SHA256 match | Holds |
| 2 | 18 replacements, same words | 18/18 to https://gtmhelix.com/book/, zero Calendly links in 16 pages. Static HTML, untouched by build. | Holds |
| 3 | One booking, zero Calendly per home and tool click | 12/12 on home and both Content Improver links, same and new tabs, before and after consent. One Google event and corresponding Ahrefs event. Default denied matched NEXT Connect. | Holds |
| 4 | NEXT analytics.js | Byte match | Holds |
| 5 | NEXT source, build and MCP replies | 63 src and 252 dist files, tools/list and 7,893/7,893 replies byte identical | Holds |
| 6a | Fixed at top, middle and end | NEXT offscreen at top and middle in 4/4 page and phone pairs. NEW visible in 12/12 positions, 0 px drift. | Holds |
| 6b | LIVE bounds and name | Home and Content Improver, 44 × 44 fully inside at (331,384) on 375 × 812 and (346,400) on 390 × 844. “ChatGPT assistant” | Holds |
| 6c | Open, fit, close, restore | LIVE and NEW passed with and without cookie choice, 16/16 | Holds |
| 6d | Cookie and launcher taps | Both choices and launcher worked in 8/8 pairs | Holds |
| 6e | No sideways scroll | 0 px overflow | Holds |
| 6f | LIVE appearance at 768 and 1440 | 4/4 identical button images and bounds | Holds |
| 7 | Only launcher test changed in mobile-styles, catches old fault | Checks host position, transform, 44 px square and clipped label through 767 px. Restoring NEXT CSS failed only that test. | Holds |

**LIVE to NEW**

At 390 and 1440, all 16 pages kept their wording and layout. Nothing disappeared. Hero labels darkened on 15 pages. That was the only visible change on 404, Docs, FAQ, Privacy and Terms. Home and Connect each switched one link to Helix booking. Connect had already switched on NEXT. Each tool switched two links except Customer Result, which switched one and has no hero label. Tracked clicks now say booking. The assistant and result panels use the new address too. A shorter handoff link can avoid a copy prompt near the limit, verified with a 657 character question.

| Tool slug | Changed replies / inputs |
|---|---:|
| case-study-generator | 3 / 1,092 |
| content-repurposer | 3 / 2,019 |
| craft-content-improver | 6 / 468 |
| customer-result-to-content | 91 / 180 |
| newsletter-builder | 9 / 761 |
| sales-enablement-content | 3 / 953 |
| testimonial-capture | 3 / 992 |
| thought-leadership-series | 3 / 729 |
| webinar-script | 3 / 699 |

Offline replay covered 7,893 distinct fixture, page example and test inputs, including 1,876 tool errors and one oversized request. tools/list matched. Only the booking URL changed in 124 replies, including 37 software referrals such as a software selection question and 87 Customer Result closing invitations. In 96 replies the same URL also changed in display metadata. The other 7,769 matched exactly.

Codex GPT-6. On `codex/check-4-20270101`, `git diff --name-status 3a6bf46e7838a4106d19efd5940a97018c6d0683 HEAD` shows only `A outputs/CHECK-ORDER-4.md`. The push receipt gives the final head because a commit cannot contain its own hash.
