import { createHash } from 'node:crypto';
import { HELIX_RESULTS_HTML } from './helix-results-html.js';
import { config, editorSource } from './content-repurposer-editor.js';
// Compose only the optional preview. Leave the original view available byte for byte.
// Refuse a changed upstream insertion point so copy or host checks cannot silently disappear.
let html = HELIX_RESULTS_HTML;
function replace(before, after) {
    if (html.split(before).length !== 2)
        throw new Error('The upstream view changed at ' + before.slice(0, 70));
    html = html.replace(before, () => after);
}
const form = '<details id="tool-editor" hidden><summary>Edit inputs</summary><form><div data-fields></div><button type="button" data-run>Run again</button><button type="button" data-reset>Restore inputs</button><p role="status" aria-live="polite"></p></form></details>';
replace('</main>', form + '</main>');
replace('</style>', '#tool-editor textarea,#tool-editor input,#tool-editor select,#result textarea{box-sizing:border-box;width:100%;max-width:100%;padding:.55rem;font:inherit;color:inherit;background:var(--paper,#fff);border:1px solid currentColor;border-radius:.4rem}#tool-editor label{display:block;margin:.8rem 0}#tool-editor fieldset{min-width:0;margin:.6rem 0}#tool-editor button{margin:.4rem .5rem .4rem 0}</style>');
const definition = JSON.stringify(config);
const connection = `let serverTools = false;
 const calls = new Map();
 let callId = 0;
 function callResultTool(name, args) {
   if (window.parent === window && window.openai?.callTool) return window.openai.callTool(name, args);
   return new Promise((resolve, reject) => {
     const id = 'helix-editor-' + (++callId);
     const timer = setTimeout(() => { calls.delete(id); reject(new Error('Host response timed out')); }, 30000);
     calls.set(id, {resolve, reject, timer});
     window.parent.postMessage({jsonrpc:'2.0', id, method:'tools/call', params:{name,arguments:args}},hostOrigin);
   });
 }
 const panel = $('tool-editor');
 panel.remove();
 const editor = createResultEditor(panel, ${definition}, {
   available: () => !panel.hidden && ((ready && serverTools) || (window.parent === window && typeof window.openai?.callTool === 'function')),
   call: callResultTool,
   render(result) {
     const view = result?._meta?.helixResults ?? result?.toolResponseMetadata?.helixResults;
     if (view?.version !== 2 || view.tool !== ${JSON.stringify(config.tool)} || typeof view.title !== 'string' || typeof view.text !== 'string') return false;
     if (!formatsOf(sectionsOf(view.text)).some(format => format.text.trim())) return false;
     receive(result);
     return true;
   }
 });
 if (window.openai?.toolInput) editor.acceptInput(window.openai.toolInput);
 `;
replace(' const roles=', editorSource + '\n' + connection + '\n const roles=');
replace('ready=true;hostOrigin=e.origin;', 'ready=true;hostOrigin=e.origin;serverTools=!!m.result?.hostCapabilities?.serverTools;editor.sync();');
replace("if(m.method==='ui/notifications/tool-input')clear", `if (calls.has(m.id)) {
   const call = calls.get(m.id); clearTimeout(call.timer); calls.delete(m.id);
   if (m.error) call.reject(new Error('Host call failed')); else call.resolve(m.result);
   return;
 }
 if(m.method==='ui/notifications/tool-input' && editor.acceptInput(m.params?.arguments))clear`);
replace("if(m.method==='ui/notifications/tool-result')receive", "if(m.method==='ui/notifications/tool-result' && editor.acceptResult())receive");
replace("if(m.method==='ui/resource-teardown'){clear", "if(m.method==='ui/resource-teardown'){editor.close();for(const call of calls.values()){clearTimeout(call.timer);call.reject(new Error('View closed'));}calls.clear();clear");
replace("if(g&&Object.hasOwn(g,'toolOutput'))receive", "if(g?.toolInput)editor.acceptInput(g.toolInput);if(g&&Object.hasOwn(g,'toolOutput')&&editor.acceptResult())receive");
// Check the same sections the view renders before discarding any local edits.
const contentStart = 'function content(){const root=$(\'result\');';
const formatLoop = "const formats=[];let active=false;for(const s of data.sections){if(s.level===2)active=s.heading==='Repurposed Content';else if(active&&s.level===3)formats.push(s);}";
replace(contentStart + formatLoop, 'function formatsOf(sections){' + formatLoop.replace('data.sections', 'sections') + 'return formats;}\n ' + contentStart + 'const formats=formatsOf(data.sections);');
replace('root.append(label,pick,output);draw();', 'root.append(label,pick,output);draw();addCopyEditor(root,formats,pick,editor);');
replace("if(!data)return;const text=data.text;", "if(!data||editor.copyBlock())return;const text=data.text;");
// The shared view must never place input controls in another tool's result.
replace('data={...view,sections:sectionsOf(view.text)};', `
   panel.hidden = view.tool !== ${JSON.stringify(config.tool)};
   if (panel.hidden) panel.remove();
   else document.querySelector('main').append(panel);
   editor.sync();
   data={...view,sections:sectionsOf(view.text)};`);
const observe = `let lastHeight;
 const sizeObserver = typeof window.ResizeObserver === 'function' ? new window.ResizeObserver(resize) : null;
 sizeObserver?.observe(document.body);
 function resize(){
   if (!ready) return;
   const height = Math.ceil(document.body.getBoundingClientRect().height);
   if (height === lastHeight) return;
   lastHeight = height;
   window.parent.postMessage({jsonrpc:'2.0',method:'ui/notifications/size-changed',params:{height}},hostOrigin);
 }`;
const sizeStart = html.indexOf('function resize(){');
const sizeEnd = html.indexOf('\n', sizeStart);
if (sizeStart < 0 || sizeEnd < 0)
    throw new Error('Result height handler changed upstream.');
html = html.slice(0, sizeStart) + observe + html.slice(sizeEnd);
replace("if(m.method==='ui/resource-teardown'){editor.close();", "if(m.method==='ui/resource-teardown'){sizeObserver?.disconnect();editor.close();");
for (const [tag, directive] of [['script', 'script-src'], ['style', 'style-src']]) {
    const source = html.match(new RegExp('<' + tag + '>([\\s\\S]*?)</' + tag + '>'))[1];
    const hash = createHash('sha256').update(source).digest('base64');
    html = html.replace(new RegExp(directive + " 'sha256-[^']+'"), directive + " 'sha256-" + hash + "'");
}
export const EDITABLE_RESULTS_HTML = html;
//# sourceMappingURL=content-repurposer-view.js.map