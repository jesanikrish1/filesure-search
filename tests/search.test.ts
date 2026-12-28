import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseCsv, readCompanies } from '../src/data/csv.ts';
import { createCompanySearch, MAX_QUERY_LENGTH } from '../src/search/companySearch.ts';

const companies = readCompanies(readFileSync(new URL('../src/data/companies.csv', import.meta.url), 'utf8'));
const search = createCompanySearch(companies);

test('CSV preserves all 600 unique records and optional old names', () => {
  assert.equal(companies.length, 600);
  assert.equal(new Set(companies.map(c => c.company_number)).size, 600);
  assert.equal(companies.filter(c => c.old_name).length, 90);
});
test('CSV handles quotes, commas and line breaks and rejects missing columns', () => {
  assert.deepEqual(parseCsv('a,b\r\n"one, two","three ""four""\nfive"'), [
    ['a', 'b'], ['one, two', 'three "four"\nfive'],
  ]);
  assert.throws(() => readCompanies('name\nExample'), /columns/);
});
test('exact company number ranks first, case-insensitively', () => {
  const result = search('u91543wb1991ptc100411');
  assert.equal(result[0].company.company_number, 'U91543WB1991PTC100411');
  assert.equal(result[0].match, 'number');
});
test('duplicate exact names remain distinct', () => {
  const result = search('Devgiri Chemicals Private Limited');
  assert.equal(result.length, 5);
  assert.ok(result.every(r => r.match === 'name'));
  assert.equal(new Set(result.map(r => r.company.company_number)).size, 5);
});
test('old names and abbreviations match', () => {
  assert.equal(search('Everline Foods Pvt Ltd')[0].company.company_number, 'U91543WB1991PTC100411');
  assert.equal(search('Devgiri Chemicals Pvt Ltd').filter(r => r.match === 'name').length, 5);
});
test('partial names and misspellings find the intended company', () => {
  assert.ok(search('Quillon Agro').some(r => r.company.company_number === 'U91543WB1991PTC100411'));
  assert.ok(search('Quillonn Agro India Private Limited').some(r => r.company.company_number === 'U91543WB1991PTC100411'));
});
test('filters apply to browse and search', () => {
  const result = search('Devgiri Chemicals', { state: 'Tamil Nadu', status: 'Active' });
  assert.ok(result.length > 0);
  assert.ok(result.every(r => r.company.state === 'Tamil Nadu' && r.company.status === 'Active'));
  assert.ok(search('', { state: 'Delhi', status: 'Active' }).every(r => r.company.state === 'Delhi' && r.company.status === 'Active'));
});
test('empty, unusual and excessively long queries are safe', () => {
  assert.equal(search('   ').length, 600);
  assert.equal(search('!@#$%^&*()').length, 0);
  assert.equal(search('x'.repeat(MAX_QUERY_LENGTH + 1)).length, 0);
  assert.equal(search('nonexistent xyzzy qqqqq').length, 0);
});
