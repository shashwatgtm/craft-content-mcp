import { isMissing, missingInput, requiredInputMessages } from './missing-input.js';
import { calendarDates, invalidDate, euroAmount, euroKey } from './buyer-facts.js';
import { generateCaseStudy } from './case-study-generator.js';
import { generateContentRepurposer } from './content-repurposer.js';
import { generateNewsletter } from './newsletter-builder.js';
import { pricingLines } from './pricing-lines.js';
import { softwareAdvice } from './software-policy.js';
import { type Node, textField as t, validateChain, isoDate, httpsUrl, paragraphs } from './chain-inputs.js';

import { LIST_COMMA } from './sector.js';
import { maskQuoted, splitOutsideParens } from './draft.js';
import { looksClause } from './rw-content.js';
export const CUSTOMER_RESULT_TOOL = 'customer_result_to_content';
const ASSETS = ['case study', 'post', 'newsletter section', 'newsletter issue'] as const;
type Asset = typeof ASSETS[number];
const details: Record<string, Node> = Object.fromEntries([
  ['qualifier', 'The qualifier inside the locked sentence, or none stated.'],
  ['counted', 'What was counted.'], ['definition', 'What counts as the outcome.'],
  ['denominator', 'Out of how many eligible cases.'], ['period', 'The measurement period.'],
  ['before', 'The before figure.'], ['fell_out', 'How excluded or abandoned cases were counted.'],
  ['reporter', 'Who reported the result.'], ['review_by', 'Review date as year, month and day.'],
].map(([k, d]) => [k, t(d)]));
export const customerResultDefinition = {
  name: CUSTOMER_RESULT_TOOL,
  title: 'Turn this customer result into content',
  description: "Helps you decide how to turn a customer result into a case study, a post and a newsletter while preserving its exact sentence. Needs the exact result sentence with its qualifier and source label, source and date, your role, approval, your own view and a reader action. Returns a proof card, first drafts and a sentence check. Optional proof details expose gaps. Written approval is required for your own customer; without it, returns the card and questions only. Chat collects the facts; the results view shows them. No form. Read-only for business data. It needs no sign-in and stores no inputs or outputs. Hosted usage metadata is recorded. Missing or invalid brief fields return field-specific errors. Missing written approval for your own customer returns the proof card and questions only. Use this instead of case_study_generator when you need a proof card and several drafts preserving one exact result sentence.",
  inputSchema: {
    type: 'object' as const, additionalProperties: false,
    properties: {
      exact_sentence: t("Copy the result exactly, keeping its qualifier and source label inside this sentence. Format is text. For example, \"Company-reported pilot reduced approval time from 12 to 9 days in October 2026.\"."),
      source_url: t("Public source or approved evidence link, using https. Format is text. For example, \"https://example.org/approved-evidence\"."),
      source_date: t("Publication or evidence date. Format is text. Write the year, month and day in that order, separated by hyphens, or enter \"not stated\". Keep it separate from the measurement period."),
      source_checked_date: t("The date you reopened the source, as year, month and day. This is not the publication date. Format is text in YYYY-MM-DD form. For example, \"2026-11-17\"."),
      source_kind: { type: 'string', enum: ['company_reported', 'second_hand', 'customer_record'], description: "Who stands behind the result. A company report is not independent evidence. Format is text using one of the listed labels. For example, \"company_reported\"." } as Node,
      source_label: t("The source label already inside the exact sentence, for example company-reported. Format is text."),
      measured_result: { type: 'boolean', description: "False for a story with no measured outcome. Never infer an improvement from exposure or scale counts. Format is true or false. For example, true." } as Node,
      buyer_role: { description: "Format is text using one of the listed labels. For example, \"vendor\".",  type: 'string', enum: ['vendor', 'outside_writer'] } as Node,
      relationship: { description: "Format is text using one of the listed labels. For example, \"own_customer\".",  type: 'string', enum: ['own_customer', 'public_example'] } as Node,
      approval: { description: "Format is a JSON object. For example, {\"status\":\"written\",\"approver\":\"finance director\",\"date\":\"2026-11-17\",\"uses\":[\"case study\"]}.",
        type: 'object', additionalProperties: false, required: ['status'], properties: {
          status: { description: "Format is text using one of the listed labels. For example, \"written\".",  type: 'string', enum: ['written', 'public_page', 'none'] },
          approver: t("Who approved the uses, in writing. Format is text. For example, \"finance director\"."), date: t("Approval date as year, month and day. Format is text in YYYY-MM-DD form. For example, \"2026-11-17\"."),
          uses: { type: 'array', minItems: 1, maxItems: 4, items: { description: "Format is text using one of the listed labels. For example, \"case study\".",  type: 'string', enum: ASSETS }, description: "Every use explicitly covered by the written approval. Format is a JSON array. For example, [\"case study\"]." },
        },
      } as Node,
      proof_details: { description: "Format is a JSON object. For example, {\"qualifier\":\"in the measured pilot\",\"counted\":\"120 eligible invoices\",\"definition\":\"days from invoice receipt to approval\"}.",  type: 'object', additionalProperties: false, properties: {
          ...details,
          "qualifier": { ...details["qualifier"], description: "The qualifier inside the locked sentence, or none stated. Format is text. For example, \"in the measured pilot\"." },
          "counted": { ...details["counted"], description: "What was counted. Format is text. For example, \"120 eligible invoices\"." },
          "definition": { ...details["definition"], description: "What counts as the outcome. Format is text. For example, \"days from invoice receipt to approval\"." },
          "denominator": { ...details["denominator"], description: "Out of how many eligible cases. Format is text. For example, \"120 eligible invoices\"." },
          "period": { ...details["period"], description: "The measurement period. Format is text. For example, \"October 2026\"." },
          "before": { ...details["before"], description: "The before figure. Format is text. For example, \"12 days\"." },
          "fell_out": { ...details["fell_out"], description: "How excluded or abandoned cases were counted. Format is text. For example, \"cancelled invoices excluded from both periods\"." },
          "reporter": { ...details["reporter"], description: "Who reported the result. Format is text. For example, \"finance director\"." },
          "review_by": { ...details["review_by"], description: "Review date as year, month and day. Format is text in YYYY-MM-DD form. For example, \"2026-11-17\"." }
        } } as Node,
      as_of_date: t("The date of this run as year, month and day. Supplied by chat so repeats stay identical. Format is text in YYYY-MM-DD form. For example, \"2026-11-17\"."),
      story_published: { description: "Format is true or false. For example, true.",  type: 'boolean' } as Node,
      published_story: t("The already published story as plain text. Used as source without rebuilding it. Format is text. For example, \"Invoice exceptions delay close. Review unresolved exceptions weekly with finance.\".", 16000),
      customer_name: t("Customer label, including an approved anonymous description. Format is text. For example, \"an approved anonymous manufacturer\"."),
      product: t("Your product or vendor name. Format is text. For example, \"invoice review service\"."), challenge: t("The customer problem from the approved story. Format is text. For example, \"invoice exceptions delay month-end close\"."),
      solution: t("What was done, from the approved story. Format is text. For example, \"invoice review service\"."),
      buyer_view: { ...t('Your own view in whole sentences. The tool will not invent it.'), minLength: 0, description: "Your own view in whole sentences. The tool will not invent it. Format is text. For example, \"Finance teams need a clear owner for each invoice exception.\"." },
      call_to_action: t("One action you want the reader to take. Format is text. For example, \"book a discovery call\"."),
      headline: t("Your own headline, if available. Format is text. For example, \"Reducing invoice approval delays\"."),
    },
    required: ['exact_sentence', 'source_url', 'source_date', 'source_kind', 'source_label', 'measured_result', 'buyer_role', 'relationship', 'approval', 'as_of_date', 'story_published', 'customer_name', 'product', 'call_to_action'],
  },
  annotations: { title: 'Turn this customer result into content', readOnlyHint: true, destructiveHint: false, openWorldHint: false },
};
export type CustomerResultInput = {
  exact_sentence: string; source_url: string; source_date: string; source_checked_date?: string; source_kind: string; source_label: string;
  measured_result: boolean; buyer_role: 'vendor' | 'outside_writer'; relationship: 'own_customer' | 'public_example';
  approval: { status: 'written' | 'public_page' | 'none'; approver?: string; date?: string; uses?: Asset[] };
  proof_details?: Record<string, string>; as_of_date: string; story_published: boolean; published_story?: string;
  customer_name: string; product: string; challenge?: string; solution?: string; buyer_view?: string;
  call_to_action: string; headline?: string;
};
type Check = { status: 'pass' | 'fail'; sentence: boolean; missing_view: string[]; derived_numbers: string[]; date_issues: string[]; flags: string[] };
const otherMetric = /(?:[$£₹]|\b(?:INR|USD|GBP))\s*\d+(?:,\d+)*(?:\.\d+)?(?:\s*(?:lakhs?|crores?|million|billion)\b)?|\b\d+(?:,\d+)*(?:\.\d+)?\s*(?:%|(?:percent|days?|weeks?|months?|years?|hours?|minutes?|seconds?|times|x|FTEs?|tickets?|accounts?|requests?)\b)/;
const metrics = new RegExp(String.raw`${euroAmount.source}(?:\s*(?:lakhs?|crores?|million|billion)\b)?|${otherMetric.source}`, 'gi');
const metricTokens = (s: string) => s.match(metrics) ?? [];
const normalMetric = (s: string) => s.replace(euroAmount, amount => euroKey(amount)).toLowerCase().replace(/\s+/g, '');
const RESULT_VERBS = [
  '(?:rais|sav|reduc|increas|declin|improv|halv|doubl|eliminat|resolv|clos|complet|enabl|achiev|handl|mov)e[ds]?',
  '(?:lower|boost|add|shorten|lengthen|help|record|remain|stay|retain|deliver)(?:ed|s)?',
  'cuts?|makes?|drop(?:ped|s)?|(?:reach|process)(?:ed|es)?',
  'grew|fell|rose|made|lost|became|felt|found|saw|agreed|kept|gave|brought|left|held|led|got|put|won',
].join('|');
const RESULT_CHANGE = new RegExp(String.raw`\b(?:${RESULT_VERBS}|up|down|faster|slower|fewer|higher|lower|easier|harder|clearer|simpler|better|worse|smoother)\b|\bfrom\b[^,]*\bto\b`, 'i');
const PAST_PREDICATE = String.raw`(?:[a-z]+ly\s+)*[a-z]{2,}ed\s+\S`;
const SHARED_SUBJECT_PAST = new RegExp(`^${PAST_PREDICATE}`, 'i');
const SUBJECT_WORD = String.raw`(?!(?:of|for|in|on|at|with|from)\b)[a-z-]+\s+`;
const EXPLICIT_SUBJECT_PAST = new RegExp(String.raw`^(?:(?:we|they|it|he|she)\s+|(?:the|this|our|their|its|an?)\s+(?:${SUBJECT_WORD}){1,4})${PAST_PREDICATE}`, 'i');
const SUBJECT_START = /^(?:we|they|it|he|she|the|this|our|their|its|an?)\b/i;
const OUTCOME_SEPARATOR = new RegExp(String.raw`${LIST_COMMA.source}|;|\s+(?=(?:and|but|yet)\s)`, 'i');
const COORDINATOR = /^(?:and|but|yet)\s+/i;
const CONTINUATION = /^(?:according to|across|after|at|before|because|during|for|from|in|including|over|per|since|through|using|where|which|while|with|without)\b/i;
const NUMBER_WORDS = 'zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|million|billion|lakh|crore';
const NUMBER = new RegExp(String.raw`(?<![\p{L}\p{N}])\p{Nd}+(?![\p{L}\p{N}])|\b(?:${NUMBER_WORDS}|half|twice|halved|doubled|tripled|an? (?:second|minute|hour|day|week|month|year))\b`, 'iu');
const MONTH = 'January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec';
const DATE = new RegExp(String.raw`\b(?:\d{4}-\d{1,2}-\d{1,2}|\d{1,2}[/-]\d{1,2}[/-]\d{2,4}|(?:\d{1,2}(?:st|nd|rd|th)?\s+)?(?:${MONTH})\.?(?:\s+\d{1,2}(?:st|nd|rd|th)?)?(?:,?\s+\d{4})?|(?:in|since|during|FY|Q[1-4])\s*\d{4})\b`, 'gi');
const SAMPLE_COUNT = String.raw`(?:\p{Nd}+(?:,\p{Nd}{3})*|(?:${NUMBER_WORDS})(?:[ -](?:${NUMBER_WORDS}))*|an? dozen)`;
const SAMPLE_MEMBER = String.raw`(?:(?!(?:and|but|yet|in|for|across|with)\b)[\p{L}-]+\s+){0,3}(?:accounts?|customers?|users?|participants?|respondents?|companies|teams?|sites?|desks?|offices?|locations?|departments?|records?|pilots?|cases?|invoices?|workflows?)`;
const SAMPLE_SIZE = String.raw`sample size(?:\s+(?:of|is|was))?(?:\s*[:=]\s*|\s+)`;
const STUDY = 'sample|cohort|pilot|survey|trial|study|evaluation|assessment|experiment|test group';
const STUDY_SCOPE = String.raw`(?:${STUDY})\s+(?:(?:group|population)\s+)?(?:of|with|across|involv(?:ed|es|ing)|includ(?:ed|es|ing)|enroll(?:ed|s)|cover(?:ed|s)|comprised|consisted of|had|(?:ran|runs|operated|operates|took place)\s+(?:across|at|in|with)|spans|spanned)`;
const COUNT = String.raw`${SAMPLE_COUNT}\b(?![.,]\p{Nd}|\s*(?:%|percent\b))`;
// Count locations and teams independently of the verb that introduces the sample.
// A study period describes observation time. Keep time saved, completion times
// and before and after comparisons available as possible outcome measurements.
const SITE = String.raw`(?:(?!(?:and|but|yet|in|for|across|with|to|by|per|from|at|of|over)\b)[\p{L}-]+\s+){0,3}(?:teams?|sites?|desks?|offices?|locations?|branch(?:es)?)`;
const TIME_UNIT = 'seconds?|minutes?|hours?|days?|weeks?|months?|years?';
const PERIOD = String.raw`(?:${COUNT}|an?)\s+(?:(?:calendar|working|business)\s+)?(?:${TIME_UNIT})`;
const SAMPLE = new RegExp([
  String.raw`\b(?:${SAMPLE_SIZE}|${STUDY_SCOPE}\s+|n\s*=\s*)${COUNT}(?:\s+${SAMPLE_MEMBER}\b)?`,
  String.raw`\b(?:among|across|at|with|in|for|surveyed)\s+(?:(?:the|all)\s+)?${COUNT}\s+${SAMPLE_MEMBER}\b`,
  String.raw`\b${COUNT}[- ](?:${SAMPLE_MEMBER}|hours?|days?|weeks?|months?|years?)\s+(?:${STUDY})\b`,
  String.raw`\b${COUNT}\s+${SAMPLE_MEMBER}\s+(?:(?:in|from) the (?:${STUDY})\s+)?(?=said|reported|agreed|noted|participated|took part)\b`,
  String.raw`\b(?:(?:reached|involved|served|covered|included|spanned)\s+)?${COUNT}\s+(?:pilots?|${SITE})\b`,
  String.raw`\b(?:over|during|throughout|after|for|lasting|lasted|spanned)\s+(?:the\s+(?:first|last|past|next)\s+)?${PERIOD}\b`,
  String.raw`\b(?:${STUDY})\s+(?:ran|runs|took|took place|continued|covered)\s+(?:in\s+)?${PERIOD}\b`,
  String.raw`\b${COUNT}[- ](?:${TIME_UNIT})\s+(?:period|window|observation|follow up)\b`,
].join('|'), 'giu');
const MISSING_NUMBER = 'The result is missing a number.';
const withoutScope = (text: string) => text.replace(DATE, ' ').replace(SAMPLE, ' ').trim();
function reportsOutcome(text: string, sharedSubject = false) {
  return RESULT_CHANGE.test(text) || EXPLICIT_SUBJECT_PAST.test(text)
    // Restore the implied subject for the ordinary clause detector, which
    // can recognise irregular verbs and auxiliaries beyond the change list.
    || (sharedSubject && (SHARED_SUBJECT_PAST.test(text) || looksClause('we ' + text)));
}
function outcomeClauses(claim: string) {
  const quotes: string[] = [];
  const masked = maskQuoted(claim, quote => `(\uE003${quotes.push(quote) - 1}\uE003)`);
  const restore = (text: string) => text.replace(/\(\uE003(\d+)\uE003\)/g, (_, i) => quotes[Number(i)]);
  const clauses: string[] = [];
  let start = 0;
  let end = 0;
  // Only split when both sides report an outcome. Keep list items, sample
  // context, parentheticals and quoted evidence attached to their claim.
  for (const piece of splitOutsideParens(masked, OUTCOME_SEPARATOR)) {
    const offset = masked.indexOf(piece, end);
    end = offset + piece.length;
    const bare = piece.replace(COORDINATOR, '');
    const next = restore(bare);
    const previous = clauses.at(-1);
    const priorClaim = withoutScope(previous ?? '');
    const nextClaim = withoutScope(next);
    const inOutcomeList = clauses.length > 1;
    // A quantified predicate or an established list can supply the subject for another predicate.
    // Outside those contexts, a bare participle can be a modifier in a joined object.
    const sharedSubject = inOutcomeList || NUMBER.test(priorClaim);
    const separate = !CONTINUATION.test(next) && reportsOutcome(priorClaim, inOutcomeList)
      && (reportsOutcome(nextClaim, sharedSubject) || (SUBJECT_START.test(nextClaim) && looksClause(nextClaim)));
    if (previous && !separate) {
      clauses[clauses.length - 1] = restore(masked.slice(start, end));
    }
    else {
      start = previous ? end - bare.length : offset;
      clauses.push(previous ? next : restore(piece));
    }
  }
  return clauses.length ? clauses : [claim.trim()];
}
function approvedEvidence(a: CustomerResultInput) {
  const sentence = a.exact_sentence;
  const attribution = /\s*\(([^()]*)\)[.!?]?\s*$/.exec(sentence);
  const claim = attribution?.[1].includes(a.source_label) ? sentence.slice(0, attribution.index) : sentence;
  const clauses = outcomeClauses(claim);
  const hasNumbers = clauses.map(clause => a.measured_result && NUMBER.test(withoutScope(clause.replace(a.source_label, ''))));
  const parts = ['**Reported wording**', sentence];
  let gaps: string[] = [];
  if (clauses.length > 1) {
    const rows = clauses.map((clause, i) => {
      if (hasNumbers[i])
        return `* ${clause}`;
      return `* ${clause.replace(/[.!?]+$/, '')}. This result is missing a number.`;
    });
    parts.push('**Each reported result**', rows.join('\n'));
    gaps = clauses.filter((_, i) => !hasNumbers[i]).map(clause => `A number is missing for this result: ${clause}`);
  }
  else if (!hasNumbers[0]) {
    gaps = [MISSING_NUMBER];
    parts.push(MISSING_NUMBER);
  }
  return { result: { sentence, hasFigure: hasNumbers.some(Boolean), headline: a.headline, text: parts.join('\n\n') }, gaps };
}
export function weekdayIssues(text: string): string[] {
  const issues: string[] = [];
  for (const { span, index, iso } of calendarDates(text)) {
    if (!iso) {
      issues.push(`${span} is not a real date. Check the day, month and year.`);
      continue;
    }
    const weekday = text.slice(0, index).match(/\b(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday),?\s+$/i);
    if (weekday && new Date(iso).toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' }).toLowerCase() !== weekday[1].toLowerCase()) {
      issues.push(`Check the weekday beside ${span}.`);
    }
  }
  return issues;
}
export function checkResultAsset(text: string, input: CustomerResultInput, checkView = false): Check {
  const cardText = [input.exact_sentence, ...Object.values(input.proof_details ?? {})].join('\n');
  const allowed = new Set(metricTokens(cardText).map(normalMetric));
  const derived_numbers = [...new Set(metricTokens(text).filter(n => !allowed.has(normalMetric(n))))];
  const missing_view = checkView ? paragraphs(input.buyer_view ?? '').filter(sentence => !text.includes(sentence)) : [];
  const flags: string[] = [];
  if (/General note for|not from your inputs|## Sector [Nn]otes|What to check in your own operation/.test(text)) flags.push('Stock text: cut or rewrite from the card.');
  if (input.buyer_role === 'vendor' && /When a vendor shows you results like these/i.test(text)) flags.push('You are the vendor. Rewrite the line warning the reader about the sender.');
  if (text.includes(`${input.customer_name} and ${input.product}`)) flags.push('Generic headline: write your own.');
  const sentence = text.includes(input.exact_sentence), date_issues = weekdayIssues(text);
  return { status: sentence && !missing_view.length && !derived_numbers.length && !date_issues.length ? 'pass' : 'fail', sentence, missing_view, derived_numbers, date_issues, flags };
}
const cell = (s: string) => s.replace(/\|/g, '\\|').replace(/\n/g, ' ');
function proofCard(a: CustomerResultInput, hasFigure: boolean) {
  const d = a.proof_details ?? {}, gaps: string[] = [];
  const fields: [string, string][] = [
    ['Exact sentence', a.exact_sentence], ['Source', a.source_url], ['Source date', a.source_date], ['Source checked', a.source_checked_date || 'not stated'],
    ['Source kind', a.source_kind === 'second_hand' ? 'Second hand report, not independent verification' : a.source_kind === 'company_reported' ? 'Company reported, not independent verification' : 'Customer record, not independently verified'],
    ['Measured result', !a.measured_result ? 'No measured result' : hasFigure ? 'Reported result, check its definition and scope' : 'MISSING: supply the outcome figure'],
    ...Object.entries(details).map(([key, schema]): [string, string] => {
      const value = d[key] || 'not stated';
      if (!d[key] || /^(?:not stated|unknown|none stated|i do not know)$/i.test(value.trim())) gaps.push(`Ask the customer: ${schema.description}`);
      return [key.replace(/_/g, ' '), value];
    }),
    ['Approval', a.approval.status.replace(/_/g, ' ')], ['Approved uses', a.approval.uses?.join(', ') || 'not stated'],
    ['Approved by', a.approval.approver || 'not stated'], ['Approval date', a.approval.date || 'not stated'],
    ['Review rule', 'The result comes off if no answer by this date.'],
  ];
  if (a.source_date === 'not stated') gaps.push('Ask when this source was published. The retrieval date is not its publication date.');
  return { fields, gaps };
}
// Fault T9 (19 to 21 Nov 2026): the newsletter builder rewords a sentence with a colon label ("Company-reported: ...") into
// "What it brings: company-reported, namely ...", which breaks the locked sentence. The line that carries the sentence is
// put back word for word; if no line carries it, the sentence is added as its own paragraph before the second section.
export function relockIssue(issue: string, exact: string): string {
  if (!exact || issue.includes(exact)) return issue;
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9%]+/g, ' ').trim();
  const core = norm(exact.includes(': ') ? exact.slice(exact.indexOf(': ') + 2) : exact);
  const lines = issue.split('\n');
  const i = core.length >= 12 ? lines.findIndex((l) => norm(l).includes(core)) : -1;
  if (i >= 0) { lines[i] = exact; return lines.join('\n'); }
  const heads = lines.map((l, n) => (/^### /.test(l) ? n : -1)).filter((n) => n >= 0);
  if (heads.length >= 2) { lines.splice(heads[1], 0, exact, ''); return lines.join('\n'); }
  return `${issue}\n\n${exact}`;
}

function formatPiece(kit: string, heading: string): string {
  const start = kit.indexOf(`### ${heading}\n`);
  if (start < 0) return '';
  return kit.slice(start + heading.length + 5).split(/\n### |\n## Source Notes/)[0].trim().replace(/^---\s*|\s*---$/g, '').trim();
}
const storyPrompts = {
  challenge: missingInput('challenge', 'the approved customer challenge'),
  solution: missingInput('solution', 'the approved change the customer made'),
};
const bulletList = (items: string[]) => items.map(item => `- ${item}`).join('\n');

export function runCustomerResult(input: unknown) {
  const missing = requiredInputMessages(input, customerResultDefinition.inputSchema);
  if (missing.length) return { content: [{ type: 'text', text: missing.join('\n\n') }], isError: true };
  if (input && typeof input === 'object' && !Array.isArray(input)) {
    const values: Record<string, unknown> = { ...input };
    // An explicit empty string violates minLength. Report each missing fact
    // before cleanup can turn the invalid string into an omitted field.
    if (!values.story_published && (values.challenge === '' || values.solution === '')) {
      const prompts = Object.entries(storyPrompts)
        .filter(([key]) => isMissing(values[key]))
        .map(([, prompt]) => prompt);
      if (isMissing(values.buyer_view)) prompts.unshift(missingInput('buyer_view'));
      return { content: [{ type: 'text', text: bulletList(prompts) }], isError: true };
    }
    const facts = values.story_published ? ['published_story'] : ['challenge', 'solution'];
    for (const key of ['buyer_view', ...facts]) if (isMissing(values[key])) delete values[key];
    input = values;
  }
  const errors = validateChain(input, customerResultDefinition.inputSchema as Node);
  if (errors.length) return { content: [{ type: 'text', text: errors.join('\n') }], isError: true };
  const a = input as CustomerResultInput;
  if (!(isoDate(a.source_date) || a.source_date === 'not stated') || !isoDate(a.as_of_date) || (a.source_checked_date && !isoDate(a.source_checked_date)) || !httpsUrl(a.source_url)) return { content: [{ type: 'text', text: 'Supply valid dates as year, month and day and an https source link. Use not stated for an unknown publication date.' }], isError: true };
  // Written approval and renewal dates already have specific hold messages below.
  const requiresWrittenApproval = a.relationship === 'own_customer' || a.buyer_role === 'vendor' || a.approval.status === 'written';
  const dateFields = { ...a, ...a.proof_details, approval_date: a.approval.date };
  for (const [field, value] of Object.entries(dateFields)) {
    if (requiresWrittenApproval && (field === 'approval_date' || field === 'review_by')) continue;
    if (typeof value === 'string' && invalidDate(value)) {
      return { content: [{ type: 'text', text: `The ${field.replace(/_/g, ' ')} contains an invalid date. Check the day, month and year.` }], isError: true };
    }
  }
  // GTM stack software goes to the booking; other technology gets the plain decline, as on every other tool (13 Nov 2026).
  const advice = softwareAdvice(a);
  if (advice) return { content: [{ type: 'text', text: advice }] };
  const { result: evidence, gaps: resultGaps } = approvedEvidence(a);
  const { fields, gaps } = proofCard(a, evidence.hasFigure);
  gaps.push(...resultGaps);
  const hold: string[] = [];
  if (!a.buyer_view?.trim() || /^(?:none|unknown|none yet|no view|i (?:do not|don.t) know|not (?:given|supplied|stated))\.?$/i.test(a.buyer_view.trim())) hold.push(missingInput('buyer_view'));
  if (!a.exact_sentence.includes(a.source_label)) hold.push('Keep the source label inside the exact sentence.');
  const qualifier = a.proof_details?.qualifier;
  if (qualifier && !/^(?:none|not stated|none stated)$/i.test(qualifier) && !a.exact_sentence.includes(qualifier)) hold.push('Keep the qualifier inside the exact sentence.');
  if (isoDate(a.source_date) && a.source_date > a.as_of_date) hold.push('Check the source date. It is after the run date.');
  if (a.source_checked_date && a.source_checked_date > a.as_of_date) hold.push('Check the source retrieval date. It is after the run date.');
  if (/\bindependent(?:ly)?\b/i.test(a.source_label)) hold.push('A company report, customer record or second hand report cannot be labelled independent verification.');
  const requiredUses = ASSETS.filter(use => !(a.story_published && use === 'case study'));
  if (requiresWrittenApproval) {
    if (a.approval.status !== 'written') hold.push('Written approval is required for your own customer. A public story does not approve new uses.');
    if (!a.approval.approver || /^(?:unknown|not stated|none|tbd|n\/?a|no approval|not approved)$/i.test(a.approval.approver.trim()) || !a.approval.date || !isoDate(a.approval.date) || a.approval.date > a.as_of_date) hold.push('Record who approved the uses and the valid written approval date.');
    for (const use of requiredUses) if (!a.approval.uses?.includes(use)) hold.push(`Get written approval for the ${use}.`);
    const review = a.proof_details?.review_by;
    if (!review || !isoDate(review)) hold.push('Set a valid review date before using your customer result.');
    else if (review <= a.as_of_date) hold.push('The review date has arrived. Take the result off until approval is renewed.');
  } else if (a.approval.status !== 'public_page') hold.push('Confirm the public page you are quoting or record written approval.');
  if (a.story_published && !a.published_story) hold.push(missingInput('published_story', 'the published story to use as the source'));
  if (!a.story_published && !a.challenge) hold.push(storyPrompts.challenge);
  if (!a.story_published && !a.solution) hold.push(storyPrompts.solution);
  const cardText = fields.map(([k, v]) => `| ${k} | ${cell(v)} |`).join('\n');
  const header = `# Turn this customer result into content\n\n## Answer card\n\n${hold.length ? 'Drafts held. Complete the proof card first.' : 'First drafts. The check below tests the sentence lock, not the meaning.'}\n\n## Check this first\n\n| Proof card field | Your evidence |\n|---|---|\n${cardText}\n\n${bulletList([...hold, ...gaps])}\n`;
  if (hold.length) return { content: [{ type: 'text', text: header }], structuredContent: { tool: CUSTOMER_RESULT_TOOL, status: 'held', proof_card: fields, gaps: [...hold, ...gaps], assets: [], checks: [], steps: [], actions: [] } };

  // Wording fault (25 Nov 2026): this tool skips the server step that applies the 13 Nov owner rule, so the generated case study
  // printed "Any priced offer below requires a written quote" in a tool with no price. The same rule is applied here.
  const study = a.story_published ? a.published_story! : pricingLines(CUSTOMER_RESULT_TOOL, generateCaseStudy({ customer_name: a.customer_name, your_product: a.product, mode: 'full', challenge: a.challenge, solution: a.solution, results: a.exact_sentence, locked_result: true }, evidence));
  // The case study really reaches the repurposer. Its extraction can drop the view;
  // preserve the buyer's supplied sentences explicitly, then check the final draft.
  const repurposeSource = `${a.buyer_view}\n\nResults: ${a.exact_sentence}\n\nReader action: ${a.call_to_action}\nSource URL: ${a.source_url}\nSender: ${a.buyer_role === 'vendor' ? a.product : 'Outside writer'}\n\nCase study:\n${study}`;
  const kit = generateContentRepurposer({ source_content: repurposeSource, source_type: 'case_study', target_formats: 'linkedin_post, newsletter_section', brand_voice: 'professional', key_message: a.headline }, evidence);
  const post = formatPiece(kit, 'LinkedIn Post'), section = formatPiece(kit, 'Newsletter Section');
  const withView = (draft: string) => `${paragraphs(a.buyer_view!).filter(s => !draft.includes(s)).join('\n\n')}${paragraphs(a.buyer_view!).every(s => draft.includes(s)) ? '' : '\n\n'}${draft}`.trim();
  const newsletter = generateNewsletter({ topic: a.headline || 'What this result shows', key_points: a.buyer_view, cta_goal: a.call_to_action, newsletter_type: 'educational', tone: 'professional' }, evidence.text);
  const assets: { name: Asset; text: string }[] = [
    ...(!a.story_published ? [{ name: 'case study' as Asset, text: study }] : []),
    { name: 'post', text: withView(post) }, { name: 'newsletter section', text: withView(section) },
    { name: 'newsletter issue', text: relockIssue(newsletter.split('\n## Subject Lines')[0].trim(), a.exact_sentence) },
  ];
  const checks = assets.map(asset => ({ asset: asset.name, ...checkResultAsset(asset.text, a, asset.name === 'post') }));
  const steps = [
    { tool: 'Proof card', passed: a.exact_sentence },
    { tool: a.story_published ? 'Published story kept, no rebuild' : 'Case study generator', passed: study },
    { tool: 'Content repurposer', passed: repurposeSource },
    { tool: 'Newsletter builder', passed: `${a.exact_sentence}\nCall to action: ${a.call_to_action}` },
    { tool: 'Sentence and view check', passed: 'Compare each final asset with the proof card. Read every factual sentence yourself.' },
  ];
  const actions = [{ label: 'Run the voice audit', prompt: 'Run the installed Handcrafted voice audit on the post in this result. If it is unavailable, say so and ask me to review the post.' }];
  const checkText = checks.map(c => `### ${c.asset}: ${c.status}\n\nWhole locked sentence: ${c.sentence ? 'pass' : 'fail'}.\n${c.missing_view.map(x => `Missing view sentence: ${x}`).join('\n')}\n${c.derived_numbers.map(x => `Number not on the card: ${x}. Cut it or add sourced evidence to the card.`).join('\n')}\n${[...c.date_issues, ...c.flags].join('\n')}`).join('\n\n');
  const restoration = paragraphs(a.buyer_view!).filter(s => !post.includes(s));
  const text = `${header}\n## Check report\n\n${checkText}\n\nThis is a word for word check. It does not prove meaning, causation or independent verification. Read every factual sentence against the card.\n${restoration.length ? '\nThe repurposer dropped some of your view. The chain restored those supplied sentences before the post and checked them again.\n' : ''}\n## Steps and handoffs\n\n${steps.map(s => `### ${s.tool}\n\n${s.passed}`).join('\n\n')}\n\n## Full results\n\n${assets.map(s => `### ${s.name}: first draft\n\n${s.text}`).join('\n\n')}\n\n## Your next action\n\nRun the voice audit on the post if that skill is installed. Resolve each flagged line and proof gap before seeking approval. For a second pair of eyes, book 45 minutes: https://calendly.com/shashwat-gtmhelix/45min`;
  return { content: [{ type: 'text', text }], structuredContent: { tool: CUSTOMER_RESULT_TOOL, status: checks.every(c => c.status === 'pass') ? 'pass' : 'fail', proof_card: fields, gaps, assets, checks, steps, actions } };
}
