import { useEffect, useMemo, useRef, useState } from 'react';
import { companies } from './data/companies';
import { createCompanySearch, MAX_QUERY_LENGTH } from './search/companySearch';
import { CompanyCard } from './components/CompanyCard';
import { Icon } from './components/Icon';

const searchCompanies = createCompanySearch(companies);
const states = [...new Set(companies.map(c => c.state))].sort();
const statuses = [...new Set(companies.map(c => c.status))].sort();
const PAGE_SIZE = 12;

export function App() {
  const [query, setQuery] = useState('');
  const [state, setState] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLHeadingElement>(null);
  const results = useMemo(() => searchCompanies(query, { state, status }), [query, state, status]);
  const pageCount = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const visible = results.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const hasFilters = Boolean(state || status);
  const isSearching = Boolean(query.trim());
  const tooLong = query.length > MAX_QUERY_LENGTH;

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement;
      if (event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey &&
        !['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) && !target.isContentEditable) {
        event.preventDefault(); searchRef.current?.focus();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  function resetAll() {
    setQuery(''); setState(''); setStatus(''); setPage(1);
    searchRef.current?.focus();
  }
  function changePage(next: number) {
    setPage(next);
    resultsRef.current?.focus();
  }

  return <>
    <a className="skip-link" href="#results">Skip to results</a>
    <header className="site-header">
      <div className="header-inner shell">
        <div className="brand"><span className="brand-mark"><Icon name="file" size={23}/></span><span>FileSure</span></div>
        <div className="header-section"><span className="header-divider"/><span>Company directory</span></div>
        <div className="region"><Icon name="pin" size={16}/> India</div>
      </div>
    </header>
    <section className="hero" aria-labelledby="page-title">
      <div className="hero-art" aria-hidden="true"/>
      <div className="shell hero-inner">
        <div className="eyebrow"><span/> Corporate research</div>
        <h1 id="page-title">Company search</h1>
        <p>Find Indian companies by registered name, previous name or company number.</p>
        <div className="search-box">
          <Icon name="search" size={23}/>
          <label className="sr-only" htmlFor="company-search">Search companies</label>
          <input id="company-search" ref={searchRef} value={query} autoComplete="off"
            placeholder="Enter a company name or number"
            onChange={e => { setQuery(e.target.value.slice(0, MAX_QUERY_LENGTH + 1)); setPage(1); }}
            aria-describedby="search-help"/>
          {query ? <button className="clear-search" aria-label="Clear search" onClick={() => {
            setQuery(''); setPage(1); searchRef.current?.focus();
          }}><Icon name="close" size={19}/></button> : <kbd aria-hidden="true">/</kbd>}
        </div>
        <div id="search-help" className="search-help">Search supports partial names and spelling variations.</div>
      </div>
    </section>
    <main className="shell workspace">
      <aside className="filters" aria-label="Filter companies">
        <div className="filter-head">
          <h2><Icon name="sliders" size={19}/> Filters</h2>
          <button className="mobile-toggle" aria-expanded={filtersOpen} aria-controls="filter-content"
            onClick={() => setFiltersOpen(!filtersOpen)}>{filtersOpen ? 'Hide' : 'Show'} filters <Icon name="chevron" size={16}/></button>
        </div>
        <div id="filter-content" className={`filter-content ${filtersOpen ? 'open' : ''}`}>
          <div className="filter-field">
            <label htmlFor="state">State</label>
            <div className="select-wrap"><select id="state" value={state} onChange={e => { setState(e.target.value); setPage(1); }}>
              <option value="">All states</option>{states.map(s => <option key={s}>{s}</option>)}
            </select><Icon name="chevron" size={16}/></div>
          </div>
          <div className="filter-field">
            <label htmlFor="status">Company status</label>
            <div className="select-wrap"><select id="status" value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}>
              <option value="">All statuses</option>{statuses.map(s => <option key={s}>{s}</option>)}
            </select><Icon name="chevron" size={16}/></div>
          </div>
          {hasFilters && <button className="text-button" onClick={() => { setState(''); setStatus(''); setPage(1); }}>Clear filters</button>}
        </div>
      </aside>
      <section className="results" id="results" aria-labelledby="results-heading">
        <div className="results-header">
          <div><div className="section-label">Directory</div>
            <h2 id="results-heading" ref={resultsRef} tabIndex={-1}>{isSearching || hasFilters ? 'Search results' : 'All companies'}</h2></div>
          {!tooLong && <div className="result-count" aria-live="polite"><strong>{results.length.toLocaleString('en-IN')}</strong> {results.length === 1 ? 'company' : 'companies'}</div>}
        </div>
        {tooLong ? <div className="empty-state" role="status"><Icon name="search" size={26}/>
          <h3>Search is too long</h3><p>Enter up to {MAX_QUERY_LENGTH} characters to search the directory.</p>
          <button className="primary-button" onClick={resetAll}>Reset search</button></div>
        : visible.length ? <>
          <div className="card-list">{visible.map(result => <CompanyCard key={result.company.company_number} result={result}/>)}</div>
          {pageCount > 1 && <nav className="pagination" aria-label="Results pages">
            <span>Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, results.length)} of {results.length}</span>
            <div><button disabled={page === 1} onClick={() => changePage(page - 1)} aria-label="Previous page"><Icon name="left" size={17}/></button>
              <span>Page {page} of {pageCount}</span>
              <button disabled={page === pageCount} onClick={() => changePage(page + 1)} aria-label="Next page"><Icon name="right" size={17}/></button></div>
          </nav>}
        </> : <div className="empty-state">
          <div className="empty-icon"><Icon name="search" size={26}/></div>
          <h3>No companies found</h3><p>Try a shorter name, check the company number, or remove a filter.</p>
          <button className="primary-button" onClick={resetAll}>Clear search and filters</button>
        </div>}
      </section>
    </main>
    <footer className="site-footer"><div className="shell">FileSure <span>·</span> Company directory</div></footer>
  </>;
}
