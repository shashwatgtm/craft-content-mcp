// Synthetic observations. Each row fixes the expected evidence independently
// of the parser, and runs against both supported client paths.
import assert from 'node:assert/strict';
import test from 'node:test';
import handler from '../netlify/functions/mcp.mjs';

const intro = 'The store checks each refund before closing.';
const scope = 'In a 7 week trial at three stores, ';
const range = 'incorrect refunds fell from 16% to 9%';
const relative = 'incorrect refunds fell 17% relative to the previous month';
const credits = [', according to the team', ', measured by the operations lead', ', AS MEASURED BY THE CUSTOMER'];
const other = 'In a 5 week pilot at two sites, delays fell from 18% to 8%, measured by the team';
const paths = ['prose', 'list', 'quote', 'listed quote'];

function source(path, words) {
  if (path === 'only') return 'Proof: ' + words + '.';
  const line = path.includes('quote') ? 'Customer quote: “' + words + '.”' : words;
  if (path === 'mixed') return intro + '\nProof: ' + words + '; ' + other + '.';
  if (path === 'list') return intro + '\nProof: ' + line + '; The gate stayed open.';
  if (path === 'listed quote') return intro + '\nEvidence: The gate stayed open; ' + line;
  return intro + '\n' + line + (path === 'prose' ? '.' : '');
}

const cases = [];
function check(group, finding, path, words, expected = 'hold') {
  cases.push({ group, finding, path, words, expected });
}

// The report's fault and decline share a sentence, not a reporter.
for (const join of ['as', 'until', 'while', 'before', 'after', 'since', '']) {
  for (const change of [range, relative]) {
    const words = (join ? 'the team reported a till fault ' + join + ' ' : '') + change + ' in a 7 week trial at three stores';
    if (change === range) check('report', 'R4.2', 'prose', words);
    check('report', 'R4.1', 'list', words);
    for (const path of ['quote', 'listed quote']) check('report', 'R4.3', path, words);
  }
}
for (const path of ['quote', 'listed quote']) {
  for (const change of [range, relative]) {
    check('report', 'R4.3', path, 'The team reported a till fault. ' + change[0].toUpperCase() + change.slice(1) + ' in a 7 week trial at three stores');
  }
}
for (const credit of credits) {
  for (const path of paths) {
    for (const link of ['versus', 'compared with']) {
      check('report', 'R6.1', path, scope + 'incorrect refunds were 9% ' + link + ' 16% the previous month' + credit, 'keep');
    }
    check('report', path === 'prose' ? 'R4.2' : path === 'list' ? 'R4.1' : 'R4.3', path, scope + range + credit, 'keep');
  }
  check('report', 'R6.1', 'only', scope + 'incorrect refunds were 9% versus 16%' + credit, 'keep');
}

// Recheck the twelve single figure orders with absent, invalid and direct credit.
for (const change of [
  'compared with the previous month, incorrect refunds fell 17%',
  'versus the previous month, incorrect refunds fell 17%',
  'since the previous month, incorrect refunds fell 17%',
  'incorrect refunds, relative to the previous month, fell 17%',
  'incorrect refunds fell 17% compared with the month before',
  'incorrect refunds fell 17% versus the prior month',
  'relative to the previous month, incorrect refunds fell 17%',
  relative,
  'incorrect refunds fell by 17% compared to last month',
  'incorrect refunds dropped 17% against the previous month',
  'incorrect refunds, versus the prior month, fell by 17%',
  'compared with last month, 17% fewer refunds were incorrect',
]) {
  for (const path of ['list', 'quote', 'listed quote']) {
    const id = path === 'list' ? 'R4.1' : 'R4.3';
    for (const credit of ['', ', according to the plan', credits[1]]) {
      check('report', id, path, scope + change + credit, credit === credits[1] ? 'keep' : 'hold');
    }
  }
}

