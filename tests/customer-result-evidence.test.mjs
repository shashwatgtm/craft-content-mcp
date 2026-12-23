import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { fixture, rpc } from './helpers/field-evals.mjs';

const sha = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');

test('every other tool preserves its reviewed MCP response', async () => {
  // The eight reviewed answers include the current region question and the two results views.
  // Fix 1 renders three verbatim fleet excerpts with the pilot limit and no named speaker.
  const baseline = fixture('other-tool-outputs-20261212.json');
  const samples = fixture('round5-reader-cases.json');
  const { tools } = await rpc('tools/list');
  const otherTools = tools.map(tool => tool.name).filter(name => name !== 'customer_result_to_content').sort();
  assert.deepEqual(Object.keys(baseline.responses).sort(), otherTools);
  assert.deepEqual(samples.map(sample => sample.tool).sort(), otherTools);
  for (const { tool, args } of samples) {
    const result = await rpc('tools/call', { name: tool, arguments: args });
    assert.ok(!result.isError, tool);
    const source = baseline.responseSources[tool] ?? baseline.base;
    assert.equal(sha(result), baseline.responses[tool], `${tool} changed since ${source}`);
  }
});

const approved = {
  source_url: 'https://evidence.invalid/onboarding',
  source_date: '2026-11-10', source_kind: 'customer_record', source_label: 'customer record',
  measured_result: true, buyer_role: 'vendor', relationship: 'own_customer',
  approval: { status: 'written', approver: 'Customer operations lead', date: '2026-11-12',
    uses: ['case study', 'post', 'newsletter section', 'newsletter issue'] },
  proof_details: { review_by: '2027-01-31' }, as_of_date: '2026-12-01', story_published: false,
  customer_name: 'A regional logistics provider', product: 'Onboarding workflow software',
  challenge: 'Customer teams waited for handoffs during onboarding.',
  solution: 'The team assigned an owner to each onboarding step.',
  buyer_view: 'A named owner makes onboarding easier to review.',
  call_to_action: 'Review the customer handoff workflow.',
};

async function approvedDrafts(args) {
  const result = await rpc('tools/call', { name: 'customer_result_to_content', arguments: { ...approved, ...args } });
  assert.ok(!result.isError, result.content[0].text);
  const { assets, checks, status } = result.structuredContent;
  assert.deepEqual(assets.map(asset => asset.name), approved.approval.uses);
  assert.deepEqual(assets.filter(asset => !asset.text.includes(args.exact_sentence)).map(asset => asset.name), []);
  assert.equal(status, 'pass', JSON.stringify(checks));
  assert.ok(checks.every(check => check.derived_numbers.length === 0));
  assert.doesNotMatch(result.content[0].text, /[\u2012\u2013\u2014\u2015]|[ \t]-[ \t]/u);
  return result.structuredContent;
}

test('comma clauses remain separate results in every draft alongside the exact approved wording', async () => {
  const exact_sentence = 'cut onboarding from 6 weeks to 9 days, raised activation by 31%, saved 2 FTEs (customer record).';
  const { assets } = await approvedDrafts({ exact_sentence });
  for (const { text } of assets) {
    assert.match(text, /\* cut onboarding from 6 weeks to 9 days\n\* raised activation by 31%\n\* saved 2 FTEs\n/);
    assert.doesNotMatch(text, /missing a number/i);
  }
});

test('commas inside money, a pilot qualifier and the source label stay with their evidence', async () => {
  const exact_sentence = 'In the October pilot, the team saved $1,200.50, reduced review time by 15%, and made handoffs easier to review (customer record, November 2026).';
  const { assets } = await approvedDrafts({ exact_sentence });
  for (const { text } of assets) {
    assert.match(text, /\* In the October pilot, the team saved \$1,200\.50\n\* reduced review time by 15%\n\* made handoffs easier to review\. This result is missing a number\./);
  }
});

