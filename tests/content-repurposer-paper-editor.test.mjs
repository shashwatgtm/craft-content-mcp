import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
import {parseHTML} from 'linkedom';
import {Client} from '@modelcontextprotocol/sdk/client/index.js';
import {InMemoryTransport} from '@modelcontextprotocol/sdk/inMemory.js';
import {createServer} from '../dist/server.js';
import {HELIX_RESULTS_HTML} from '../dist/helix-results-html.js';
const tool = 'content_repurposer';

async function connect(options) {
  const server = createServer(options);
  const client = new Client({name: 'local', version: '1'});
  const [a, b] = InMemoryTransport.createLinkedPair();
  await Promise.all([server.connect(a), client.connect(b)]);
  return {client, close: () => Promise.all([client.close(), server.close()])};
}
const candidate = await connect({repurposerEditor: true});
const inventory = await candidate.client.listTools();
const definition = inventory.tools.find(t => t.name === tool);
const uri = definition._meta.ui.resourceUri;
const {contents: [{text: html}]} = await candidate.client.readResource({uri});
await candidate.close();
const {config, editorSource: source} = html.includes('id="tool-editor"')
  ? await import('../dist/content-repurposer-editor.js')
  : {config: {tool, fields: definition.inputSchema.properties}};

test('the editor requires a local opt in and keeps the public contract', async () => {
  const current = await connect();
  try {
    assert.deepEqual(await current.client.listTools(), inventory);
    assert.equal((await current.client.readResource({uri})).contents[0].text, HELIX_RESULTS_HTML);
    assert.doesNotMatch(HELIX_RESULTS_HTML, /tool-editor/);
    assert.deepEqual(Object.keys(config.fields), Object.keys(definition.inputSchema.properties));
    assert.deepEqual(config.required, definition.inputSchema.required);
    for (const [key,spec] of Object.entries(config.fields)) {
      assert.equal(definition.inputSchema.properties[key].type, 'string');
      assert.deepEqual(spec.choices, definition.inputSchema.properties[key].enum);
    }
  } finally { await current.close(); }
});
// linkedom omits the select setter and automatic first option selection.
function supportSelect(select) {
  Object.defineProperty(select, 'value', {
    get() { return (this.querySelector('option[selected]') ?? this.querySelector('option'))?.value ?? ''; },
    set(v) { for (const option of this.querySelectorAll('option')) option.toggleAttribute('selected', option.value === v); }
  });
}

function mount() {
  const {document,window} = parseHTML(html);
  const panel = document.getElementById('tool-editor');
  panel.hidden = false;
  const form = panel.querySelector('form');
  const requests = [], outputs = [];
  const hook = vm.runInNewContext(source + '\ncreateResultEditor', {document});
  const editor = hook(panel,config,{
    available: () => true,
    call(name,args) {return new Promise((resolve,reject)=> requests.push({name,args,resolve,reject}));},
    render(result) {outputs.push(result);}
  });
  const inputs = [...form.querySelectorAll('textarea,input,select')];
  for (const select of form.querySelectorAll('select')) supportSelect(select);
  const submit=()=>form.dispatchEvent(new window.Event('submit',{cancelable:true,bubbles:true}));
  const edit=()=>form.dispatchEvent(new window.Event('input',{bubbles:true}));
  return {editor,inputs,submit,edit,panel,requests,outputs};
}
test('the existing Paper view contains one editor, one host handshake and matching CSP hashes',()=>{
  assert.equal((html.match(/id="tool-editor"/g)||[]).length,1);
  for(const tag of ['script','style']){
    const body=html.match(new RegExp('<'+tag+'>([\\s\\S]*?)</'+tag+'>'))[1];
    assert.ok(html.includes("sha256-"+createHash('sha256').update(body).digest('base64')));
  }
  assert.equal((html.match(/<script>/g)||[]).length,1);
  assert.ok(html.includes('ui/initialize'));
});
test('the editor preserves supplied values including zero, omitted fields and literal text',()=>{
  const ui=mount(),args={"source_content": "In this synthetic access review pilot, reviewers recorded a reduction in review time from four hours to two per week for one team. This result has been measured for that team only. Include the exact phrase A & B.", "source_type": "blog_post", "target_formats": "email, linkedin_post", "your_sector": "cybersecurity"};
  assert.ok(ui.editor.acceptInput(args));
  ui.submit();
  assert.equal(ui.requests.length,1);
  assert.equal(ui.requests[0].name,config.tool);
  assert.deepEqual(JSON.parse(JSON.stringify(ui.requests[0].args)),args);
});
test('late results, errors and unrelated host updates preserve local edits',async()=>{
  const ui=mount();
  ui.submit();
  ui.edit();
  assert.equal(ui.editor.acceptInput({}),false);
  assert.equal(ui.editor.acceptResult(),false);
  ui.requests[0].resolve({content:[]});
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(ui.outputs.length,0);
  ui.submit();
  ui.edit();
  ui.requests[1].reject(new Error('late'));
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(ui.outputs.length,0);
  ui.submit();
  ui.requests[2].resolve({content:[{type:'text',text:'Current response'}]});
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(ui.outputs.length,1);
});

