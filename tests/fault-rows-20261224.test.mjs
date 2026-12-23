import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { call } from './overnight-reader-helper.mjs';
import { runCustomerResult, checkResultAsset } from '../dist/customer-result-content.js';
import { callWaveTool } from '../dist/wave2-checkers.js';
import { callReserveTool } from '../dist/reserve-tools.js';

const fixture = name => JSON.parse(readFileSync(new URL(`./fixtures/${name}.json`, import.meta.url)));
const briefs = Object.fromEntries(fixture('round5-reader-cases').map(({ tool, args }) => [tool, args]));
const known = fixture('customer-result-known');
const dates = ['2027-02-30', '2027-02-31', '2027-02-29', '2027-04-31', '2027-01-32',
  '30 Feb 2027', '31 April 2027', '32 January 2027'];
const amounts = [
  ['EUR 10.000', '10000'], ['EUR 20.000', '20000'], ['EUR 10.000,50', '10000.50'],
  ['EUR 1.000.000', '1000000'], ['EUR 10000', '10000'],
];
const launch = (patch = {}) => callWaveTool('launch_copy_check', {
  assets: [{ label: 'Headline', text: 'Review the new process today.' }],
  dates: [], claims: [], quotes: [], ...patch,
});
const evidence = (claim, excerpt) => ({
  id: 'E1', claim, excerpt, source: 'https://example.org/record',
  source_date: '2027-03-01', status: 'verified_opened',
});
const voice = args => callReserveTool('handcrafted_voice_check', args).structuredContent.report.data;

function draft(tool, field, value) {
  const args = { ...briefs[tool], [field]: value };
  if (field === 'interview_notes') {
    args.mode = 'full';
    delete args.results;
  }
  return call(tool, args);
}

const prose = {
  case_study_generator: ['results', 'interview_notes', 'customer_quote', 'challenge', 'solution'],
  newsletter_builder: ['topic', 'key_points', 'cta_goal', 'previous_topics'],
  webinar_script: ['topic', 'key_takeaways'],
  content_repurposer: ['source_content', 'key_message'],
  thought_leadership_series: ['topic', 'your_take', 'proof_points'],
  testimonial_capture: ['success_story', 'incentive', 'relationship_context', 'use_case'],
  sales_enablement_content: ['proof_points', 'price_context', 'value_props', 'common_objections', 'competitor_objections', 'product'],
  craft_content_improver: ['content', 'goal'],
};
const cardFields = ['before', 'counted', 'denominator', 'definition', 'fell_out', 'qualifier'];
const resultFields = ['exact_sentence', 'published_story', 'challenge', 'solution', 'buyer_view',
  'headline', 'call_to_action', 'source_label', 'approval.date', 'proof_details.review_by',
  'proof_details.period', ...cardFields.map(field => 'proof_details.' + field)];

function resultBrief(field, value) {
  const args = structuredClone(known);
  if (field === 'published_story') args.story_published = true;
  if (field === 'source_label' || field === 'proof_details.qualifier') args.exact_sentence += ' ' + value;
  const [parent, key] = field.split('.');
  if (key) args[parent][key] = value;
  else args[field] = value;
  return args;
}

const launchFields = {
  as_of: d => ({ as_of: d }), // No date rows to trigger the older weekday check.
  'assets[].text': d => ({ assets: [{ label: 'Launch', text: 'Join us on ' + d }] }),
  pasted_text: d => ({ pasted_text: 'Join us on ' + d }),
  'claims[].claim': d => ({ claims: [evidence('Published on ' + d, 'Published in the journal')] }),
  'claims[].excerpt': d => ({ claims: [evidence('Published in the journal', 'Published on ' + d)] }),
  'quotes[].text': d => ({ quotes: [{ text: 'Join us on ' + d, source: 'Host', approval: 'approved_by_speaker' }] }),
};
function assertDateFlag(result) {
  assert.match(result.content[0].text, /not a real date|invalid (?:calendar )?date|date (?:is )?invalid/i);
}
for (const date of dates) {
  const fact = 'The customer reported savings on ' + date + '.';
  for (const [tool, fields] of Object.entries(prose)) for (const field of fields) {
    test(`L01-009 ${tool} ${field} ${date}`, async () => {
      assertDateFlag(await draft(tool, field, fact));
    });
  }
  for (const field of resultFields) {
    test(`L01-009 customer_result_to_content ${field} ${date}`, () => {
      const value = field === 'exact_sentence' ? 'Initial results (company-reported) on ' + date : date;
      assertDateFlag(runCustomerResult(resultBrief(field, value)));
      if (field === 'proof_details.period') {
        assertDateFlag(runCustomerResult(resultBrief(field, '1 Jan 2027 to ' + date)));
        for (const valid of ['October 2026', '2028-02-29', '1 Jan 2028 to 29 Feb 2028', '30 April 2027']) {
          assert.equal(runCustomerResult(resultBrief(field, valid)).structuredContent.status, 'pass');
        }
      }
    });
  }
  for (const [field, patch] of Object.entries(launchFields)) {
    test(`L01-009 launch_copy_check ${field} ${date}`, () => {
      const args = patch(date);
      assertDateFlag(field === 'pasted_text' ? callWaveTool('launch_copy_check', args) : launch(args));
    });
  }
  for (const field of ['title', 'excerpt', 'quote', 'take', 'why_it_matters']) {
    test(`L01-009 newsletter_source_check items[].${field} ${date}`, () => {
      assertDateFlag(callWaveTool('newsletter_source_check', {
        items: [{ title: 'News', excerpt: 'Read the new report', date: '2027-03-01', [field]: fact }],
        cutoff: '2027-01-01', issue_date: '2027-05-01', lead_index: 0,
      }));
    });
  }
  for (const field of ['draft', 'proposed_revision']) {
    test(`L01-009 handcrafted_voice_check ${field} ${date}`, () => {
      const report = voice({ draft: 'Review these savings.', [field]: fact });
      const scan = field === 'draft' ? report.before : report.proposal.after;
      assert.ok(scan.flags.some(f => f.kind === 'date' && f.rule === 'not a real date'));
    });
  }
}

