HOLDS WITH FAULTS

The phone repair and all 18 destinations hold. Private inputs for scripts/test-in-field.mjs lines 7 to 10 were unavailable. All browser traffic was intercepted. Delivery to external services and the destination site were outside this offline check.

**Faults**

1. public/tools/customer-result-to-content/index.html lines 1 to 2 omits analytics.js. The FAQ link opens booking but emits no lead in 4 of 4 checks, even with consent. LIVE also lacks that script. tests/public-booking.test.mjs line 39 samples only home and Case Study.
2. tests/mobile-styles.test.mjs lines 13 to 24 replaces the test that required NEXT’s broken in-flow position. It tightens size and label checks but drops the explicit panel positioning and border checks. No test was removed or newly skipped. No matching visual regression was seen.

**Scope and tests**

NEW is the verified source head, one commit directly on NEXT. NEXT contains LIVE. The 13 changed files are public/assistant/launcher.css, public/index.html, public/tools/ followed by the nine slugs below and /index.html, tests/mobile-styles.test.mjs and the new tests/public-booking.test.mjs.

| npm test | Pass | Fail | Skip | TODO |
|---|---:|---:|---:|---:|
| LIVE | 13,598 | 1 | 3 | 0 |
| NEXT | 13,606 | 2 | 3 | 0 |
| NEW | 13,613 | 1 | 3 | 0 |

By name, all LIVE passes remain and NEW adds 15. Zero new failures. All three failed the private fixture check and skipped the same three private scenarios. Only NEXT also failed `long text craft_content_improver.content: 20,000 and 99,000 characters answer within 8 seconds; 100,001 refused` with `99000 characters took 8212 ms` at tests/mcp-limits.test.mjs line 155. All 15 timing and limit checks passed on each separate rerun.

All three npm ci --ignore-scripts installs succeeded with a writable cache after two default cache attempts hit `ENOENT: no such file or directory, mkdir '/home/agent/.npm/_cacache'`. NEW built cleanly with zero changed files.

| Check | Expected | Observed | Verdict |
|---|---|---|---|
| 1 | LIVE launcher.css | Byte match and supplied SHA256 match | Holds |
| 2 | 18 replacements, same words | 18/18 to https://gtmhelix.com/book/, zero Calendly links in 16 pages. Static HTML. Build rewrote none. | Holds |
| 3 | One booking, zero Calendly per home and tool click | 12/12 across home and both Content Improver links, same and new tabs, before and after consent. One Google and one corresponding Ahrefs event. Default denied matched NEXT Connect. | Holds |
| 4 | NEXT analytics.js | Byte match | Holds |
| 5 | NEXT source, build and MCP replies unchanged | 63 src and 252 dist files identical. tools/list and 7,893/7,893 local replies identical. | Holds |
| 6a | Fixed across three scroll positions | NEXT offscreen at top and middle in 4/4 page and phone pairs. NEW visible in 12/12 positions, 0 px drift. | Holds |
| 6b | LIVE size, position and name | Home and Content Improver, 44 × 44 fully inside at (331,384) on 375 × 812 and (346,400) on 390 × 844. “ChatGPT assistant” | Holds |
| 6c | Open, fit, close and restore | LIVE and NEW passed with and without cookie choice, 16/16 | Holds |
| 6d | Cookie and launcher taps | Both choices and launcher worked in 8/8 LIVE and NEW pairs | Holds |
| 6e | No sideways scroll | 0 px overflow | Holds |
| 6f | LIVE appearance at 768 and 1440 | 4/4 identical button images and bounds | Holds |
| 7 | Only launcher test changed in mobile-styles, detects old fault | Checks fixed host, transform, 44 px square and clipped label through 767 px. Restoring NEXT CSS failed only that test. | Holds |

Visitor comparison pending. The nine tool paths are case-study-generator, content-repurposer, craft-content-improver, customer-result-to-content, newsletter-builder, sales-enablement-content, testimonial-capture, thought-leadership-series and webinar-script.
