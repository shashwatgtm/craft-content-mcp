# Watcher R2 follow up

The recheck at `c120f66a` covered `71ab8c7e`. This round changes only G2, P1 and S1. The [protocol comparison](protocol.json) and [test comparison](tests.json) use `073ef096` as the answer and regression baseline.

## G2 • Widget destinations

Commit `6df99af` removes the home destination from the brand name and removes All tools and Guides from the five result views. The official h and the plain Helix GTM Consulting name remain. The only header link is [Work with Shashwat](https://gtmhelix.com/lets-get-started/). The public navigation is unchanged.

The generator rebuilt all three widget documents. All nine updated renderer snapshots reproduce their `073ef096` bytes when the approved header is replaced with the original brand paragraph. The regression checks cover the markup in every generated view and the snapshots. No renderer logic, tool answer, tool metadata or resource address changed.

## P1 • Palette

Commit `b6e88a3` retains the approved gradient stops. Pink `#F2C6BF` opens the hero, pale pink `#F8E1DA` provides the second stop and the warm accent surface, `#F3F0EB` makes the transition to the light blue end `#D8E8EE`. The same gradient remains on widget titles. Blue stays within these gradients. Pale pink replaces the former rose value `#F6E1DD`. The two hero dot textures now use oxblood `#641220` at 42 percent opacity and ink `#1D1416` at 22 percent opacity. Shadows and masks still use the existing ink with transparency.

Other surfaces use paper `#FBF7F1`, sand `#F3EADF` and cream `#FFFDF9`. Muted text is `#5A4B4E`, hover is `#4D0D18`, and rules are `#EADFD6` and `#E3D3CA`. Signal red `#C1121F` is limited to the official mark, keyboard focus indicators, error borders and charts including labels, bars, arcs and funnels. Fraunces and Instrument Sans remain the only page and widget fonts outside the official logo. The logo retains its original white and italic Georgia rule. The artwork and icons are unchanged from F1.

## S1 • Current screenshots

Chromium 154 captured 49 current states with reduced motion, local content security policies and external requests blocked. This includes the 35 states that had no F1 replacement. The original 49 images and the F1 set remain historical records. The screenshot test checks the state list, PNG signatures, viewport widths and file hashes against the [browser evidence](browser.json). All images were also decoded during review.

The browser compared 73 paired states with `073ef096`, including both hidden Wave notices. After checking the approved widget header separately, there were no other differences in text, labels, link and form targets, headings or section order. The lowest measured contrast was 5.33 to 1.

| View | 375 × 812 | 1440 × 1024 |
| --- | --- | --- |
| 404 | [Mobile](375/404.png) | [Desktop](1440/404.png) |
| Connect | [Mobile](375/connect.png) | [Desktop](1440/connect.png) |
| Docs | [Mobile](375/docs.png) | [Desktop](1440/docs.png) |
| FAQ | [Mobile](375/faq.png) | [Desktop](1440/faq.png) |
| Home assistant | [Mobile](375/home-assistant.png) | [Desktop](1440/home-assistant.png) |
| Home consent | [Mobile](375/home-consent.png) | [Desktop](1440/home-consent.png) |
| Home menu | [Mobile](375/home-menu.png) | Mobile only |
| Home | [Mobile](375/home.png) | [Desktop](1440/home.png) |
| Privacy | [Mobile](375/privacy.png) | [Desktop](1440/privacy.png) |
| Terms | [Mobile](375/terms.png) | [Desktop](1440/terms.png) |
| Tool • case study generator | [Mobile](375/tools-case-study-generator.png) | [Desktop](1440/tools-case-study-generator.png) |
| Tool • content repurposer assistant | [Mobile](375/tools-content-repurposer-assistant.png) | [Desktop](1440/tools-content-repurposer-assistant.png) |
| Tool • content repurposer | [Mobile](375/tools-content-repurposer.png) | [Desktop](1440/tools-content-repurposer.png) |
| Tool • CRAFT Content improver | [Mobile](375/tools-craft-content-improver.png) | [Desktop](1440/tools-craft-content-improver.png) |
| Tool • customer result to content | [Mobile](375/tools-customer-result-to-content.png) | [Desktop](1440/tools-customer-result-to-content.png) |
| Tool • newsletter builder | [Mobile](375/tools-newsletter-builder.png) | [Desktop](1440/tools-newsletter-builder.png) |
| Tool • sales enablement content | [Mobile](375/tools-sales-enablement-content.png) | [Desktop](1440/tools-sales-enablement-content.png) |
| Tool • testimonial capture | [Mobile](375/tools-testimonial-capture.png) | [Desktop](1440/tools-testimonial-capture.png) |
| Tool • thought leadership series | [Mobile](375/tools-thought-leadership-series.png) | [Desktop](1440/tools-thought-leadership-series.png) |
| Tool • webinar script | [Mobile](375/tools-webinar-script.png) | [Desktop](1440/tools-webinar-script.png) |
| Widget • content repurposer | [Mobile](375/widget-content-repurposer.png) | [Desktop](1440/widget-content-repurposer.png) |
| Widget • CRAFT Content improver | [Mobile](375/widget-craft-content-improver.png) | [Desktop](1440/widget-craft-content-improver.png) |
| Widget • customer result to content | [Mobile](375/widget-customer-result-to-content.png) | [Desktop](1440/widget-customer-result-to-content.png) |
| Wave widget • CRAFT Content improver | [Mobile](375/widget-wave-craft-content-improver.png) | [Desktop](1440/widget-wave-craft-content-improver.png) |
| Wave widget • handcrafted voice check | [Mobile](375/widget-wave-handcrafted-voice-check.png) | [Desktop](1440/widget-wave-handcrafted-voice-check.png) |

## Answer and listing comparisons

All 10,664 responses matched exactly across 12 configurations. The corpus included 10,436 repository calls including repetitions, 130 direct fixtures and 98 invalid inputs. All 98 probes were refused. There are zero changes to attribute to any finding. The complete stdio response lines for `tools/list` and `resources/list` were byte equal with matching request IDs. No `_meta` values changed. Each configuration served the four unchanged canonical addresses, resolved 342 aliases and refused ten invalid addresses.

| Tool | Compared | Changed |
| --- | ---: | ---: |
| `case_study_generator` | 1,476 | 0 |
| `content_repurposer` | 754 | 0 |
| `craft_content_improver` | 966 | 0 |
| `customer_result_to_content` | 720 | 0 |
| `handcrafted_voice_check` | 225 | 0 |
| `launch_copy_check` | 371 | 0 |
| `newsletter_builder` | 1,164 | 0 |
| `newsletter_source_check` | 213 | 0 |
| `sales_enablement_content` | 1,257 | 0 |
| `testimonial_capture` | 1,350 | 0 |
| `thought_leadership_series` | 1,051 | 0 |
| Unlisted tool requests | 22 | 0 |
| `webinar_script` | 1,095 | 0 |

## Tests

| Revision | Total | Passed | Failed | Skipped |
| --- | ---: | ---: | ---: | ---: |
| 073ef096 | 11,582 | 11,578 | 1 | 3 |
| 71ab8c7e | 11,589 | 11,585 | 1 | 3 |
| F2 | 11,592 | 11,588 | 1 | 3 |

The full suite used two workers. No previous pass was lost, including repeated test names. The sole failure was `scripts/test-in-field.mjs`, which requires private run20, run21 and run22 inputs unavailable here. The same private newsletter, thought leadership and webinar rewrite pools were skipped. The Wave 2 and Wave 3 suites passed 504 checks across the 12 builds. Both npm audits found zero vulnerabilities.
