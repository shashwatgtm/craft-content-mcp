import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { pricingLines } from '../dist/pricing-lines.js';
import { NO_REGION_SUFFIX } from '../dist/region-reader.js';
import { fixture, rpc } from './helpers/field-evals.mjs';

const sha = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');

test('every other tool preserves its reviewed MCP response', async () => {
  const baseline = fixture('other-tool-outputs-20261201.json');
  // Discovery #16 owns the repurposer's quote-card change in this reviewed fixture.
  const repurposer = fixture('regions-baseline.json').cases.find(sample => sample.tool === 'content_repurposer');
  const samples = fixture('round5-reader-cases.json');
  const { tools } = await rpc('tools/list');
  const otherTools = tools.map(tool => tool.name).filter(name => name !== 'customer_result_to_content').sort();
  assert.deepEqual([...Object.keys(baseline.responses), repurposer.tool].sort(), otherTools);
  assert.deepEqual(samples.map(sample => sample.tool).sort(), otherTools);
  for (const { tool, args } of samples) {
    const result = await rpc('tools/call', { name: tool, arguments: args });
    assert.ok(!result.isError, tool);
    if (tool === repurposer.tool) {
      assert.deepEqual(args, repurposer.args);
      assert.ok(result.content[0].text.endsWith(NO_REGION_SUFFIX));
      const actual = JSON.stringify(result, (_, value) => typeof value === 'string' && value.endsWith(NO_REGION_SUFFIX)
        ? value.slice(0, -NO_REGION_SUFFIX.length) : value);
      const expected = JSON.stringify(repurposer.result, (_, value) =>
        typeof value === 'string' ? pricingLines(tool, value) : value);
      assert.equal(actual, expected, tool);
      continue;
    }
    assert.equal(sha(result), baseline.responses[tool], `${tool} changed since ${baseline.base}`);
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
  // Twelve is the number of accounts in the pilot. The change in review ease has no figure.
  ['The pilot included 12 accounts and made renewals easier to review (customer record).', true],
  // Twenty-four is the number of sites enrolled. There is no number for the change in visibility.
  ['The study enrolled twenty-four sites and the team improved handoff visibility (customer record).', true],
  // The cohort supplied 1,200 observations. Only the zero unresolved tickets measures an outcome.
  ['The cohort comprised 1,200 records and the team recorded zero unresolved tickets (customer record).', false],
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
  // Fifteen percent measures review time. Agreement on ownership is a separate claim with no figure.
  ['The team cut renewal review time by 15% and the reviewers agreed on handoff ownership (customer record).',
    'the reviewers agreed on handoff ownership'],
  // The improvement in clarity has no figure. Two days measures the separate reduction in time.
  ['The handoff became clearer, but the team shortened renewal reviews by 2 days (customer record).',
    'The handoff became clearer'],
  // The only change quantified is the two day reduction. The number of accounts is handoff scope.
  ['The team saved 2 days per review; reviewers found handoffs easier across 12 accounts (customer record).',
    'reviewers found handoffs easier across 12 accounts'],
];

for (const [exact_sentence, qualitative] of coordinatedCases) {
  test(`approved result checks each coordinated outcome: ${exact_sentence}`, async () => {
    const { assets, gaps } = await approvedDrafts({ exact_sentence });
    assert.deepEqual(gaps.filter(gap => gap.startsWith('A number is missing for this result:')),
      [`A number is missing for this result: ${qualitative}`]);
    for (const { text } of assets) assert.ok(text.includes(`* ${qualitative}. This result is missing a number.`));
  });
}

test('coordination inside an approved quote does not split its evidence', async () => {
  // The quoted 2 days measures the combined review and approval time. It is one outcome.
  const exact_sentence = 'Reviewers said, "We reduced review and approval time by 2 days" (customer record).';
  const { assets, gaps } = await approvedDrafts({ exact_sentence });
  assert.ok(!gaps.some(gap => /number is missing|missing a number/i.test(gap)));
  for (const { text } of assets) assert.doesNotMatch(text, /Each reported result|missing a number/i);
});
