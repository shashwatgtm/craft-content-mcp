import assert from 'node:assert/strict';
import test from 'node:test';
import handler from '../netlify/functions/mcp.mjs';

// Both clients use the current server. Exercise the supported protocol and
// the newer version handled by the Claude compatibility path.
function clients(title, run) {
  for (const [agent, version] of [['ChatGPT', '2025-11-25'], ['Claude', '2026-07-01']]) {
    test(agent + ' ' + title, async () => {
      async function call(name, args) {
        const response = await handler(new Request('https://local.invalid/mcp', {
          method: 'POST',
          headers: {
            'content-type': 'application/json', accept: 'application/json, text/event-stream',
            'user-agent': agent, 'mcp-protocol-version': version,
          },
          body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } }),
        }));
        assert.equal(response.status, 200);
        const { result } = await response.json();
        assert.ok(!result.isError, result.content[0].text);
        return result.content[0].text;
      }
      const reuse = (source, options) => call('content_repurposer', {
        source_type: 'blog_post', source_content: source, ...options,
      });
      await run({ call, reuse });
    });
  }
}

const measured = 'In an 8 week pilot at one depot, missed scans fell from 17% to 4%, as measured by the customer.';
clients('A1 QA2 keeps the scope, rates and measurer on one stat card', async ({ reuse }) => {
  const text = await reuse(measured);
  assert.ok(text.includes('**Stat Card 1:**\n> In an 8 week pilot at one depot, missed scans fell from 17% to 4%, as measured by the customer.'));
  assert.match(text, /Proof Items Found\*\* \| 1 \(1 usable/);
  assert.doesNotMatch(text, /Not given: a proof line|No cards are ready/);
  for (const unsafe of [
    'In an 8 week pilot at one depot, missed scans could fall from 17% to 4%, as measured by the customer.',
    'In an 8 week pilot at one depot, missed scans fell from 17% to 4%.',
    'In an illustrative 8 week pilot, missed scans fell from 17% to 4%, as measured by the customer.',
    measured + ' The result was not measured.',
    'In a 4 week pilot, errors fell from 14% to 6%, as measured by an unknown party.',
    'Proof: In a 4 week pilot, errors could fall from 14% to 6%, as measured by the customer.',
    'Proof: In a 4 week pilot, errors fell from 14% to 6%, as measured by the customer. The customer retracted the result.',
  ]) assert.doesNotMatch(await reuse(unsafe), /Stat Card/);
});

clients('A1 QA2 keeps labelled results intact and includes measured prose alongside other proof', async ({ reuse }) => {
  const text = await reuse('Proof: In a 3 month trial, returns fell from 7.5% to 3.2%, as measured by the team.\n' + measured);
  assert.ok(text.includes('> In a 3 month trial, returns fell from 7.5% to 3.2%, as measured by the team.'));
  assert.ok(text.includes('> In an 8 week pilot at one depot, missed scans fell from 17% to 4%, as measured by the customer.'));
  assert.match(text, /Proof Items Found\*\* \| 2 \(2 usable/);
});

clients('A1 QA2 accepts a calendar quarter and keeps both units', async ({ reuse }) => {
  const text = await reuse('In Q3 2026, errors fell from 14% to 6%, as measured by the customer.');
  assert.ok(text.includes('**Stat Card 1:**\n> In Q3 2026, errors fell from 14% to 6%, as measured by the customer.'));
});