test('ordinary written approval carries a complete result into every draft', async () => {
  const exact_sentence = 'The customer closed the ticket backlog in 12 days (customer record).';
  const { assets } = await approvedDrafts({ exact_sentence, product: 'Managed IT support',
    challenge: 'Tickets waited in several queues.', solution: 'The team created a shared ticket queue.',
    buyer_view: 'Capture the definition of a closed ticket before sharing the result.',
    call_to_action: 'Reply for the support case study.' });
  for (const { text } of assets) assert.doesNotMatch(text, /No customer outcome was given|missing a number/i);
});

test('a dated source cannot fill in a missing customer result number', async () => {
  const exact_sentence = 'The team made onboarding easier to review (customer record, 10 November 2026).';
  const { assets, gaps } = await approvedDrafts({ exact_sentence, measured_result: false });
  assert.ok(gaps.includes('The result is missing a number.'));
  for (const { text } of assets) assert.match(text, /The result is missing a number\./);
});

test('an inline date or sample size cannot fill in a missing result number', async () => {
  for (const [exact_sentence, measured_result] of [
    ['On 10 November 2026 the pilot made renewals easier to review (customer record).', false],
    ['On November 10, 2026 the pilot made renewals easier to review (customer record).', true],
    ['In a pilot with 12 accounts, the team made renewals easier to review (customer record).', true],
    ['The sample size was 12 accounts and the team made renewals easier to review (customer record).', true],
    ['The sample size is twelve accounts and the team made renewals easier to review (customer record).', true],
  ]) {
    const { assets, gaps } = await approvedDrafts({ exact_sentence, measured_result });
    assert.ok(gaps.includes('The result is missing a number.'), exact_sentence);
    for (const { text } of assets) assert.match(text, /The result is missing a number\./);
  }
});

test('a measured outcome still counts when the sentence also gives the sample size', async () => {
  const exact_sentence = 'The sample size was 12 accounts and the team shortened renewal reviews by 2 days (customer record).';
  const { assets, gaps } = await approvedDrafts({ exact_sentence });
  assert.ok(!gaps.includes('The result is missing a number.'));
  for (const { text } of assets) assert.doesNotMatch(text, /missing a number/i);
});

test('a coordinated outcome needs its own figure even beside a quantified result', async () => {
  const exact_sentence = 'The pilot cut review time by 15% and helped owners agree on the handoff, saved 2 FTEs (customer record).';
  const { assets, gaps } = await approvedDrafts({ exact_sentence });
  assert.ok(gaps.includes('A number is missing for this result: helped owners agree on the handoff'));
  for (const { text } of assets) {
    assert.match(text, /\* The pilot cut review time by 15%\n\* helped owners agree on the handoff\. This result is missing a number\.\n\* saved 2 FTEs/);
  }
});

const scopeCases = [
  ['The pilot drew on feedback from 38 branch locations and made invoice approvals easier to review (customer record).', true],
  ['The evaluation took place over 11 weeks and made renewal reviews easier to explain (customer record).', true],
  ['Feedback from five regional offices made reviews easier (customer record).', true],
  ['The change reached 14 support desks and made work easier (customer record).', true],
  ['The pilot lasted eight months and made handoffs easier (customer record).', true],
  ['We heard from 14 sites and seven service teams during the last six weeks (customer record).', true],
  ['Over nine months the team shortened setup from 11 weeks to three weeks (customer record).', false],
  ['Feedback from 38 branch locations helped cut setup time by 28% (customer record).', false],
  // Twelve is the number of accounts in the pilot. The change in review ease has no figure.
  ['The pilot included 12 accounts and made renewals easier to review (customer record).', true],
  // Twenty-four is the number of sites enrolled. There is no number for the change in visibility.
  ['The study enrolled twenty-four sites and the team improved handoff visibility (customer record).', true],
  // The cohort supplied 1,200 observations. Only the zero unresolved tickets measures an outcome.
  ['The cohort comprised 1,200 records and the team recorded zero unresolved tickets (customer record).', false],
  // Seventeen counts participating desks. Nothing measures the change in escalation ownership.
  ['The pilot ran across 17 support desks and made escalation ownership clearer (customer record).', true],
  // Thirty-two counts the teams in the evaluation. It gives no result for incident review.
  ['The evaluation included 32 service teams and made incident review easier (customer record).', true],
  // Forty-three offices are where the trial ran. Approval predictability has no figure.
  ['The trial operated at forty-three regional offices and made approvals more predictable (customer record).', true],
  // Six weeks is the length of the evaluation. Queue visibility still has no outcome figure.
  ['The six-week evaluation made queue visibility better (customer record).', true],
  // Seventeen desks are the sample. Zero unresolved tickets is the actual measured result.
  ['The pilot ran across 17 support desks and recorded zero unresolved tickets (customer record).', false],
];

