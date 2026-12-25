import { readSignal, illustrativeProof, clauses } from './text-signals.js';
import { lowerFirstIfCommon, cap, SUGGESTION_FOOTER, clipEcho } from './utils.js';
import { q, qs, clipWords, readContext, answerFor, objectionKind, proofFor, sectorNotes, startWords, type ObjectionKind, type Vertical } from './sector.ts';
import { splitList, splitObjections, parseProof, productParts, fixNumbers, endSentence, capFirst, proseJoin, roleOf, shortenClauses, KIND_NOTE, RECOGNITION, missingEvidence, type ProofItem } from './draft.ts';

// Text only (run 8): an input phrase used as a whole sentence inside a script ends with a full stop.
function asSentence(text: string | undefined): string {
  if (!text) return '';
  const t = text.trim();
  return /[.!?]$/.test(t) ? t : `${t}.`;
}
// Text only (run 8, run 9): an input phrase placed mid-sentence starts in lower case only when its first word is a
// common word; names and acronyms keep their capitals ("Salesforce data you can trust" stays as typed).
function midSentence(text: string): string {
  return lowerFirstIfCommon(text);
}

const KIND_LABEL: Record<ObjectionKind, string> = {
  price: 'a price objection', existing: 'an objection about a tool or provider they already have', adoption: 'an adoption objection (will people use it)',
  implementation: 'a setup and switching objection', security: 'a security, compliance or risk objection', bundle: 'an objection about buying one bundle instead',
  timing: 'a timing objection', accuracy: 'an accuracy and trust objection', proof: 'a request for proof', other: 'an objection that needs a question first'
};
// The proof that would settle an objection of this kind, said when none of the proof points given answers it.
const PROOF_THAT_WOULD: Record<ObjectionKind, string> = {
  price: 'a cost or a saving, in a similar customer\'s own figures',
  existing: 'a customer that kept the existing tool alongside, or replaced it, and what changed',
  adoption: 'a usage or adoption figure from a similar customer, with the period',
  implementation: 'a customer\'s real time to go live, with the date it started and the date it was live',
  security: 'the certification, audit report or control that meets the requirement, and a customer review that passed',
  bundle: 'a customer that chose this over the bundle, and why',
  timing: 'a customer that started small, with the date it started and what it showed by when',
  accuracy: 'a result on the buyer\'s own data, or an evaluation a customer ran, with a person approving the risky steps',
  proof: 'a reference call, a case study or a pilot you can really offer',
  other: 'a result from a similar customer, stated with its figure and period'
};

const GENERIC = new Set(['platform', 'management', 'system', 'systems', 'solution', 'solutions', 'services', 'service', 'software', 'business', 'digital', 'enterprise', 'enterprises', 'tools', 'based', 'using', 'across', 'their', 'which', 'where', 'these', 'those', 'about', 'customer', 'customers', 'companies', 'company', 'teams', 'product', 'would', 'should', 'could', 'other', 'there', 'support', 'trade', 'types']);
const stem = (w: string) => w.replace(/(?:ing|ed|es|s)$/, '');
const SHORT_STOP = new Set(['that', 'with', 'from', 'have', 'this', 'what', 'does', 'they', 'your', 'will', 'take', 'long', 'time', 'when', 'than', 'then', 'them', 'each', 'into', 'over', 'such', 'only', 'also', 'more', 'most', 'much', 'many', 'very', 'been', 'were', 'whom', 'whose', 'work', 'works', 'help', 'helps', 'just', 'like', 'make', 'made', 'need', 'needs', 'want', 'wants', 'real', 'full', 'ever', 'both', 'same', 'some', 'tool', 'ours', 'used', 'uses', 'user']);
// Groups of words that mean the same thing in an objection and in a value proposition ("without a mobile network" and "works offline").
const SYNONYMS: [string, RegExp][] = [
  ['#offline', /offline|without (?:a )?(?:mobile )?network|no network|network coverage|syncs? when connected|remote areas?|low connectivity/i],
  ['#trade', /types? of trade|trade types?|general trade|modern trade|rural|van sales|hybrid sales/i],
  ['#integration', /integrat|\berp\b|\bdms\b|\bapi\b|plugs? into|connects? to|\bsync/i],
  ['#setup', /set ?up|implement|go[- ]live|live in|onboard|how long|few days|few weeks|in weeks/i],
  ['#security', /secur|complian|certif|iso ?\d|soc ?\d|pci|cert-in|audit|privacy|encrypt/i],
  ['#price', /\bpric|\bcost|cheap|budget|expensive/i],
  ['#uptime', /uptime|availab|\bsla\b|outage/i],
  ['#onesystem', /one (?:platform|system|login|network|place|view)|single (?:platform|system|codebase|view|source)|unified|all[- ]in[- ]one|multi-tenant|cloud-based|every property|all properties|across (?:sites|properties|teams)/i]
];
// A line about the company itself (its size, revenue, ranking, group or customer count), not a value it offers.
const COMPANY_FACT = /\b(?:revenues?|turnover|ebit(?:da)?|profits?|market cap\w*|valuation|valued at|employees|headcount|ranked|ranking|strongest (?:\w+ ){0,3}brand|brand finance|a member of|part of the .{0,40}group|founded in|since \d{4}|\d[\d,.]*\+?\s*(?:million|billion|crore|lakh)?\s*(?:customers|users|companies|clients|countries|employees))\b/i;
export const isCompanyFact =(p: string): boolean => COMPANY_FACT.test(p) || RECOGNITION.test(p);
function wordSet(s0: string): Set<string> {
  const s = s0.replace(/\([^)]*\)/g, ' ');
  const out = new Set((s.toLowerCase().match(/[a-z0-9]{4,}/g) || []).filter((w) => !GENERIC.has(w) && !SHORT_STOP.has(w)).map(stem));
  for (const [tag, re] of SYNONYMS) if (re.test(s)) out.add(tag);
  return out;
}
// The candidates that share at least one distinctive word, or one meaning, with the objection, best first.
function relevant(objection: string, candidates: string[]): string[] {
  const a = wordSet(objection);
  return candidates
    .map((c) => ({ c, n: [...wordSet(c)].reduce((t, w) => t + (a.has(w) ? (w.startsWith('#') ? 2 : 1) : 0), 0) }))
    .filter((x) => x.n > 0)
    .sort((x, y) => y.n - x.n)
    .map((x) => x.c);
}

