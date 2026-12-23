import { missingInput } from './missing-input.js';
import { euroAmount } from './buyer-facts.js';
import { isPlaceholder } from './input-evidence.js';
import { frictionReading, readSignal, illustrativeProof } from './text-signals.js';
import { quotedPassages } from './text-signals.js';
import { SUGGESTION_FOOTER, clipEcho, cap, lowerFirstIfCommon } from './utils.js';
import { q, readContext, startWords, firstSentence, sentencesOf, fromIndicator, type Vertical, type BusinessModel } from './sector.ts';
import { parseProof, shortenClauses, fixNumbers, endSentence, lowerFirstWord, isGenericName, proseJoin, plural, missingEvidence, type ProofItem, type ProofKind } from './draft.ts';
// Run 42B round S3: freelancers, solo owners and small firms are not judged as teams
const SOLO_WORDS = /\b(?:freelancers?|solopreneurs?|sole traders?|self[- ]employed|small business(?:es)?|micro[- ]?business(?:es)?)\b/i;

type Ctx = { v: Vertical | null; model: BusinessModel | null; line: string };

// Preserve a single observed comparison paragraph, including its period and limits.
// Comma-separated list parsing must not detach "Across ten days in October".
function caseResultItems(raw: string, locked = false): ProofItem[] {
  // Fault T9 (19 to 21 Nov 2026): customer_result_to_content passes one locked, approved sentence. Split at its commas,
  // "Customer-reported: ... 80% ..., up from 55% in Q2 2026." lost its main figure ("Up from 55% in Q2 2026" became the
  // headline and the lead result). A locked sentence stays one result item, word for word.
  if (locked) {
    const parsed = parseProof(raw);
    const text = raw.trim().replace(/[.\s]+$/, '');
    return [{ text, shown: text, label: '', kind: parsed.some((p) => p.kind === 'adverse') ? 'adverse' : 'result', figure: /\d/.test(raw) || parsed.some((p) => p.figure) }];
  }
  const items = parseProof(raw).map(item => {
    // Zero cancelled orders is an observed count, not a cancelled customer relationship.
    // Mask only this metric while checking for any separate adverse event in the same item.
    const zeroOrders = /\b(?:zero|0|no)\s+cancelled? orders\b|\b(?:zero|0|no)\s+canceled orders\b/gi;
    if (item.kind !== 'adverse' || !zeroOrders.test(item.text)) return item;
    const remaining = item.text.replace(zeroOrders, 'orders without cancellations');
    if (parseProof(remaining).some(p => p.kind === 'adverse')) return item;
    return { ...item, kind: 'result' as ProofKind, figure: true };
  });
  if (/[;\n]/.test(raw) || !/\b(?:pilot|customer|client|team)\b/i.test(raw)) return items;
  const count = '(?:\\d+(?:\\.\\d+)?|zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)';
  const fromTo = new RegExp('\\b(?:fell|rose|reduced|increased|went)(?:\\s+from)?\\s+('+count+')\\s+to\\s+('+count+')\\b', 'i');
  const instead = new RegExp('\\brecorded\\s+('+count+')([^.!?;]{1,120})\\binstead of\\s+('+count+')\\b', 'i');
  const comparison = fromTo.test(raw) ? fromTo : instead;
  const match = raw.match(comparison);
  if (!match) return items;
  const text = fixNumbers(raw.trim()).replace(/[.\s]+$/, '');
  if (missingEvidence(raw) || illustrativeProof(raw).state === 'affirmed' || readSignal(raw, comparison).state !== 'affirmed') {
    return [{text,shown:text,label:'',kind:missingEvidence(raw) ? 'missing' : 'unclear',figure:false}];
  }
  const words = ['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'];
  const number = (value: string) => words.includes(value.toLowerCase()) ? words.indexOf(value.toLowerCase()) : Number(value);
  const before = number(comparison === fromTo ? match[1] : match[3]);
  const after = number(comparison === fromTo ? match[2] : match[1]);
  const worsening = after > before && /\b(?:exceptions|escalations|errors|delays|failures|failed handoffs|unowned urgent alerts|unresolved tickets)\b/i.test(raw);
  return [{text,shown:text,label:'',kind:worsening ? 'adverse' : 'result',figure:true}];
}


type ApprovedResult = { text: string; sentence: string; hasFigure: boolean; headline?: string };