for (const [typed, digits] of amounts) {
  for (const field of ['claims[].claim', 'claims[].excerpt', 'assets[].text', 'pasted_text']) {
    test(`L01-013 launch_copy_check ${field} ${typed}`, () => {
      const fact = 'The customer saved ' + typed + ' in the pilot.';
      function issues(other) {
        const reference = 'The customer saved ' + other + ' in the pilot.';
        const claims = [evidence(field === 'claims[].claim' ? fact : reference,
          field === 'claims[].excerpt' ? fact : reference)];
        const result = field === 'pasted_text' ? callWaveTool('launch_copy_check', { pasted_text: fact, claims })
          : launch(field === 'assets[].text' ? { claims, assets: [{ label: 'Cost', text: fact }] } : { claims });
        return result.structuredContent.issues;
      }
      assert.deepEqual(issues('€' + digits), []);
      for (const wrong of ['€10', '$' + digits, '€' + (Number(digits) + 0.01)]) {
        assert.ok(issues(wrong).some(issue => issue.includes('numeric claim')), wrong);
      }
    });
  }
  for (const field of ['draft', 'proposed_revision']) {
    test(`L01-013 handcrafted_voice_check ${field} ${typed}`, () => {
      const original = 'We report robust savings of ' + typed + '.';
      const other = original.replace('EUR', 'USD');
      const report = voice({ draft: other, proposed_revision: other, [field]: original });
      assert.equal(report.proposal.status, 'REQUIRES_CORRECTION');
      assert.ok(report.proposal.issues.some(issue => /currency|money/i.test(issue)));
    });
  }
  for (const field of ['exact_sentence', ...cardFields.map(key => 'proof_details.' + key)]) {
    test(`L01-013 customer_result_to_content ${field} ${typed}`, () => {
      const args = resultBrief(field, field === 'exact_sentence'
        ? `Initial results show savings of ${typed} (company-reported).` : typed);
      args.buyer_view = 'Check the figures with the customer.';
      const result = runCustomerResult(args).structuredContent;
      assert.equal(result.assets.length, 4);
      for (const asset of result.assets) assert.ok(asset.text.includes(args.exact_sentence));
      const audit = amount => checkResultAsset(args.exact_sentence + ' Savings were ' + amount + '.', args);
      assert.deepEqual(audit('€' + digits).derived_numbers, []);
      assert.deepEqual(audit('EUR 9.999').derived_numbers, ['EUR 9.999']);
      assert.deepEqual(audit('$' + digits).derived_numbers, ['$' + digits]);
    });
  }
  test(`L01-013 customer_result_to_content buyer_view ${typed}`, () => {
    const view = 'The customer saved ' + typed + ' in the pilot.';
    const { assets, checks } = runCustomerResult({ ...known, buyer_view: view }).structuredContent;
    for (const name of ['post', 'newsletter section']) {
      assert.ok(assets.find(asset => asset.name === name).text.includes(view), name);
      assert.ok(checks.find(check => check.asset === name).derived_numbers.includes(typed), name);
    }
  });
  test(`L01-013 case_study_generator interview_notes ${typed}`, async () => {
    const r = await draft('case_study_generator', 'interview_notes', 'Savings: ' + typed + '.');
    const study = r.content[0].text.split('## Key Points Extracted')[0];
    assert.match(study, /results: 1 item/i);
    assert.ok(study.includes(typed));
  });
  for (const [tool, field, marker] of [
    ['newsletter_builder', 'key_points', 'Open with the figure from the evidence section'],
    ['thought_leadership_series', 'proof_points', 'A reported statistic to verify'],
  ]) {
    test(`L01-013 ${tool} ${field} ${typed}`, async () => {
      const r = await draft(tool, field, 'Industry report: The team saved ' + typed + ' in the pilot.');
      const text = r.content[0].text;
      assert.ok(text.includes(marker));
      assert.ok(text.includes(typed));
    });
  }
}

test('euro normalization preserves currency scales and other outcome units', () => {
  const exact_sentence = 'The team saved EUR 1.000,50 million and closed 30 tickets.';
  const audit = text => checkResultAsset(exact_sentence + ' ' + text, { ...known, exact_sentence }).derived_numbers;
  assert.deepEqual(audit('€1000.50 million across 30 tickets.'), []);
  assert.deepEqual(audit('€1000.50 across 30 requests.'), ['€1000.50', '30 requests']);
});