// A reported service level can support a pitch without a baseline. Keep the
// reporter and observation period attached, even in a list of proof points.
const OBSERVATION_PERIOD = /\b(?:over|during|for|across|in)\s+(?:\d+[- ]+(?:hours?|days?|weeks?|months?|years?)|(?:a|an|the) \d+[- ]+(?:hour|day|week|month|year) window)\b/i;
const LEVEL_REPORTER = /\b(?:(?:operator|customer|client|team|auditor|vendor|provider|independent lab(?:oratory)?)[- ](?:reported|measured)|(?:reported|measured) by (?:(?:the|an?) )?(?:operator|customer|client|team|auditor|vendor|provider|independent lab(?:oratory)?))\b/i;
function reportedLevel(line: string): ProofItem | undefined {
  const text = line.trim().replace(/\.$/, '');
  if (!/\b(?:pilot|trial|cohort)\b/i.test(text) ||
      !/\b(?:uptime|availability|reliability|success rate|completion rate)\b/i.test(text) ||
      !OBSERVATION_PERIOD.test(text) || !LEVEL_REPORTER.test(text)) return;
  const rate = /(?<![-\d.])\b\d+(?:\.\d+)?\s*%/g;
  const values = text.match(rate);
  if (values?.length !== 1 || parseFloat(values[0]) > 100 || readSignal(text, rate).state !== 'affirmed' ||
      illustrativeProof(text).state === 'affirmed' ||
      /\b(?:not|never|no|unverified|would|could|might|will|should|aim|target|expect(?:ed)?|forecast|promise|projected|guaranteed|sla|withdrawn|retracted|disputed|invalid)\b/i.test(text)) return;
  const [item] = parseProof(text);
  if (item?.kind !== 'unclear') return;
  return { ...item, text, kind: 'result', figure: true, shown: 'Reported level (no comparison): ' + text };
}

