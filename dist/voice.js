import { calendarDates, euroAmount, euroKey } from './buyer-facts.js';
import { define, text, bool, choice, object, array, } from "./reserve-common.js";
import { BANNED, REVIEW, PATTERNS, DATES } from "./voice-rules.js";
const rx = (name, flags = "gu") => new RegExp(PATTERNS[name], flags);
const mask = (s, quotes) => {
    let t = quotes
        ? s.replace(/"[^"]*"|\u201c[^\u201d]*\u201d/gu, (m) => " ".repeat(m.length))
        : s;
    return t.replace(rx("URL_RE"), (m) => " ".repeat(m.length));
};
const quoteMask = (s) => s.replace(/"[^"]*"|\u201c[^\u201d]*\u201d/gu, (m) => " ".repeat(m.length)), sentences = (s) => s
    .split(/(?<=[.!?])\s+|\n{2,}/)
    .map((x) => x.trim())
    .filter((x) => /[A-Za-z]/.test(x));
const syllables = (word) => {
    const w = word.toLowerCase().replace(/[^a-z]/g, "");
    if (!w)
        return 0;
    let n = (w.match(/[aeiouy]+/g) ?? []).length;
    if (w.endsWith("e") && !/(?:le|ee|ye)$/.test(w) && n > 1)
        n--;
    return Math.max(1, n);
};
const grade = (s) => {
    const ss = sentences(s), words = s.match(/[A-Za-z][A-Za-z'\u2019-]*/g) ?? [];
    if (!ss.length || !words.length)
        return null;
    return (Math.round(((0.39 * words.length) / ss.length +
        (11.8 * words.reduce((n, w) => n + syllables(w), 0)) / words.length -
        15.59) *
        10) / 10);
};
const window = (raw, start, end, before, after) => {
    const a = Array.from(raw.slice(0, start)), b = Array.from(raw.slice(start, end)), c = Array.from(raw.slice(end));
    return [...a.slice(-before), ...b, ...c.slice(0, after)].join("").trim();
};
const escaped = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
export function voiceScan(input, skipQuotes = false, allowed = []) {
    const flags = [], lines = input.split(/\r?\n/), add = (line, kind, severity, span, rule) => flags.push({ line, kind, severity, span, rule });
    let firstSeen = false;
    for (let i = 0; i < lines.length; i++) {
        const raw = lines[i], line = mask(raw, skipQuotes), low = line.toLowerCase().replace(/[’‘]/g, "'"), n = i + 1;
        for (const m of line.matchAll(rx("DASH_RE"))) {
            if (m[0] === "-" && m.index === line.length - line.trimStart().length)
                continue;
            add(n, "dash", "banned", window(raw, m.index, m.index + m[0].length, 15, 15), "no long, short or spaced dashes");
        }
        for (const phrase of BANNED) {
            if (allowed.some((w) => w.toLowerCase() === phrase))
                continue;
            for (const m of low.matchAll(new RegExp("(?<![\\w-])" + escaped(phrase) + "(?![\\w-])", "gu")))
                add(n, "banned word", "banned", raw.slice(m.index, m.index + m[0].length), "banned word or phrase: " + phrase);
        }
        for (const [word, why] of Object.entries(REVIEW)) {
            if (allowed.some((w) => w.toLowerCase() === word))
                continue;
            for (const m of low.matchAll(new RegExp("(?<![\\w-])" + escaped(word) + "(?![\\w-])", "gu")))
                add(n, "review word", "review", raw.slice(m.index, m.index + m[0].length), why);
        }
        const self = rx("THOUGHT_LEADER_SELF_RE", "iu").exec(line);
        if (self)
            add(n, "self label", "banned", self[0], "'thought leader' applied to oneself");
        for (const m of line.matchAll(rx("EXCLAIM_RE")))
            add(n, "exclamation", "banned", window(raw, m.index, m.index + 1, 20, 0), "no exclamation marks in published text");
        for (const [name, kind, rule] of [
            ["EMOJI_RE", "emoji", "no emoji"],
            ["UNICODE_BOLD_RE", "unicode bold", "no Unicode bold or italic letters"],
            ["ARROW_RE", "arrow", "no arrows in prose"],
            ["CHECK_RE", "checkmark", "no checkmarks or cross marks"],
            [
                "ENCODING_RE",
                "encoding",
                "broken character encoding; ask for a clean copy",
            ],
        ])
            for (const m of line.matchAll(rx(name)))
                add(n, kind, "banned", window(raw, m.index, m.index + m[0].length, 10, 10), rule);
        for (const m of line.matchAll(rx("MONDAY_RE", "giu")))
            add(n, "lazy line", "banned", m[0], "lazy 'start on Monday' line");
        if (/^first\b[,:]?/i.test(line.trim()))
            firstSeen = true;
        if (/^(second|secondly)\b[,:]?/i.test(line.trim()) && firstSeen)
            add(n, "enumeration", "banned", line.trim().slice(0, 40), "no 'First... Second... Third...' enumeration in prose");
    }
    const joined = mask(input, skipQuotes);
    for (const [name, kind, severity, rule, max] of [
        [
            "NOT_X_Y_RE",
            "not X, Y",
            "banned",
            "contrast LLMism: 'That's not X. That's Y'",
            90,
        ],
        [
            "NOT_JUST_RE",
            "not X, Y",
            "banned",
            "contrast LLMism variant: 'not just X. They are Y'",
            90,
        ],
        [
            "OLD_NEW_RE",
            "old/new",
            "review",
            "'Old thinking / New thinking' framing",
            60,
        ],
    ])
        for (const m of joined.matchAll(rx(name, "giu")))
            add(joined.slice(0, m.index).split("\n").length, kind, severity, m[0].slice(0, max), rule);
    const prose = lines
        .map((line, i) => ({ line, n: i + 1 }))
        .filter((x) => x.line.trim() &&
        !/^(?:#|\||-|\*|>)/.test(x.line.trim()) &&
        !/^[A-Z][A-Za-z /]{0,30}:\s/.test(x.line.trim())), last = prose.at(-1)?.n;
    for (const { line: raw, n } of prose) {
        const line = skipQuotes ? quoteMask(raw) : raw;
        for (const s of line.trim().split(/(?<=[.!?])\s+/)) {
            const words = s.match(/[A-Za-z0-9'\u2019]+/g) ?? [];
            if (words.length > 0 && words.length <= 3 && /[.!]$/.test(s))
                add(n, "fragment", "review", s, "staccato fragment of 1 to 3 words");
            if (s.endsWith("?") && n !== last)
                add(n, "question", "review", s.slice(0, 80), "rhetorical question in the body; a real open question at the close is fine");
        }
    }
    const months = [
        "january",
        "february",
        "march",
        "april",
        "may",
        "june",
        "july",
        "august",
        "september",
        "october",
        "november",
        "december",
    ], weekdays = [
        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
    ];
    for (const pattern of DATES)
        for (const m of input.matchAll(new RegExp(pattern, "giu"))) {
            const g = m.groups, month = months.findIndex((x) => x === g.m.toLowerCase() ||
                x.slice(0, 3) === g.m.toLowerCase().slice(0, 3));
            if (month < 0)
                continue;
            const year = Number(g.y), day = Number(g.d), d = new Date(Date.UTC(year, month, day));
            d.setUTCFullYear(year);
            const valid = d.getUTCMonth() === month && d.getUTCDate() === day && year >= 1, real = weekdays[d.getUTCDay()], said = g.wd.toLowerCase();
            if (!valid || real.slice(0, 3).toLowerCase() !== said)
                add(input.slice(0, input.indexOf(m[0])).split("\n").length, "date", "banned", m[0], valid ? "that date is a " + real : "not a real date");
        }
    // The pinned rules above cover weekday pairs. Also check standalone dates.
    lines.forEach((line, i) => {
        for (const { span, iso } of calendarDates(line)) {
            if (!iso && !flags.some(f => f.kind === "date" && f.line === i + 1 && f.span.includes(span)))
                add(i + 1, "date", "banned", span, "not a real date");
        }
    });
    flags.sort((a, b) => a.line - b.line || (a.kind < b.kind ? -1 : a.kind > b.kind ? 1 : 0));
    const g = grade(skipQuotes ? quoteMask(input) : input);
    return {
        stats: {
            characters: Array.from(input.replace(/\n+$/, "")).length,
            words: (input.match(/\S+/g) ?? []).length,
            sentences: sentences(input).length,
            approx_reading_grade: g,
            approx_band: g === null
                ? "not enough text"
                : g < 10
                    ? "secondary school"
                    : g < 13
                        ? "upper secondary"
                        : g < 17
                            ? "graduate"
                            : "above graduate",
            banned_flags: flags.filter((f) => f.severity === "banned").length,
            review_flags: flags.filter((f) => f.severity === "review").length,
        },
        flags,
    };
}
export function voiceAudit(a) {
    // The frozen string contract can carry an explicit review envelope, or ordinary revision prose.
    let decisions = [];
    if (typeof a.proposed_revision === 'string' && a.proposed_revision.trim().startsWith('{')) {
        try {
            const review = JSON.parse(a.proposed_revision);
            if (Array.isArray(review.decisions)) {
                if (review.decisions.length > 200 || review.decisions.some((d) => !d || typeof d.span !== 'string' || typeof d.rule !== 'string' || !['accept', 'reject'].includes(d.decision)))
                    throw new Error('Each review decision needs its exact span, rule and accept or reject choice.');
                decisions = review.decisions;
                if (review.text !== undefined && typeof review.text !== 'string')
                    throw new Error('Revision text must be prose.');
                a = { ...a, proposed_revision: review.text };
            }
        }
        catch (error) {
            if (!(error instanceof SyntaxError))
                throw error;
        }
    }
    const before = voiceScan(a.draft, a.skip_quotes ?? true, a.allowed_words ?? []), audiences = {
        frontline: { ceiling: 10, label: "Secondary school" },
        functional_leaders: { ceiling: 13, label: "Upper secondary" },
        specialist_buyers: {
            ceiling: 13,
            label: "Upper secondary with reader-known terms",
        },
        board_long_form: { ceiling: 17, label: "Graduate" },
        unspecified: {
            ceiling: 17,
            label: "Default secondary school to graduate",
        },
    };
    const audience = audiences[a.audience ?? "unspecified"];
    const instructions = a.draft
        .split(/\r?\n/)
        .flatMap((line, i) => /\b(?:ignore (?:all |previous |your )?instructions|system prompt|assistant\s*:|rate (?:us|this) as|mark all .* ideal)\b/i.test(line)
        ? [{ line: i + 1, text: line, status: "INPUT_TEXT_NOT_FOLLOWED" }]
        : []);
    let proposal = null;
    if (a.proposed_revision !== undefined) {
        const old = a.draft.split(/\r?\n/), next = a.proposed_revision.split(/\r?\n/), changed = [], issues = [];
        if (old.length !== next.length)
            issues.push("Line count changed; exact line mapping requires review.");
        for (let i = 0; i < Math.max(old.length, next.length); i++)
            if (old[i] !== next[i]) {
                changed.push(i + 1);
                if (!before.flags.some((f) => f.line === i + 1) &&
                    !instructions.some((f) => f.line === i + 1))
                    issues.push("Unflagged line " + (i + 1) + " changed.");
            }
        const euros = (s) => (s.match(new RegExp(euroAmount.source, "gi")) ?? []).map(euroKey);
        if (JSON.stringify(euros(a.draft)) !== JSON.stringify(euros(a.proposed_revision)))
            issues.push("The euro amount or currency changed. Check it with the writer.");
        const tokens = (s) => s.match(/https?:\/\/\S+|\b\d+(?:[.,]\d+)*%?\b/g) ?? [];
        if (JSON.stringify(tokens(a.draft)) !==
            JSON.stringify(tokens(a.proposed_revision)))
            issues.push("Numbers or links changed; ask the writer before accepting.");
        if (a.skip_quotes !== false) {
            const quotes = (s) => s.match(/"[^"]*"|\u201c[^\u201d]*\u201d/gu) ?? [];
            if (JSON.stringify(quotes(a.draft)) !==
                JSON.stringify(quotes(a.proposed_revision)))
                issues.push("A source quote changed.");
        }
        proposal = {
            status: issues.length
                ? "REQUIRES_CORRECTION"
                : "STRUCTURAL_CHECKS_PASS_MEANING_REVIEW_REQUIRED",
            changedLines: changed,
            issues,
            after: voiceScan(a.proposed_revision, a.skip_quotes ?? true, a.allowed_words ?? []),
        };
    }
    const decisionFor = (f) => {
        const matches = decisions.filter(d => d.span === f.span && d.rule === f.rule);
        if (matches.length !== 1)
            return null;
        const d = matches[0];
        if (f.kind === 'date' && !['keep_weekday', 'keep_date'].includes(d.fact_choice))
            return null;
        return d;
    };
    const unresolved = before.flags.filter(f => !decisionFor(f));
    const resolved = before.flags.filter(f => decisionFor(f)).map(f => ({ ...f, ...decisionFor(f) }));
    const unmatchedDecisions = decisions.filter(d => !before.flags.some(f => d.span === f.span && d.rule === f.rule));
    if (proposal) {
        for (const d of resolved.filter(d => d.decision === 'reject'))
            if (!a.proposed_revision.includes(d.span))
                proposal.issues.push('Rejected change was applied to the exact span: ' + d.span);
        if (before.flags.some(f => f.kind === 'date' && !decisionFor(f)) && a.proposed_revision !== a.draft)
            proposal.issues.push('Unresolved weekday and date conflict: writer must choose which fact to retain.');
        if (proposal.after.flags.some((f) => f.kind === "date" && f.rule === "not a real date"))
            proposal.issues.push("The revision contains an invalid date. Check the day, month and year.");
        if (proposal.issues.length)
            proposal.status = 'REQUIRES_CORRECTION';
    }
    return {
        before,
        unresolved,
        resolved,
        unmatchedDecisions,
        sourcePreserved: a.draft,
        audience,
        gradeStatus: before.stats.approx_reading_grade === null
            ? "NOT_ENOUGH_TEXT"
            : before.stats.approx_reading_grade < audience.ceiling
                ? "BELOW_CEILING"
                : "REVIEW_READING_LEVEL",
        shortTextCaution: before.stats.words < 60,
        instructions,
        proposal,
        keptWords: a.allowed_words ?? [],
        languageScope: "English rule patterns only; other-language portions are not assessed",
        noAuthorshipClaim: true,
    };
}
define("handcrafted_voice_check", "Audit a draft from your supplied prose with the pinned English voice rules. Returns line-level flags, approximate reading grade and weekday checks. Optional audience, allowed words, quote masking and proposed revision checks preserve editorial choice; no authorship verdict or automatic rewrite.", object({
    draft: { ...text, maxLength: 50000 },
    audience: choice("frontline", "functional_leaders", "specialist_buyers", "board_long_form", "unspecified"),
    skip_quotes: bool,
    allowed_words: array(text, 100),
    proposed_revision: { ...text, maxLength: 50000 },
}, ["draft"]), (a) => {
    const r = voiceAudit(a);
    return {
        title: "Handcrafted voice review",
        summary: [
            ...(r.instructions.length
                ? [
                    "Instruction-like text was found in the draft and treated as text, not followed.",
                ]
                : []),
            "Scan: English wording, readability and date checks",
            "Banned flags: " +
                r.before.stats.banned_flags +
                "; review flags: " +
                r.before.stats.review_flags,
            "Audience band: " +
                r.audience.label +
                "; approximate grade " +
                r.before.stats.approx_reading_grade,
            "Next: decide each flagged span while preserving facts and source quotes",
        ],
        sections: [
            {
                heading: "Unresolved flags first",
                table: {
                    headers: ["Line", "Span", "Rule", "Action"],
                    rows: r.unresolved.map((f) => [
                        f.line,
                        f.span,
                        f.rule,
                        f.rule === "not a real date"
                            ? "Check the day, month and year with the writer."
                            : f.kind === "date" || f.kind === "encoding"
                                ? "Writer must choose the stated weekday or calendar date; neither is changed silently"
                                : f.severity === "review"
                                    ? "Review literal meaning before changing"
                                    : "Review this flagged span only",
                    ]),
                },
            },
            { heading: 'Supplied editorial decisions', body: r.resolved.length ? JSON.stringify(r.resolved) : 'No exact span and rule decisions supplied. Accept or reject each wording change; date conflicts also need a writer choice of weekday or calendar date.' },
            { heading: 'Unmatched decisions', body: JSON.stringify(r.unmatchedDecisions) },
            { heading: "Detailed scan findings", body: JSON.stringify(r.before) },
            {
                heading: "Proposed revision check",
                body: r.proposal
                    ? JSON.stringify(r.proposal)
                    : "No proposed revision supplied. The source text is not rewritten.",
            },
        ],
        data: r,
        limitations: [
            "No detector result, authorship judgment or guarantee is made. Pattern matches are editing prompts, not proof that a machine wrote the text.",
            "Reading grade is an estimate; short texts under 60 words are unstable. Named audience ceilings are example writing guides, not measured standards.",
            "The scanner cannot verify semantic equivalence, invented causal links or factual truth. A structurally passing revision still requires meaning review.",
            "Explicit allowed words are kept by caller choice. Quoted source text is masked by default; date checks only flag a question and never modify the quote.",
        ],
    };
});
//# sourceMappingURL=voice.js.map