export function generateCaseStudy(args: {
  your_sector?: string;
  customer_name: string;
  customer_industry?: string;
  mode?: string;
  interview_notes?: string;
  challenge?: string;
  solution?: string;
  results?: string;
  customer_quote?: string;
  your_product: string;
  business_model?: string;
  /** Internal only (customer_result_to_content): the results are one locked sentence. Not part of any tool schema. */
  locked_result?: boolean;
}, approvedResult?: ApprovedResult): string {
  if (isPlaceholder(args.customer_quote)) return 'Missing input: customer quote. Supply the customer approved quote before using it in the case study.';
  const customerName = args.customer_name;
  // Run 12 (R12-20, B5): an industry the user did not give is printed as "[not supplied]", never guessed.
  const industry = args.customer_industry || '';
  const mode = args.mode || (args.challenge && args.solution && args.results ? 'full' : 'discovery');
  const product = args.your_product;
  // Run 19 (D80, problems 4 and 8): the sector and the business model are read from every text the user gave.
  const ctx = readContext(args.business_model, { seller: [product, args.solution], context: [args.challenge, args.results, args.interview_notes], buyer: [args.customer_industry, args.customer_name] }, args.your_sector);

  // Run 15 (R15-11, D35): mode "full", no interview notes, and a fact left out: the discovery interview kit,
  // with an actionable prompt for every missing fact.
  if (mode === 'full' && !args.interview_notes) {
    const evidence = {
      challenge: 'the problem the customer faced',
      solution: 'the change the customer made',
      results: 'the observed outcomes and their evidence',
    };
    const gaps = (Object.keys(evidence) as (keyof typeof evidence)[]).filter(field => !args[field]?.trim());
    if (gaps.length) {
      return 'Full mode needs the challenge, the solution and the results. Use the interview questions below to collect them.\n\n' +
        gaps.map(field => missingInput(field, evidence[field])).join('\n\n') + '\n\n' +
        generateDiscoveryKit(customerName, industry, product, args.results?.trim() ? args.results : undefined, ctx);
    }
  }

  // DISCOVERY MODE - Generate interview questions
  if (mode === 'discovery' || (!args.challenge && !args.solution && !args.results && !args.interview_notes)) {
    return generateDiscoveryKit(customerName, industry, product, args.results, ctx);
  }

  // If interview notes provided and a fact is missing, parse the notes for the missing facts; the facts the user gave are kept.
  if (args.interview_notes && (!args.challenge?.trim() || !args.solution?.trim() || !args.results?.trim())) {
    return generateFromNotes(args.interview_notes, customerName, industry, product, args.customer_quote, args, ctx);
  }

  // FULL MODE - Generate complete case study
  return generateFullCaseStudy(
    customerName,
    industry,
    // A missing part prints "not supplied" instead of crashing (mode "full" with a part left out).
    args.challenge || 'not supplied',
    args.solution || 'not supplied',
    args.results || 'not supplied',
    args.customer_quote,
    product,
    ctx,
    args.interview_notes || args.locked_result ? { notes: args.interview_notes || '', locked: !!args.locked_result } : undefined,
    approvedResult
  );
}

