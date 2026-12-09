# T27 report: heading order on CRAFT Content pages

Branch: `codex/t27-heading-order-20261209` (from `main` at 1325c0a). Draft only: no merge, no pull request, no deploy.

## What was wrong

Answers on the tool pages are shown inside a report whose title is an h3. The small answer renderer in `public/assets/app.js` turned answer headings straight into h4, h5 and h6 by their depth (`#` to h4, `##` to h5, `###` to h6). When an answer went from `#` straight to `###`, the page jumped from h4 to h6. The saved example answers on two tool pages had been rendered the same way, so the jump was also in the static HTML.

## What was fixed

1. `public/assets/app.js`: the renderer now picks each heading's tag level from an outline of the headings above it, so a level is never skipped. The CSS class still follows the answer's own depth (`hxr-h2`, `hxr-h3`, `hxr-h4`), and the look is driven by those classes, so nothing changes visually. This fixes every live answer on the 8 tool pages that run answers in the page, not only the saved examples.
2. `public/tools/thought-leadership-series/index.html`: 20 section headings in the example answer moved from h6 to h5 (all sections under the three article titles).
3. `public/tools/newsletter-builder/index.html`: 2 section headings in the example answer moved from h6 to h5.
4. All 15 pages that load the renderer now use `app.js?v=cd36842120` (was `4429a49248`). Files under `/assets/` are cached for a year, so without the new version visitors would keep the old renderer.

No visible wording changed. Only tag names changed (for example `<h6 class="hxr-h4">` became `<h5 class="hxr-h4">`).

All 16 HTML pages were checked. Apart from the two above, none had a skip: home, connect, docs, faq, privacy, terms, 404 and the other 7 tool pages.

## Before and after outline (Thought Leadership Series, example answer)

Before:

```
h3 Example: Thought Leadership Series
  h4 Thought Leadership Series
    h5 Article 1 of 3
  h4 The Case Against the Usual View of AI in Customer Support
      h6 The argument   <-- skips h5
      h6 What the evidence shows
      h6 What the evidence shows, and what it does not
      h6 The objection: AI gets answers wrong
      h6 Who has to agree
      h6 What to do next
      h6 The takeaway
    h5 Article 2 of 3
```

After:

```
h3 Example: Thought Leadership Series
  h4 Thought Leadership Series
    h5 Article 1 of 3
  h4 The Case Against the Usual View of AI in Customer Support
    h5 The argument
    h5 What the evidence shows
    h5 What the evidence shows, and what it does not
    h5 The objection: AI gets answers wrong
    h5 Who has to agree
    h5 What to do next
    h5 The takeaway
    h5 Article 2 of 3
```

## The new automated check

`tests/heading-order.test.mjs`, run with `npm run check:headings` (it also runs inside the normal test suite). It fails if:

* any HTML page under `public/` skips a heading level anywhere on the page;
* the answer renderer in `app.js` skips a level for an answer that jumps (`#` to `###`, `###` to `######`), or changes the classes that set the look;
* any of the 8 tool pages with a result area skips a level once a jumpy live answer is placed in its result area.

Proof that it catches the problem: run against the old pages and old renderer it fails 12 of its 27 tests (both affected pages, both renderer tests, and the live answer test on all 8 tool pages with a result area). On this branch it passes 27 of 27.

## Test results

Run the same way as the repo's CI workflow: production build profile, `npm run build`, then `node --test --test-concurrency=1 tests/*.test.mjs`.

* Build: passed, and the committed `dist` is unchanged by the build.
* This branch: 7676 tests, 7635 passed, 38 failed, 3 skipped.
* `main` before this change, same command: the same 38 tests fail (plus the 12 new heading tests, which fail on the old code as intended).
* No test that passed on `main` fails on this branch. The 38 failures are older and sit in the tool server's pinned contract and sector result tests, which this change does not touch.

Visual check in Chromium, old site against new site, every answer heading on three tool pages, both the saved example and a live answer: 149 headings compared, 50 changed tag level, 0 differences in computed font, size, weight, spacing, colour or height. Repeated at phone width (390 px) and in print mode, again 0 differences.

## Found but not changed

1. `src/widget-document.ts` (the result view shown inside chat apps) maps answer headings straight to h1 to h6 under its own h1, so it can skip a level the same way. The file says it is generated from another repository and must not be edited here, so the fix belongs in that repository and then a fresh sync.
2. Pages load `helix.css?v=5a5090e11c` (the no JavaScript result page uses `bb6dd8a7a6`), but the current file's version would be `a00e9c434a`. Visitors who cached the older file may not see later style changes. Unrelated to T27; noted for a later item.
