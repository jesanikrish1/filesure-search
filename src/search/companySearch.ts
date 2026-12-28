import Fuse from 'fuse.js';
import type { Company } from '../data/csv';

export const MAX_QUERY_LENGTH = 256;
export interface SearchFilters { state: string; status: string }
export interface SearchResult { company: Company; match: 'number' | 'name' | 'old name' | 'partial' | 'similar' | 'browse' }

export function normalizeName(value: string): string {
  return value.normalize('NFKC').toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
    .replace(/\bpvt\b/g, 'private').replace(/\bltd\b/g, 'limited')
    .replace(/\s+/g, ' ');
}

function normalizeNumber(value: string): string {
  return value.normalize('NFKC').toUpperCase().replace(/[\s-]/g, '');
}

export function createCompanySearch(companies: Company[]) {
  const indexed = companies.map(company => ({
    company, name: normalizeName(company.name), old: normalizeName(company.old_name),
    number: normalizeNumber(company.company_number),
  }));
  const fuse = new Fuse(indexed, {
    keys: [{ name: 'name', weight: 0.7 }, { name: 'old', weight: 0.3 }],
    includeScore: true, threshold: 0.32, ignoreLocation: true, minMatchCharLength: 2,
  });

  return (query: string, filters: SearchFilters = { state: '', status: '' }): SearchResult[] => {
    if (query.length > MAX_QUERY_LENGTH) return [];
    const raw = query.trim();
    const allowed = (c: Company) => (!filters.state || c.state === filters.state) &&
      (!filters.status || c.status === filters.status);
    if (!raw) return indexed.filter(x => allowed(x.company))
      .sort((a, b) => a.name.localeCompare(b.name) || a.number.localeCompare(b.number))
      .map(x => ({ company: x.company, match: 'browse' }));
    const name = normalizeName(raw), number = normalizeNumber(raw);
    if (!name && !number) return [];
    const matches = new Map<string, { result: SearchResult; rank: number; score: number }>();
    const add = (company: Company, match: SearchResult['match'], rank: number, score = 0) => {
      if (!allowed(company)) return;
      const existing = matches.get(company.company_number);
      if (!existing || rank < existing.rank || (rank === existing.rank && score < existing.score)) {
        matches.set(company.company_number, { result: { company, match }, rank, score });
      }
    };
    for (const item of indexed) {
      if (number && item.number === number) add(item.company, 'number', 0);
      if (name && item.name === name) add(item.company, 'name', 1);
      if (name && item.old === name) add(item.company, 'old name', 2);
      const tokens = name.split(' ').filter(Boolean);
      const includes = (n: string) => n.includes(name) || tokens.every(t => n.includes(t));
      const currentPartial = name.length >= 2 && includes(item.name);
      const oldPartial = name.length >= 2 && Boolean(item.old) && includes(item.old);
      const partial = currentPartial || oldPartial;
      if (partial || (number.length >= 3 && item.number.includes(number))) {
        add(item.company, oldPartial && !currentPartial ? 'old name' : 'partial', 3, item.name.length);
      }
    }
    // An exact registered name, previous name or identifier is already decisive.
    // Keep all exact duplicates, while suppressing unrelated fuzzy suggestions.
    const exact = [...matches.values()].filter(m => m.rank <= 2);
    if (exact.length) return exact.sort((a, b) => a.rank - b.rank ||
      a.result.company.company_number.localeCompare(b.result.company.company_number)).map(m => m.result);
    // Identifiers are searched literally. Fuzzy matching is reserved for names.
    if (name.length >= 2 && !/^[a-z]\d{5}/i.test(number)) {
      for (const hit of fuse.search(name)) add(hit.item.company, 'similar', 4, hit.score ?? 1);
    }
    return [...matches.values()].sort((a, b) => a.rank - b.rank || a.score - b.score ||
      a.result.company.name.localeCompare(b.result.company.name) ||
      a.result.company.company_number.localeCompare(b.result.company.company_number)).map(x => x.result);
  };
}
