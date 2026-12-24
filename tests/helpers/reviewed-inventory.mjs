import { readFileSync } from 'node:fs';

// Keep the historical capture intact. Pin the r2 text separately.
// cf59f3e added the input format hints. e2f15a7 changed only these two fields.
const inventory = JSON.parse(readFileSync(new URL('../../docs/live-tools-list-20261201.json', import.meta.url), 'utf8')).result;
inventory.tools.find(t => t.name === 'case_study_generator').description = "Creates a case study or an interview guide from the customer name and your product. Full mode needs the challenge, solution and results. Optional interview notes can fill gaps. Customer quotes, industry and business model add context. Returns a headline, the customer story, social and email copy, or discovery questions to collect missing facts. It stores no inputs or outputs. Hosted usage metadata is recorded. Ask whether written customer approval covers the exact material and intended use.";
inventory.tools.find(t => t.name === 'customer_result_to_content').inputSchema.properties.source_date.description = "Publication or evidence date. Format is text. Write the year, month and day in that order, separated by hyphens, or enter \"not stated\". Keep it separate from the measurement period.";
export default inventory;