// Fresh cases. A verb describing a different object must never be
// sufficient, even when the connecting words are unfamiliar.
const connections = [
  'as', 'until', 'while', 'since', 'before', 'after', 'just as', 'even as',
  'up until', 'at the same time as', 'not long before', 'around the time',
  'on the day that', 'during which time', 'by which time', 'at which point',
  'whereupon', 'whenever', 'because', 'although', 'even though', 'whereas',
  'once', 'shortly after', 'prior to the point when', 'as soon as',
  'in the week when', 'moments before', 'on the morning that', 'and later',
  'despite the fact that', 'at a point when',
];
const events = [
  'the team reported a scanner failure', 'the customer recorded an outage',
  'the operator reported a power cut', 'the lead tracked a printer fault',
  'the client reported a rota change', 'the team measured the loading bay',
  'the team reported that a register froze', 'the team recorded a broken lock',
];
for (const [i, link] of connections.entries()) {
  const event = events[i % events.length];
  const trial = ' during a 7 week trial at three stores';
  check('fresh', 'R4.1', 'list', event + ' ' + link + ' ' + (i % 2 ? relative : range) + trial);
  check('fresh', 'R4.2', 'prose', event + ' ' + link + ' ' + range + trial);
  check('fresh', 'R4.3', i % 2 ? 'listed quote' : 'quote', event + ' ' + link + ' ' + range + trial);
  check('fresh', 'R4.1', 'list', scope + event + ' ' + link + ' ' + (i % 2 ? range : relative));
  check('fresh', 'R4.2', 'prose', 'Over a 6 week pilot at four branches, ' + events[(i+3)%events.length] + ' ' + link + ' disputed payments dropped from 13% to 6%');
  check('fresh', 'R4.3', i % 2 ? 'quote' : 'listed quote',
    'During a 4 week trial at two counters, ' + events[(i+5)%events.length] + ' ' + link + ' posting errors decreased from 12% to 5%');
}
for (const [finding, path] of [['R4.1','list'], ['R4.2','prose'], ['R4.3','quote']]) {
  for (const text of [
    'According to the team, a till jam occurred just as ',
    'The customer reported a failed scan coinciding with a day when ',
    'The team measured the loading bay and later ',
    'The operator reported a power cut notwithstanding the fact that ',
    'The lead recorded an outage, at which point ',
    'The team reported that a till failed even as ',
    'A till fault was reported by the operator until ',
    'The team reported a stock issue right when ',
    'The team reported a late delivery just as ',
    'The team reported a lock failure simultaneously with news that ',
  ]) check('fresh', finding, path, text + range + ' in a 7 week trial at three stores');
  for (const text of [
    'the team did not report that ' + range,
    'the team may have reported that ' + range,
    'the team reportedly measured a stock shortage as ' + range,
    'the team reported only a fault, not whether ' + range,
    range + ' in the wake of a printer fault reported by the operator',
    range + ' amid a staffing shortage recorded by the team',
    range + ' alongside an outage reported by the customer',
    'the operator recorded a jam, after which ' + range,
    'a power cut was reported by the team just as ' + range,
    'the team reported a fault but never measured whether ' + range,
    'the customer reported a failed scan. Incorrect refunds fell from 16% to 9% during the 7 week trial',
  ]) check('fresh', finding, path, scope + text);
  for (const text of [
    scope + 'the team reported that ' + range,
    scope + 'the customer measured ' + range,
    scope + range + ' (customer reported)',
    'According to the operations lead, ' + range + ' in a 7 week trial at three stores',
    'The team reported that ' + range + ' during a 7 week trial at three stores',
    scope + range + ', as measured by the store team',
  ]) check(text.includes('stores, the') ? 'fresh' : 'control', finding, path, text, 'keep');
}
for (const event of events) {
  check('fresh', 'R4.1', 'mixed', scope + event + ' even as ' + range, 'other');
  for (const path of ['quote', 'listed quote']) {
    const sentence = event[0].toUpperCase() + event.slice(1);
    check('fresh', 'R4.3', path, sentence + '. ' + scope + relative);
    check('fresh', 'R4.3', path, scope + range + '. ' + sentence);
    check('fresh', 'R4.3', path, sentence + '. ' + scope + range + credits[1], 'keep');
    check('fresh', 'R4.3', path, scope + range + credits[0] + '. ' + sentence, 'keep');
  }
}
for (const path of ['quote','listed quote']) {
  for (const change of [range, relative]) {
    check('fresh', 'R4.3', path, 'The team reported a till fault. ' + scope + change);
  }
  for (const separator of ['. ', '? ', '! ', '; ']) {
    check('fresh', 'R4.3', path, 'The team reported the broken latch' + separator + scope + range);
  }
  check('fresh', 'R4.3', path, scope + range + '. The team reported that the lock stuck');
  check('fresh', 'R4.3', path, scope + range + '. The team measured this result');
  check('fresh', 'R4.3', path, 'The customer measured the figures. ' + scope + range);
  check('fresh', 'R4.3', path, 'The team reported a broken till. ' + scope + range + ' according to the plan');
  check('fresh', 'R4.3', path, scope + range + credits[0] + '. ' + scope + relative);
  check('control', 'R4.3', path, scope + range + credits[0] + '. The register stayed open', 'keep');
}