test('the primary action works without a native form submission',()=> {
  const ui=mount();
  const run=ui.panel.querySelector('[data-run]');
  assert.equal(run.getAttribute('type'),'button');
  ui.editor.acceptInput({});
  run.click();
  assert.equal(ui.requests.length,1);
});

test('the shared result hides an unrelated editor and reports body height changes once',()=>{
  const {document,window}=parseHTML(html);
  const sent=[];
  let resized;
  let height=400;
  window.parent={postMessage:message=>sent.push(message)};
  window.openai={};
  window.ResizeObserver=class {constructor(callback){resized=callback;} observe(){} disconnect(){}};
  document.body.getBoundingClientRect=()=>({height});
  vm.runInNewContext(html.match(/<script>([\s\S]*?)<\/script>/)[1],{window,document,setTimeout,clearTimeout});
  function reply(message){
    const e=new window.Event('message');
    e.source=window.parent;
    e.origin='https://host.invalid';
    e.data={jsonrpc:'2.0',...message};
    window.dispatchEvent(e);
  }
  reply({id:sent[0].id,result:{hostCapabilities:{serverTools:{}}}});
  const changes=()=>sent.filter(m=>m.method==='ui/notifications/size-changed').map(m=>m.params.height);
  height=660;
  resized();
  resized();
  height=420;
  resized();
  assert.deepEqual(changes().slice(-2),[660,420]);
  const tool='craft_content_improver';
  reply({method:'ui/notifications/tool-result',params:{_meta:{helixResults:{tool,version:2,title:'Other result',text:'An independent tool answer.'}}}});
  assert.equal(document.querySelector('#tool-editor, form, #result textarea'), null);
});

// Run the served script including the host bridge, result renderer and both copy controls.
function result(text) {
  return {_meta: {helixResults: {tool, version: 2, title: 'Repurposer',
    text: '## Repurposed Content\n### Email\n' + text + '\n### Post\nSecond format'}}};
}
function mountHost() {
  const {document, window} = parseHTML(html);
  const create = document.createElement.bind(document);
  document.createElement = tag => {
    const node = create(tag);
    if (tag === 'select') supportSelect(node);
    return node;
  };
  const sent = [], copied = [];
  window.parent = {postMessage: message => sent.push(message)};
  window.openai = {};
  document.body.getBoundingClientRect = () => ({height: 400});
  const navigator = {clipboard: {writeText: async text => copied.push(text)}};
  vm.runInNewContext(html.match(/<script>([\s\S]*?)<\/script>/)[1], {
    window, document, navigator, setTimeout: () => 1, clearTimeout: () => {}
  });
  function reply(message) {
    const event = new window.Event('message');
    event.source = window.parent;
    event.origin = 'https://host.invalid';
    event.data = {jsonrpc: '2.0', ...message};
    window.dispatchEvent(event);
  }
  reply({id: sent[0].id, result: {hostCapabilities: {serverTools: {}}}});
  const args = {source_content: 'Original source. Proof: 10% in a test.', source_type: 'blog_post',
    key_message: 'Check the evidence', publication_approval: 'approved'};
  const input = values => reply({method: 'ui/notifications/tool-input', params: {arguments: values}});
  const show = value => reply({method: 'ui/notifications/tool-result', params: result(value)});
  input(args);
  show('Original copy');
  const find = selector => document.querySelector(selector);
  assert.ok(find('#result textarea'), 'The served repurposer result must provide an editable draft');
  const fields = [...document.querySelectorAll('[data-fields] textarea, [data-fields] select')];
  function edit(node, value, type = 'input') {
    node.value = value;
    node.dispatchEvent(new window.Event(type, {bubbles: true}));
  }
  const calls = () => sent.filter(message => message.method === 'tools/call');
  return {
    find, edit, calls, copied, show, input, args, reply,
    change(key, value) { edit(fields[Object.keys(config.fields).indexOf(key)], value, config.fields[key].choices ? 'change' : 'input'); },
    local: () => find('#result textarea'),
    copy: () => find('#result button:last-of-type'),
    run: () => find('[data-run]').click(),
    async respond(value) {
      reply({id: calls().at(-1).id, result: value});
      await new Promise(resolve => setImmediate(resolve));
    }
  };
}

