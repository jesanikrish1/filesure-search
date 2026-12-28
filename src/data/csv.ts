export interface Company {
  company_number: string;
  name: string;
  old_name: string;
  state: string;
  incorporated: string;
  status: string;
  paid_up_capital_inr: number;
}

const columns = ['company_number', 'name', 'old_name', 'state', 'incorporated', 'status', 'paid_up_capital_inr'] as const;

// Supports quoted fields, escaped quotes, CRLF and embedded newlines.
export function parseCsv(input: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], field = '', quoted = false;
  const text = input.replace(/^\uFEFF/, '');
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"') {
      if (quoted && text[i + 1] === '"') { field += '"'; i++; }
      else quoted = !quoted;
    } else if (!quoted && c === ',') {
      row.push(field); field = '';
    } else if (!quoted && (c === '\n' || c === '\r')) {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); rows.push(row); row = []; field = '';
    } else field += c;
  }
  if (quoted) throw new Error('Unclosed quoted CSV field.');
  if (field || row.length) { row.push(field); rows.push(row); }
  return rows;
}

export function readCompanies(input: string): Company[] {
  const [header, ...rows] = parseCsv(input);
  if (!header || columns.some(c => !header.includes(c))) throw new Error('Required CSV columns are missing.');
  const indices = Object.fromEntries(columns.map(c => [c, header.indexOf(c)])) as Record<typeof columns[number], number>;
  const seen = new Set<string>();
  return rows.filter(row => row.some(v => v.trim())).map((row, i) => {
    const get = (key: typeof columns[number]) => (row[indices[key]] ?? '').trim();
    const company_number = get('company_number');
    const name = get('name'), state = get('state'), status = get('status'), incorporated = get('incorporated');
    const capital = get('paid_up_capital_inr');
    if (!company_number || !name || !state || !status || !/^\d{4}-\d{2}-\d{2}$/.test(incorporated) ||
      !/^\d+$/.test(capital) || !Number.isSafeInteger(Number(capital)) || seen.has(company_number)) {
      throw new Error('Invalid or duplicate company record at CSV row ' + (i + 2));
    }
    seen.add(company_number);
    return { company_number, name, old_name: get('old_name'), state, status, incorporated, paid_up_capital_inr: Number(capital) };
  });
}


