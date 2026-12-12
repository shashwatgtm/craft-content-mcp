import { readFileSync } from 'node:fs';
const liveInventory=JSON.parse(readFileSync(new URL('../../docs/live-tools-list-20261201.json',import.meta.url),'utf8')).result;
// CRAFT Content Improver gains a link to the shared result view. Every other byte is the live contract.
const widgetUri='ui://helix/results/v1.html';
export const inventory={...liveInventory,tools:liveInventory.tools.map(t=>t.name==='craft_content_improver'?{...t,_meta:{...t._meta,ui:{...t._meta?.ui,resourceUri:widgetUri},'openai/outputTemplate':widgetUri}}:t)};
