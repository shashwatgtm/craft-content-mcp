import type { Node } from './chain-inputs.js';
import { readerLabel } from './text-signals.js';
const supply: Record<string, string> = {
    customer_name: 'the name or approved anonymous description of the customer',
    customer_company: 'the organisation the customer represents',
    your_product: 'the product or service the customer used',
    product: 'the product or service you are writing about',
    topic: 'the subject you want to cover and the question it should answer',
    webinar_type: 'the format you plan to use for the webinar',
    source_type: 'the format of the original material, such as a blog post or case study',
    target_reader: 'who will read this and the decision they face',
    target_persona: 'the role you want to reach and the problem they face',
    testimonial_type: 'the format in which the customer statement will appear',
    content_type: 'the format of the draft you want reviewed',
    source_kind: 'whether this is a company report, a second hand account or a customer record',
    approval: 'the publication status and any written permission for the proposed uses',
    buyer_view: 'your own view in whole sentences before drafting',
    buyer_role: 'your role as the vendor or an outside writer',
    success_story: 'what changed for the customer, including any result they can confirm',
    exact_sentence: 'the approved result exactly as written, including its qualifier and source label',
    source_content: 'the original text you want to adapt',
    your_take: 'your position on the topic and why you hold it',
    target_audience: 'who should attend and what they need to learn',
    content: 'the draft you want to improve',
    'approval.status': 'the approval status as written, public page or none',
    story_published: 'whether the story is already published',
    measured_result: 'whether the outcome was measured',
    as_of_date: 'the date of this run with year, month and day',
    source_url: 'the public or approved evidence link',
    source_date: 'the date of the source, or say not stated',
    source_label: 'the source label used inside the result sentence',
    relationship: 'whether this is your own customer or a public example',
    call_to_action: 'what you want the reader to do next',
    cta_goal: 'the action you want readers to take',
    proof_points: 'verified results or examples that support the sales claim',
};
export function isMissing(value: unknown) {
    return value == null || (typeof value === 'string' && value.trim() === '');
}
export function missingInput(path: string, instruction?: string) {
    const label = path.split('.').map(part => /^\d+$/.test(part) ? `entry ${Number(part) + 1}` : readerLabel(part)).join(' ');
    const defaultInstruction = `a value for ${label} that applies to this draft`;
    return `MISSING: ${label}\nSupply ${instruction ?? supply[path] ?? defaultInstruction}.`;
}
export function requiredInputMessages(value: unknown, schema: Pick<Node, 'items' | 'properties' | 'required'>, path = ''): string[] {
    if (Array.isArray(value)) {
        const items = schema.items;
        return items ? value.flatMap((entry, index) => requiredInputMessages(entry, items, `${path}.${index}`)) : [];
    }
    if (value != null && typeof value !== 'object')
        return [];
    const input = (value ?? {}) as Record<string, unknown>;
    const messages: string[] = [];
    for (const [field, property] of Object.entries(schema.properties ?? {})) {
        const fieldPath = path ? `${path}.${field}` : field;
        const entry = Object.prototype.hasOwnProperty.call(input, field) ? input[field] : undefined;
        if (schema.required?.includes(field) && (isMissing(entry) || (Array.isArray(entry) && property.minItems && entry.length === 0))) {
            messages.push(missingInput(fieldPath));
        }
        else if (entry != null) {
            messages.push(...requiredInputMessages(entry, property, fieldPath));
        }
    }
    return messages;
}