// Two directly linked bounds describe one observation. Two independent
// measurements still need independent attribution.
const pairs = [
  'refund errors were 6% versus 13%',
  'refund errors were 6% compared with 13%',
  'refund errors were 6% compared to 13%',
  'refund errors were 6% vs 13%',
  'refund errors were 6% vs. 13%',
  'refund errors were 6% against 13%',
  'refund errors were 6%, compared with 13%',
  'refund errors were 6%, versus 13%',
  'refund errors were 6.4% versus 13.5%',
  'refund errors were 6.4% compared with 13.5%',
  'refund errors fell to 6% versus 13% previously',
  'refund errors fell to 6% compared with 13% previously',
  'refund errors were 6 percent versus 13 percent',
  'refund errors were 6 percent compared with 13 percent',
  'refund errors were 6 % versus 13 %',
  'refund errors were 6 % compared with 13 %',
  'refund errors were 6% versus 13% last month',
  'refund errors were 6% compared with 13% last month',
  'refund errors stood at 6% versus 13% the previous month',
  'refund errors stood at 6% compared with 13% the previous month',
  'refund errors reached 6% versus 13% a month earlier',
  'refund errors reached 6% compared with 13% a month earlier',
  'refund errors averaged 6% versus 13% in the prior month',
  'refund errors averaged 6% compared with 13% in the prior month',
  'refund errors were 6% this month versus 13% last month',
  'refund errors were 6% this month compared with 13% last month',
  'refund errors were 6% versus the previous 13%',
  'refund errors were 6% compared with the previous 13%',
  'compared with 13% last month, refund errors were 6%',
  'versus 13% last month, refund errors were 6%',
  'compared to 13% previously, refund errors fell to 6%',
  'against 13% in the prior month, refund errors were 6%',
  'refund errors dropped 6% versus 13% last month',
  'refund errors fell by 6% compared with 13% last month',
  'refund errors fell 6 percent versus 13 percent in the previous month',
];
for (const [i, pair] of pairs.entries()) {
  for (const path of ['list', 'quote', 'listed quote']) {
    check('fresh', 'R6.1', path, scope + pair + credits[i%3], 'keep');
    check('fresh', 'R6.1', path, scope + pair + ['', ', according to the plan', ', not measured by the team', ', possibly measured by the team'][i%4]);
  }
}
for (const path of paths) {
  for (const credit of credits) {
    check('control', 'R6.1', path, scope + 'refund errors declined from 13% to 6%' + credit, 'keep');
    check('control', 'R6.1', path, scope + 'refund errors were 6% versus the previous month' + credit, 'keep');
  }
  for (const link of ['versus','compared with']) {
    check('fresh', 'R6.1', path, scope + 'incorrect refunds were 6% ' + link + ' 13% for disputed payments' + credits[1]);
    check('fresh', 'R6.1', path, scope + 'incorrect refunds were 6% ' + link + ' a 13% rise in late shipments' + credits[1]);
  }
}

for (const [index, {group, finding, path, words, expected}] of cases.entries()) {
  for (const [client, version] of [['ChatGPT','2025-11-25'], ['Claude','2026-07-01']]) {
    test([client, 'Recheck6', group, finding, index+1, path, expected].join(' '), async () => {
      const args = {source_type:'blog_post', source_content:source(path, words)};
      const request = new Request('https://local.invalid/mcp', {
        method:'POST', headers:{'content-type':'application/json',accept:'application/json, text/event-stream',
          'user-agent':client, 'mcp-protocol-version':version},
        body:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/call',params:{name:'content_repurposer',arguments:args}}),
      });
      const response = await handler(request);
      assert.equal(response.status, 200);
      const {result} = await response.json();
      assert.ok(!result.isError, words);
      const text = result.content[0].text;
      const cards = text.split('### Quote Cards')[1]?.split('## Source Notes')[0] || '';
      const usable = Number(text.match(/Proof Items Found\*\* \| \d+ \((\d+) usable/)?.[1] || 0);
      if (expected === 'hold') {
        assert.equal(usable, 0, words);
        assert.doesNotMatch(cards, /\*\*(?:Quote|Stat) Card \d+:/, words);
      } else if (expected === 'other') {
        assert.equal(usable, 1, words);
        assert.ok(cards.includes('> ' + other + '.'), words);
        assert.doesNotMatch(cards, /incorrect refunds/i, words);
      } else {
        if (path !== 'quote') assert.equal(usable, 1, words);
        if (path.includes('quote')) {
          assert.ok(cards.includes('> "' + words + '."'), words);
          if (words.includes('. ')) {
            // The period in vs. belongs to a single quoted observation.
            const measured = words.includes(' vs. ') ? 'Customer quote: “' + words + '.”'
              : words.split('. ').find(line => line.includes(range)) + '.';
            const stats = cards.split(/\*\*Stat Card \d+:\*\*/).slice(1);
            assert.equal(stats.length, 1, words);
            assert.equal(stats[0].trimStart().split('\n')[0], '> ' + measured, words);
          }
        } else {
          assert.ok(cards.includes('> ' + words + '.'), words);
          assert.equal(cards.match(/\*\*Stat Card \d+:/g)?.length, 1, words);
        }
      }
    });
  }
}
