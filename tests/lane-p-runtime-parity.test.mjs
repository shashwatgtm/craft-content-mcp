import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readRegionContext, regionNotes} from '../dist/region-reader.js';

// On the runtime only release, compare against reviewed market decisions and
// complete notes for the corresponding unambiguous seller descriptions.
const lending = (region, code) => [region, code, 'fintech', 'lending'];
const india = lending('india', 'IN');
const singapore = lending('southeast-asia', 'SG');
const uk = lending('uk', 'GB');
const services = ['southeast-asia', 'SG', 'cybersecurity', 'soc-services'];
const notes = {
  SG: '7726fd12791594849f978763a870ebcbccaa0bec220ff431cc029853687f6419',
  IN: 'a21a73bb261f83ae2ed55e3beccb9276378858dc7e217f5d89630c2f08ebde16',
  IN_SG: 'ce41bdf694a3e8704dfe85524282ddb962a7ed8984436a20f195451daf7c2bc6',
  GB: '93eb279a63381bb606bba01d001b0aa9d9afd7633d6d575d42e4c54d5047c29c',
};
for (const [product_description, expected, proof] of [
  ['We receive payments into our India bank account and sell lending software in Singapore.', [singapore], 'Singapore.'],
  ['We sell lending software in India. We do not sell payment gateway software in India.', [india], 'India.'],
  ['We do not sell payment gateway software in India. We sell lending software in India.', [india], 'India.'],
  ['We sell lending software in India and we do not sell payment gateway software in India.', [india], 'India and we do not sell payment gateway software in India.'],
  ['We sell lending software in India. We do not sell lending software in India.', []],
  ['We sell lending software in India. We cannot sell in India.', []],
  ['We sell lending software in India and managed SOC services in Singapore.', [india, services], 'India and managed SOC services in Singapore.'],
  ['We sell lending software in Singapore under contracts denominated in INR.', [singapore], 'Singapore .'],
  ['We sell lending software in the UK. The UK is not an EU member.', [uk], 'the UK.'],
]) test('runtime market and complete notes: ' + product_description, () => {
  const args = {product_description};
  const regions = expected.map(([region_id, code, vertical_id, subtype_id]) => ({
    region_id, countries: [code], jurisdictions: [code],
    evidence: ['sell lending software in ' + proof], vertical_id, subtype_id,
  }));
  assert.deepEqual(readRegionContext(args), {regions, unresolved_hints: []});
  const text = regionNotes(args);
  if (!expected.length) return assert.equal(text, '');
  const key = expected.map(row => row[1]).join('_');
  assert.equal(createHash('sha256').update(text).digest('hex'), notes[key]);
});
