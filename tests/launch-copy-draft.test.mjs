import test from 'node:test';
import assert from 'node:assert/strict';
import { BUILD_PROFILE } from '../dist/build-profile.js';
import { evidenceIssues } from '../dist/checker-common.js';
import handler from '../netlify/functions/mcp.mjs';

const name = 'launch_copy_check';
const copy = 'Review 14 reports today.';
const record = {
  id: 'R', claim: copy, excerpt: copy, source: 'Review log', source_type: 'internal_record',
  source_date: '2026-02-03', status: 'verified_opened',
};
const rows = {
  assets: [{ label: 'Title', text: copy, character_limit: 24 }],
  claims: [record], as_of: '2026-12-23',
  dates: [{ date: '2026-12-25', weekday: 'Friday' }],
  quotes: [{ text: 'I read the report.', approval: 'approved_by_speaker', source: 'Written consent' }],
};

// The two public clients share the current build. Only the private Wave test
// profile can run the draft. Switch in memory in this test process only.
async function request(client, profile, args) {
  const saved = BUILD_PROFILE.profile;
  BUILD_PROFILE.profile = profile;
  try {
    const body = args === undefined ? { method: 'tools/list' }
      : { method: 'tools/call', params: { name, arguments: args } };
    const response = await handler(new Request('https://example.invalid/mcp', {
      method: 'POST',
      headers: {
        'content-type': 'application/json', accept: 'application/json, text/event-stream',
        'user-agent': client,
        'mcp-protocol-version': client === 'Claude' ? '2026-07-01' : '2025-11-25',
      },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, ...body }),
    }));
    assert.equal(response.status, 200);
    return (await response.json()).result;
  } finally {
    BUILD_PROFILE.profile = saved;
  }
}

function plain(result) {
  const text = result.content[0].text;
  assert.doesNotMatch(text, /[!‐‑‒–—―]|(?<!\d)-|-(?!\d)/u);
  assert.doesNotMatch(text, /\b(?:undefined|null|NaN)\b/);
  return text;
}

