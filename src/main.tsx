import React from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const root = createRoot(document.getElementById('root')!);
import('./App').then(({ App }) => root.render(<React.StrictMode><App /></React.StrictMode>))
  .catch(() => root.render(<main className="load-error"><h1>Directory unavailable</h1><p>Please refresh the page to try again.</p></main>));
