import { invalidDate } from './buyer-facts.js';
import { neutraliseDeep, neutraliseText } from "./echo-safe.js";
import { escapeText } from "./escape-inputs.js";
import { text, num, choice, object, array, count, iso, day, safeUrl, validate, evidence, evidenceIssues, report, claimTokens, normalizeQuote, canonicalUrl, hasDash, superlative, placeholder, parseEmails, parseNewsletter, readerText, } from "./checker-common.js";
const registry = {};
function define(name, description, schema, run) {
    registry[name] = {
        tool: {
            name,
            description,
            inputSchema: schema,
            annotations: {
                readOnlyHint: true,
                destructiveHint: false,
                idempotentHint: true,
                openWorldHint: false,
            },
        },
        run,
    };
}
define("launch_copy_check", "Checks pasted draft lines or launch assets from your supplied text and evidence. Returns counts and findings for superlatives, number and unit evidence, date and weekday mismatches, past dates and speaker approvals. Optional review date enables past-date checks; source records and approvals must come from the user. No source opening or publication occurs.", object({
    pasted_text: text,
    as_of: text,
    assets: array(object({ label: text, text: text, character_limit: num }, [
        "label",
        "text",
    ]), 1),
    claims: array(evidence),
    dates: array(object({ date: text, weekday: text })),
    quotes: array(object({
        text: text,
        approval: choice("approved_by_speaker", "draft_for_approval", "unknown"),
        source: text,
    })),
}, ["assets", "claims", "dates", "quotes"]), (a) => {
    const claims = a.claims ?? [];
    const issues = evidenceIssues(claims, a.as_of);
    const excerpts = claims.map(c => c.excerpt).join("\n");
    const keys = new Set(claimTokens(excerpts, true).map(token => token.key));
    const limits = [
        "No page was fetched. This check uses only the text and source details you supplied.",
        "The caller reports whether they opened the source. A clean result does not establish truth.",
        "Check the meaning, scope and permission to publish before using the copy.",
    ];
    if (a.as_of?.trim() && !iso(a.as_of))
        issues.push("The review date is invalid. Check the day, month and year.");
    else if (!a.as_of?.trim() && (a.dates?.length || claims.length)) {
        const note = "MISSING as_of. Supply the review date to compare dates.";
        (a.dates?.length ? issues : limits).push(note);
    }
    claims.forEach((claim, i) => {
        if (invalidDate(claim.claim ?? "") || invalidDate(claim.excerpt ?? ""))
            issues.push(`Evidence ${i + 1} contains an invalid date.`);
    });
    const counts = (a.assets ?? []).map((x, i) => {
        const label = "Asset " + (i + 1) + ": ";
        const copy = x.text?.trim() ? x.text : undefined;
        const characters = copy ? [...copy].length : undefined;
        if (copy) {
            if (x.character_limit != null && characters !== undefined && characters > x.character_limit)
                issues.push(label + "Shorten the text to fit the character limit.");
            if (invalidDate(copy))
                issues.push(label + "The text contains an invalid date.");
            if (hasDash(copy))
                issues.push(label + "Remove the dash.");
            if (copy.includes("!"))
                issues.push(label + "Remove the exclamation mark.");
            if (superlative(copy))
                issues.push(label + "Check the source and scope of the superlative or first claim.");
            if (claimTokens(copy, true).some(token => !keys.has(token.key)))
                issues.push(label + (excerpts.trim()
                    ? "The numeric claim has no matching number and unit in the excerpts."
                    : "MISSING evidence. Add an excerpt with the number and unit for the numeric claim."));
        }
        return {
            label: displayField(x.label),
            characters: characters ?? "MISSING",
            words: copy ? count(copy) : "MISSING",
            limit: x.character_limit ?? "MISSING",
        };
    });
    const dates = (a.dates ?? []).map((d, i) => {
        const label = "Date " + (i + 1) + ": ";
        const actual = d.date?.trim() ? day(d.date) : "MISSING";
        if (actual === "invalid")
            issues.push(label + "The launch date is invalid.");
        else if (actual !== "MISSING") {
            if (d.weekday?.trim() && actual.toLowerCase() !== d.weekday.trim().toLowerCase())
                issues.push(label + "Check the weekday mismatch.");
            if (iso(a.as_of) && d.date < a.as_of)
                issues.push(label + "The launch date is in the past as of the review date.");
        }
        return { date: displayField(d.date), weekday: displayField(d.weekday), actual };
    });
    const quoteStatuses = (a.quotes ?? []).map((q, i) => {
        if (invalidDate(q.text ?? ""))
            issues.push(`Quote ${i + 1} contains an invalid date.`);
        if (q.approval?.trim() && q.approval !== "approved_by_speaker")
            issues.push(`Quote ${i + 1}: Confirm speaker approval before publishing.`);
        return q.approval?.trim() && q.text?.trim() && q.source?.trim() ? q.approval : "MISSING";
    });
    const thin = counts.length > 0 && counts.every((row) => row.words < 4);
    if (thin)
        issues.unshift("Too little launch text to check substantive claims.");
    return report(issues, {
        counts, dates, quoteStatuses,
        claimCount: a.claims?.length ?? "MISSING",
        inputMode: a.pasted_text?.trim() ? "pasted text" : "asset rows",
    }, limits, thin, []);
});
define("newsletter_source_check", "Checks story records or pasted issue text from your supplied sources, using ### item headings for a paste. Returns findings for duplicate URLs, quotations, missing sources, dates, editorial takes, recency gaps and caller-reported source status. Optional cutoff and issue date set the review window. No fetch, send or independent verification occurs.", object({
    pasted_text: text,
    cutoff: text,
    issue_date: text,
    items: array(object({
        title: text,
        url: text,
        date: text,
        excerpt: text,
        quote: text,
        take: text,
        why_it_matters: text,
        status: choice("verified_opened", "as_pasted", "user_supplied", "unverified", "conflicting"),
    }, ["title", "excerpt"]), 1),
    lead_index: num,
}, ["cutoff", "issue_date", "items", "lead_index"]), (a) => {
    const issues = [];
    if (!iso(a.cutoff) || !iso(a.issue_date) || a.cutoff > a.issue_date)
        issues.push("Recency window is missing or invalid");
    if (!Number.isInteger(a.lead_index) || a.lead_index >= a.items.length)
        issues.push("Lead index must identify an entered item, starting at zero");
    const seen = new Set();
    const rows = a.items.map((x, i) => {
        const label = "Item " + (i + 1) + ": ", key = canonicalUrl(x.url ?? "");
        if (!key)
            issues.push(label + "source URL invalid");
        else if (seen.has(key))
            issues.push(label + "duplicate source URL");
        seen.add(key);
        if (!iso(x.date ?? "") || x.date < a.cutoff || x.date > a.issue_date)
            issues.push(label + "outside recency window or invalid date");
        if ([x.title, x.excerpt, x.quote, x.take, x.why_it_matters].some(value => value && invalidDate(value)))
            issues.push(label + "invalid date in the story text");
        const matches = !x.quote || normalizeQuote(x.excerpt).includes(normalizeQuote(x.quote));
        if (!matches)
            issues.push(label +
                "quote not present verbatim in supplied excerpt after quote/whitespace normalization");
        if (placeholder(x.take ?? ""))
            issues.push(label + "editorial take missing or placeholder");
        if (placeholder(x.why_it_matters ?? ""))
            issues.push(label + "why it matters is missing or placeholder");
        if (x.status !== "verified_opened")
            issues.push(label + "as pasted, not independently checked");
        return {
            index: i,
            title: x.title,
            date: x.date ?? "",
            url: x.url ?? "",
            quoteMatches: matches,
            status: x.status === "verified_opened"
                ? "source opened, reported by caller"
                : "as pasted, not independently checked",
        };
    });
    const thin = a.items.every((x) => count(x.excerpt) < 4);
    if (thin)
        issues.unshift("Too little source text to check the newsletter.");
    return report(issues, {
        items: rows,
        leadIndex: a.lead_index,
        inputMode: a.pasted_text ? "pasted text" : "story rows",
    }, [
        "Source quality, relevance and overgeneralization require editorial review. Original URLs and titles are preserved in structured data.",
    ], thin);
});
// The published schema describes either a paste or rows; validation retains all
// row requirements after the deterministic paste adapter has run.
const validationSchemas = new Map(Object.entries(registry).map(([name, entry]) => [
    name,
    entry.tool.inputSchema,
]));
for (const [name, rows, required] of [
    ["sales_sequence_check", "emails", ["type", "start", "anchor"]],
    ["launch_copy_check", "assets", []],
    ["newsletter_source_check", "items", []],
]) {
    const entry = registry[name];
    if (entry)
        entry.tool.inputSchema = {
            ...entry.tool.inputSchema,
            required,
            anyOf: [
                { required: ["pasted_text"] },
                { required: validationSchemas.get(name).required },
            ],
        };
}
// Held definitions stay in source for review but cannot be listed or called.
const held = new Set(["prompt_structure_check", "proposal_structure_check"]);
export const waveTools = Object.values(registry)
    .map((x) => x.tool)
    .filter((t) => !held.has(t.name));
