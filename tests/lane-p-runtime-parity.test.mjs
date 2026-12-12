import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
// TypeScript source keeps its emitted .js specifiers. Resolve only missing
// relative source imports to .ts, without changing production or built files.
registerHooks({resolve(specifier,context,nextResolve){
 try{return nextResolve(specifier,context);}
 catch(error){
  if(error.code==='ERR_MODULE_NOT_FOUND'&&specifier.startsWith('.')&&specifier.endsWith('.js')&&context.parentURL?.includes('/src/'))return nextResolve(specifier.slice(0,-3)+'.ts',context);
  throw error;
 }
}});
const alpha=JSON.parse(readFileSync(new URL('../package.json',import.meta.url))).name.includes('gtm-alpha');
const source=await import('../src/region-reader.ts');
const compiled=await import(alpha?'../netlify/lib/region-reader.js':'../dist/region-reader.js');
for(const product_description of [
 'We receive payments into our India bank account and sell lending software in Singapore.',
 'We sell lending software in India. We do not sell payment gateway software in India.',
 'We do not sell payment gateway software in India. We sell lending software in India.',
 'We sell lending software in India and we do not sell payment gateway software in India.',
 'We sell lending software in India. We do not sell lending software in India.',
 'We sell lending software in India. We cannot sell in India.',
 'We sell lending software in India and managed SOC services in Singapore.',
 'We sell lending software in Singapore under contracts denominated in INR.',
 'We sell lending software in the UK. The UK is not an EU member.',
])test('source and compiled reader parity: '+product_description,()=>{
 const args={product_description};
 assert.deepEqual(compiled.readRegionContext(args),source.readRegionContext(args));
 assert.equal(compiled.regionNotes(args),source.regionNotes(args));
});

import {createHash} from 'node:crypto';
import {readRegionContext, regionNotes} from '../dist/region-reader.js';

// Compare against reviewed market decisions and
// complete notes for the corresponding unambiguous seller descriptions.
const lending = (region, code) => [region, code, 'fintech', 'lending'];
const india = lending('india', 'IN');
const singapore = lending('southeast-asia', 'SG');
const uk = lending('uk', 'GB');
const services = ['southeast-asia', 'SG', 'cybersecurity', 'soc-services'];
const notes = {
  SG: 'df0dc2f936fe7d61aebc627ab52f2e32ff26dd7d6f32cfa6b0ee96145a07c03e',
  IN: 'd1405820a87da26d38ee2c1a4e350e30d2b09ede2f2b2e0354602cc5a8a4106e',
  IN_SG: '57a7a8b0fa7f9a4840baaf7c5940308759b5c01c639b73cc35e717fcf17d8866',
  GB: 'bb22cbad7a2482514d126b31681fc3f1d55b82effb0307c268f4c91d7cef4f27',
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