// Preserve one observed comparison with its period and limits instead of
// splitting its scope at a comma. Direction is evaluated only for known measures.
function salesProofItems(raw: string): ProofItem[] {
  if (!raw) return [];
  // Check the complete clause before any comma can detach a reporter or
  // withdrawal. Keep the existing list parser for all other proof.
  const lines = raw.split(/[;\n]/);
  const levels = lines.map(reportedLevel);
  if (levels.some(Boolean)) return lines.flatMap((line, i) => levels[i] ?? parseProof(line));
  const items = parseProof(raw);
  if (/[;\n]/.test(raw) || !/\b(?:pilot|customer|client|team|cohort)\b/i.test(raw)) return items;
  const count = '(?:\\d+(?:\\.\\d+)?|zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)';
  const fromTo = new RegExp('\\bfrom\\s+('+count+')(?:\\s+(?:seconds?|minutes?|hours?|days?|weeks?|cases?|errors?|tickets?))?\\s+to\\s+('+count+')\\b','i');
  const instead = new RegExp('\\b(?:recorded|took|measured)\\s+('+count+')([^.!?;]{1,140})\\binstead of\\s+('+count+')\\b','i');
  const comparison = fromTo.test(raw) ? fromTo : instead;
  const match = raw.match(comparison);
  if (!match) return items;
  const text = fixNumbers(raw.trim()).replace(/[.\s]+$/,'');
  const claim = raw.split(/[.!?](?:\s|$)/)[0];
  if (missingEvidence(raw) || illustrativeProof(raw).state === 'affirmed' || readSignal(raw,comparison).state !== 'affirmed' || /\b(?:did not|didn't|never|would|could|might|will|should|aim|target|expect|forecast|promise|hypothetical|illustrative)\b/i.test(claim))
    return [{text,shown:text,label:'',kind:missingEvidence(raw)?'missing':'unclear',figure:false}];
  const words = ['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'];
  const number = (v:string) => words.includes(v.toLowerCase()) ? words.indexOf(v.toLowerCase()) : Number(v);
  const before = number(comparison === fromTo ? match[1] : match[3]);
  const after = number(comparison === fromTo ? match[2] : match[1]);
  const lowerIsBetter = /\b(?:time spent|handling time|completion time|cycle time|minutes?|hours?|delays?|errors?|failures?|costs?|exceptions|escalations|unresolved tickets)\b/i.test(claim);
  const higherIsBetter = /\b(?:revenue|sales|retention|collections|conversion rate|uptime)\b/i.test(claim);
  const adverse = lowerIsBetter && after > before || !lowerIsBetter && higherIsBetter && after < before;
  return [{text,shown:text,label:'',kind:adverse?'adverse':'result',figure:true}];
}

export function generateSalesEnablement(args: {
  your_sector?: string;
  product: string;
  target_persona: string;
  proof_points: string;
  common_objections?: string;
  value_props?: string;
  competitor_objections?: string;
  price_context?: string;
  sales_stage?: string;
  business_model?: string;
}): string {
  // Run 19 (B15-L1): the heading and the Quick Reference table print the product and the persona as typed; every other mention uses the
  // product's short name. Run 20 (round 1b): "Name, a description: feature, feature" is read into the name and the features it lists.
  const productFull = fixNumbers(args.product.trim());
  const pp = productParts(productFull);
  const descriptionOnly = /^(?:workflow(?: support)?|software|service|platform|tool|system|support|solution)\s+(?:for|to)\b/i.test(productFull);
  const product = descriptionOnly ? 'the proposed workflow' : pp.name;
  const persona = args.target_persona.trim();
  const { role, field } = roleOf(persona);
  const roleShown = role || persona;
  const items: ProofItem[] = salesProofItems(args.proof_points);
  // Customer results, quotes and the vendor's own claims can answer an objection; recognition and company-wide counts are credibility only.
  const usable = items.filter((i) => ['result','quote','claim'].includes(i.kind));
  const customerResults = usable.filter(i=>i.kind==='result'||i.kind==='quote');
  const held = items.filter(i=>['adverse','unclear','missing','title'].includes(i.kind));
  const credibility = items.filter((i) => i.kind==='recognition'||i.kind==='scale');
  const usableTexts = usable.map((i) => clipEcho(i.shown, 300));
  const priceContext = args.price_context || '';
  // Run 12 (R12-20): a default is shown as assumed.
  const priceShown = args.price_context || 'Price position unknown';
  const stage = args.sales_stage || 'demo';
  // Run 19 (D80, problems 4 and 8): the sector and the business model are read from every text the user gave.
  const ctx = readContext(args.business_model, { seller: [args.product, args.value_props], context: [args.proof_points, args.common_objections, args.competitor_objections, args.price_context], role: [args.target_persona] }, args.your_sector);
  const v = ctx.v;
  const w = startWords(ctx.model);
  const walk = ctx.model === 'services' || ctx.model === 'connectivity' || ctx.model === 'investment' ? 'walkthrough' : 'demo';

  // HANDLE optional objections: the sector's own objections when none were given and the sector is known; never generic invented ones.
  let objections: string[];
  let objectionsNote = '';
  if (args.common_objections) {
    objections = splitObjections(args.common_objections);
  } else if (v) {
    objections = v.objections.map((o) => o.objection);
    objectionsNote = args.competitor_objections
      ? `\n**NOTE:** You gave one or more objections under competitor objections (answered under Competitive Responses). We have added handlers for the objections ${v.name} sector guidance suggests checking with buyers; replace them with the ones you hear.\n`
      : `\n**NOTE:** You didn't provide objections. We've generated handlers for the objections ${v.name} sector guidance suggests checking with buyers. Update these with real objections you hear from prospects.\n`;
  } else {
    objections = [];
    objectionsNote = `\n**NOTE:** You didn't provide objections and no sector could be read from your inputs, so no objection handlers are written (a generic list would be invented). Add common objections, or name the industry, to get them.\n`;
  }

  const allValueProps = args.value_props ? splitList(args.value_props).map((p) => clipEcho(p)) : [];
  // Run 42B: a company size figure, revenue, membership or ranking says who the seller is, not what it offers the buyer: it is never "the help offered"
  const valueProps = allValueProps.filter((p) => !isCompanyFact(p));
  const competitorObjections = args.competitor_objections ? splitObjections(args.competitor_objections) : [];

  // Generate objection handlers: each objection is read on its own, answered with the sector's pattern and the proof point that fits it.
  const usedProof = new Set<string>();
  const usedValue = new Set<string>();
  const strongestItem = usable.find((i) => i.figure) || usable.find((i) => i.kind === 'result') || usable[0];
  const strongestText = strongestItem ? clipEcho(strongestItem.shown, 300) : '';
  // Run 42B round S3: the strongest proof is named once, under the first objection that no proof answers, not repeated under every one
  let strongestNamed = false;
  const objectionHandlers = objections.map((obj) => {
    const h = generateObjectionHandler(obj, valueProps, usableTexts, pp.facts, priceContext, v, usedProof, usedValue, descriptionOnly ? '' : pp.name, roleShown, strongestNamed ? '' : strongestText, [productFull, args.value_props || ''].join('\n'));
    if (strongestText && h.proof.includes(strongestText)) strongestNamed = true;
    return h;
  });
  const competitorHandlers = competitorObjections.map((obj, i) => generateCompetitorHandler(obj, usableTexts, pp.facts, v, i));

  // A value proposition with the proof that bears on it (by shared words, then by kind) and the sector measure it ties to.
  // A ranking claim ("#1", "number one", "ranked first") from a page is a claim, not proof: it goes after the points that are not rankings and says so.
  const RANKING = /(?<![\w&])#\s?1\b|\bno\.? ?1\b|\bnumber (?:one|1)\b|\bfirst and only\b|\branked\b|\bbest[- ]in[- ]class\b/i;
  const orderedProps = [...allValueProps.filter((p) => !RANKING.test(p)), ...allValueProps.filter((p) => RANKING.test(p))];
  const strongest = usable.find((i) => i.figure) || usable.find((i) => i.kind === 'result') || usable[0];
  // Run 42B round S2: a proof point is matched to a value proposition by the words of what it says (the speaker's name and title are not
  // matched), a proof point already matched to another value proposition comes second, and a value proposition that no proof point
  // speaks to says so plainly: unrelated proof is never borrowed for it.
  const proofBody = (t: string) => t.replace(/^[^:"“]{3,120}:\s+/, '');
  const vpUsed = new Set<string>();
  let noMatch = 0;
  const valueRows = orderedProps.map((vp) => {
    const ranking = RANKING.test(vp);
    const vw = wordSet(vp);
    const scored = isCompanyFact(vp) || ranking ? [] : usableTexts.map((t) => ({ t, n: [...wordSet(proofBody(t))].filter((x) => vw.has(x) && !/^(?:minut|hour|day|week|month|year|percen|time)/.test(x)).length })).filter((x) => x.n > 0).sort((x, y) => (y.n - x.n) || (Number(vpUsed.has(x.t)) - Number(vpUsed.has(y.t))));
    const fresh = scored.find((x) => !vpUsed.has(x.t) && x.n === scored[0].n) || scored[0];
    const near = fresh ? fresh.t : undefined;
    if (near) vpUsed.add(near);
    const proof = near || (ranking ? 'a ranking claim from a page is not proof: cite who ranked it and when before you say it' : strongest ? (noMatch++ === 0 ? "none of your proof points speaks to this one, so none is borrowed for it; add a customer result that does (the figure, the period and the customer's approval) before you lead with it" : 'none of your proof points speaks to this one either') : undefined);
    const metric = v ? v.metrics.find((m) => [...wordSet(m)].some((x) => wordSet(vp).has(x))) : undefined;
    const obj = v ? v.objections.find((o) => relevant(vp, [o.objection]).length > 0) : undefined;
    const why = metric ? `it ties to ${metric}, a measure ${v!.name} buyers track` : obj ? `it answers an objection this sector raises: "${obj.objection}"` : '';
    return { vp, proof, why };
  });
  const lead = usable.filter((i) => i.figure).slice(0, 3);

  let output = `# Sales Enablement Kit
## ${productFull} | ${persona}
${objectionsNote}
${ctx.line}

---

${held.length ? '**Proof held out of sales copy:** illustrative, unclear or adverse items remain in the source notes below; they are not customer success evidence.\n' : ''}
## Quick Reference Card

| Element | Detail |
|---------|--------|
| **Product** | ${productFull} |
| **Persona** | ${persona} |
| **Price Position** | ${priceShown} |
| **Sales Stage** | ${stage.replace(/_/g, ' ')}${args.sales_stage ? '' : ' (default)'} |${!args.value_props ? `
| **Note** | ${usable.length ? "No value props given: the pitch order below leads with your proof points" : "No usable value or proof supplied: confirm a supported benefit before building a pitch"} |` : ''}${!args.common_objections ? `
| **Note** | ${args.competitor_objections ? 'Your objection is under Competitive Responses; the handlers above add the usual ones for the sector' : 'Objections suggested: replace them with the ones you hear'} |` : ''}

---

## Value Propositions

### Pitch Order (Lead with Strongest)

${valueRows.length ? valueRows.map((r, i) => `
**${i + 1}. ${r.vp}**
${r.why ? `- *Why it matters to ${midSentence(roleShown)}${field ? ` in ${field}` : ''}:* ${r.why}\n` : ''}- *Proof:* ${r.proof || 'none of your proof points bears on this one'}
`).join('\n') : (lead.length ? lead : usable.slice(0, 3)).map((p, i) => `
**${i + 1}. ${endSentence(capFirst(clipEcho(p.shown, 300)))}**
- *Why it matters to ${midSentence(roleShown)}${field ? ` in ${field}` : ''}:* check the supplied measure, period and scope with the buyer; do not infer an effect on other sector measures
`).join('\n') || '\n*No usable value propositions or customer proof points were given, so there is no pitch order. Add value props or proof points.*\n'}

---
${v ? `\n${sectorNotes(v, 'all', ctx.model)}\n\n---\n` : ''}
## Pitch Script by Stage

### ${stage.charAt(0).toUpperCase() + stage.slice(1).replace(/_/g, ' ')} Stage

${generateStagePitch(stage, product, valueProps, roleShown, customerResults.map(i=>clipEcho(i.shown,300)), walk, v)}

---

## Objection Handlers

${objectionHandlers.length ? objectionHandlers.map((handler, i) => `
### Objection ${i + 1}: "${objections[i]}"

**What this is:** ${handler.label}

**Acknowledge:**
> ${handler.acknowledge}

**Reframe:**
> ${handler.reframe}

**Proof Point:**
> ${handler.proof}
${handler.facts ? `
**From your product description, the facts that bear on this (supplied statements to verify):**
> ${handler.facts}
` : ''}
**Your answer pattern (advice for you, not a line to read out):**
> ${handler.pattern}
${handler.bridge ? `
**Bridge to Value:**
> ${handler.bridge}
` : ''}
**Full Response Script:**
> "${handler.fullScript}"

---
`).join('\n') : '*No objection handlers: see the note at the top.*\n'}

## Competitive Responses

${competitorHandlers.length > 0 ? competitorHandlers.map((handler, i) => `
### Objection: "${competitorObjections[i]}"

**When You'll Hear This:**
${handler.whenHeard}

**Response:**
> ${handler.response}

**Trap Question:**
> "${handler.trapQuestion}"

**Proof:**
> ${handler.proof}

---
`).join('\n') : `
*No competitor-specific objections provided. Supply the buyer's actual comparison question to prepare a response.*
`}

## Price Justification

### Position: ${priceShown}

**Value Framework:**

| Value | Proof you can cite |
|-------|--------------------|
${valueRows.map((r) => `| ${r.vp} | ${r.proof || 'none of your proof points bears on this one'} |`).join('\n') || `| ${usable[0] ? clipEcho(usable[0].shown, 200) : 'No value proposition given'} | ${usable[0] ? 'the same item' : 'add value props'} |`}

**Investment:** ${args.price_context ? `${product} is positioned at ${priceShown}.` : 'Price position unknown. Supply the approved price position before using a pricing claim.'}

**ROI Conversation:**

${customerResults.length ? `"${customerResults.every(p => /\b(?:customers?|clients?)\b/i.test(p.text)) ? 'Let me share what customers have seen:' : 'Here is the supplied result, with its scope and limitations:'}

${customerResults.slice(0, 3).map((p) => `- ${clipEcho(p.shown, 300)}`).join('\n')}

Does this resemble your workflow? What is your current baseline, over what period, and what would a credible improvement be worth after the costs of a test and rollout?"\n\nDo not extrapolate the supplied result to this buyer. Calculate a buyer specific scenario only after its baseline, costs and assumptions are agreed.` : '*No supported customer outcome is available for an ROI claim. Keep illustrative, adverse and unverified items in the source notes; request the buyer baseline and costs before calculating a scenario.*'}

**If Price Pushback:**

"I understand budget is a consideration. What does this workflow cost today, and which part could realistically change? What costs or risks would an evaluation add? We can compare those figures with the approved price before deciding whether to proceed."

---

## Discovery Questions for ${midSentence(roleShown)}
${v ? `
### In the Language of ${cap(v.name)}
${v.discovery.map((d, i) => `${i + 1}. "${d}"`).join('\n')}
` : ''}
### Opening Questions
1. "Tell me how your team handles this today."
2. "What's working well? What's not?"
3. "How is this affecting the measures you are judged on${v ? `, such as ${v.metrics[0]}` : ''}?"

### Pain Discovery
4. "What happens if the current workflow stays as it is over your decision period?"
5. "What time or cost, if any, can you trace to this issue, and over what period?"
6. "Who else, if anyone, is affected, and what have they observed?"

### Solution Mapping
7. "What have you tried before? What happened?"
8. "What would success look like for you?"
9. "Which specific change would matter, and what evidence would show that it worked?"

### Qualification
10. "What's your timeline for making a decision?"
11. "Who else needs to be involved in this evaluation?${v ? ` (In ${v.name}: ${v.buyerRoles.slice(0, 3).join(', ')}.)` : ''}"
12. "What's your budget range for solving this?"

---

## Follow-Up Templates

### After Discovery Call

Subject: ${product} next steps

Hi,

Thank you for the conversation about ${product}.

Before proposing an evaluation, could you confirm the workflow you want to improve, what happens today and who owns the decision?

${valueProps[0] ? `One supplied capability to evaluate: ${asSentence(valueProps[0])} What would you need to observe to decide whether it fits your workflow?` : 'What would you need to observe to decide whether this is worth evaluating?'}

Please also flag any access, approval or operating constraints. We can then agree one bounded test, its success measure and a stop condition.

Who should join that discussion, and what time would suit them?

Thank you.

---

### After ${cap(walk)}

Subject: ${product} ${walk} follow-up + next steps

Hi,

Thank you for reviewing ${product}.

Which part, if any, fits how your team works today? Which question remains unanswered?

Before we propose a next step, please confirm the result you would need to see, the person who would assess it and any restrictions on a test. A demonstration alone does not establish a result in your environment.

Would a short review with the workflow owner help us decide whether to proceed, change the scope or stop? Please suggest a time and the people who should join.

Thank you.

---

## Call Prep Checklist

Before every ${stage.replace(/_/g, ' ')} call:

- [ ] Research: Reviewed LinkedIn, recent news, annual report
- [ ] Context: Know their industry challenges
- [ ] Personalization: Have a few specific observations
- [ ] Objection prep: Anticipate their top 2 concerns
- [ ] Proof ready: Verify the source, scope and permission for any evidence you plan to quote; retain a hold if none is available
- [ ] Questions ready: Top 5 discovery questions
- [ ] CTA clear: Know exactly what next step to propose
- [ ] Start plan ready: Know what the ${w.rollout} would involve and how you will say it

---

## Quick Stats to Quote

${[...usable,...credibility].length ? [...usable,...credibility].map((p) => `- ${clipEcho(p.shown, 400)}${p.kind === 'result' || p.kind === 'quote' ? '' : ` *(${KIND_NOTE[p.kind]})*`}`).join('\n') : '- No supported success statistic is ready to quote.'}
${held.length ? `\n### Source notes, not sales proof\n\n${held.map(p=>`- ${clipEcho(p.shown,400)} *(${KIND_NOTE[p.kind]})*`).join('\n')}\nKeep these items out of success claims. Review the original records and retain adverse or unknown outcomes in the decision record.\n` : ''}
${credibility.length ? `\n*Recognition and company-wide counts are credibility lines for the opening of a call or the footer of an email. They do not answer an objection, so the handlers above do not use them.*\n` : ''}
---

*Generated for ${midSentence(persona)} at ${stage.replace(/_/g, ' ')} stage*

${SUGGESTION_FOOTER}
`;

  return output;
}

// One handler per objection. Run 19 (D80, problem 3): the objection is read for what it is, the sector's pattern and the proof point
// that fits it are used, and the script quotes the objection, so three objections never get one reply. Run 20 (round 1b): the product
// facts and the value proposition that bear on the objection are shown, a question is answered before it is turned round, and an
// objection that none of the proof answers says so and names the proof that would.
function generateObjectionHandler(
  objection: string,
  valueProps: string[],
  proofTexts: string[],
  facts: string[],
  priceContext: string,
  v: Vertical | null,
  usedProof: Set<string>,
  usedValue: Set<string>,
  productName = '',
  persona = '',
  strongestText = '',
  capabilitySource = ''
): { label: string; acknowledge: string; reframe: string; proof: string; facts: string; pattern: string; bridge: string; fullScript: string } {
  // A compound objection must not hide a stated production risk behind its incumbent-tool clause.
  const continuityConstraint = /\b(?:cannot|can't|can not|must not|mustn't|will not|won't)\s+(?:interrupt|disrupt|stop|pause)\b[^.!?]{0,70}\b(?:live|production|operations|work|service)\b|\b(?:no|zero)\s+(?:downtime|interruption)|\b(?:live|production)\b[^.!?]{0,50}\b(?:must stay|must remain)\s+(?:available|running|uninterrupted)\b/i.test(objection);
  const operationalRisk = continuityConstraint || readSignal(objection, /\b(?:cannot|can't|can not|won't|will not) (?:accept |take |tolerate )?risk\b|\b(?:worried|concerned) about\b|\b(?:unsafe|unapproved|uncontrolled)\b/i).state === 'affirmed'
    && /\b(?:automatic|automated|autonomous|live network|production|live systems?)\b/i.test(objection);
  if (operationalRisk) {
    const acknowledge = 'Your existing workflow and live environment need to stay protected.';
    const reframe = 'Which actions must remain under human approval, and what evidence would the operating owner require?';
    const close = 'Would a read-only review or a non-production simulation help test the recommendation first? Any later live change would need a named approver, agreed stop conditions and a tested rollback.';
    return {label: 'an operational risk objection', acknowledge, reframe,
      proof: 'No supplied result establishes safe changes in this buyer\'s environment. Request evidence of approval controls, simulation results and rollback before proposing a live test.',
      facts: '', pattern: 'Keep the incumbent workflow in place. Agree an offline or read-only scope, an operating owner and acceptance criteria before evaluating changes.', bridge: '',
      fullScript: `I hear you: ${qs(objection)}. ${acknowledge} ${reframe} ${close}`};
  }
  // A sector response is a question to validate, not permission to contradict a supplied limit.
  // Keep the complete limiting clause; productParts may split coordinated capabilities.
  const limits = relevant(objection, clauses(capabilitySource)).filter(c =>
    /\b(?:cannot|can't|can not|does not|doesn't|do not|don't|will not|won't|unable to|not able to)\s+(?!(?:require|need)\b)(?:\w+\s+){0,2}(?:run|explain|support|handle|perform|process|provide|offer|deliver|execute|integrate|connect|encrypt|export|import|track|route|approve|host|store|retain|deploy|automate)\b|\b(?:unsupported|not supported|not available|unavailable|lacks?)\b/i.test(c));
  if (limits.length) {
    const limitation = limits.join('; ');
    return {label:'a capability limitation in the supplied description',
      acknowledge:'The supplied product description limits what we can offer here.',
      reframe:'Is that capability essential, and is there an acceptable alternative within the supported scope?',
      proof:'No sector template or unrelated proof overrides this supplied capability limitation.',
      facts:limitation,
      pattern:'State the limitation directly. Confirm supported scope with the product owner before proposing any demonstration; do not promise the denied capability.',
      bridge:'',
      fullScript:`I hear you: ${qs(objection)}. Our supplied description says: ${qs(limitation)}. I cannot offer that capability on this basis. Is it essential, or should we check a supported alternative before deciding whether to continue?`};
  }
  const kind = objectionKind(objection);
  const isQuestion = /\?\s*$/.test(objection.trim()) || /^(?:how|what|does|do|is|are|can|will|why|which|who|when)\b/i.test(objection.trim());
  const byKind = proofFor(kind, proofTexts, usedProof);
  const byWords = relevant(objection, proofTexts).find((p) => !usedProof.has(p)) || relevant(objection, proofTexts)[0];
  const proof = byKind || byWords;
  if (proof) usedProof.add(proof);
  const valueMatch = relevant(objection, valueProps)[0] || proofFor(kind, valueProps, usedValue);
  if (valueMatch && valueMatch !== proof) usedValue.add(valueMatch);
  const proofSentence = proof ? asSentence(proof) : '';
  // a fact of one word ("accounting") says nothing to the buyer: only facts of two words or more are quoted
  const factText = relevant(objection, facts).filter((f) => f.trim().split(/\s+/).length >= 2).slice(0, 3);
  const differs = /\bdiffer|\bvs\.?\b|compared? (?:to|with)|better than/i.test(objection);
  const pattern = differs && kind === 'other' ? 'Answer on the one point where the two differ, using the facts from your product description above, then ask what the other option covers for this buyer today.' : kind === 'other' && isQuestion && !(v && v.objections.some((o) => relevant(objection, [o.objection]).length > 0))
    ? 'Answer the question directly in one or two sentences, using the facts from your product description above; then ask what is behind it for this buyer.'
    : answerFor(objection, v);

  const kinds: Record<ObjectionKind, { ack: string; reframe: string; close: string }> = {
    price: {
      ack: /premium|above/i.test(priceContext) ? 'Our price sits above the alternatives, so it has to earn its place.' : 'Budget is always a consideration.',
      reframe: 'What does the problem cost you today, in your own numbers?',
      close: 'Would it help to put your numbers next to the price before we talk about discounts?'
    },
    existing: {
      ack: 'Makes sense: you already have something in place and it should be respected.',
      reframe: 'What does it not do for you today, and what does that cost?',
      close: 'Would it help to see where we work alongside it and where we would replace it?'
    },
    adoption: {
      ack: 'That is a fair worry: a tool nobody uses is worse than none.',
      reframe: 'Who would use it every day, and what would make them keep using it?',
      close: 'Would a small pilot with those people, with an agreed way to measure use, settle it?'
    },
    implementation: {
      ack: 'Setup is a real concern, and you should ask about it early.',
      reframe: 'Which systems and people would the change touch?',
      close: 'Would it help to walk through the plan step by step, with a rollback point for each step?'
    },
    security: {
      ack: 'You should ask this before anything else.',
      reframe: 'Which requirement matters most to your security or compliance team?',
      close: 'Would it help if we answered your security questions in writing before the next call?'
    },
    bundle: {
      ack: 'One vendor is simpler to manage, and that counts.',
      reframe: 'What outcome do you need from this part of the bundle?',
      close: 'Would it help to compare the outcome you need from each option, not the size of the bundle?'
    },
    timing: {
      ack: 'Timing matters, and there is a lot on your plate.',
      reframe: 'What would need to change for the timing to feel right, and what date is driving that?',
      close: 'Would it help to plan back from that date, so the start is small and on time?'
    },
    accuracy: {
      ack: 'You are right to ask: you should not trust it until you have checked it.',
      reframe: 'What would you need to see before you trusted it with a real case?',
      close: 'Would it help to test it on your own history, with a person approving anything risky?'
    },
    proof: {
      ack: 'Wanting proof before deciding is fair.',
      reframe: 'Which proof would settle it for you: a reference call, a case study or a pilot?',
      close: 'I can set up whichever of these we can offer.'
    },
    other: {
      ack: isQuestion ? 'Good question.' : 'Thank you for saying so directly.',
      // Run 42 round 2: the question and the next step use the objection's own words, the persona and the product the user gave
      reframe: isQuestion ? `On ${qs(clipWords(objection, 90))}: let me answer it first, and then ask what is behind it for you.` : `Which part of that matters most${/^(?:an?|the)?\s*[A-Za-z][A-Za-z ,-]{2,60}$/.test(persona) && !/\b(?:and|or|not given|unknown)\b|s$/i.test(persona) ? ` to ${/^(?:an?|the)\b/i.test(persona) ? '' : 'a '}${persona}` : ' to you'}, and what would you need to see on ${qs(clipWords(objection, 90))} to be comfortable?`,
      close: isQuestion ? 'Does that answer it, or is there a part that matters more to you?' : 'Which capability would we need to verify before agreeing a demonstration on your example?'
    }
  };
  const k0 = kinds[kind];
  // Sector advice proposes a line of enquiry; it cannot establish the seller's capability.
  const sectorResp = v ? (v.objections.find((o) => o.response === pattern)?.response || '') : '';
  const capabilityEvidence = factText.length > 0 || Boolean(valueMatch) || Boolean(proof);
  // A shortened description is not necessarily a name. Keep an explicit
  // comma-delimited name, or a single supplied name, out of sentence fragments.
  const explicitName = capabilitySource.match(/^([A-Z][\w&+.' -]{0,59}),\s/)?.[1];
  const subject = explicitName || (/^[A-Z][\w&+.-]*$/.test(productName) && !/^(?:we|our|the|an?)$/i.test(productName) ? productName : 'the product');
  const k = sectorResp || kind === 'other' ? { ...k0, close: capabilityEvidence
    ? `Would it help to verify how ${subject} handles that against the supplied capability, then agree a demonstration only for the parts the product supports?`
    : `The supplied description does not establish how ${subject} handles that. I do not have a supplied capability or result that answers this yet. Let us confirm the requirement and check the supported scope before offering a demonstration.` } : k0;
  const factSentence = factText.length ? `From what we offer: ${asSentence(factText.join('; '))}` : '';
  const valueSentence = valueMatch && valueMatch !== proof ? `Our answer: ${asSentence(valueMatch.charAt(0).toUpperCase() + valueMatch.slice(1))}` : '';
  const fullScript = `I hear you: ${qs(objection)}. ${k.ack} ${k.reframe} ${factSentence} ${valueSentence} ${proofSentence} ${k.close}`.replace(/\s+/g, ' ').trim();
  return {
    label: KIND_LABEL[kind],
    acknowledge: k.ack,
    reframe: k.reframe,
    proof: proof || (valueMatch ? `None of your proof points answers this objection; your value proposition does: "${valueMatch}". Lead with it.` : `None of your proof points answers this objection. The proof that would: ${PROOF_THAT_WOULD[kind]}.${strongestText ? ` The strongest proof you gave is: ${strongestText}` : ''}`),
    facts: factText.join('; '),
    pattern: sectorResp ? `Sector guidance to validate, not evidence of this product's capabilities: ${pattern}` : pattern,
    bridge: valueMatch && valueMatch !== proof ? valueMatch : '',
    fullScript
  };
}

function generateCompetitorHandler(
  objection: string,
  proofTexts: string[],
  facts: string[],
  v: Vertical | null,
  index: number
): { whenHeard: string; response: string; trapQuestion: string; proof: string } {
  // Run 12 (R12-20): the objection is quoted as said in the heading; it is never placed in a name slot.
  // Run 19 (D80, problem 3): each competitor objection gets its own response, built on its own words and the next proof point in turn.
  const quoted = q(objection);
  // "Why not X" names the alternative: ask about X itself. Any other wording is quoted whole.
  const named = objection.trim().match(/^why not (?:the )?(.+?)\??$/i);
  const subject = named ? named[1] : quoted;
  const proof = relevant(objection, proofTexts)[0] || '';
  const fact = relevant(objection, facts)[0];
  const measure = v ? v.metrics[index % v.metrics.length] : '';
  return {
    whenHeard: `When a prospect says ${quoted}, they are weighing you against something they already know.`,
    response: `${proof ? `Here's what we can show: ${asSentence(proof)} ` : 'None of your proof points compares the two, so ask for a customer that did. '}${fact ? `On our side: ${fact}. ` : ''}Then ask: what would ${subject} still leave your team to do by hand?`,
    trapQuestion: `When you looked at ${named ? named[1] : qs(objection)}, how did it do on ${measure || 'the thing that matters most to you'}? What did it leave out?`,
    proof: proof || 'None of your proof points compares the two. The proof that would: a customer that compared both, with its figure and period.'
  };
}

function generateStagePitch(
  stage: string,
  product: string,
  valueProps: string[],
  persona: string,
  proofTexts: string[],
  walk: string,
  v: Vertical | null
): string {
  const lead = valueProps[0] || (proofTexts[0] ? shortenClauses(proofTexts[0], 160) : '');
  const pitches: Record<string, string> = {
    prospecting: `
**Cold Outreach Framework:**

"Hi, I'm reaching out about ${product}. ${v?.objections[0] ? `Is this a concern for your team: ${v.objections[0].objection.replace(/[.?!]+$/, '')}?` : 'Is improving this workflow a priority for your team?'}

${lead ? `${lead}${proofTexts[0] && valueProps[0] ? `: ${proofTexts[0]}` : ''}` : 'I would like to understand whether there is a fit before proposing a solution.'}

Worth a short conversation?"
`,
    discovery: `
**Discovery Call Structure:**

**Opening (2 min):**
"Thanks for taking the time. Before I tell you about ${product}, I'd love to understand your situation. Tell me how your team handles this today..."

**Questions (15 min):**
Focus on understanding their:
- Current state and pain
- Impact on business
- Previous solutions tried
- Decision process
${v ? `\nStart with: "${v.discovery[0]}"\n` : ''}
**Bridge (3 min):**
"Based on what you've shared, here's how ${product} could help: ${valueProps.slice(0, 2).map(midSentence).join(' and ') || 'the points on your pitch order above'}."

**Next Step:**
"Would it be helpful to see a ${walk} focused on the pain you described?"
`,
    demo: `
**${cap(walk)} Structure:**

**Agenda (1 min):**
"Here's what we'll cover: ${valueProps.slice(0, 3).join('; ') || 'your workflow, the available evidence and what an evaluation would need to establish'}. Sound good?"

**${cap(walk)} (20 min):**
For each part, confirm the workflow before showing it:
"Is this a workflow your team needs to improve? What would you need to see here to judge whether it fits?"

**Social Proof (3 min):**
${proofTexts[0] ? `"${proofTexts[0]}"` : 'No supported success evidence is available for this section. Ask what evidence the buyer needs, then verify an appropriate source before quoting it.'}

**Questions & Objections (10 min):**
Address them with the objection handlers in this kit.

**Next Step (1 min):**
"Based on what you've seen, what would it take to move forward?"
`,
    negotiation: `
**Negotiation Framework:**

**Establish Value First:**
"Before we discuss terms, let's align on value. Which outcome would justify ${product} for you? What baseline, period and costs should we use to assess it?"

**Bundle, Don't Discount:**
If asked for a discount: "Instead of reducing price, let me add value. What if we included something of equal value to you?"

**Create Urgency:**
Give a deadline only if there is a legitimate reason for it, and say the reason.

**Decision Timeline:**
"Is there a decision date we should work towards, and what must be resolved before then?"
`,
    closing: `
**Closing Framework:**

**Summary of Value:**
"Before we decide on ${product}, have we established the outcome you need, the evidence for it and who will own implementation? What remains unverified?"

**The Ask:**
"Based on everything we've discussed, are you ready to move forward?"

**If Yes:** Move to paperwork.

**If Hesitation:** "What's holding you back? Let's address it now."

**If No:** "I respect that. What would need to change?"
`
  };

  return pitches[stage] || pitches.demo;
}
