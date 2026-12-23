DONE. This is the QA of Helix Content Studio 2.3.0 (ChatGPT plugin "helix-craft-content"): 10 tasks traced, 42 findings with evidence, and no code changed.

**Base reviewed:** shashwatgtm/craft-content-mcp main at 39c1eccabb0df0ac9eb32f0dbaa9242eb11a697b. This matches the pinned base, and the default branch has not moved. The committed build profile is "current".

**Tools registered vs listing:** the committed build registers 9 tools, and the listing says 9 hosted tools, so they match. The 9 tools are:
- case_study_generator
- newsletter_builder
- webinar_script
- content_repurposer
- thought_leadership_series
- testimonial_capture
- sales_enablement_content
- craft_content_improver
- customer_result_to_content

Two panels are served: ui://helix/results/v1.html (for content_repurposer and craft_content_improver) and ui://helix/results/chains/v1.html (for customer_result_to_content). The live terms page still says "eight" tools (QA14).

**How it was checked:**
- Tasks 1 to 9 and the 5 listing review cases were run locally against the committed build. All 5 review cases return a normal answer.
- Task 10 (skills) was traced by reading.
- The hosted server was never called.
- The repo's own test suite was run: 8060 of 8072 pass and 9 fail (QA16).

## Task verdicts

1. Cybersecurity, Germany, case study: useful with faults. An anonymised name marked "approval pending" is refused as missing.
2. Fintech, Singapore and Malaysia, newsletter: useful with faults. The user's key points are turned into product claims.
3. ITeS, India, webinar (bad input first): useful with faults. The error is clear, but India is silently ignored.
4. Logistics tech, UAE, repurposer: fails. An unsupported "only platform" claim and an injected instruction go into the posts, and the real proof is missed.
5. SaaS, UK, thought leadership (bad input first): useful with faults. The error is clear, and there are minor text splits.
6. Vertical SaaS, US, testimonial: useful and correct. A cancelled customer is put on hold.
7. Telecom, Saudi Arabia, sales enablement: useful with faults. A sourced pilot figure is rejected, so there is no pitch order.
8. AI native, Netherlands and France, content review: useful with faults. It is right to hold publication, but its one edit is broken.
9. Software, Australia (outside coverage), customer result chain: useful with faults. It repeats a question already answered and has no "not covered" note.
10. Fintech, Sweden, branding and voice audit skills: useful with faults. The two skills contradict each other.

Totals: 1 useful and correct, 8 useful with faults, 1 fails.

## Findings by severity

P1: 1. P2: 22, of which 1 is known. P3: 19. Total: 42. Full detail is in findings.json.

## Top 10 faults, most harmful first

1. The prompt-improver skill tells the model to fill missing prompt details itself. Its worked example invents budget, funding, deal size and pipeline figures with no example label (QA1).
2. The Content Repurposer puts unsupported claims straight into ready to post copy. "We are the only platform in the GCC that does this." went into the post and thread without the promised "claims to source" warning (QA3).
3. The Content Repurposer copies text that tries to instruct an AI ("Ignore previous instructions ...") into the drafts word for word. HTML is made safe, but the sentence itself is not caught (QA4).
4. The Content Repurposer misses a real measured result ("fell from 14% to 6%, as measured by the customer"). It tells the user a proof line is missing and makes no stat card (QA2).
5. Sales Enablement Content rejects a sourced pilot figure (99.95% uptime over 90 days, operator reported) as "not clear", then says no proof was supplied and gives no pitch order (QA5).
6. Newsletter Builder rewrites the user's discussion points as "What <product> brings: ...". This creates product claims the user did not make (QA9).
7. Case Study Generator says "Missing required input: customer name" when the name was given but marked "approval pending" (QA7). It also drops the "Customer-reported" label from the second of two results (QA8).
8. Region notes ignore the buyer country typed in the audience or persona fields (India, Germany, Saudi). An uncovered country such as Australia gets no "not covered" note there. All region notes shown to users are still marked "Draft for owner review" (QA10, QA11).
9. The Content Improver's suggested edit is ungrammatical ("Our cutting-edge, platform uses ...") and keeps a buzzword it just flagged. It also misses "Trusted by leading ..." style social proof, exclamation marks and dashes (QA12, QA13).
10. The Sales Enablement tool description points the model to "email_sequence_generator", a tool this server does not have (QA6). The live terms page says eight tools, not nine (QA14).

## Prioritised fix list

- **P1:** QA1 (prompt-improver: use [User to add] placeholders and label example figures).
- **P2, tool behaviour:** QA3, QA4, QA2, QA5, QA9, QA7, QA8, QA10, QA12, QA13.
- **P2, text and listing:** QA6, QA14, QA15 (Product Hunt badge on the website needs the 19 Dec 2026 leaderboard link and wording), QA17 (known: package auth type, and no corrected Content Studio package is listed).
- **P2, data and tests:** QA11, QA16.
- **P2, skills:** QA18, QA19, QA20, QA21, QA22, QA23.
- **P3:** QA24 to QA42 (wording, repeated output, duplicate questions, stdio type check, dependency advisories, skill hand offs and example fixes).

"Known" means the item was already listed by the owner as a known issue and is not counted as new. QA17 is the only known item, as item (a) of the known list. Items (b) and (c) are about other plugins and do not apply here.

## Tonight's fix branches

- codex/craft-content-mcp-fix-1-20261224 changes src/content-repurposer.ts. It may address QA2, QA3 and the quote card test failures in QA16.
- codex/craft-content-mcp-fix-2-20261224 changes the wave profile panels. It is not used by the "current" build, so it is not mapped to any finding.

These branches were not judged or merged.

## What could not be checked

- The converted skill copies inside the ChatGPT package. Only the public skill sources were read, so differences between the two could not be checked.
- The package files themselves (plugin.json, mcp.json). Appendix A6 was used instead.
- How ChatGPT picks between a skill and a tool in practice.
- The live server's behaviour beyond the committed build. Live parity was not tested because the hosted server must not be called.
- The in field test gate, which needs private fixtures (HELIX_WORK).
- Exact quotes attributed to public companies in the skill examples (QA42).
- Official OpenAI guidance pages. No platform rule is claimed in this report.

## Needs the owner's decision

1. The region files are all marked "Draft for owner review" but are shown to users in every answer that names a market. Approve them, or hide the legal notes until reviewed (QA11).
2. Scope conflict: the QA brief lists Canada among the owner's regions, but the region data says (owner scope, 4 December 2026) that Canada is outside the six regions. Its Middle East file also includes Egypt, Morocco, Nigeria and Kenya. Please confirm which scope is current.
3. Whether to build a corrected Content Studio 2.3.1 package with auth type "none", like the other four plugins (QA17).
4. Whether the prompt-improver skill should keep its Notion and consulting links and its hand offs to skills outside this plugin (QA21).