// A phrase ends with one full stop, whatever the user typed.
function sentence(text: string): string {
  const t = text.trim();
  return /[.!?]$/.test(t) ? t : `${t}.`;
}
function capFirst(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function discoverySector(ctx: Ctx, industry: string): string {
  const v = ctx.v;
  if (!v) return `\n---\n\n## Sector Questions\n\n${ctx.line.replace('name the industry for sector notes', 'name the product category for sector notes')}\n\n${industry.trim() ? `Customer industry supplied: ${industry}. ` : ''}The product sector is not clear from the product description. Use the general interview questions; add the product category or choose your sector for product-specific questions. The customer's industry does not establish the seller's sector.\n`;
  return `
---

## Questions in the Language of ${capFirst(v.name)}

${ctx.line}

${v.discovery.map((d, i) => `${i + 1}. ${d}`).join('\n')}

**Measures to ask the customer for, with the starting value and the timeframe:** ${v.metrics.join(', ')}.

**What a strong proof point looks like here:** ${v.proofShape}
`;
}

function generateDiscoveryKit(customerName: string, industry: string, product: string, knownResults: string | undefined, ctx: Ctx): string {
  const w = startWords(ctx.model);
  const classified = caseResultItems(knownResults || '');
  const usable = classified.filter(p=>p.kind === 'result' || p.kind === 'quote');
  const held = classified.filter(p=>!usable.includes(p));
  return `# Case Study Discovery Kit
## For: ${customerName}

## First questions before drafting
1. What was the baseline, with its source and cohort?
2. What was measured over which period, and did it improve, worsen or stay the same?
3. Has the customer approved the exact result, attribution and publication channel? Record permission before writing an approved story.
${held.length ? `Held evidence: ${held.map(p=>q(p.shown)).join('; ')}. These items are not approved story evidence.` : 'Publication permission is unconfirmed; obtain the customer approval before release.'}

---
${usable.length ? `
Supplied result to verify: ${usable.map(p=>q(p.shown)).join('; ')}. Confirm the baseline, timeframe and publication permission.

---
` : ''}
## Information Needed

Collect the customer account and its limits before deciding whether it supports a case study. Use these questions without assuming a successful outcome.

---

## Customer Interview Questions

### Part 1: The Challenge (5-7 minutes)

Ask these questions to understand their "before" state:

1. **"Take me back to before you started using ${product}. What was happening in your business?"**
   - Listen for: The original work, problems and anything that already worked

2. **"What specific problem were you trying to solve?"**
   - Listen for: Quantifiable issues (time, money, efficiency)

3. **"How was this problem affecting your team/customers/revenue?"**
   - Listen for: Business impact metrics

4. **"What had you tried before? What worked, did not work or remained unresolved?"**
   - Listen for: Competitor mentions, DIY attempts

5. **"What made you start looking for a solution when you did?"**
   - Listen for: Trigger event, urgency

---

### Part 2: The Solution (5-7 minutes)

Ask these questions about their journey to ${product}:

6. **"How did you first hear about ${product}?"**
   - Listen for: Channel attribution

7. **"What made you choose ${product} over alternatives?"**
   - Listen for: Key differentiators, decision criteria

8. **"Walk me through the ${w.rollout}. What was that like?"**
   - Listen for: ${capFirst(w.rollout)} experience, ${w.value}

9. **"When did you first have enough evidence to judge the change, and what did it show?"**
   - Listen for: Observations, uncertainty and the records behind the assessment

---

### Part 3: The Results (5-7 minutes)

Ask these questions to capture outcomes:

10. **"What changed or stayed the same after starting with ${product}?"**
    - Listen for: Metrics, before/after comparisons

11. **"What were the starting value, later value and period? Which records support them, or was the effect unmeasured?"**
    - Listen for: Comparable measures, source records and limits

12. **"How has this affected your team's day-to-day work?"**
    - Listen for: Benefits, costs, difficulties or unchanged work

13. **"What would you tell someone considering ${product}?"**
    - Listen for: Their own assessment, including who the product would not suit

---

### Bonus Questions for Rich Stories

14. **"Can you describe a specific occasion when ${product} helped, failed or made no difference?"**
    - Listen for: The actual sequence, outcome and evidence

15. **"What surprised you most about working with us?"**
    - Listen for: Unexpected benefits, costs or problems
${discoverySector(ctx, industry)}
---

## Interview record

Record the customer's answers and source references. Mark an unanswered item as unknown.

| Item | What to record |
| --- | --- |
| Customer | ${customerName} |
| Industry | ${industry || 'Not supplied; confirm with the customer'} |
| Interview | Date, interviewer and permission to record |
| Original work | Problem, impact, previous attempts and decision trigger |
| Approach | Selection criteria, what was put in place and the ${w.rollout} experience |
| Outcome | Starting and later values, period, source, unchanged or adverse results and limitations |
| Customer words | Exact wording with context; keep approval status beside each proposed excerpt |
| Publication | Approved wording, attribution, channel, date and the person granting permission |

---

## Interview Request Email Template

Subject: Share your experience with ${product}?

---

Hello,

I'm writing to ask about your experience.

I'm reaching out because I'd love to share how your team uses ${product} with others who might benefit.

Would you be open to a 20-minute call where I ask a few questions about your experience? Here's what it would involve:

- **Time:** 20-minute video call at your convenience
- **Topics:** Your work before, how you use ${product}, and what changed or stayed the same
- **Approval:** We will ask you to approve the exact wording, attribution and publication channel before any use
- **Choice:** You can decline or leave any question unanswered

Would a time next week work for a quick call?

Thanks,
Your account team

---

## Once You Have the Story

Once the evidence is checked, request a full case study with:
- **Customer problem:** The original work and any problem the customer confirms
- **Approach:** What was actually put in place
- **Observed outcomes:** Values, period, source and measurement limits, including no change or adverse results
- **Customer wording:** An exact quote only if the customer approves its wording and use

---

${SUGGESTION_FOOTER}
`;
}

function generateFromNotes(notes: string, customerName: string, industry: string, product: string, quote: string | undefined, given: { challenge?: string; solution?: string; results?: string }, ctx: Ctx): string {
  // Parse the interview notes to extract structure
  const keyPoints = sentencesOf(notes).filter((s) => s.length > 10).slice(0, 5).map((p) => clipEcho(p.replace(/[.!?]+$/, '')));

  // Look for challenge indicators
  const challengeMatches = sentencesOf(notes).flatMap(s => { const fr = frictionReading(s); return fr.state === 'negated' || fr.state === 'unclear' ? [] : fr.state === 'affirmed' ? [s] : fromIndicator(s, /(?:problem|struggle|challenge|issue|pain|before|difficult|hard|couldn't|wasn't|weren't)/i); });
  const challenge = given.challenge?.trim() || challengeMatches.slice(0, 2).join(' ') || '';

  // Look for solution indicators
  const solutionMatches = fromIndicator(notes, /(?:implemented|started using|switched to|chose|selected|adopted|began|onboard)/i);
  const solution = given.solution?.trim() || solutionMatches.slice(0, 2).join(' ') || '';

  // Look for results indicators
  // a figure starts at its first digit: "99.5%" is never read from its "5%"
  const resultIndicator = /(?<![\d.,])\d+(?:[.,]\d+)*%|\$\d+|(?<![\d.,])\d+x\b|reduced|increased|improved|saved|grew|achieved/i;
  const resultsMatches = fromIndicator(notes, new RegExp(`${resultIndicator.source}|${euroAmount.source}`, 'i'));
  const results = given.results?.trim() || resultsMatches.slice(0, 3).join('; ') || '';

  // Look for quotes
  const foundQuotes = quotedPassages(notes);
  const bestQuote = quote || foundQuotes[0]?.slice(1,-1) || '';

  const usedFromNotes = [!given.challenge?.trim() && challenge && 'the challenge', !given.solution?.trim() && solution && 'the solution', !given.results?.trim() && results && 'the results'].filter(Boolean) as string[];
  const notFound = [!challenge && 'the challenge', !solution && 'the solution', !results && 'the results'].filter(Boolean) as string[];

  return `# Case Study Draft (Parsed from Notes)
## ${customerName} + ${product}

**Note:** The facts you typed are kept as typed. ${usedFromNotes.length ? `${capFirst(usedFromNotes.join(' and '))} came from the interview notes, so review ${usedFromNotes.length === 1 ? 'it' : 'them'} and enhance with specific details. ` : ''}${notFound.length ? `The notes do not state ${notFound.join(' or ')}; the draft says so where it is missing.` : ''}

---

${generateFullCaseStudy(customerName, industry, challenge, solution, results, bestQuote, product, ctx)}

---

## Key Points Extracted from Notes

${keyPoints.map((p, i) => `${i + 1}. ${p}`).join('\n')}

---

## Items to Verify/Enhance

1. **Challenge section:** Add specific metrics (time wasted, money lost, etc.)
2. **Solution section:** Verify implementation timeline and process
3. **Results section:** Confirm exact percentages and timeframes
4. **Quote:** Get customer approval for the extracted quote
5. **Company description:** Add accurate ${customerName} company info

`;
}

// The sector's measures that the results do not mention: ask the customer for one of them.
function missingMeasures(v: Vertical, results: string): string[] {
  const lower = results.toLowerCase();
  return v.metrics.filter((m) => !m.toLowerCase().split(/\s+/).filter((w) => w.length >= 6).some((w) => lower.includes(w)));
}

function anonymisedCustomer(name: string): boolean {
  const n = name.trim();
  if (/\b(?:customers|clients|companies|teams|accounts|brands|users)\b/i.test(n)) return false;
  return /^(?:customer|client|company|account|partner)\s+(?:[A-Z]|\d{1,3})(?![\w])/i.test(n) || /^\[[^\]\n]{1,40}\]$/.test(n) || /\bname (?:pending|withheld|to follow|redacted)\b|\bpending (?:customer )?approval\b|\banonymi[sz]ed\b/i.test(n);
}

function bullets(items: ProofItem[]): string {
  return items.map((p) => `- ${endSentence(capFirst(p.shown))}`).join('\n');
}

function generateFullCaseStudy(
  customerName: string,
  industry: string,
  challenge: string,
  solution: string,
  results: string,
  quote: string | undefined,
  product: string,
  ctx: Ctx,
  extra?: { notes: string; locked?: boolean },
  approvedResult?: ApprovedResult
): string {
  const v = ctx.v;
  const w = startWords(ctx.model);
  // 13 Nov 2026 red team (critical): one anonymised customer ("Customer A (a 3PL, name pending approval)", "Client X", "[Customer]")
  // is one named customer for the story: its results are its own, and the anonymised label is kept as given.
  const generic = isGenericName(customerName) && !anonymisedCustomer(customerName);
  const items = results.trim() && results !== 'not supplied' ? caseResultItems(results, !!extra?.locked) : [];
  const grp = (k: ProofKind[]) => items.filter((i) => k.includes(i.kind));
  const adverse=grp(['adverse']);
  if(adverse.length)return `# Case Study: ${customerName}

## Publication held: adverse customer result

The supplied result does not support a success story. Keep this as an internal account review; do not publish promotional copy or ask the customer to endorse a benefit that the facts do not show.

### Supplied result

${approvedResult?.text ?? bullets(items)}

${quote ? `### Supplied quote, held from publication

${q(quote)}

` : ''}Confirm the starting figure, the final figure and the period with the customer. Ask the account owner to investigate the decline or refund request and agree the next action. Any later story needs the customer's written approval and a result that supports its claims.
`;
  const outcomes = grp(['result']);
  const quotes = grp(['quote']);
  const titles = grp(['title']);
  const claims = grp(['scale', 'claim']);
  const recognition = grp(['recognition']);
  const missing = grp(['missing', 'unclear']);
  // the lead result: a result with a figure, else a customer quote, else a story title that states an outcome
  const lead = outcomes.find((i) => i.figure) || quotes.find((i) => i.figure) || titles.find((i) => i.figure) || outcomes[0] || quotes[0] || titles[0];
  const hasCustomerOutcome = !!(approvedResult || lead);
  // Run 42B round S: whether the results carry a figure is read from the customer's own results and quotes (a figure written in words,
  // "from a week to a day", counts), never from a company-wide count or an award year, so the notes do not contradict The Results.
  const WORD_FIGURE = /\bfrom (?:one|two|three|four|five|six|seven|eight|nine|ten) to (?:one|two|three|four|five|six|seven|eight|nine|ten) (?:seconds?|minutes?|hours?|days?|weeks?|months?|percent|accounts?|cases?)\b|\bfrom (?:a|an|one|two|three|four|five|six|seven|eight|nine|ten|several)\s+\w+\s+to (?:a|an|one|two|three|four|five|six|seven|eight|nine|ten|minutes|hours|days|seconds)\b|\b(?:half|double|twice|tripled|doubled|halved)\b/i;
  const customerItems = [...outcomes, ...quotes, ...titles];
  const figureState: 'figure' | 'none' | 'no-customer' = approvedResult ? (approvedResult.hasFigure ? 'figure' : 'none') : !items.length ? (/\d/.test(results) || WORD_FIGURE.test(results) ? 'figure' : 'none') : !customerItems.length ? 'no-customer' : customerItems.some((i) => i.figure || /\d/.test(i.text) || WORD_FIGURE.test(i.text)) ? 'figure' : 'none';
  const challengeText = challenge && challenge !== 'not supplied' ? fixNumbers(challenge.trim()) : '';
  const solutionText = solution && solution !== 'not supplied' ? fixNumbers(solution.trim()) : '';
  const industryText = industry || '';
  const sectorName = v ? v.name : '';
  const askMetrics = v ? proseJoin(v.metrics.slice(0, 3)) : 'one measure the customer tracks';
  const notUsed = extra?.notes ? `
## Inputs Not Used

- **interview notes was not used** for this draft because you gave the challenge, the solution and the results directly. ${(quotedPassages(extra.notes).length ? `The notes hold ${quotedPassages(extra.notes).length} quoted line(s): ${quotedPassages(extra.notes).slice(0, 2).join(' ')}. Use one as the customer quote.` : 'The notes hold no quoted line; ask the customer for one.')}

---
` : '';

  // what the draft is built from, so nothing given goes unused without being said
  const built = [
    `challenge: ${challengeText ? 'given' : 'not found'}`,
    `solution: ${solutionText ? 'given' : 'not found'}`,
    `results: ${approvedResult ? 'given' : items.length ? `${items.length} ${plural(items.length, 'item')}${items.length > 1 ? ` (${[outcomes.length && `${outcomes.length} ${plural(outcomes.length, 'outcome')}`, quotes.length && `${quotes.length} ${plural(quotes.length, 'quote')}`, titles.length && `${titles.length} story ${plural(titles.length, 'title')}`, claims.length && `${claims.length} company-wide ${plural(claims.length, 'claim')}`, recognition.length && `${recognition.length} ${plural(recognition.length, 'recognition item')}`, missing.length && `${missing.length} evidence ${plural(missing.length, 'limit')}`].filter(Boolean).join(', ')})` : ''}` : 'not found'}`,
    `customer quote: ${quote ? 'given' : quotes.length ? 'taken from the results' : 'not given'}`,
    `industry: ${industryText ? 'given' : 'not given'}`
  ].join('; ');

  // An unnamed customer with results from several sources has no single story yet: the headline is about what customers report, and
  // no one company's result is shown as the story's own.
  const label = generic ? (() => { let x = customerName; for (let i = 0; i < 4; i++) x = x.replace(/\s*\([^()]*\)/g, ''); return x.replace(/\)+/g, '').replace(/^contact at /i, '').trim(); })() : customerName;
  const anonymousSingle = /^(?:anonymous\b|an? unnamed\b|confidential\b)/i.test(customerName) && !/\b(?:customers|companies|clients|teams|accounts)\b/i.test(customerName) && customerItems.length === 1;
  const manySources = !approvedResult && generic && !anonymousSingle && (outcomes.length + quotes.length + titles.length) >= 1;
  const permissionDenied = /\b(?:permission|approval|consent)\b[^.;]{0,70}\b(?:not|never|unknown|pending|absent|declined|withdrawn|revoked)\b|\b(?:no|without)\b[^.;]{0,35}\b(?:permission|approval|consent)\b/i.test(results);
  const headline = manySources ? `${product}${industryText ? ` in ${industryText}` : ''}: what customers report` : lead ? capFirst(lead.text.replace(/^customer (?:quote|words):\s*/i, '')) : `${label} and ${product}`;
  const headlineOk = (lead && headline.length <= 160) || manySources;
  const reported = (outcomes.length ? outcomes : quotes.length ? quotes : titles).slice(0, 2);

  const genericNote = manySources && items.length > 1 ? `
> **Whose results these are.** customer name is ${q(customerName)}, which does not name a company, and the results name their own sources. A case study tells one customer's story, so each result below stays with the company or source that reported it, and none is presented as this customer's own. To write the single story, pick one customer from the list and run this tool again with that name and only its results.
` : '';

  const outcomeBlocks: string[] = [];
  if (missing.length) outcomeBlocks.push(`**Evidence still to gather.** These items supply no customer outcome.\n\n${bullets(missing)}`);
  if (outcomes.length) outcomeBlocks.push(`**Outcomes**\n\n${bullets(outcomes)}`);
  if (quotes.length) outcomeBlocks.push(`**Customer quotes in your results**\n\n${bullets(quotes)}`);
  if (titles.length) outcomeBlocks.push(`**Customer stories known by their title only.** The title states an outcome. Read the story and take its detail before you print it as a result.\n\n${bullets(titles)}`);
  if (claims.length) outcomeBlocks.push(`**Company-wide claims, kept out of the outcomes.** These describe the vendor, not one customer. Use them in a "who uses ${product}" line, not as this story's result.\n\n${bullets(claims)}`);
  if (recognition.length) outcomeBlocks.push(`**Recognition, kept out of the outcomes.** A ranking or an award is not something the customer achieved. Use it as a "Recognised by" line beside the story.\n\n${bullets(recognition)}`);

  const noOutcome = !hasCustomerOutcome ? `
**No customer outcome was given.** The supplied items do not establish a customer result to build this story on yet. Ask the customer for ${v ? askMetrics : 'one measure it tracks'}: the value before, the value after and the period. ${v ? `A strong proof point here: ${v.proofShape}` : ''}
` : '';

  const cta = `Before changing your process, record the starting point for ${product} in one comparable case. Agree the measure and review period with the person who owns the work, then compare the result before extending the change.`;

  const pullable = quotes.filter((x) => /customer quote/i.test(x.label) && /\b(?:we|our|us|my|I)\b/.test(x.text.replace(/^[^:]{0,60}:\s*/, '')));
  const pull = quote
    ? `> "${quote.replace(/^"|"$/g, '')}"\n>\n> ${customerName}`
    : pullable.length
      ? `No customer quote was given. A quote in your results can serve as the pull quote once the customer has approved it:\n\n${bullets(pullable.slice(0, 2))}`
      : quotes.length
        ? `No customer quote was given, so the quotes listed under The Results stay with the people who said them. Use one as the pull quote only in a story about that speaker's company, once they approve it:

${bullets(quotes.slice(0, 2))}`
      : `No customer quote was given. Ask for one line the customer would say aloud about what changed${v ? ` in ${v.metrics[0]}` : ''}, and get written approval before you print it.`;

  // Run 42B round S2: the story itself, as prose in the case study shape (situation, challenge, approach, result, quote), from the
  // inputs only. An unnamed customer gets its situation, challenge and approach; results that name another company stay with that
  // company, said as what other customers report. What is missing is said in plain words (at most three slots).
  const story = (() => {
    const subj = (generic ? label.replace(/^(?:An?|The)\s+/, (m) => m.toLowerCase()) : customerName).replace(/^(an?) (?=\S)/i, (m, art: string, off: number, str: string) => (/^[aeiou]/i.test(str.slice(m.length)) ? (art[0] === 'A' ? 'An ' : 'an ') : (art[0] === 'A' ? 'A ' : 'a ')));
    const Subj = capFirst(subj);
    const strip = (t: string) => t.replace(/[.\s]+$/, '');
    const paras: string[] = [];
    const slots: string[] = [];
    const ms = v ? v.metrics.slice(0, 2) : [];
    // Host review 28 Oct 2026: the story states only what was typed. What is usual in a sector is a general note, said as one and named
    // by the sector it comes from (the sector notes come from your_sector, which can differ from the customer's industry).
    paras.push(`**The situation.** ${industryText ? `${Subj} is in the ${industryText} segment.` : `The customer is ${subj}. Its industry was not supplied; confirm it before publication.`}${ms.length ? ` (General note for ${sectorName}, not from your inputs: ${SOLO_WORDS.test(industryText || '') ? 'the work is usually judged on' : 'teams are usually judged on'} ${proseJoin(ms)}.)` : ''}`);
    if (challengeText) paras.push(`**The challenge.** Before ${product}, the team was dealing with this, in your words: ${lowerFirstIfCommon(strip(challengeText))}.`);
    else slots.push(`what ${subj} was dealing with before ${product}, in the customer's own words`);
    // a long list of features is not a paragraph of the story: the story keeps its first clauses, whole, and the full text stays under The Solution
    const brief = (s: string): string => (s.split(/\s+/).length > 26 ? shortenClauses(s, 220) : s);
    if (solutionText) paras.push(`**The approach.** ${solutionText.startsWith(product) || /^(?:\S+\s+){0,3}\w+ed\b/.test(solutionText) ? `The team brought in ${product}. ${endSentence(capFirst(brief(strip(solutionText))))}` : `The team put ${product} in place: ${lowerFirstIfCommon(brief(strip(solutionText)))}.`}`);
    const quoteOf = (p: ProofItem) => { const m = /^([^:"“]{3,120}):\s+(.+)$/.exec(p.text); return m ? { who: m[1].trim(), words: strip(m[2]).replace(/^["“]|["”]$/g, '') } : { who: '', words: strip(p.text) }; };
    if (approvedResult) {
      paras.push(`**The result.** ${approvedResult.sentence}`);
    } else if (!manySources && (outcomes.length || titles.length)) {
      // Host review 29 Oct 2026: every supplied outcome is in the story (up to 6, then a pointer to the rest); story titles only fill up to 3
      const shownOutcomes = outcomes.slice(0, 6);
      const res = [...shownOutcomes, ...titles.slice(0, Math.max(0, 3 - shownOutcomes.length))].map((r) => `${strip(r.text)}${r.label ? ` (${r.label})` : ''}`);
      const moreOutcomes = outcomes.length - shownOutcomes.length;
      paras.push(`**The result.** ${res.map((r) => endSentence(capFirst(r))).join(' ')}${moreOutcomes ? ` ${moreOutcomes} more ${plural(moreOutcomes, 'result')} ${moreOutcomes === 1 ? 'is' : 'are'} listed under Outcomes below.` : ''}`);
    } else if (manySources) {
      const others = [...outcomes, ...quotes, ...titles].slice(0, 3).map((r) => { const qp = quoteOf(r); return r.kind === 'quote' && qp.who ? `${qp.who} puts it this way: "${qp.words}."` : endSentence(capFirst(`${strip(r.text)}${r.label ? ` (${r.label})` : ''}`)); });
      paras.push(`**The result.** ${Subj}'s own figures are not given yet, so this draft does not claim any. The supplied records below need their source and customer attribution confirmed. ${others.join(' ')}`);
      slots.push(`${subj}'s own result: one measure${ms.length ? ` such as ${ms[0]}` : ''}, its value before and after, and the period`);
    } else slots.push(`the result: one measure${ms.length ? ` such as ${ms[0]}` : ''}, its value before and after, and the period`);
    const own = quote ? quote.replace(/^"|"$/g, '') : '';
    if (own) paras.push(`**In their words.** "${strip(own)}." That is how ${subj} sums it up.`);
    else if (!manySources && quotes.length) { const qp = quoteOf(quotes[0]); paras.push(`**In their words.** ${qp.who ? `${qp.who} sums it up` : 'The customer sums it up'}: "${qp.words}."`); }
    else slots.push(`one line ${subj} would say aloud about what changed, approved in writing`);
    const add = slots.slice(0, 3);
    return `## The Story (draft)\n\n${paras.join('\n\n')}${add.length ? `\n\n**To add before this is published:** ${add.map((s, i) => `(${i + 1}) ${s}`).join('; ')}.` : ''}\n\n*The sections below hold the detail behind each part of the story and the questions that finish it.*`;
  })();

  return `# Case Study: ${customerName}

## ${approvedResult ? approvedResult.headline || `Customer results with ${product}` : headlineOk ? headline : `${label} and ${product}`}

${ctx.line}

*Built from: ${built}.*
${permissionDenied ? '\nUse not approved. The supplied permission statement does not authorise publication. Keep this draft internal until the customer approves the wording, attribution and channels.\n' : ''}
---

${story}

---

### About ${customerName}

| Detail | Supplied information |
|---|---|
| **Customer** | ${customerName} |
| **Industry** | ${industryText || 'not given (add customer industry)'} |
| **Product** | ${product} |
| **Lead result** | ${approvedResult ? 'see The Results' : manySources ? 'none for one customer: see The Results' : lead ? endSentence(lead.shown) : 'none given'} |
${genericNote}
---

## The Challenge

What the team was dealing with: ${challengeText ? challengeText : 'not found. Ask the customer what was happening before they started.'}

**Before publication, the account owner should confirm with the customer:**
- What the problem cost them, with the starting value of ${v ? `one of: ${askMetrics}` : askMetrics}.
${v ? `- Interview question in the sector's language: "${v.discovery[0]}"` : '- What had they tried before, and why did it not work?'}

---

## The Solution

What was put in place: ${solutionText ? solutionText : 'not found. Ask what was set up, by whom and in what order.'}

**Before publication, the account owner should verify:**
- Why ${customerName} chose ${product}${v?.objections[0] ? `, and which alternative it weighed (a common reaction in ${sectorName}: "${v.objections[0].objection}")` : ''}.
- How the ${w.rollout} went, and how long it took to ${w.reach}. Use only a duration the customer confirms.
${v ? `- Words to use as the customer says them: ${v.vocabulary.slice(0, 5).join(', ')}.` : ''}

---

## The Results

${approvedResult?.text ?? (items.length ? outcomeBlocks.join('\n\n') : 'No results were given.')}
${noOutcome}
**Before publication, the evidence owner should check each figure:** record the value before, the value after and the measurement period. ${v ? `A strong proof point here: ${v.proofShape}` : ''}${hasCustomerOutcome && v && missingMeasures(v, results).length < v.metrics.length ? ` Measures of this sector that the results do not yet show: ${proseJoin(missingMeasures(v, results).slice(0, 4))}. Add one if the customer tracks it.` : ''}

---

## In Their Words

${pull}

---

## Where This Goes Next

${cta}

---
${v ? sectorBlock(v, results, figureState) : ''}${notUsed}
## Distribution Formats

${permissionDenied ? 'Distribution held. Obtain written approval for the exact wording, attribution and intended channels before drafting public versions.' : approvedResult ? 'Use the result wording and source above in the channels the customer approved.' : manySources ? `### Until one customer is chosen
Use each result with its own source, never as one customer's story:
${reported.map((r) => `- ${endSentence(capFirst(clipEcho(r.shown, 260)))}`).join('\n')}
${reported.length ? '' : '- No result was given.'}
Read the full story: add the link when the case study is published.
` : lead ? `### One-line version (testimonial pages)
${lead.text.replace(/[.!?]+$/, '')} (${product}).

### Social media version
${endSentence(lead.shown)}

Product: ${product}.
${quote ? `\n> "${(quote.length <= 160 ? quote : firstSentence(quote) + '.').replace(/^"|"$/g, '')}"\n` : ''}
Read the full story: add the link when the case study is published.

### Email snippet
Quick success story: ${headline.replace(/[.!?]+$/, '')}. Add the link to the full story when it is published.
` : `No distribution copy is written: there is no customer outcome to put in it yet. Collect one result (see The Results) and run this tool again.
`}
---

## Check Before You Publish

- The customer has approved the story, every figure and the quote in writing.
- Every figure comes from the customer or a page you can cite; page claims stay labelled as the vendor's own claims.
- Nothing in the recognition or company-wide claims is shown as this customer's result.

`;
}

function sectorBlock(v: Vertical, results: string, figureState: 'figure' | 'none' | 'no-customer' = /\d/.test(results) ? 'figure' : 'none'): string {
  const hasNumber = figureState === 'figure';
  return `
## Sector Notes: ${capFirst(v.name)}

- **A strong proof point here:** ${v.proofShape}
- **What readers in this sector measure:** ${v.metrics.join(', ')}.
- **Terms this sector's buyers use:** ${v.vocabulary.join(', ')}.
- **Your results:** ${figureState === 'no-customer' ? "none of them is this customer's own result yet, so there is no figure to lead with: ask the customer for the starting value, the end value and the timeframe of one measure." : hasNumber ? 'they carry a figure.' : 'they carry no figure. A case study without a number is easy to ignore: ask the customer for the starting value, the end value and the timeframe of one measure.'}

---
`;
}
