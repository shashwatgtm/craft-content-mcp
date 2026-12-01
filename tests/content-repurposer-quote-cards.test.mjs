import assert from 'node:assert/strict';
import { test } from 'node:test';
import { generateContentRepurposer } from '../dist/content-repurposer.js';

function quoteCards(source_content) {
  const response = generateContentRepurposer({ source_type: 'case_study', source_content, target_formats: 'quote_cards' });
  return response.split('### Quote Cards')[1].split('## Source Notes')[0];
}

test('narrator observations remain statistics and carry their scope', () => {
  const cards = quoteCards('In October 2026, Juniper Components ran a pilot with Alder Ledger. The accounts payable team reported that median invoice review time fell from 12 to 9 minutes across 84 invoices. This measurement came from one plant. The team has not measured cash savings.');
  assert.doesNotMatch(cards, /\*\*Quote Card \d+/);
  assert.match(cards, /\*\*Stat Card \d+/);
  assert.match(cards, /12 to 9 minutes across 84 invoices/);
  assert.match(cards, /one plant/);
});

test('cards copy exact attributed speech and omit titles, anonymous words and role only statements', () => {
  const cards = quoteCards([
    'The outline calls this step "the review that catches a duplicate".',
    'Dana Whitfield said, “we can trace each flag to the invoice.”',
    '“We review the flagged invoices first,” said Ómar Reyes.',
    'The Accounts Payable Manager said, "We moved that review into our queue."',
    'Proof: Customer quote: "We saw the new screen."; Quote from Priya Rao, Controller: "The team saw the flag."',
  ].join('\n'));
  assert.equal((cards.match(/\*\*Quote Card \d+/g) || []).length, 3);
  assert.match(cards, /> "we can trace each flag to the invoice\."\n>\n> Dana Whitfield/);
  assert.match(cards, /> "We review the flagged invoices first,"\n>\n> Ómar Reyes\n/);
  assert.match(cards, /> "The team saw the flag\."\n>\n> Priya Rao, Controller/);
  assert.doesNotMatch(cards, /catches a duplicate|moved that review|saw the new screen/);
});