for (const client of ['ChatGPT', 'Claude']) {
  const draft = args => request(client, 'wave', args);

  test(`B ${client} keeps the draft private and checks complete rows without an assumed age limit`, async () => {
    assert.ok(!(await request(client, 'current')).tools.some(t => t.name === name));
    assert.equal((await request(client, 'current', rows)).isError, true);
    const result = await draft(rows);
    const s = result.structuredContent;
    assert.equal(s.status, 'NO_MECHANICAL_ISSUES');
    assert.deepEqual(s.counts, [{ label: 'Title', characters: 24, words: 4, limit: 24 }]);
    assert.deepEqual(s.dates, [{ date: '2026-12-25', weekday: 'Friday', actual: 'Friday' }]);
    assert.deepEqual(s.quoteStatuses, ['approved_by_speaker']);
    assert.equal(s.claimCount, 1);
    assert.match(plain(result), /24 characters/);
    assert.doesNotMatch(plain(result), /stale|MISSING|90 days/i);
  });

  test(`B ${client} names source_type for a log and still accepts a supplied web address`, async () => {
    const { source_type, ...log } = record;
    const issue = 'Evidence 1: MISSING source_type. For an internal record, set source_type to internal_record.';
    assert.deepEqual(evidenceIssues([log]), [issue]);
    const result = await draft({ ...rows, claims: [log] });
    assert.deepEqual(result.structuredContent.issues, [issue]);
    assert.match(plain(result), /source_type to internal_record/);
    const url = { ...log, source: 'https://example.invalid/log' };
    assert.deepEqual((await draft({ ...rows, claims: [url] })).structuredContent.issues, []);
    const wrong = await draft({ ...rows, claims: [{ ...log, source_type: 'url' }] });
    assert.match(plain(wrong), /web address/i);
    assert.doesNotMatch(plain(wrong), /MISSING source_type/);
  });

  test(`B ${client} keeps paste counts and weekday checks without inventing limits or a review date`, async () => {
    const result = await draft({ pasted_text: 'We review each request.\n\nNo further steps are needed.',
      dates: [{ date: '2026-12-25', weekday: 'Monday' }] });
    const s = result.structuredContent;
    assert.deepEqual(s.counts, [
      { label: 'Line 1', characters: 23, words: 4, limit: 'MISSING' },
      { label: 'Line 2', characters: 28, words: 5, limit: 'MISSING' },
    ]);
    assert.equal(s.dates[0].actual, 'Friday');
    assert.equal(s.claimCount, 'MISSING');
    assert.match(plain(result), /MISSING[^\n]*as_of/);
    assert.match(plain(result), /weekday mismatch/);
    assert.doesNotMatch(plain(result), /in the past|stale|USD|EUR|\$/);
  });

  test(`B ${client} reports missing row fields while keeping independent counts and dates`, async () => {
    const { excerpt, ...partial } = record;
    const result = await draft({ ...rows, claims: [partial],
      dates: [{ date: '2026-12-25' }, { date: '2026-12-22', weekday: 'Tuesday' }],
      quotes: [{ text: 'A short quote.', source: 'Review log' }] });
    // Preserve the text only refusal contract for incomplete required rows.
    assert.equal(result.isError, true);
    assert.match(plain(result), /MISSING[^\n]*excerpt/);
    assert.match(plain(result), /MISSING[^\n]*weekday/);
    assert.match(plain(result), /MISSING[^\n]*approval/);
    assert.match(plain(result), /24 characters/);
    assert.match(plain(result), /Friday/);
    assert.match(plain(result), /in the past/);
    assert.doesNotMatch(plain(result), /weekday mismatch|does not match|approved by speaker/i);
  });

  test(`B ${client} keeps a zero limit and flags unsupported units, punctuation and unresolved quotes`, async () => {
    const result = await draft({ ...rows,
      assets: [{ label: 'Title', text: 'The only choice — review 14 days!', character_limit: 0 }],
      quotes: [{ text: 'A short quote.', approval: 'unknown', source: 'Review log' }],
    });
    assert.equal(result.structuredContent.counts[0].limit, 0);
    const text = plain(result);
    for (const finding of [/character limit/, /numeric claim/, /superlative/, /dash/, /exclamation/, /speaker approval/])
      assert.match(text, finding);
  });

  test(`B ${client} distinguishes absent copy, missing lists and invalid fields`, async () => {
    for (const args of [{}, { pasted_text: '  ' }, { ...rows, assets: [] }]) {
      const result = await draft(args);
      assert.equal(result.isError, true);
      assert.match(plain(result), /MISSING[^\n]*(?:assets|launch text)/i);
    }
    const partial = await draft({ assets: rows.assets });
    assert.match(plain(partial), /MISSING[^\n]*claims/);
    assert.match(plain(partial), /24 characters/);
    const invalid = await draft({ ...rows, assets: [{ ...rows.assets[0], character_limit: -1 }] });
    assert.equal(invalid.isError, true);
    assert.match(plain(invalid), /character limit.*zero or more/i);
    assert.doesNotMatch(plain(invalid), /\$\.|"issues"/);
  });

  test(`B ${client} compares the supplied currency, period and small counts`, async () => {
    for (const [copy, excerpt] of [
      ['The fee was GBP 75 per week.', 'The fee was USD 75 per week.'],
      ['The fee was GBP 75 per week.', 'The fee was GBP 75 per month.'],
      ['The fee was GBP 75 per week.', 'The fee was 75 per week.'],
      ['We checked 4 reports today.', 'We checked 4 batches today.'],
    ]) {
      const review = excerpt => draft({
        pasted_text: copy, as_of: record.source_date, claims: [{ ...record, claim: copy, excerpt }],
      });
      assert.deepEqual((await review(copy)).structuredContent.issues, []);
      const result = await review(excerpt);
      assert.match(result.structuredContent.issues.join('\n'), /Evidence 1: .*numeric claim/);
      assert.match(result.structuredContent.issues.join('\n'), /Asset 1: .*numeric claim/);
      plain(result);
    }
  });

  test(`B ${client} preserves cents, grouped counts and billing periods`, async () => {
    for (const [copy, excerpt] of [
      ['The fee is USD 1,200.50 per week.', 'The fee is USD 1,200.75 per week.'],
      ['The fee is $8 monthly.', 'The fee is $8 weekly.'],
      ['We checked 2,025 reports today.', 'We checked 2,025 batches today.'],
    ]) {
      const result = await draft({ pasted_text: copy, as_of: record.source_date,
        claims: [{ ...record, claim: copy, excerpt }] });
      assert.match(plain(result), /Evidence 1: .*numeric claim/);
      assert.match(plain(result), /Asset 1: .*numeric claim/);
    }
    const matching = await draft({ pasted_text: 'The fee is GBP 1,200.50 per month.',
      claims: [{ ...record, claim: 'The fee is GBP 1200.50 monthly.', excerpt: 'The fee is GBP 1200.50 per month.' }] });
    assert.deepEqual(matching.structuredContent.issues, []);
  });

  test(`B ${client} keeps independent checks when a row lacks text or its limit`, async () => {
    const result = await draft({ ...rows,
      assets: [{ label: 'Title' }, { label: 'Note', text: 'A new review is ready.' }],
    });
    assert.equal(result.isError, true);
    const text = plain(result);
    assert.match(text, /Title: MISSING text/);
    assert.match(text, /Note: 22 characters, 5 words. Character limit: MISSING/);
    assert.match(text, /actual weekday: Friday/);
    assert.match(text, /approved by speaker/);
    assert.doesNotMatch(text, /0 characters|0 words/);
  });
}

for (const client of ['ChatGPT', 'Claude']) {
  test('F11 ' + client + ' explains who reports opening a source and what a clean result means', async () => {
    for (const args of [rows, { pasted_text: 'Read the shift notes.' }]) {
      const result = await request(client, 'wave', args);
      const warning = 'The caller reports whether they opened the source. A clean result does not establish truth.';
      assert.ok(plain(result).includes(warning));
      assert.ok(result.structuredContent.limitations.includes(warning));
    }
  });
}