for (const [exact_sentence, missing] of scopeCases) {
  test(`approved result checks study scope: ${exact_sentence}`, async () => {
    const { assets, gaps, proof_card } = await approvedDrafts({ exact_sentence });
    assert.equal(gaps.includes('The result is missing a number.'), missing);
    assert.equal(proof_card.find(([field]) => field === 'Measured result')[1].startsWith('MISSING'), missing);
    for (const { text } of assets) assert.equal(/missing a number/i.test(text), missing);
  });
}

const coordinatedCases = [
  ['reduced setup time by 28% and kept ownership clear (customer record).',
    'reduced setup time by 28%', 'kept ownership clear'],
  ['saved four hours per review and gave service leads visibility into escalations (customer record).',
    'saved four hours per review', 'gave service leads visibility into escalations'],
  ['The team kept ownership clear and saved three hours per review (customer record).',
    'saved three hours per review', 'The team kept ownership clear'],
  ['The team cut review time by 20% but kept ownership clear at 21 branch locations (customer record).',
    'The team cut review time by 20%', 'kept ownership clear at 21 branch locations'],
  ['The team saved 50 hours and met its objectives over nine weeks (customer record).',
    'The team saved 50 hours', 'met its objectives over nine weeks'],
  // Fifteen percent measures review time. Agreement on ownership is a separate claim with no figure.
  ['The team cut renewal review time by 15% and the reviewers agreed on handoff ownership (customer record).',
    'The team cut renewal review time by 15%', 'the reviewers agreed on handoff ownership'],
  // The improvement in clarity has no figure. Two days measures the separate reduction in time.
  ['The handoff became clearer, but the team shortened renewal reviews by 2 days (customer record).',
    'the team shortened renewal reviews by 2 days', 'The handoff became clearer'],
  // The only change quantified is the two day reduction. The number of accounts is handoff scope.
  ['The team saved 2 days per review; reviewers found handoffs easier across 12 accounts (customer record).',
    'The team saved 2 days per review', 'reviewers found handoffs easier across 12 accounts'],
  // Eighteen percent measures triage time. Incident ownership has no measurement.
  ['The service cut triage time by 18% and clarified incident ownership (customer record).',
    'The service cut triage time by 18%', 'clarified incident ownership'],
  // Twenty-four percent measures the backlog. Nothing quantifies the change in shift handoffs.
  ['The service reduced the ticket backlog by 24% and streamlined shift handoffs (customer record).',
    'The service reduced the ticket backlog by 24%', 'streamlined shift handoffs'],
  // Three hours measures the time saved. The second predicate reports visibility with no figure.
  ['The team saved 3 hours per review and noticeably simplified escalation reporting (customer record).',
    'The team saved 3 hours per review', 'noticeably simplified escalation reporting'],
  // The two day reduction measures review time. Seven branch offices only count where handoffs changed.
  ['The team shortened review time by 2 days and standardized handoffs across seven branch offices (customer record).',
    'The team shortened review time by 2 days', 'standardized handoffs across seven branch offices'],
  // Forty percent is the share of reset requests automated. No figure measures handoff stability.
  ['The platform automated 40% of reset requests and stabilized overnight handoffs (customer record).',
    'The platform automated 40% of reset requests', 'stabilized overnight handoffs'],
];

for (const [exact_sentence, measured, qualitative] of coordinatedCases) {
  test(`approved result checks each coordinated outcome: ${exact_sentence}`, async () => {
    const { assets, gaps, proof_card } = await approvedDrafts({ exact_sentence });
    assert.deepEqual(gaps.filter(gap => gap.startsWith('A number is missing for this result:')),
      [`A number is missing for this result: ${qualitative}`]);
    assert.equal(proof_card.find(([field]) => field === 'Measured result')[1], 'Reported result, check its definition and scope');
    for (const { text } of assets) {
      assert.ok(text.includes(`* ${measured}\n`));
      assert.ok(text.includes(`* ${qualitative}. This result is missing a number.`));
    }
  });
}

