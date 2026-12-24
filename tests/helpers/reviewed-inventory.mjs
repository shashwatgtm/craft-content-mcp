import { readFileSync } from 'node:fs';

// Keep the historical capture intact. Apply the reviewed text from e2f15a7 and 9f319a2.
// Description changes come from ca27602 (tool guidance), e1670c1 (connector) and e72dbc4 (brief errors).
const inventory = JSON.parse(readFileSync(new URL('../../docs/live-tools-list-20261201.json', import.meta.url), 'utf8')).result;
const reviewed = JSON.parse(readFileSync(new URL('../fixtures/reviewed-tool-text.json', import.meta.url), 'utf8'));
for (const [name, { description, hints }] of Object.entries(reviewed)) {
  const tool = inventory.tools.find(t => t.name === name);
  if (description !== undefined) tool.description = description;
  for (const [path, hint] of Object.entries(hints ?? {})) {
    const field = path.split('.').reduce((schema, key) => schema.properties[key], tool.inputSchema);
    field.description = hint;
  }
}
export default inventory;
