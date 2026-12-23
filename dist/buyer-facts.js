import { isoDate } from './chain-inputs.js';
// Match complete dates in prose, leaving periods such as "October 2026" alone.
// Only construct a weekday from an ISO date that survived the calendar round trip.
const months = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const month = /(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\.?/;
const day = /(\d{1,2})(?:st|nd|rd|th)?/;
const calendar = new RegExp(String.raw `\b(?:(\d{4}-\d{2}-\d{2})|(?:${day.source}\s+(${month.source})|(${month.source})\s+${day.source}),?\s+(\d{4}))\b`, 'gi');
export function* calendarDates(text) {
    for (const m of text.matchAll(calendar)) {
        const [, numeric, dayFirst, monthLast, monthFirst, dayLast, year] = m;
        const monthNumber = numeric ? 0 : months.indexOf((monthFirst || monthLast).slice(0, 3).toLowerCase()) + 1;
        const iso = numeric || `${year}-${String(monthNumber).padStart(2, '0')}-${(dayFirst || dayLast).padStart(2, '0')}`;
        yield { span: m[0], index: m.index, iso: isoDate(iso) ? iso : null };
    }
}
export function invalidDate(value) {
    for (const date of calendarDates(value.replace(/https?:\/\/\S+/gi, ' '))) {
        if (!date.iso)
            return true;
    }
    return false;
}
// Normalize only for evidence comparisons. Never rewrite a buyer's draft or quote.
export const euroAmount = /(?:\bEUR|€)\s*(?:\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?|\d+(?:[.,]\d{1,2})?)(?![.,]?\d)/i;
export function euroKey(amount) {
    const digits = amount.replace(/^(?:EUR|€)\s*/i, '');
    const value = /,\d{1,2}$/.test(digits) || /^\d{1,3}(?:\.\d{3})+$/.test(digits)
        ? digits.replace(/\./g, '').replace(',', '.')
        : digits.replace(/,/g, '');
    return '€' + value.replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '');
}
//# sourceMappingURL=buyer-facts.js.map