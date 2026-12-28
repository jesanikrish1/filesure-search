import type { Company } from '../data/csv';
import type { SearchResult } from '../search/companySearch';
import { Icon } from './Icon';

const dateFormat = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const numberFormat = new Intl.NumberFormat('en-IN');

export function CompanyCard({ result }: { result: SearchResult }) {
  const { company: c, match } = result;
  const statusClass = c.status === 'Active' ? 'active' : c.status === 'Under Liquidation' ? 'liquidation' : 'other';
  return <article className="company-card">
    <div className="card-heading">
      <div className="company-symbol"><Icon name="building" size={22}/></div>
      <div className="card-title">
        <h3>{c.name}</h3>
        <div className="identifier">{c.company_number}</div>
      </div>
      <span className={`status ${statusClass}`}><span className="status-dot"/>{c.status}</span>
    </div>
    {(match === 'old name' || (match === 'similar' && c.old_name)) &&
      <p className="old-name"><strong>Previous name</strong> {c.old_name}</p>}
    <div className="card-meta">
      <span><Icon name="pin" size={16}/>{c.state}</span>
      <span><Icon name="calendar" size={16}/><span>Incorporated {dateFormat.format(new Date(c.incorporated + 'T00:00:00Z'))}</span></span>
      <span><Icon name="rupee" size={16}/><span>{numberFormat.format(c.paid_up_capital_inr)} paid-up capital</span></span>
    </div>
  </article>;
}