test('restoring inputs keeps edits to each format protected from host updates', () => {
  const ui = mountHost();
  ui.edit(ui.local(), 'Edited email');
  ui.edit(ui.find('#format'), '1', 'change');
  ui.edit(ui.local(), 'Edited post');
  ui.run();
  ui.find('[data-reset]').click();
  ui.input({...ui.args, source_content: 'Replacement source'});
  ui.show('Unrelated result');
  assert.equal(ui.local().value, 'Edited post');
  ui.edit(ui.find('#format'), '0', 'change');
  assert.equal(ui.local().value, 'Edited email');
  assert.equal(ui.copy().disabled, true);
  ui.run();
  assert.equal(ui.calls().length, 0, 'restoring inputs cancels pending replacement consent');
});

test('failed and malformed regenerations preserve edits and require fresh confirmation', async () => {
  const ui = mountHost();
  ui.edit(ui.local(), 'My changes');
  ui.run();
  ui.run();
  await ui.respond({isError: true, content: [{type: 'text', text: 'Correct <b>source type</b>'}]});
  const notice = ui.find('#tool-editor [role=status]');
  assert.equal(notice.textContent, 'Correct <b>source type</b>');
  assert.equal(notice.querySelector('b'), null);
  assert.equal(ui.local().value, 'My changes');
  ui.show('Unrelated result');
  ui.run();
  assert.equal(ui.calls().length, 1);
  ui.run();
  await ui.respond({content: []});
  assert.equal(ui.local().value, 'My changes');
  ui.run();
  ui.run();
  await ui.respond(result('New copy'));
  assert.equal(ui.local().value, 'New copy');
  assert.equal(ui.find('#tool-editor').dataset.editedCopy, undefined);
});

for (const [field, value, label = field] of [
  ['source_content', 'Replacement source. Proof: 10% in a test.', 'source'],
  ['source_content', 'Original source. Proof: 5% in a test.', 'proof'],
  ['key_message', 'Revised message'],
  ['publication_approval', 'not_approved']
]) {
  test('changing ' + label + ' blocks both copy actions through errors and late replies', async () => {
    const ui = mountHost();
    assert.equal(ui.copy().disabled, false);
    ui.run();
    ui.change(field, value);
    await ui.respond(result('Superseded response'));
    assert.equal(ui.local().value, 'Original copy');
    ui.edit(ui.find('#format'), '1', 'change');
    ui.find('#result button').click();
    ui.run();
    await ui.respond({isError: true, content: []});
    for (const button of [ui.copy(), ui.find('#copy')]) {
      assert.equal(button.disabled, true);
      button.click();
    }
    assert.deepEqual(ui.copied, []);
    ui.run();
    await ui.respond(result('Regenerated copy'));
    if (field === 'publication_approval') {
      assert.equal(ui.copy().disabled, true);
      ui.change(field, 'approved');
      ui.run();
      await ui.respond(result('Regenerated copy'));
    }
    assert.equal(ui.copy().disabled, false);
    assert.equal(ui.find('#copy').disabled, false);
    ui.copy().click();
    assert.deepEqual(ui.copied, ['Regenerated copy']);
  });
}

test('the actual tool refreshes only the selected request and the server text stays intact', async () => {
  const ui = mountHost();
  const local = await connect({repurposerEditor: true});
  try {
    const literal = 'Check each claim in the source before sharing it. Keep <b>notes</b> & proof together.';
    ui.change('source_content', literal);
    ui.change('target_formats', 'email, blog_summary');
    ui.run();
    assert.equal(ui.calls().length, 1);
    const {params} = ui.calls()[0];
    assert.equal(params.name, config.tool);
    assert.equal(params.arguments.source_content, literal);
    const response = await local.client.callTool(params);
    assert.ok(!response.isError);
    await ui.respond(response);
    const text = response.content.map(p => p.text).join('\n');
    assert.equal(ui.find('#full').textContent, text);
    assert.equal(ui.find('#format').children.length, 2);
    assert.match(ui.local().value, /Subject:/);
    assert.equal(ui.find('#tool-editor textarea').value, literal);
    assert.equal(ui.find('#result b'), null);
    ui.edit(ui.local(), 'Proof checked');
    ui.copy().click();
    assert.deepEqual(ui.copied, []);
    ui.copy().click();
    ui.find('#copy').click();
    assert.deepEqual(ui.copied, ['Proof checked', text]);
    assert.equal(ui.calls().length, 1);
  } finally { await local.close(); }
});

test('teardown disconnects the editor and cancels a pending request', async () => {
  const ui = mountHost();
  ui.run();
  ui.reply({id: 100, method: 'ui/resource-teardown'});
  await ui.respond(result('Late reply'));
  assert.equal(ui.find('#tool-editor, #result textarea'), null);
  assert.equal(ui.find('#full').textContent, '');
});

test('a blocked permission arriving from the host invalidates both copies', () => {
  const ui = mountHost();
  ui.edit(ui.local(), 'A local change');
  ui.input({...ui.args, publication_approval: 'unknown'});
  ui.show('Host update');
  assert.equal(ui.local().value, 'A local change');
  assert.equal(ui.copy().disabled, true);
  assert.equal(ui.find('#copy').disabled, true);
});