export const isWaveTool = (name) => !held.has(name) && Object.prototype.hasOwnProperty.call(registry, name);
// Keep the original asset text for counting. Only labels and date fields are
// displayed. ISO date separators are data, not punctuation.
function displayField(value) {
    return value?.replace(/[!！]/g, "").replace(/\p{Pd}+/gu, (match, index) => match === "-" && /\d/.test(value[index - 1]) && /\d/.test(value[index + 1]) ? "-" : " ").trim() || "MISSING";
}
function launchCheck(args, schema, run) {
    const input = args;
    const pasted = typeof input?.pasted_text === "string" && input.pasted_text.trim();
    const missing = [];
    const problems = validate(pasted ? { ...schema, required: [] } : schema, input, "$", missing);
    const field = (path) => path === "$" ? "Launch input" :
        path.slice(2).replace(/\[(\d+)\]/g, " $1").replaceAll(".", " ").replace("character_limit", "character limit");
    const refuse = (reason) => ({
        isError: true, content: [{ type: "text", text: "INVALID_INPUT\n" + reason }],
    });
    if (problems.length) {
        const repairs = {
            "finite number in range required": "Supply a number of zero or more.",
            "array required": "Supply a list.",
            "object required": "Supply a record with named fields.",
            "row count outside allowed bounds": "Shorten this list.",
            "unknown property": "Remove the unrecognised field.",
            "text required": "Supply text.",
            "text too long": "Shorten the text.",
            "unsupported choice": "Choose a value from the allowed list.",
        };
        return refuse(problems.map(problem => {
            const [path, reason] = problem.split(": ");
            return field(path) + ": " + repairs[reason];
        }).join("\n"));
    }
    let record = input;
    if (pasted) {
        if (input.assets)
            return refuse("Supply pasted text or asset rows. Choose one format.");
        const assets = input.pasted_text.split(/\r?\n/)
            .filter((line) => line.trim())
            .map((text, i) => ({ label: "Line " + (i + 1), text }));
        if (assets.length > schema.properties.assets.maxItems)
            return refuse("Supply fewer lines of launch text.");
        record = { ...input, assets };
    }
    // Missing fields still produce the established text only refusal, with the
    // independent counts and checks that can be made from the supplied fields.
    const result = neutraliseDeep(run(record));
    if (missing.length) {
        result.issues.unshift(...missing.map(path => path === "$.assets"
            ? "MISSING launch text. Supply pasted_text or assets."
            : "MISSING " + field(path) + ". Supply this field to complete the check."));
        return refuse(readerText(result, escapeText));
    }
    return { content: [{ type: "text", text: readerText(result, escapeText) }], structuredContent: result };
}
export function callWaveTool(name, args) {
    if (!isWaveTool(name))
        return {
            isError: true,
            content: [{ type: "text", text: "Unknown or held wave tool." }],
        };
    const entry = registry[name], schema = validationSchemas.get(name);
    if (name === "launch_copy_check")
        return launchCheck(args, schema, entry.run);
    let record = args;
    let effective = schema;
    const provided = validate({ ...schema, required: [] }, args);
    if (provided.length)
        return {
            isError: true,
            content: [
                {
                    type: "text",
                    text: JSON.stringify({ status: "INVALID_INPUT", issues: provided }, null, 2),
                },
            ],
        };
    if (record?.pasted_text) {
        record = { ...record };
        const pasted = record.pasted_text;
        if (name === "sales_sequence_check") {
            if (record.emails)
                return {
                    isError: true,
                    content: [
                        {
                            type: "text",
                            text: "INVALID_INPUT: supply pasted text or email rows, not both.",
                        },
                    ],
                };
            record.emails = parseEmails(pasted);
            record.evidence ??= [];
        }
        if (name === "newsletter_source_check") {
            if (record.items)
                return {
                    isError: true,
                    content: [
                        {
                            type: "text",
                            text: "INVALID_INPUT: supply pasted text or story rows, not both.",
                        },
                    ],
                };
            record.items = parseNewsletter(pasted);
            record.cutoff ??= "";
            record.issue_date ??= "";
            record.lead_index ??= 0;
            effective = { ...schema, required: ["items"] };
        }
    }
    const problems = validate(effective, record);
    if (problems.length)
        return {
            isError: true,
            content: [
                {
                    type: "text",
                    text: JSON.stringify({ status: "INVALID_INPUT", issues: problems }, null, 2),
                },
            ],
        };
    try {
        // Keep the original evidence for analysis, then protect both output channels.
        const raw = entry.run(record);
        const result = neutraliseDeep(raw);
        // An evidence URL can identify a specific record by its query and fragment.
        // Preserve those parts only for valid source links, still neutralising markup.
        if (name === "newsletter_source_check") {
            raw.items.forEach(({ url }, i) => {
                if (safeUrl(url))
                    result.items[i].url = neutraliseText(url, true);
            });
        }
        return {
            content: [{ type: "text", text: readerText(result, escapeText) }],
            structuredContent: result,
        };
    }
    catch {
        return {
            isError: true,
            content: [
                {
                    type: "text",
                    text: "Input could not be checked. No external action occurred.",
                },
            ],
        };
    }
}
//# sourceMappingURL=wave2-checkers.js.map