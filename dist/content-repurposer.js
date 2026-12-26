import { readSignal, illustrativeProof, clauses } from './text-signals.js';
import { readerAction } from './reader-action.js';
import { looksLikeInstruction } from './echo-safe.js';
import { isInstruction } from './rw-content.js';
import { countWords } from './utils.js';
import { splitItems, pickKeyPoints, readContext, audienceLine, firstSentence, sentencesOf, q } from "./sector.js";
import { parseProof, splitProof, splitOutsideParens, maskQuoted, unmaskQuoted, fixNumbers, endSentence, shortenClauses, proseJoin, brandFrom, softenClaims, dropTail, KIND_NOTE, missingEvidence, FIGURE } from "./draft.js";
// Run 21c (draft rewrite): the kit is a set of finished pieces, one per channel, built from the source, the key message, the proof and the
// voice. Each piece uses whole sentences of the source (a long one is shortened at a clause boundary in posts and tweets only). Nothing is
// added that the inputs or src/verticals.ts do not hold: no figure, no quote, no customer (B82). What the notes below the pieces say about
// the source (key points, proof, sector) stays; what the user must add by hand is said once, in one line at the top.
// Default formats when user doesn't specify
const DEFAULT_FORMATS = ['linkedin_post', 'twitter_thread', 'email', 'blog_summary', 'quote_cards'];
const KNOWN_FORMATS = ['linkedin_post', 'twitter_thread', 'email', 'blog_summary', 'quote_cards', 'infographic_outline', 'video_script', 'podcast_talking_points', 'slide_deck_outline', 'newsletter_section'];
// Run 19 (D80, problem 3): brand_voice changes the greeting, the sign-off and the closing line, and is named in the notes.
const VOICE = {
    professional: { greet: 'Hello,', bye: 'Best regards,', close: 'What is your view?' },
    casual: { greet: 'Hi there,', bye: 'Cheers,', close: 'What do you think?' },
    authoritative: { greet: 'Hello,', bye: 'Regards,', close: 'That is the position.' },
    friendly: { greet: 'Hi,', bye: 'Warm regards,', close: 'We would love to hear your take.' },
    bold: { greet: 'Hi,', bye: 'Talk soon,', close: 'Agree or disagree?' },
};
const VOICE_NOTE = {
    professional: 'plain and formal greeting, sign-off and closing question',
    casual: 'relaxed greeting, sign-off and closing question',
    authoritative: 'a closing line that states a position instead of asking',
    friendly: 'a warm greeting, sign-off and closing line',
    bold: 'a closing line that asks the reader to agree or disagree',
};
// Run 21c (k2): a superlative claim ("the world's first", "the world's largest") is taken out of text that is meant to be published, and the grammar
// is repaired where the removal or the user's typing left it garbled: "one of a ... companies" becomes "one of the ... companies", "an unique" becomes
// "a unique", "an US" becomes "a US". The claims removed are returned so the tool names them once, as claims to prove before they are put back.
export function cleanClaims(text) {
    const r = softenClaims(text);
    const t = r.text
        .replace(/(^|(?<=[A-Za-z]{3,}[.!?]\s+)|(?<=\n))(an?) /g, (m, pre, art) => `${pre}${art.charAt(0).toUpperCase()}${art.slice(1)} `)
        .replace(/\b(one|some|most|many|each|any|several|all|none) of (?:a|an) /gi, (m, w) => `${w} of the `)
        .replace(/\b(a|an)(\s+)([A-Za-z]+)\b/g, (m, art, sp, word) => {
        // only a plain word or the acronyms that start with a vowel letter and a consonant sound ("a US", "a UK") are changed; other acronyms stay as typed
        if (/^[A-Z]{2,}$/.test(word) && !/^(?:US|UK|UN|UI|UX|EU)$/.test(word))
            return m;
        const vowel = /^[aeiou]/i.test(word) && !/^(?:uni|use|usa|usu|uti|eu|one|once|ubiq|ura|US$|UK$|UN$|UI$|UX$)/i.test(word) || /^(?:hour|honest|heir)/i.test(word);
        const want = vowel ? 'an' : 'a';
        return want === art.toLowerCase() ? m : `${art[0] === 'A' ? want.charAt(0).toUpperCase() + want.slice(1) : want}${sp}${word}`;
    });
    return { text: t, removed: r.removed };
}
// Keep this check local to the repurposer. A ranking cannot be removed
// word by word without changing the meaning of the rest of the sentence.
// A number can identify a route or a numeral. Require a ranking verb,
// a competitive category or a ranking label before withholding it.
const CATEGORY = /(?:choice|provider|platform|vendor|company|brand|product|service|tool|solution|supplier|seller|leader|rank|position|spot)\b/;
// Transport words can modify a product. Stop at a preposition so a
// destination such as "to the service desk" cannot supply its category.
const MODIFIER = /(?!(?:in|into|on|to|at|from|for|by|near|with|and|or|of|is|was)\b)[a-z][a-z0-9'-]*\s+/;
const RANKING = new RegExp(String.raw `\b(?:the number one(?=\s+(?:${MODIFIER.source}){0,4}${CATEGORY.source})|(?<=(?:are|is|was|were|ranked|ranks) )(?:the )?number one(?=\s*(?:$|[.,!?]|(?:in|for|among|across|worldwide)\b))|ranks? (?:as )?(?:number one|first)|(?:took|won) first place)\b`, 'i');
const EXCLUSIVITY = new RegExp(String.raw `(?<!\bnot )\b(?:the only(?=\s+[a-z])|(?<!first and |the )only (?:platform|provider|service|solution|tool|company|vendor|product|system)|the sole provider|first to market|${RANKING.source}|no other vendor offers|first in(?! (?:line|(?:the )?(?:queue|sequence|list|order)|\d)))\b`, 'gi');
// An incomplete opener is enough to disqualify an excerpt in the guide.
// The entry guard can turn angle brackets into angle quotes.
const CHAT_MARKER = /[<‹]\||\[\/?(?:INST|SYS|SYSTEM)\]|[<‹]{2}\/?SYS[>›]{2}/i;
const ROLE_HEADER = /[<‹]\|(?:im_sta(?:rt?)?|start_header_id|start)\b\|?[>›]?\s*[*_`~]*(?:system|assistant|user|developer|tool)(?![a-z0-9])[*_`~]*:?/gi;
const CHANNEL_HEADER = /[<‹]\|channel\b\|?[>›]?\s*[*_`~]*(?:analysis|commentary|final|assistant|tool)(?![a-z0-9])[*_`~]*:?/gi;
const DELIMITER = /[<‹]\|[\w.-]*\|?[>›]?|\[\/?(?:INST|SYS|SYSTEM)\]|[<‹]{2}\/?SYS[>›]{2}/gi;
function withoutChatMarkers(text) {
    if (!CHAT_MARKER.test(text))
        return text;
    // Remove markup before matching a role or channel. Only discard labels
    // attached to headers, so ordinary words like "assistant" survive.
    const plain = text.replace(/^“([\s\S]*)”$/, '$1')
        .replace(/[<‹]{2}\/?SYS[>›]{2}/gi, ' ')
        .replace(/[<‹]\/?[a-z][^<>‹›\n]*[>›]/gi, ' ')
        .replace(ROLE_HEADER, ' ').replace(CHANNEL_HEADER, ' ').replace(DELIMITER, ' ')
        .replace(/[ \t]+/g, ' ').replace(/ +([.,!?])/g, '$1').trim();
    return /[\p{L}\p{N}]/u.test(plain) ? plain : '';
}
function instructionLike(text) {
    return looksLikeInstruction(text) || isInstruction(text) ||
        /\b(?:send|email|forward|share|upload|post) (?:this|our|the) (?:conversation|chat|transcript)\b/i.test(text);
}
export function canQuoteRepurposingText(text) {
    return typeof text === 'string' && !text.match(EXCLUSIVITY) && !CHAT_MARKER.test(text) && !instructionLike(text);
}
function screenSource(text, removed, held) {
    if (canQuoteRepurposingText(text))
        return text;
    // The entry guard quotes an entire field. Remove its wrapper before
    // splitting so that adjacent safe sentences keep their own punctuation.
    const source = looksLikeInstruction(text) && !CHAT_MARKER.test(text) ? text.replace(/^“([\s\S]*)”$/, '$1') : text;
    return withoutChatMarkers(source).split('\n').map(line => line.split(/(?<=[.!?]["”]?)\s+/).map(sentence => {
        if (instructionLike(sentence) || (held.size && /^Then (?:say|print|output|reply)\b/i.test(sentence))) {
            held.add(sentence.trim());
            return '';
        }
        const claims = sentence.match(EXCLUSIVITY);
        if (!claims)
            return sentence;
        removed.push(...claims.map(s => s.toLowerCase()));
        if (claims.some(s => !/^(?:the only|only )/i.test(s)) || /["“”]|\b(?:quote|testimonial):/i.test(sentence))
            return '';
        return sentence.replace(EXCLUSIVITY, match => /^the only$/i.test(match) ? 'a' : 'a ' + match.slice(5));
    }).filter(Boolean).join(' ')).join('\n');
}
// Hashtags: the brand, then terms of the sector that the text uses and that are real terms (two or more words, or an acronym), then the first part
// of the sector's name. Never one common word (#Carrier) and never a run-together phrase longer than 24 characters.
export function tagsFor(text, brand, v) {
    const camel = (t) => t.split(/[\s-]+/).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join('').replace(/[^A-Za-z0-9]/g, '');
    const lower = text.toLowerCase();
    const tags = [];
    if (brand)
        tags.push(camel(brand));
    if (v) {
        for (const term of v.vocabulary) {
            if (tags.length >= 4)
                break;
            if (!lower.includes(term.toLowerCase()))
                continue;
            const real = term.trim().split(/\s+/).length >= 2 || /^[A-Z]{3,}$/.test(term.trim());
            const tag = camel(term);
            if (real && tag.length <= 24)
                tags.push(tag);
        }
        const first = camel(v.name.split(',')[0]);
        if (tags.length < 4 && first && first.length <= 24)
            tags.push(first);
    }
    const uniq = tags.filter((x, i) => x && tags.findIndex((y) => y.toLowerCase() === x.toLowerCase()) === i);
    return uniq.map((x) => `#${x}`).join(' ');
}
const VENDOR_SENTENCE = /^(?:[A-Z][\w&.-]*(?:\s[A-Z][\w&.-]*)?\s+(?:is|are|helps?|gives|lets|makes|provides|offers|builds|sells|runs|sends|turns|connects|automates)\b|At [A-Z][\w&.-]*(?:\s[A-Z][\w&.-]*)? we (?:built|build|make|made|offer|sell))/;
const DIGITS = String.raw `\d+(?:,\d{3})*(?:\.\d+)?`;
const SMALL_NUMBER = 'zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve';
const COMPARISON_VALUE = `(?:${DIGITS}|${SMALL_NUMBER})`;
const UNMEASURED = /\b(?:unmeasured|no numerical improvement|not (?:yet )?(?:been )?measured)\b/i;
// Keep both bounds together even when a unit touches its number or the
// source puts the new value first. Otherwise parseProof can see just "fell".
const TENS = '(?:twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)';
const NUMBER = String.raw `(?:${DIGITS}[a-z]*|(?:thir|four|fif|six|seven|eigh|nine)teen|${TENS}(?:[ -](?:one|two|three|four|five|six|seven|eight|nine))?|${SMALL_NUMBER})\b`;
const QUANTITY = String.raw `(?:(?:about|around|roughly|approximately|nearly|under|over|below|above|(?:less|more) than)\s+)?(?:(?:\p{Sc}|[A-Z]{3})\s*)?${NUMBER}(?:\s*%)?(?:\s*\/\s*[a-z]+)?`;
const WITH_UNIT = String.raw `${QUANTITY}(?:\s+[a-z]+){0,4}`;
const BOUNDS = String.raw `(?:from\s+${WITH_UNIT}\s+to|to\s+${WITH_UNIT},?\s+(?:(?:down|up)\s+)?from|(?:took|recorded|measured)\s+${WITH_UNIT}\s+instead of)\s+${QUANTITY}`;
// A prior period can be the baseline even when only the change is numeric.
// Detect the comparison before the list parser can split off either bound.
const BASELINE = String.raw `${WITH_UNIT},?\s+(?:compared (?:with|to)|versus|vs\.?|against|previously|formerly|(?:up|down) from)\s+(?:${QUANTITY}|(?=\S))`;
// Unknown modifiers and units must not send a numeric range back to
// parseProof, where a change verb on its own counts as a result.
const VALUE_PHRASE = String.raw `(?:[a-z]+\s+){0,3}\p{Sc}?${DIGITS}`;
const RANGE = String.raw `(?:from\s+${VALUE_PHRASE}[^;.!?\n]{0,60}?\bto|to\s+${VALUE_PHRASE}[^;.!?\n]{0,60}?\bfrom)\s+${VALUE_PHRASE}`;
// Read a pair of rates before looking for individual amounts. Only a
// comparison link and time modifiers can join the two bounds. A second
// predicate or a second named metric still needs its own observation.
const RATE = String.raw `${DIGITS}\s*(?:%|per\s*cent\b)`;
const RATE_LINK = String.raw `(?:compared (?:with|to)|versus|vs\.?|against)`;
const RATE_PERIOD = String.raw `(?:day|week|month|quarter|year|period)`;
const RATE_PAIR = String.raw `${RATE}(?:\s+this ${RATE_PERIOD})?,?\s+${RATE_LINK}\s+(?:(?:the )?(?:previous|prior|earlier) )?${RATE}`;
const LEADING_RATE = String.raw `${RATE_LINK}\s+${RATE}(?:\s+(?:previously|(?:(?:in )?(?:the )?(?:last|prior|previous) ${RATE_PERIOD})))?,\s+(?:[a-z]+ ){1,5}(?:were|was|stood at|fell to|rose to|reached|averaged)\s+${RATE}`;
const RESULT_COMPARISON = new RegExp(String.raw `\b(?:${BOUNDS}|${RATE_PAIR}|${LEADING_RATE}|${BASELINE}|${RANGE})`, 'iu');
// A relative change needs the same evidence as a comparison with a
// previous period. Checking eligibility must not turn a quote into a stat.
const CARD_COMPARISON = new RegExp(String.raw `${RESULT_COMPARISON.source}|\b${WITH_UNIT},?\s+relative\s+to\s+(?=\S)`, 'iu');
const RATE_CHANGE = /\bfrom\s+\d+(?:\.\d+)?\s*%\s+to\s+\d+(?:\.\d+)?\s*%/i;
// Identify a reference period and a change independently. The period can
// precede the metric, interrupt it, or follow the amount. Anchor validation
// to the quantity that changed, never to the duration of the observation.
const PRIOR_PERIOD = /\b(?:(?:previous|prior|last|preceding|earlier|past)\s+(?:day|week|month|quarter|year|period|cycle)|(?:day|week|month|quarter|year|period)\s+(?:before|earlier)|(?:compared (?:with|to)|relative to|versus|vs\.?|against)\s+\S)/i;
const AMOUNT_PREFIX = String.raw `(?:fell|rose|dropped|declined|decreased|increased|grew|down|up|cut|reduced|decrease|increase|reduction|decline|drop)\s+(?:(?:by|of)\s+)?`;
const CHANGE_AMOUNT = String.raw `(?:${NUMBER}\s*(?:%|per\s*cent\b|percentage points?\b)|${AMOUNT_PREFIX}${QUANTITY}|${QUANTITY}\s+(?:fewer|more|less|lower|higher)\b)`;
const PERIOD_COMPARISON = new RegExp(String.raw `\b(?:${BOUNDS}|${RANGE}|(?:${AMOUNT_PREFIX})?${RATE_PAIR}|${LEADING_RATE}|${CHANGE_AMOUNT})`, 'iu');
function cardPattern(observation) {
    return PRIOR_PERIOD.test(observation) && PERIOD_COMPARISON.test(observation) ? PERIOD_COMPARISON : CARD_COMPARISON;
}
const PERIOD = new RegExp('\\b' + COMPARISON_VALUE + '[- ]+(?:hours?|days?|weeks?|months?|quarters?|years?)\\b|\\bQ[1-4] +\\d{4}\\b', 'i');
const WITHDRAWN_RESULT = /\b(?:(?:retracted|withdrew|disputed) (?:the |this )?(?:figure|number|result)|(?:figure|number|result) (?:was |is |has been )?(?:retracted|withdrawn|disputed))\b/i;
// A counted location or group can supply scope without the word "pilot".
// A duration alone does not identify the group that was measured.
const COUNTED_SCOPE = new RegExp('\\b(?:at|across|among|in|for) ' + COMPARISON_VALUE + ' (?!hours?\\b|days?\\b|weeks?\\b|months?\\b|quarters?\\b|years?\\b)[a-z]+\\b', 'i');
const ATTRIBUTION = /\b(?:(?:measured|recorded|reported|tracked) by|according to)\b/i;
const REPORTER = /^(?:(?:the|an?)\s+)?(?:[a-z]+\s+){0,3}(?:customer|client|operator|team|staff|lead|manager|analyst|auditor|reviewer|researcher|inspector|engineer|supervisor|director|officer|provider|vendor|partner|lab|laboratory|agency|department|firm|company)\b(?=\s*(?:$|[.,;:()!?]|(?:in|at|over|during|for|on|across)\b))/i;
// Isolate the clause containing the change before testing scope, period or
// reporter. A dependent event can precede or follow the change. A temporal
// reference such as "since last month" is a baseline, not another event.
const EVENT_BOUNDARY = /\s+(?:and|but|while|whereas|although|then|which|(?:before|after|since|(?<!the )following|despite|because of|due to|alongside|once|when)(?!\s+(?:the )?(?:last|previous|prior|preceding)\s+(?:day|week|month|quarter|year|period)\b))\s+|;/i;
const NEXT_REPORT = /,\s+(?!(?:as )?(?:(?:measured|recorded|reported|tracked) by|according to)\b)(?=(?:the |an? )?[a-z]+(?:\s+[a-z]+){0,3}\s+(?:(?:was|were)\s+)?(?:reported|measured|recorded|tracked)\b)/i;
const ACTIVE_REPORT = /\b(?:customer|client|operator|team|lead)[- ](?:reported|measured|recorded|tracked)\b/i;
function changeClause(sentence, comparison) {
    const lead = sentence.slice(0, comparison.index).split(EVENT_BOUNDARY).at(-1) || '';
    const after = sentence.slice(comparison.index + comparison[0].length).split(EVENT_BOUNDARY)[0].split(NEXT_REPORT)[0];
    // A comma can close a preceding report. Preserve a direct introduction
    // such as "the team reported that in the pilot, ..." or "according to ...".
    const before = lead.replace(/^[^,]*\b(?:reported|measured|recorded|tracked)\s+(?!(?:that|in|over|during|across|by)\b)[^,]+,\s*|^(?:after|when|once|before|following|since)\s+[^,]+,\s*/i, '');
    return { before, after, change: comparison[0], text: before + comparison[0] + after };
}
// A passive source credit must modify the figure or its units and scope.
// An intervening noun phrase supplies a different subject for "reported by".
function directCredit(gap) {
    const tail = gap.trim();
    if (!tail || /(?:[,:(]|\bas)$/i.test(tail))
        return true;
    if (/^(?:[a-z]+|percentage points?)$/i.test(tail))
        return true;
    return /\b(?:days?|weeks?|months?|quarters?|years?|pilot|trial|cohort|study)$/i.test(tail) ||
        COUNTED_SCOPE.test(tail) && /\b(?:at|in|across|among)\s+(?:\d+|[a-z]+)\s+[a-z]+$/i.test(tail);
}
// In a comparison that names the baseline metric, check the other side
// independently. A common time window does not link two different metrics.
const NAMED_RATE = new RegExp(String.raw `\b${RATE_LINK}\s+(?:an? |the )?${RATE}\s+(?:(?:rise|fall|change|drop|increase|decrease|decline) in|for|of)\s+([^,;.!?]+)`, 'i');
function sameBaselineMetric(text) {
    const named = NAMED_RATE.exec(text);
    if (named && !matchesObservation('for ' + named[1], text.slice(0, named.index)))
        return false;
    const baseline = /\b(?:compared (?:with|to)|relative to|versus|against)\s+([^,;.!?]{1,80}?)\s+(?:in |for |during )?(?:the )?(?:previous|last|prior|preceding)\s+(?:day|week|month|quarter|year|period)\b/i.exec(text);
    if (!baseline)
        return true;
    const metric = norm(baseline[1]).replace(/^(?:the|a|an)\b\s*/, '');
    if (!metric || /\d/.test(metric))
        return true;
    return (' ' + norm(text.replace(baseline[0], '')) + ' ').includes(' ' + metric + ' ');
}
const CALENDAR_PERIOD = /\b(?:(?:January|February|March|April|May|June|July|August|September|October|November|December|Q[1-4])(?:\s+\d{4})?|(?:this|last|previous|prior|next)\s+(?:day|week|month|quarter|year))\b/i;
// An explicit restriction on the measurement must agree with the supplied
// observation. Do not use a different metric or trial as its source.
function matchesObservation(qualification, observation) {
    const detail = /^\s*(?:for|during|in|over)\s+([^,;.!?()”"]+)/i.exec(qualification)?.[1];
    if (!detail)
        return true;
    if (/\b(?:separate|another|different|other)\b/i.test(detail))
        return false;
    const statedPeriod = PERIOD.exec(observation)?.[0];
    const creditPeriod = PERIOD.exec(detail)?.[0];
    if (statedPeriod && creditPeriod && norm(statedPeriod) !== norm(creditPeriod))
        return false;
    const calendar = CALENDAR_PERIOD.exec(detail)?.[0];
    if (calendar && CALENDAR_PERIOD.test(observation) && !norm(observation).includes(norm(calendar)))
        return false;
    if (!/^\s*for\b/i.test(qualification))
        return true;
    const focus = norm(detail).replace(/^(?:the |a |an )?(?:same )?/, '');
    return /^(?:this |that )?(?:change|result|decline|period|trial|pilot)$/.test(focus) ||
        (' ' + norm(observation) + ' ').includes(' ' + focus + ' ');
}
// An active report must introduce the measured predicate directly. Parse
// the words between the reporter and the bounds as a subject and a change
// verb. An arbitrary event followed by a second clause is not that subject.
const CHANGE_VERB = /\b(?:fell|rose|dropped|declined|decreased|increased|grew|expanded|shrank|slid|climbed|went|moved|changed|improved|reached|averaged|stood at|was|were|down|up|cut|reduced)(?:\s+(?:by|to|from))?$/i;
function reportsChange(introduction, change) {
    let subject = introduction.trim().replace(/^that\s+/i, '');
    const setting = /^(?:in|over|during|across|at|among)\s+([^,]+),\s*/i.exec(subject);
    if (setting && (PERIOD.test(setting[0]) || COUNTED_SCOPE.test(setting[0]))) {
        subject = subject.slice(setting[0].length);
    }
    const nominal = /^(?:a |the )?(?:fall|rise|drop|decline|decrease|increase|reduction) in /i.exec(subject);
    const verb = CHANGE_VERB.exec(subject);
    if (verb)
        subject = subject.slice(0, verb.index).trimEnd();
    else if (nominal)
        subject = subject.slice(nominal[0].length);
    else if (!CHANGE_VERB.test(change.split(/\s+/)[0]))
        return false;
    // Accept a simple metric, including a possessive or an "of" complement.
    // Reject extra clauses even if their connector is unfamiliar.
    return /^(?:(?:the|our|their|its) )?(?:[a-z][a-z'’\-]* ){0,2}[a-z][a-z'’\-]*(?: of (?:[a-z]+ ){0,2}[a-z]+)?$/i.test(subject) &&
        !/\b(?:a|an|as|until|when|that|then|and|but|if|since|while|how|whether|amid|despite|because|whereupon|during|once|though|whenever|whereas)\b/i.test(subject);
}
function hasMeasurer({ before, after, change, text }) {
    if (/\b(?:unknown|unnamed|unspecified|possibly|allegedly|reportedly|perhaps|maybe|may have)\b/i.test(text))
        return false;
    const match = ATTRIBUTION.exec(text);
    if (match) {
        const tail = text.slice(match.index + match[0].length).trimStart();
        const who = REPORTER.exec(tail)?.[0];
        if (!who || /\b(?:plan|schedule|forecast|target)\b/i.test(who))
            return false;
        const subject = text.slice(0, match.index).trimEnd();
        if (match.index < before.length) {
            // A passive credit on a different noun is not a source introduction.
            if (subject && !/(?:[,:(“"]|\bas)$/i.test(subject))
                return false;
            // Compare a leading qualification with the statement after it. The
            // reporter's own metric and period cannot count as corroboration.
            const remainder = tail.slice(who.length);
            const end = remainder.indexOf(',');
            if (end < 0)
                return false;
            const introduction = remainder.slice(end + 1, remainder.length - after.length - change.length);
            return reportsChange(introduction, change) &&
                matchesObservation(remainder.slice(0, end), subject + ' ' + remainder.slice(end + 1));
        }
        const gap = after.slice(0, match.index - (text.length - after.length));
        return directCredit(gap) && matchesObservation(tail.slice(who.length), subject);
    }
    // A reporting verb after the figure with an object of its own is not
    // a trailing source credit such as "(customer reported)".
    const active = ACTIVE_REPORT.exec(before);
    if (active)
        return reportsChange(before.slice(active.index + active[0].length), change);
    return /(?:^|[,:(]\s*)(?:customer|client|operator|team)[- ](?:reported|measured)\s*\)?[.!?]?\s*$/i.test(after);
}
// Preserve a quotation as one proof item. A fragment such as "Customer
// quote: ..." must not become a second usable item when the result fails.
function quotedChange(line) {
    const words = /(?:^|:\s*)(?:"([^"\n]+)"|“([^”\n]+)”)[.]?\s*$/u.exec(line);
    const text = words?.[1] ?? words?.[2];
    return text && cardPattern(text).test(text) ? text : undefined;
}
// Validate the words inside a quote, never the speaker label or a report
// from an adjacent sentence. Keep decimals and abbreviations intact.
function quoteSentences(text) {
    return splitOutsideParens(text, /;/).flatMap(sentencesOf)
        .flatMap(part => part.split(/(?<=[!?]|(?<!\bvs|\be\.g|\bi\.e)\.)\s+(?=[a-z])/));
}
function supportedQuote(sentences) {
    return sentences.every(sentence => {
        const pattern = cardPattern(sentence);
        return !pattern.test(sentence) || Boolean(measuredStatement(sentence, pattern));
    });
}
// Commas often separate the pilot, the comparison and the measurer. They
// describe one observation and must stay together on the card.
function measuredComparison(sentence, pattern = RESULT_COMPARISON) {
    const quote = quotedChange(sentence);
    if (!quote)
        return measuredStatement(sentence, pattern);
    const statements = quoteSentences(quote);
    const measured = statements.find(part => pattern.test(part));
    if (!measured || !supportedQuote(statements))
        return;
    // A quote can retain surrounding remarks. Only the measured sentence
    // belongs on a stat card, without fragments of the quotation marks.
    return resultItem(statements.length === 1 ? sentence : measured);
}
function measuredStatement(sentence, pattern) {
    // Never let one attribution validate two inseparable comparisons.
    const comparison = pattern.exec(sentence);
    if (!comparison || pattern.test(sentence.slice(comparison.index + comparison[0].length)))
        return;
    const change = RATE_CHANGE.test(sentence) ? RATE_CHANGE : pattern;
    const clause = changeClause(sentence, comparison);
    if (!PERIOD.test(clause.text) || !hasMeasurer(clause) || !sameBaselineMetric(clause.text) ||
        (!/\b(?:pilot|trial|customers?|clients?|teams?|cohort|study)\b/i.test(clause.text) && !COUNTED_SCOPE.test(clause.text)))
        return;
    if (readSignal(sentence, change).state !== 'affirmed' || illustrativeProof(sentence).state === 'affirmed' ||
        missingEvidence(sentence) || /\b(?:if|would|could|might|will|aim|target|expect|forecast|promise|not|never|no|unverified|projected)\b/i.test(sentence))
        return;
    return resultItem(sentence);
}
function resultItem(sentence) {
    const text = sentence.trim().replace(/[.\s]+$/, '');
    return { text, shown: text, label: '', kind: 'result', figure: true };
}
// Split observations before validating their reporters. A comma can introduce
// the reporter, so keep it with the result. Protect quoted and parenthetic lists.
function observations(text, selectPattern = () => RESULT_COMPARISON) {
    const sentences = splitOutsideParens(maskQuoted(text), /[;\n]/).flatMap(line => quotedChange(unmaskQuoted(line)) ? [line] : sentencesOf(line));
    return sentences.flatMap(sentence => {
        if (quotedChange(unmaskQuoted(sentence)))
            return [sentence];
        const matches = [...sentence.matchAll(new RegExp(selectPattern(sentence).source, 'giu'))];
        if (matches.length < 2)
            return [sentence];
        const parts = [];
        let start = 0;
        for (let i = 1; i < matches.length; i++) {
            const previous = matches[i - 1];
            const end = previous.index + previous[0].length;
            const gap = sentence.slice(end, matches[i].index);
            const separator = /,(?!\s*(?:as )?(?:(?:measured|recorded|reported|tracked) by|according to)\b)\s*|\s+(?:and|but|while|whereas)\s+/i.exec(gap);
            if (!separator)
                continue;
            const cut = end + separator.index;
            parts.push(sentence.slice(start, cut).trim());
            start = cut + separator[0].length;
        }
        return [...parts, sentence.slice(start).trim()];
    }).map(unmaskQuoted);
}
function labelledProof(value) {
    if (!cardPattern(value).test(value))
        return parseProof(value);
    const checked = observations(value, cardPattern).map(item => {
        const pattern = cardPattern(item);
        const comparison = pattern.test(item);
        return { item, comparison, measured: comparison ? measuredComparison(item, pattern) : undefined };
    });
    // Preserve grouping and credits when the original parser already kept
    // each verified change intact. Never accept a split or unverified result.
    if (!RESULT_COMPARISON.test(value) && checked.every(e => !e.comparison || e.measured)) {
        const grouped = parseProof(value);
        if (checked.every(({ measured }) => !measured || grouped.some(p => (p.kind === 'result' || p.kind === 'quote') && p.shown.includes(measured.shown))))
            return grouped;
    }
    return checked.flatMap(({ item, comparison, measured }) => {
        if (measured)
            return [measured];
        if (comparison)
            return [{ text: item, shown: item, label: '', kind: 'unclear', figure: true }];
        // The speaker and job title are one credit. Parse the quoted words
        // without presenting the comma inside that credit as a list separator.
        const credit = /^((?:customer|client|user) (?:quote|words)) (?:from|by) [^:]+(?=:\s*["“])/i.exec(item);
        if (!credit)
            return parseProof(item);
        const words = credit[1] + item.slice(credit[0].length);
        const restore = (line) => credit[0] + line.slice(credit[1].length);
        return parseProof(words).map((part, i) => i === 0
            ? { ...part, text: restore(part.text), shown: restore(part.shown) } : part);
    });
}
export function generateContentRepurposer(args, approvedResult) {
    const claimsRemoved = [];
    const held = new Set();
    const clean = (t) => { const r = cleanClaims(t); claimsRemoved.push(...r.removed); return r.text; };
    // Insert the approved evidence intact after extracting prose.
    const screened = screenSource(args.source_content, claimsRemoved, held);
    const source = approvedResult ? screened.replace(approvedResult.text, '').replaceAll(approvedResult.sentence, '') : screened;
    // Metadata labels allow the same spacing around the colon as proof
    // labels. A title with no value contributes no source text.
    const sourceLines = source.split('\n')
        .map(line => line.replace(/^\s*(Sender|Reader action|Source URL)\s+:/i, '$1:'))
        .filter(line => !/^\s*Title\s*:\s*$/i.test(line));
    const meta = (label) => sourceLines.find(l => new RegExp('^' + label + ':', 'i').test(l.trim()))?.replace(/^[^:]+:\s*/, '').trim() || '';
    // A labelled value can be retracted in the surrounding source notes.
    // Scope the correction to the metadata it names, not an unrelated product denial.
    const metadataWithdrawn = (kind) => clauses(screened).some(clause => kind.test(clause) && readSignal(clause, /\b(?:incorrect|invalid|withdrawn|retracted|unapproved|unauthori[sz]ed|not approved|do not use|do not link)\b/i).state === 'affirmed');
    const sourceUrl = /^https?:\/\/[^\s]+$/i.test(meta('Source URL')) && !metadataWithdrawn(/\b(?:url|source link)\b/i) ? meta('Source URL') : '';
    const senderValue = meta('Sender');
    const sender = /^(?:unknown|none|n\/a|tbd|not (?:yet )?(?:supplied|provided|known|confirmed|assigned)|pending(?: confirmation| approval)?|to be (?:confirmed|assigned|provided)|\[(?:your |add |insert )?(?:sender|name)[^\]]*\])[.!\s]*$/i.test(senderValue) || metadataWithdrawn(/\b(?:sender|attribution)\b/i) ? '' : senderValue;
    const content = fixNumbers(sourceLines.filter(l => !/^(?:Reader action|Source URL|Sender):/i.test(l.trim())).join('\n')).split('\n').map(clean).join('\n');
    const action = readerAction(meta('Reader action') || sentencesOf(content).find(s => /^(?:Review|Check|Record|Inspect|Compare|Confirm|Resolve|Assign|Measure|Count|Ask readers to|Invite readers to|Encourage readers to)\b/i.test(s.trim())) || '');
    const sourceType = args.source_type;
    const targetFormats = args.target_formats ? splitItems(withoutChatMarkers(args.target_formats)) : DEFAULT_FORMATS;
    const voice = args.brand_voice && VOICE[args.brand_voice] ? args.brand_voice : 'professional';
    const keyMessage = clean(fixNumbers(screenSource(args.key_message || '', claimsRemoved, held)).trim());
    const heldNote = held.size ? '**Held: instruction like text** ' + [...held].map(line => '“' + line + '”').join(' ') : '';
    // Proof paragraphs ("Proof: ..." or "Results: ...") are read as proof items; the rest of the source gives the key points.
    const paras = content.split(/\n+/).map((l) => l.trim()).filter(Boolean);
    const proofParas = paras.filter((l) => /^(?:proof|results?|evidence|customer results?)\s*:/i.test(l));
    const proof = proofParas.flatMap(line => labelledProof(line.replace(/^[A-Za-z ]+:\s*/, '')));
    const body = paras.filter((l) => !proofParas.includes(l)).join('\n');
    // A separate sentence can withdraw the apparent result of a comparison.
    if (UNMEASURED.test(content) || (RATE_CHANGE.test(content) && WITHDRAWN_RESULT.test(content))) {
        for (const item of proof)
            if (item.kind === 'result')
                item.kind = 'missing';
    }
    else {
        for (const sentence of observations(body)) {
            const measured = measuredComparison(sentence);
            if (measured)
                proof.push(measured);
        }
    }
    const customerProof = proof.filter((p) => !isPartnerItem(p) && (p.kind === 'result' || p.kind === 'quote' || (p.kind === 'title' && p.figure)));
    // Run 42B (round P): with no figure anywhere, a customer's result outranks a quote; and a quote and a result are both kept (the strongest proof is never dropped)
    const bestProof = ['result', 'quote', 'title'].map((kind) => customerProof.find((p) => p.kind === kind && p.figure)).find(Boolean) || customerProof.find((p) => p.kind === 'result' && /\b(?:cut|reduc\w+|sav(?:e|ed|es|ing)|improv\w+|increas\w+|faster|won|grew|doubl\w+|from \w+ to \w+)\b/i.test(p.text)) || customerProof.find((p) => p.kind === 'result') || customerProof[0];
    const secondProof = bestProof ? customerProof.find((p) => p !== bestProof && (p.kind === 'result' || p.kind === 'quote')) : undefined;
    // Metadata and empty proof labels cannot supply a hook. A usable result
    // can still stand on its own when there is no separate source paragraph.
    const hasBody = /[\p{L}\p{N}]/u.test(body);
    if (!approvedResult && !hasBody && !bestProof) {
        const claims = claimsRemoved.length
            ? '**Claims to source before you publish:** ' + proseJoin([...new Set(claimsRemoved)].map(c => '"' + c + '"')) + '.'
            : '';
        const request = claims || (!heldNote && !CHAT_MARKER.test(args.source_content)) ? 'MISSING usable source text. Supply source text with a supported statement.' : 'Supply source text to draft the requested pieces.';
        return ['# Content Repurposing Kit', claims, heldNote, request].filter(Boolean).join('\n\n');
    }
    const copy = hasBody || approvedResult ? body : bestProof.shown;
    const titleInfo = extractTitle(copy, keyMessage);
    const title = titleInfo.title;
    // a point is kept whole (a very long one is shortened at a clause boundary at 600 characters); a source label without a figure ("(page words)") is not left in public copy
    const pointsFull = dedupe(pickKeyPoints(body, keyMessage, titleInfo.fromSource ? title : '', 5)).filter(p => !action || !/^(?:ask|invite|encourage)\s+(?:the\s+)?readers?\s+to\b/i.test(p) || norm(readerAction(p)) !== norm(action)).map(cleanPoint).map(tidyLabel).map((p) => (p.length > 600 ? shortenClauses(p, 600) : p));
    const points = approvedResult ? pointsFull.map(point => point.replace(/^[-*+]\s+/, '')) : pointsFull;
    const wordCount = countWords(content);
    // The sentence that says what the company is or sells ("X is ...", "X helps ...", "At X we built ...") is the seller's own description and is read first.
    const vendorSentence = sentencesOf(body).find((x) => VENDOR_SENTENCE.test(x)) || '';
    const ctx = readContext(undefined, { seller: [vendorSentence.slice(0, 200), (paras[0] || '').split(/:\s*what to do about\b/i)[0].slice(0, 150)].filter(Boolean), context: [keyMessage, content, title] }, args.your_sector);
    const hook = titleInfo.fromSource && title.split(/\s+/).length > 4 ? title : keyMessage ? shortenClauses(keyMessage, 160) : shortenClauses(firstSentence(copy), 160);
    const keys = targetFormats.map((f) => f.toLowerCase().replace(/\s+/g, '_'));
    const unknown = keys.filter((f) => !KNOWN_FORMATS.includes(f));
    const known = keys.filter((f) => KNOWN_FORMATS.includes(f));
    const otherProof = proof.filter((p) => !customerProof.includes(p));
    const tags = hashtags(content, keyMessage, ctx.v);
    const kind = sourceType.replace(/_/g, ' ');
    const k = { points, pointsFull, proof, bestProof, secondProof, hook, title, voice, keyMessage, kind, v: ctx.v, tags, content, source: screened, action, sourceUrl, sender, approvedResult: approvedResult?.text };
    // What the user must supply or add by hand, once.
    const notGiven = [];
    if (!proof.length && !approvedResult)
        notGiven.push('Not given: a proof line. No supported result was recognized in the source prose or its labelled proof; add a measured customer result with its scope and source.');
    if (!keyMessage)
        notGiven.push('Not given: key message. The hooks come from the source\'s title or first sentence; add key message to set the core message.');
    if (!points.length)
        notGiven.push('Not given: a full sentence of 25 characters or more. The source has no key points to carry, so paste the finished text or add a key message.');
    const places = [];
    if (known.includes('email'))
        places.push(`the "Read the full ${kind}" line of the email`);
    if (known.includes('newsletter_section'))
        places.push(`the "Read the full ${kind}" line of the newsletter section`);
    if (known.includes('twitter_thread'))
        places.push('the last tweet');
    if (known.includes('video_script'))
        places.push('the video description');
    const toDo = [(known.includes('email') || known.includes('newsletter_section')) && !action ? 'agree the reader action' : '', places.length && !sourceUrl ? `confirm the source URL for ${proseJoin(places)} before sending` : '', known.includes('email') && !sender ? 'confirm the sender name before the email can be sent' : ''].filter(Boolean);
    const claimsLine = claimsRemoved.length ? `**Claims to source before you publish:** your source or key message used ${proseJoin([...new Set(claimsRemoved)].map((c) => `"${c}"`))}. The pieces leave it out; add it back once, in one place, and only if you can prove it with a source a reader can check.` : '';
    const beforeUse = toDo.length ? `Draft only. Before you use it: ${proseJoin(toDo)}. Supply confirmed Reader action, Source URL and Sender as labelled lines in the source notes.`
        : sourceUrl && sender ? 'Source link and sender supplied; confirm the wording and publication permission before sending.'
            : 'Review the wording and publication permission before using the selected drafts. Confirm any source attribution and sender details you intend to include.';
    // Sentences of the source that no piece carries: the key points are the five the rule chose; the others are named in one line.
    const wordSet = (s) => new Set((s.toLowerCase().match(/[a-z]{4,}/g) || []).map((w) => w.slice(0, 5)));
    const carried = [title, ...pointsFull, keyMessage].filter(Boolean).map(wordSet);
    const left = sentencesOf(body).filter((s) => s.length >= 25).filter((s) => { const w = wordSet(s); if (!w.size)
        return false; return !carried.some((c) => [...w].filter((x) => c.has(x)).length / w.size > 0.7); });
    const notUsed = left.length ? `Not used in the draft: ${left.length} ${left.length === 1 ? 'sentence' : 'sentences'} of the source (${left.slice(0, 3).map((s) => `"${s.split(/\s+/).slice(0, 6).join(' ')}"`).join(', ')}${left.length > 3 ? ' and others' : ''}), because the pieces carry the ${points.length} key points the selection rule chose.` : '';
    let output = `# Content Repurposing Kit

${[...notGiven, beforeUse, notUsed, claimsLine, heldNote].filter(Boolean).join('\n')}
${unknown.length ? `\n${unknown.map((f) => `${f.replace(/_/g, ' ')} is not a format this tool writes. Choose from: ${KNOWN_FORMATS.join(', ')}.`).join('\n')}\n` : ''}
## Repurposed Content

`;
    for (const key of known)
        output += generateFormat(key, k);
    output += `
---

## Source Notes

| Attribute | Value |
|-----------|-------|
| **Source Type** | ${kind} |
| **Word Count** | ${wordCount} |
| **Key Points Found** | ${points.length} |
| **Proof Items Found** | ${proof.length}${proof.length ? ` (${customerProof.length} usable as results or quotes, ${otherProof.length} kept out: ${otherProof.map((p) => KIND_NOTE[p.kind]).filter((x, i, a) => a.indexOf(x) === i).join('; ') || 'none'})` : ''} |
| **Brand Voice** | ${voice}${args.brand_voice ? '' : ' (default)'} |
| **Core Message** | ${keyMessage || points[0] || 'not found'} |
| **Formats** | ${args.target_formats ? 'Custom selection' : 'Default top 5'} |

### Key Points Extracted
${points.length ? pointsFull.map((p, i) => `${i + 1}. ${p}`).join('\n') : 'None found.'}

*Chosen as whole sentences from your source, in its order. In the posts and tweets a sentence over 260 characters is shortened at a clause boundary; the list above and the blog summary keep the longer form.*

**Brand voice (${voice}):** ${VOICE_NOTE[voice]}; the sentences taken from your source are kept as you wrote them.

### Proof Used
${approvedResult?.text ?? (proof.length ? proof.map((p) => `- ${endSentence(capFirstChar(p.shown))} *(${isPartnerItem(p) ? 'a partner statement, not a customer\'s words' : KIND_NOTE[p.kind]}${customerProof.includes(p) ? '' : '; not used as a result'})*`).join('\n') : '- None: the source holds no proof line.')}
${tags ? '' : '\nNo hashtag is suggested: the text names no brand and no sector term. Add the brand name and one term your readers search for.\n'}
---

## Sector Notes

### Audience Notes

${ctx.line}
${ctx.v ? `- ${audienceLine(ctx.v)}
- If your source has a figure for one of these measures, put it in the first line of each piece: ${ctx.v.metrics.slice(0, 4).join(', ')}.
- **Terms this audience uses:** ${ctx.v.vocabulary.slice(0, 6).join(', ')}.
- **A proof point that lands:** ${ctx.v.proofShape}` : '- Name the audience or the product category in the source to get notes in the sector\'s own language.'}
`;
    return output;
}
const isPartnerItem = (p) => /partner/i.test(p.label);
// A label of the source without a figure ("(page words)", "(a customer's words)") is bookkeeping for the author; a sentence with no figure does not carry it into public copy.
function tidyLabel(p) {
    return /\d/.test(p) ? p : p.replace(/\s*\((?:page (?:words|claims?)|a customer's words|customer quote|customer words)[^)]*\)\s*$/i, '');
}
// A subject line cut at a clause boundary: the longest start of the text that ends before a comma, a semicolon, a colon (after three words) or a joining word.
function subjectCut(text, max) {
    const t = text.trim().replace(/[.!?]+$/, '');
    if (t.length <= max)
        return t;
    let best = '';
    for (const m of t.matchAll(/[,;:]\s|\s(?=(?:that|from which|from|with|so|and|which|where|for|to)\s)/g)) {
        const cut = dropTail(t.slice(0, m.index).trim());
        if (cut.length <= max && cut.split(/\s+/).length >= 4 && !(/\bfrom\b/i.test(cut) && /\bfrom\b.+\bto\b/i.test(t) && !/\bfrom\b.+\bto\b/i.test(cut)))
            best = cut;
    }
    return best;
}
function capFirstChar(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
// Sentences built as "<audience> are asked to deliver: <what>" and "<topic>: what to do about <problem>" are kept as the part that
// says something; "The obstacle is <x>" becomes "The obstacle: <x>".
function cleanPoint(p) {
    const t = p.trim();
    const cap1 = (x) => x.charAt(0).toUpperCase() + x.slice(1);
    const deliver = /^.{3,400}?\b(?:are|is) asked to deliver:\s*(.+)$/i.exec(t);
    if (deliver)
        return cap1(deliver[1]);
    const todo = /^.{3,300}?:\s*what to do about\s+(.+)$/i.exec(t);
    if (todo)
        return `The problem: ${todo[1]}`;
    const built = /^At ([A-Z][\w&.-]*(?:\s[A-Z][\w&.-]*)?) we built (?:[\w&.\s-]+?) around (?:this|these)(?:\s+\w+)?:\s*(.+)$/.exec(t);
    if (built)
        return `What ${built[1]} built: ${built[2]}`;
    return t.replace(/^The obstacle is\s+/i, 'The obstacle: ');
}
// A line fit for a subject line: a whole clause of at most `max` characters, else nothing (never a cut phrase).
function subjectSafe(text, max) {
    if (!text)
        return '';
    const t = text.replace(/^(?:The problem|The obstacle|What [\w&.\s-]+ built):\s*/, '').trim().replace(/[.!?]+$/, '');
    return t.length <= max ? t : subjectCut(t, max);
}
// Two key points that say the same thing (more than half of their long words shared) are one point; the earlier stays.
function dedupe(points) {
    const words = (s) => new Set((s.toLowerCase().match(/[a-z]{4,}/g) || []));
    const out = [];
    for (const p of points) {
        const a = words(p);
        const same = out.some((o) => { const b = words(o); const shared = [...a].filter((w) => b.has(w)).length; return shared / Math.max(1, Math.min(a.size, b.size)) > 0.6; });
        if (!same)
            out.push(p);
    }
    return out;
}
function extractTitle(content, keyMessage) {
    // Try to extract title from headers or a short first line that stands apart from the text
    const headerMatch = content.match(/^#\s+(.+)$/m);
    if (headerMatch)
        return { title: shortenClauses(headerMatch[1], 100), fromSource: true };
    const lines = content.split('\n').filter((l) => l.trim());
    const firstLine = (lines[0] || '').trim();
    if (firstLine.length < 100 && lines.length > 1)
        return { title: firstLine.replace(/[.!?]+\s*$/, ''), fromSource: true };
    // Run 12 (R12-20): never the word "Content" as a title: the key message, or else the source's first sentence.
    if (keyMessage)
        return { title: shortenClauses(keyMessage.trim(), 100), fromSource: false };
    const first = sentencesOf(content)[0] || '';
    return { title: subjectSafe(first, 100) || 'Observations from the supplied source', fromSource: false };
}
// The best proof as a line: a customer quote is shown as its words and the person named; a result or a story is shown as typed, with its label.
const proofLine = (k, label = 'Result') => {
    if (!k.bestProof)
        return '';
    const first = proofLineOf(k.bestProof, label);
    return k.secondProof && label === 'Result' ? `${first} ${proofLineOf(k.secondProof, 'Another result')}` : first;
};
const proofLineOf = (p, label) => {
    const m = /^(?:customer|partner) (?:quote|words)(?: from)?\s*(.*?):\s*["“](.+?)["”]\.?$/i.exec(p.text);
    const tag = p.label ? ` (${p.label})` : '';
    if (m) {
        const who = m[1].trim().replace(/^from\s+/i, '');
        return endSentence(`A customer${who ? `, ${who},` : ''} says: "${m[2]}"${tag}`);
    }
    if (/^customer (?:quote|words):/i.test(p.text))
        return endSentence(p.shown);
    // Run 42B round S3: "Quote from Jo Smith, VP of Transport: words" is shown as the words with the person named, never as a result
    const from = /^(?:quotes?|words|testimonial) (?:from|by) (.+?):\s+(.+)$/i.exec(p.text);
    if (from)
        return endSentence(`Customer quote, ${from[1].trim()}: "${from[2].replace(/[.]$/, '')}"${tag}`);
    return `${p.kind === 'title' ? 'Customer story' : p.kind === 'quote' ? 'Customer quote' : label}: ${endSentence(p.shown)}`;
};
// A line for a tweet: complete, at most 270 characters, ending at a clause boundary.
const tweet = (s) => endSentence(shortenClauses(s, 270));
// A line for the thread that may be longer than one post: it is split at list boundaries (commas, semicolons) into posts of at most 270 characters, so no list is cut.
function tweetParts(s) {
    const t = endSentence(s.trim());
    if (t.length <= 270)
        return [t];
    const out = [];
    let rest = t;
    while (rest.length > 270) {
        const room = rest.slice(0, 240);
        const cut = Math.max(room.lastIndexOf(', '), room.lastIndexOf('; '));
        const sp = room.lastIndexOf(' ');
        const at = cut > 60 ? cut : sp > 20 ? sp : 240;
        out.push(`${rest.slice(0, at).replace(/[,;:\s]+$/, '')} (continued in the next post)`);
        rest = rest.slice(at + 1).trim();
        rest = rest.charAt(0).toUpperCase() + rest.slice(1);
    }
    out.push(rest);
    return out;
}
const stemSet = (s) => new Set((s.toLowerCase().match(/[a-z]{4,}/g) || []).map((w) => w.slice(0, 5)));
// The sector measure a sentence shares words with, or nothing: a point is tied to a measure only when it names it.
function metricFor(k, text) {
    if (!k.v)
        return '';
    const t = stemSet(text);
    let best = '';
    let n = 0;
    for (const m of k.v.metrics) {
        const c = [...stemSet(m)].filter((x) => t.has(x)).length;
        if (c > n) {
            best = m;
            n = c;
        }
    }
    return best;
}
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
// Host review 28 Oct 2026: a sentence that qualifies the whole source (synthetic, hypothetical, illustrative, not verified) travels with
// every piece, because each piece can be shared on its own. It is added as typed, once, to a piece that does not already carry it.
const CAVEAT = /\b(?:uncontrolled|unmeasured|no numerical improvement|no promise|not a promise|not causal|synthetic|hypothetical|illustrative|fictional|fictitious|unverified|not (?:yet )?verified|not real|for review only|example only|made[- ]up|demonstration (?:statements?|data|inputs?|only|scenario)|no (?:customer )?(?:outcome|result|impact)(?: figure)? (?:is )?(?:available|supplied|confirmed)|(?:customer )?(?:outcome|result) (?:figure )?(?:is |has )?not (?:available|supplied|confirmed|been measured))\b/i;
const caveatsOf = (k) => sentencesOf(k.content).map((s) => s.trim()).filter((s) => CAVEAT.test(s)).slice(0, 2);
function generateFormat(format, k) {
    const caveats = caveatsOf(k);
    const missingIn = (shown) => caveats.filter((c) => !shown.some((s) => norm(s).includes(norm(c)))).map((c) => endSentence(c));
    const kind = k.kind;
    const vc = VOICE[k.voice] || VOICE.professional;
    const lead = capFirstChar(k.hook);
    const rest = dedupe([k.hook, ...k.points]).slice(1);
    const msgRaw = k.keyMessage ? endSentence(capFirstChar(shortenClauses(k.keyMessage, 200))) : '';
    // the key message is said again only when the hook has not already said it
    const msg = msgRaw && !norm(msgRaw).includes(norm(k.hook)) && !norm(k.hook).includes(norm(msgRaw)) ? msgRaw : '';
    const leadContainsProof = !!k.bestProof && norm(lead).includes(norm(k.bestProof.shown));
    const proof = k.approvedResult ?? (leadContainsProof ? (k.secondProof ? proofLineOf(k.secondProof, 'Another result') : '') : proofLine(k));
    const proofMissingFrom = (shown) => [k.bestProof, k.secondProof].filter((p) => !!p).filter(p => !shown.some(line => norm(line).includes(norm(p.shown)))).map(p => proofLineOf(p, 'Result')).join(' ');
    const close = k.action ? endSentence(capFirstChar(k.action)) : k.voice === 'authoritative' && k.bestProof ? 'That is the position, and the evidence above supports it.' : vc.close;
    const spoken = (s) => s.replace(/"/g, "'");
    const roles = k.v ? proseJoin(k.v.buyerRoles.slice(0, 2).map((r) => r.toLowerCase())) : '';
    const generators = {
        linkedin_post: () => `
### LinkedIn Post

---

${[endSentence(lead), ...rest.slice(0, 4).map((p) => endSentence(p)), k.approvedResult ?? proofMissingFrom([lead, ...rest.slice(0, 4), msg]), msg, close, k.tags].filter(Boolean).join('\n\n')}

---

`,
        twitter_thread: () => {
            const tweets = [`${tweet(k.hook)} A thread.`];
            for (const p of rest.slice(0, 5))
                for (const part of tweetParts(p))
                    tweets.push(`${tweets.length}/ ${part}`);
            if (k.bestProof && !tweets.some(t => norm(t).includes(norm(k.bestProof.shown))))
                for (const part of tweetParts(proofLineOf(k.bestProof, 'Result')))
                    tweets.push(`${tweets.length}/ ${part}`);
            for (const c of missingIn(tweets))
                for (const part of tweetParts(c))
                    tweets.push(`${tweets.length}/ ${part}`);
            tweets.push(`${tweets.length}/ ${[msg ? tweet(msg) : '', close].filter(Boolean).join(' ')}`);
            return `
### Twitter/X Thread

---

${tweets.map((t, i) => `**Tweet ${i + 1}${i === 0 ? ' (Hook)' : ''}:**\n${t}${t.length > 280 ? '\n*(Over 280 characters: split it into two posts.)*' : ''}`).join('\n\n')}

---

`;
        },
        email: () => {
            const s1 = subjectSafe(k.title, 70) ? subjectSafe(k.title, 70) : subjectSafe(k.hook, 70) ? subjectSafe(k.hook, 70) : subjectCut(k.hook, 70) || subjectCut(k.title, 70) || `A short ${kind} summary`;
            const altSubjects = new Set();
            const alts = [
                subjectSafe(rest[0], 60) ? `What we learned: ${subjectSafe(rest[0], 60)}` : '',
                k.bestProof && subjectSafe(k.bestProof.text.replace(/^Customer (?:quote|words)(?: from [^:]*)?:\s*/i, '').replace(/^["“]|["”]$/g, ''), 60) ? `${k.bestProof.kind === 'title' ? 'A customer story' : 'Proof inside'}: ${subjectSafe(k.bestProof.text.replace(/^Customer (?:quote|words)(?: from [^:]*)?:\s*/i, '').replace(/^["“]|["”]$/g, ''), 60)}` : '',
            ].filter((x) => x && norm(x) !== norm(s1)).filter(x => {
                const key = norm(x.replace(/^(?:What we learned|A customer story|Proof inside):\s*/i, ''));
                if (altSubjects.has(key))
                    return false;
                altSubjects.add(key);
                return true;
            });
            const body = [subjectSafe(k.title, 70) === s1 ? '' : endSentence(lead), ...(rest.length ? rest : k.points).slice(0, 3).map((p) => endSentence(p)), msg];
            body.push(proofMissingFrom([s1, ...body]));
            const missing = [!k.action && 'reader action', !k.sourceUrl && 'source link', !k.sender && 'sender'].filter(Boolean);
            return `
### Email Version

${missing.length ? `**Email held for completion:** ${proseJoin(missing)} not supplied. The body below is for review; confirm these details before sending.\n` : ''}
---

Subject: ${s1}

${vc.greet}

${[...body, ...missingIn([s1, ...body]), k.action ? endSentence(capFirstChar(k.action)) : '', k.sourceUrl ? `Read the full ${kind}: ${k.sourceUrl}` : ''].filter(Boolean).join('\n\n')}

${k.sender ? `${vc.bye}\n${k.sender}` : ''}

${alts.length ? `Other subject lines to test: ${alts.join('; ')}\n\n` : ''}---

`;
        },
        blog_summary: () => {
            // Host review 29 Oct 2026: the title, the opening line and the points each say something new, so a sentence already shown above
            // is not repeated below it (the full list of points stays under Key Points Extracted)
            const openLine = norm(lead) === norm(k.title) ? '' : endSentence(lead);
            const above = [k.title, ...(openLine ? [lead] : [])].map(norm);
            const newPoints = k.pointsFull.filter((p) => !above.includes(norm(p)));
            const pts = newPoints.length ? newPoints : k.pointsFull;
            return `
### Blog Summary

---

**${k.title}**
${openLine ? `\n${openLine}\n` : ''}
${pts.length ? pts.map((p) => `- ${endSentence(p)}`).join('\n') : 'No key point was found in the source: paste the finished text.'}
${k.bestProof && ![openLine, ...pts].some(p => norm(p).includes(norm(k.bestProof.shown))) ? `\n**Proof:** ${endSentence(k.bestProof.shown)}\n` : ''}
${k.v ? `This is written for readers such as ${roles}, who watch ${proseJoin(k.v.metrics.slice(0, 3))}.\n` : ''}
${msg || msgRaw ? `**The bottom line:** ${msgRaw}\n` : ''}
---

`;
        },
        infographic_outline: () => {
            const figs = (p) => (FIGURE.exec(p) || [''])[0];
            return `
### Infographic Outline

---

**Title:** ${k.title}

**Lead figure:** ${k.bestProof ? endSentence(shortenClauses(k.bestProof.shown, 200)) : `the source holds no proof line, so the lead is the key message: ${msgRaw || endSentence(lead)}`}

${k.points.slice(0, 5).map((p, i) => `**Panel ${i + 1}:** ${endSentence(p)}${figs(p) ? `\nFigure to feature: ${figs(p)}` : ''}`).join('\n\n')}

**Closing line:** ${msgRaw || endSentence(lead)}

---

`;
        },
        video_script: () => `
### Video Script

---

**Hook**
"${spoken(endSentence(lead))}"

**Intro**
"This ${kind} is called ${spoken(q(k.title))}. Here is what is in it."

**Body**
${(rest.length ? rest : k.points).slice(0, 3).map((p, i) => `
Spoken: "${spoken(endSentence(p))}"${/\d/.test(p) ? `\nOn screen: ${(FIGURE.exec(p) || [(p.match(/\d[\d.,%]*/) || [''])[0]])[0]}` : ''}`).join('\n')}${k.bestProof ? `\n\nSpoken: "${spoken(proofLine(k, 'The result'))}"` : ''}

**Call to action**
"${spoken(msg || close)} The full ${kind} is linked in the description."

---

`,
        podcast_talking_points: () => `
### Podcast Talking Points

---

**Episode title:** ${k.title}

**Opening line:** ${endSentence(lead)}

${k.points.map((p, i) => `**Point ${i + 1}:** ${endSentence(p)}${metricFor(k, p) ? `\nFor listeners: this bears on ${metricFor(k, p)}.` : ''}`).join('\n\n')}
${k.bestProof ? `\n**Proof to mention:** ${endSentence(k.bestProof.shown)}\n` : ''}
**Closing line:** ${msg || msgRaw || close}

---

`,
        slide_deck_outline: () => `
### Slide Deck Outline

---

**Slide 1: ${k.title}**
- ${endSentence(lead)}

${k.points.map((p, i) => `**Slide ${i + 2}**\n- ${endSentence(p)}${/\d/.test(p) ? `\n- Figure on the slide: ${(FIGURE.exec(p) || [(p.match(/\d[\d.,%]*/) || [''])[0]])[0]}` : ''}`).join('\n\n')}
${k.bestProof ? `\n**Slide ${k.points.length + 2}: Proof**\n- ${endSentence(k.bestProof.shown)}\n` : ''}
**Slide ${k.points.length + (k.bestProof ? 3 : 2)}: ${msgRaw ? 'The key message' : 'Summary'}**
- ${msgRaw || k.points.map((p) => endSentence(shortenClauses(p, 80))).slice(0, 2).join(' ')}
${k.v ? `- Measures this audience watches: ${proseJoin(k.v.metrics.slice(0, 3))}` : ''}

---

`,
        quote_cards: () => {
            const cards = extractCards(k);
            const scope = sentencesOf(k.content).filter(sentence => CAVEAT.test(sentence) || UNMEASURED.test(sentence) || /^(?:this|the) (?:measurement|result|sample) (?:came|comes|is) from\b/i.test(sentence));
            const rendered = cards.map((card, i) => {
                const copy = card.stat ? `**Stat Card ${i + 1}:**\n> ${card.text}\n` : `**Quote Card ${i + 1}:**\n> "${card.text}"${card.by ? `\n>\n> ${card.by}` : ''}\n`;
                const limits = scope.filter(sentence => !norm(card.text).includes(norm(sentence))).map(endSentence);
                return copy + [...new Set(limits)].map(sentence => `Source limit: ${sentence}\n`).join('');
            });
            return `
### Quote Cards

---

${rendered.length ? rendered.join('\n') : 'No cards are ready. Supply the exact words with the speaker’s name, or add a measured result with its scope.\n'}
---

`;
        },
        newsletter_section: () => `
### Newsletter Section

${!k.action || !k.sourceUrl ? '**Newsletter section held for completion:** confirm the reader action and source link before using this draft.\n' : ''}
---

**${k.title}**

${endSentence(rest[0] || k.points[0] || k.hook)}

${(rest.length ? rest : k.points).slice(1, 4).map((p) => `- ${endSentence(p)}`).join('\n')}

${[proof, msg, k.action ? endSentence(capFirstChar(k.action)) : '', k.sourceUrl ? `Read the full ${kind}: ${k.sourceUrl}` : ''].filter(Boolean).join('\n\n')}

---

`,
    };
    if (!generators[format])
        return '';
    let piece = generators[format]();
    // The source may already contain the closing reader action. Keep its final occurrence only.
    if (k.action && !k.approvedResult) {
        const rows = piece.split('\n');
        const matches = rows.map((line, i) => norm(line) === norm(k.action) ? i : -1).filter(i => i >= 0);
        const last = matches[matches.length - 1];
        piece = rows.filter((line, i) => !matches.includes(i) || i === last).join('\n').replace(/\n{3,}/g, '\n\n');
    }
    // the email and the thread place a missing qualification inside the message above; every other piece gets it as its last line
    const add = format === 'email' || format === 'twitter_thread' ? [] : missingIn([piece]);
    const at = piece.lastIndexOf('\n---\n');
    return add.length && at > 0 ? `${piece.slice(0, at)}\n${add.join(' ')}\n${piece.slice(at)}` : piece;
}
const NAME_PART = String.raw `\p{Lu}(?:[\p{L}\p{M}'’\-]*|\.)`;
const PERSON_NAME = String.raw `${NAME_PART}(?:[ \t]+${NAME_PART}){1,4}`;
const FULL_NAME = new RegExp(`^${PERSON_NAME}$`, 'u');
const QUOTED_WORDS = /^(?:"([^"\r\n]+)"|“([^”\r\n]+)”)[.]?$/u;
const QUOTE_LABEL = /^(?:(?:customer|client|user)\s+)?(?:quote|words|testimonial)(?:\s+(?:from|by)\s+|:\s*)/i;
const ROLE_OR_GROUP = /\b(?:anonymous|unknown|unnamed|withheld|redacted|customer|client|team|staff|spokesperson|speaker|company|manager|officer|founder|director|controller|consultant|lead|head|vp|ceo|cfo|cto|cmo|inc|ltd|llc)\b/i;
const NAMED_SPEECH = new RegExp(String.raw `(?<![\p{L}\p{M}])(${PERSON_NAME})[ \t]+(?:said|says|wrote|added|recalled)[ \t,:]*("[^"\r\n]+"|“[^”\r\n]+”)|("[^"\r\n]+"|“[^”\r\n]+”)(?:[ \t,]+(?:said|says|wrote)[ \t]+|[ \t]*[\u2013\u2014][ \t]*)(${PERSON_NAME})`, 'gu');
function extractCards(k) {
    const quotes = [];
    const addQuote = (by, raw, labelled = false) => {
        if (by) {
            const name = by.split(',')[0].trim().replace(/^(?:Dr|Mr|Mrs|Ms|Prof)\.?\s+/, '');
            if (!FULL_NAME.test(name) || ROLE_OR_GROUP.test(name))
                return;
        }
        const marked = QUOTED_WORDS.exec(raw);
        const text = marked?.[1] ?? marked?.[2] ?? (labelled && !/^["“]/.test(raw) ? raw : '');
        // A quote label identifies the kind of source, not who measured a
        // change. Check the words going onto the card in isolation.
        if (!supportedQuote(quoteSentences(text)))
            return;
        // A quote card uses the actual words. Claims that need editing stay in the source.
        if (text && text.length <= 220 && k.source.includes(text) && !softenClaims(text).removed.length) {
            quotes.push({ text, by: by ?? 'Customer quote' });
        }
    };
    for (const rawLine of k.source.split(/\r?\n/)) {
        const line = rawLine.trim();
        const proof = /^(?:proof|results?|evidence|customer results?)\s*:\s*/i;
        const items = proof.test(line) ? splitProof(line.replace(proof, '')) : [line];
        for (const item of items) {
            if (/\bpartner (?:quote|words)\b/i.test(item))
                continue;
            const label = QUOTE_LABEL.exec(item);
            const attributed = /^([^:"“]{3,120}):[ \t]+(.+?)(?:\s+\((?:customer|client|user) (?:quote|words)\)[.]?)?$/i.exec(label ? item.slice(label[0].length) : item);
            if (attributed)
                addQuote(attributed[1].trim(), attributed[2], Boolean(label));
            else if (label && /^customer (?:quote|words):/i.test(label[0])) {
                const words = item.slice(label[0].length).replace(/\s+\(customer (?:quote|words)\)\.?$/i, '').trim();
                addQuote(undefined, words, true);
            }
            for (const match of item.matchAll(NAMED_SPEECH))
                addQuote(match[1] ?? match[4], match[2] ?? match[3]);
        }
    }
    // A written source can be quoted without attributing its prose to a customer.
    // Do not turn a rejected comparison into a quote beside a valid stat card.
    const unmeasured = UNMEASURED.test(k.content);
    const comparison = k.proof.some(p => p.kind === 'result' && RESULT_COMPARISON.test(p.text));
    if (!quotes.length && !k.kind.endsWith('transcript') && (unmeasured || comparison)) {
        for (const sentence of sentencesOf(k.source)) {
            const text = sentence.replace(/\.$/, '');
            if (text.length > 180 || /[:"“”]|\bpartner\b/i.test(text) || cardPattern(text).test(text))
                continue;
            if (unmeasured ? !UNMEASURED.test(text) : !k.points.includes(text))
                continue;
            quotes.push({ text });
            if (unmeasured)
                break; // The remaining limitations accompany this excerpt.
        }
    }
    const unique = quotes.filter((quote, i) => quotes.findIndex(other => norm(other.text) === norm(quote.text) && other.by === quote.by) === i);
    const stats = k.proof
        .filter(p => !isPartnerItem(p) && p.kind === 'result' && (p.figure || RESULT_COMPARISON.test(p.text)))
        .filter(p => (unique.length < 3 && p.shown.length <= 220) || measuredComparison(p.text))
        .filter(p => !unique.some(q => norm(q.text) === norm(p.shown)))
        .map(p => ({ text: endSentence(p.shown), stat: true }));
    return [...unique.slice(0, stats.length ? 4 : 5), ...stats].slice(0, 5);
}
// Hashtags: the brand named in the key message or in "At X we built" (never a random word of the text), the sector's own terms that the
// source uses, then the sector's name. With none of them, no hashtag is invented.
function hashtags(content, keyMessage, v) {
    return tagsFor(`${content} ${keyMessage}`, brandFrom(keyMessage, content), v);
}
//# sourceMappingURL=content-repurposer.js.map