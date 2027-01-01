**Order 24 • scope and tests checked**

NEW has one parent, NEXT. NEXT contains LIVE. NEXT to NEW changes 13 files.

* public/assistant/launcher.css and public/index.html
* public/tools/ with index.html in case-study-generator, content-repurposer, craft-content-improver, customer-result-to-content, newsletter-builder, sales-enablement-content, testimonial-capture, thought-leadership-series and webinar-script
* tests/public-booking.test.mjs added, tests/mobile-styles.test.mjs changed

No test removed or skipped. One launcher test replaced. Lines 13 to 24 strengthen fixed position, button size and label checks but drop the explicit panel position and border checks.

## Test results

All three npm ci --ignore-scripts installs succeeded with a writable cache after the default cache failed twice with `ENOENT: no such file or directory, mkdir '/home/agent/.npm/_cacache'`. NEW built with exit 0 and a clean tree.

| npm test | Pass | Fail | Skip | TODO |
|---|---:|---:|---:|---:|
| LIVE | 13,598 | 1 | 3 | 0 |
| NEXT | 13,606 | 2 | 3 | 0 |
| NEW | 13,613 | 1 | 3 | 0 |

By name, NEW retains every LIVE pass and adds 15. No new failures. All three lack the private fixtures required by scripts/test-in-field.mjs lines 7 to 10 and skip the same three private scenarios. NEXT alone failed the long text craft_content_improver.content check in tests/mcp-limits.test.mjs line 155 with `99000 characters took 8212 ms` against 8,000 ms.