test('joined objects share the measure of their single outcome', async () => {
  // A single 21% figure measures triage and escalation time together. Escalation has no separate verb.
  const exact_sentence = 'The team reduced triage and escalation time by 21% (customer record).';
  const { assets, gaps } = await approvedDrafts({ exact_sentence });
  assert.ok(!gaps.some(gap => /number is missing|missing a number/i.test(gap)));
  for (const { text } of assets) assert.doesNotMatch(text, /Each reported result|missing a number/i);
});

test('joined modifiers stay on the object measured by a single outcome', async () => {
  // Unplanned and scheduled both describe the work. One 20% figure measures the reported reduction.
  const exact_sentence = 'The team reduced unplanned and scheduled work by 20% (customer record).';
  const { assets, gaps } = await approvedDrafts({ exact_sentence });
  assert.ok(!gaps.some(gap => /number is missing|missing a number/i.test(gap)));
  for (const { text } of assets) assert.doesNotMatch(text, /Each reported result|missing a number/i);
});

test('a separate third result does not supply a number for the middle claim', async () => {
  // Two days measures review time and 40% measures requests automated. Ownership has no figure.
  const exact_sentence = 'The team cut review time by 2 days, clarified ownership and automated 40% of requests (customer record).';
  const { assets, gaps } = await approvedDrafts({ exact_sentence });
  assert.deepEqual(gaps.filter(gap => gap.startsWith('A number is missing')), ['A number is missing for this result: clarified ownership']);
  for (const { text } of assets) {
    assert.ok(text.includes('* The team cut review time by 2 days\n* clarified ownership. This result is missing a number.\n* automated 40% of requests'));
  }
});

test('a joined subject shares its single measured predicate after an introductory phrase', async () => {
  // The 63% figure is the resolved share for both queues together. The introductory text gives no second outcome.
  const exact_sentence = 'Initial results have been positive: 63% of email and voice support requests were resolved (customer record).';
  const { assets, gaps } = await approvedDrafts({ exact_sentence });
  assert.ok(!gaps.some(gap => /number is missing|missing a number/i.test(gap)));
  for (const { text } of assets) assert.doesNotMatch(text, /Each reported result|missing a number/i);
});

test('coordination inside an approved quote does not split its evidence', async () => {
  // The quoted 2 days measures the combined review and approval time. It is one outcome.
  const exact_sentence = 'Reviewers said, "We reduced review and approval time by 2 days" (customer record).';
  const { assets, gaps } = await approvedDrafts({ exact_sentence });
  assert.ok(!gaps.some(gap => /number is missing|missing a number/i.test(gap)));
  for (const { text } of assets) assert.doesNotMatch(text, /Each reported result|missing a number/i);
});

for (const [sentence, second] of [
  ['The pilot drew on feedback from 38 branch locations and made invoice approvals easier to review.'],
  ['The evaluation took place over 11 weeks and made renewal reviews easier to explain.'],
  ['The team reduced setup time by 28% and kept ownership clear.', 'kept ownership clear'],
  ['The service saved four hours per review and gave service leads visibility into escalations.', 'gave service leads visibility into escalations'],
]) {
  test(sentence, async () => {
    // The tool requires the source label in the locked wording.
    const { proof_card, gaps, assets } = await approvedDrafts({exact_sentence: sentence + ' (customer record)'});
    const measured = proof_card.find(([name]) => name === 'Measured result')[1];
    if (!second) {
      assert.match(measured, /^MISSING: supply the outcome figure/);
      for (const asset of assets) assert.match(asset.text, /missing a number/i);
    } else {
      assert.match(measured, /^Reported result/);
      assert.ok(gaps.some(gap => gap.startsWith('A number is missing for this result: ' + second)));
      for (const asset of assets) assert.ok(asset.text.includes(second + '. This result is missing a number.'));
    }
  });
}
