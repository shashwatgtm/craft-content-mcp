import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {createHash} from 'node:crypto';
import {default as handler} from '../netlify/functions/mcp.mjs';import {CHAIN_RESULTS_HTML} from '../dist/chain-results-html.js';
const sha=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
const fixture=JSON.parse(readFileSync(new URL('./fixtures/chain-existing-baseline.json',import.meta.url)));
const known=JSON.parse(readFileSync(new URL('./fixtures/customer-result-known.json',import.meta.url)));
const rpc=async(method,params={})=>{const response=await handler(new Request('https://local.invalid/mcp',{method:'POST',headers:{'content-type':'application/json',accept:'application/json, text/event-stream'},body:JSON.stringify({jsonrpc:'2.0',id:1,method,params})}));const msg=await response.json();assert.ok(!msg.error,JSON.stringify(msg));return msg.result;};
test('draft inventory has nine tools; existing eight definitions and pinned example answers equal the base byte for byte',async()=>{
 const {tools}=await rpc('tools/list');assert.equal(tools.length,9);
 for(const f of fixture.tools)assert.equal(sha(tools.find(t=>t.name===f.name)),f.sha,f.name);
 for(const f of fixture.cases)assert.equal(sha(await rpc('tools/call',{name:f.name,arguments:f.args})),f.sha,f.name);
});

test('every other tool returns the same serialized MCP response as sync-live-20261201', async () => {
  const read = name => JSON.parse(readFileSync(new URL(`./fixtures/${name}`, import.meta.url), 'utf8'));
  const baseline = read('other-tool-outputs-20261201.json');
  const samples = read('round5-reader-cases.json');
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

test('an inline date or the size of the pilot cannot fill in a missing result number', async () => {
  for (const [exact_sentence, measured_result] of [
    ['On 10 November 2026 the pilot made renewals easier to review (customer record).', false],
    ['On November 10, 2026 the pilot made renewals easier to review (customer record).', true],
    ['In a pilot with 12 accounts, the team made renewals easier to review (customer record).', true],
  ]) {
    const { assets, gaps } = await approvedDrafts({ exact_sentence, measured_result });
    assert.ok(gaps.includes('The result is missing a number.'));
    for (const { text } of assets) assert.match(text, /The result is missing a number\./);
  }
});

test('a coordinated outcome needs its own figure even beside a quantified result', async () => {
  const exact_sentence = 'The pilot cut review time by 15% and helped owners agree on the handoff, saved 2 FTEs (customer record).';
  const { assets, gaps } = await approvedDrafts({ exact_sentence });
  assert.ok(gaps.includes('A number is missing for this result: helped owners agree on the handoff'));
  for (const { text } of assets) {
    assert.match(text, /\* The pilot cut review time by 15%\n\* helped owners agree on the handoff\. This result is missing a number\.\n\* saved 2 FTEs/);
  }
});

test('new chain uses the derived view; protocol output and full text stay identical in repeat and parallel calls',async()=>{
 const a=await rpc('tools/call',{name:'customer_result_to_content',arguments:known});assert.equal(a.structuredContent.status,'pass');
 assert.equal(a._meta.helixResults.text,a.content[0].text);assert.deepEqual(await rpc('tools/call',{name:'customer_result_to_content',arguments:known}),a);
 const parallel=await Promise.all(Array.from({length:3},()=>rpc('tools/call',{name:'customer_result_to_content',arguments:known})));parallel.forEach(b=>assert.deepEqual(b,a));
 const list=await rpc('resources/list');assert.equal(list.resources.filter(r=>r.uri==='ui://helix/results/v1.html').length,1);assert.equal(list.resources.filter(r=>r.uri==='ui://helix/results/chains/v1.html').length,1);
 assert.equal((await rpc('resources/read',{uri:'ui://helix/results/chains/v1.html'})).contents[0].text,CHAIN_RESULTS_HTML);
});
test('display only view has matching CSP hashes and no network, HTML interpolation or local storage',()=>{
 for(const tag of ['script','style']){const body=CHAIN_RESULTS_HTML.match(new RegExp('<'+tag+'>([\\s\\S]*?)</'+tag+'>'))[1];assert.ok(CHAIN_RESULTS_HTML.includes(tag+"-src 'sha256-"+createHash('sha256').update(body).digest('base64')+"'"));}
 assert.doesNotMatch(CHAIN_RESULTS_HTML,/innerHTML|eval\(|fetch\(|localStorage|sessionStorage|document\.cookie|tools\/call/);assert.match(CHAIN_RESULTS_HTML,/ui\/message/);
});
test('nested approval fields reject malformed data and markup without changing the locked sentence',async()=>{
 for(const args of [{...known,approval:{status:'written',uses:'post'}},{...known,proof_details:{reporter:'<img src=x>'}},{...known,buyer_view:'<script>steal</script>'}]){const a=await rpc('tools/call',{name:'customer_result_to_content',arguments:args});assert.equal(a.isError,true);assert.doesNotMatch(a.content[0].text,/<script>|<img/);}
});
test('a published story above the short text transport limit reaches the chain, while its own cap still holds',async()=>{
 const published_story=known.exact_sentence+' '+('The public story keeps its scope clear. '.repeat(120));
 assert.ok(published_story.length>4000&&published_story.length<16000);
 const good=await rpc('tools/call',{name:'customer_result_to_content',arguments:{...known,story_published:true,published_story}});assert.ok(!good.isError,good.content[0].text);assert.equal(good.structuredContent.assets.length,3);
 const bad=await rpc('tools/call',{name:'customer_result_to_content',arguments:{...known,story_published:true,published_story:'A'.repeat(16001)}});assert.equal(bad.isError,true);
});
test('compiled stdio exposes nine tools and returns the same new chain answer as hosted HTTP',async()=>{
 const {Client}=await import('@modelcontextprotocol/sdk/client/index.js');const {StdioClientTransport}=await import('@modelcontextprotocol/sdk/client/stdio.js');
 const transport=new StdioClientTransport({command:process.execPath,args:['dist/index.js'],cwd:new URL('..',import.meta.url).pathname,stderr:'pipe'});const client=new Client({name:'chain-stdio-test',version:'1.0'});
 try{await client.connect(transport);assert.equal((await client.listTools()).tools.length,9);const result=await client.callTool({name:'customer_result_to_content',arguments:known});assert.deepEqual(result,await rpc('tools/call',{name:'customer_result_to_content',arguments:known}));}finally{await client.close();}
});
