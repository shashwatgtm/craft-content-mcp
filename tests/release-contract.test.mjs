import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spawn} from 'node:child_process';
const liveInventory=JSON.parse(readFileSync(new URL('../docs/live-tools-list-20261201.json',import.meta.url),'utf8')).result;
// CRAFT Content Improver gains a link to the shared result view. Every other byte is the live contract.
const widgetUri='ui://helix/results/v1.html';
const expected=JSON.stringify({...liveInventory,tools:liveInventory.tools.map(t=>t.name==='craft_content_improver'?{...t,_meta:{...t._meta,ui:{...t._meta?.ui,resourceUri:widgetUri},'openai/outputTemplate':widgetUri}}:t)});
test('complete tools/list bytes equal the pinned reviewed production contract over HTTP',async()=>{
 const {default:handler}=await import(new URL('../netlify/functions/mcp.mjs',import.meta.url));
 for(let id=1;id<=3;id++){
  const response=await handler(new Request('https://local.invalid/mcp',{method:'POST',headers:{'content-type':'application/json',accept:'application/json, text/event-stream'},body:JSON.stringify({jsonrpc:'2.0',id,method:'tools/list',params:{}})}));
  const message=await response.json();assert.ok(!message.error,JSON.stringify(message));assert.equal(JSON.stringify(message.result),expected);
 }
});
test('complete tools/list bytes equal the pinned reviewed production contract over compiled stdio',async()=>{
 const child=spawn(process.execPath,['dist/index.js'],{cwd:new URL('..',import.meta.url),stdio:['pipe','pipe','pipe']});
 let id=0,buffer='',errors='';const pending=new Map();child.stderr.on('data',d=>errors+=d);
 child.stdout.on('data',d=>{buffer+=d;let i;while((i=buffer.indexOf('\n'))>=0){const line=buffer.slice(0,i);buffer=buffer.slice(i+1);try{const message=JSON.parse(line);pending.get(message.id)?.(message)}catch{}}});
 const rpc=(method,params={})=>new Promise((resolve,reject)=>{const n=++id,timer=setTimeout(()=>{pending.delete(n);reject(Error('Timeout '+method+' '+errors))},30000);pending.set(n,message=>{clearTimeout(timer);pending.delete(n);message.error?reject(Error(JSON.stringify(message.error))):resolve(message.result)});child.stdin.write(JSON.stringify({jsonrpc:'2.0',id:n,method,params})+'\n')});
 try{
  await rpc('initialize',{protocolVersion:'2025-03-26',capabilities:{},clientInfo:{name:'release-contract',version:'1.0'}});child.stdin.write(JSON.stringify({jsonrpc:'2.0',method:'notifications/initialized'})+'\n');
  for(let i=0;i<3;i++)assert.equal(JSON.stringify(await rpc('tools/list')),expected);
 }finally{child.kill();}
});
