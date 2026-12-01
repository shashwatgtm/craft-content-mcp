import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { fixture, rpc } from './helpers/field-evals.mjs';

const sha = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');

test('every other tool returns the same serialized MCP response as sync-live-20261201', async () => {
  const baseline = fixture('other-tool-outputs-20261201.json');
  const samples = fixture('round5-reader-cases.json');
  const { tools } = await rpc('tools/list');
  const otherTools = tools.map(tool => tool.name).filter(name => name !== 'customer_result_to_content').sort();
  assert.deepEqual(Object.keys(baseline.responses).sort(), otherTools);
  assert.deepEqual(samples.map(sample => sample.tool).sort(), otherTools);
  for (const { tool, args } of samples) {
    const result = await rpc('tools/call', { name: tool, arguments: args });
    assert.ok(!result.isError, tool);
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
