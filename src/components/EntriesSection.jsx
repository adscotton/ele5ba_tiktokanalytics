import { useMemo, useState } from 'react';
import { advisory, themes, threads } from '../data/commuterData.js';

const SORTABLE_COLUMNS = [
  { key: 'id', label: 'ID' },
  { key: 'thread', label: 'Thread' },
  { key: 'date', label: 'Date' },
  { key: 'sender', label: 'Sender' },
  { key: 'recipient', label: 'Recipient', className: 'hide-mobile' },
  { key: 'theme', label: 'Theme' },
  { key: 'sentiment', label: 'Sentiment' },
];

export default function EntriesSection({
  rows,
  threadFilter,
  themeFilter,
  sentimentFilter,
  onThreadChange,
  onThemeChange,
  onSentimentChange,
}) {
  const [sortConfig, setSortConfig] = useState({ key: 'id', direction: 'asc' });
  const sourceByThread = Object.fromEntries(threads.map((t) => [t.thread, t.source]));
  const selectedThread = threads.find((t) => t.thread === threadFilter);

  const toggleSort = (key) => {
    setSortConfig((prev) =>
      prev.key === key
        ? { key, direction: prev.direction === 'asc' ? 'desc' : 'asc' }
        : { key, direction: 'asc' }
    );
  };

  const sortedRows = useMemo(() => {
    const dir = sortConfig.direction === 'asc' ? 1 : -1;
    return [...rows].sort((a, b) => {
      if (sortConfig.key === 'date') {
        const aMissing = !a.date || a.date === 'Not shown';
        const bMissing = !b.date || b.date === 'Not shown';
        if (aMissing && bMissing) return 0;
        if (aMissing) return 1;
        if (bMissing) return -1;
        return a.date.localeCompare(b.date) * dir;
      }
      const va = String(a[sortConfig.key] || '');
      const vb = String(b[sortConfig.key] || '');
      return va.localeCompare(vb, undefined, { numeric: true, sensitivity: 'base' }) * dir;
    });
  }, [rows, sortConfig]);

  const renderArrow = (key) => {
    if (sortConfig.key !== key) return '⇅';
    return sortConfig.direction === 'asc' ? '▲' : '▼';
  };

  return (
    <section className="section" id="entries">
      <div className="section-head">
        <div>
          <h2>Message entries</h2>
          <p>Search and filter the coded commuter conversations.</p>
        </div>
        <div className="filters">
          <div className="filter">
            <label htmlFor="thread">Thread</label>
            <select id="thread" value={threadFilter} onChange={(e) => onThreadChange(e.target.value)}>
              <option value="ALL">All threads</option>
              {threads.map((t) => (
                <option key={t.thread} value={t.thread}>
                  {t.thread} — {t.topic}
                </option>
              ))}
            </select>
          </div>
          <a
            className="source-link"
            href={selectedThread ? selectedThread.source : '#sources'}
            target={selectedThread ? '_blank' : undefined}
            rel={selectedThread ? 'noopener noreferrer' : undefined}
          >
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="M14 5h5v5M10 14 19 5M19 14v5H5V5h5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>{selectedThread ? `Open ${selectedThread.thread} video` : 'View all sources'}</span>
          </a>
          <div className="filter">
            <label htmlFor="theme">Theme</label>
            <select id="theme" value={themeFilter} onChange={(e) => onThemeChange(e.target.value)}>
              <option value="ALL">All themes</option>
              {Object.keys(themes).map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div className="filter">
            <label htmlFor="sentiment">Sentiment</label>
            <select id="sentiment" value={sentimentFilter} onChange={(e) => onSentimentChange(e.target.value)}>
              <option value="ALL">All sentiments</option>
              <option value="positive">positive</option>
              <option value="neutral">neutral</option>
              <option value="negative">negative</option>
              <option value="mixed">mixed</option>
            </select>
          </div>
        </div>
      </div>

      <div className="workspace">
        <div className="panel">
          <div className="tablewrap">
            <table>
              <thead>
                <tr>
                  {SORTABLE_COLUMNS.map((col) => (
                    <th key={col.key} className={col.className}>
                      <button
                        type="button"
                        className={`sort-header-btn${sortConfig.key === col.key ? ' is-sorted' : ''}`}
                        onClick={() => toggleSort(col.key)}
                        aria-label={`Sort by ${col.label}`}
                      >
                        <span>{col.label}</span>
                        <span className="sort-arrow" aria-hidden="true">
                          {renderArrow(col.key)}
                        </span>
                      </button>
                    </th>
                  ))}
                  <th>Source</th>
                  <th className="hide-mobile">
                    <button
                      type="button"
                      className={`sort-header-btn${sortConfig.key === 'text' ? ' is-sorted' : ''}`}
                      onClick={() => toggleSort('text')}
                      aria-label="Sort by Message"
                    >
                      <span>Message</span>
                      <span className="sort-arrow" aria-hidden="true">
                        {renderArrow('text')}
                      </span>
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody>
                {sortedRows.length === 0 ? (
                  <tr>
                    <td colSpan={9} style={{ textAlign: 'center', color: 'var(--muted)', padding: '28px' }}>
                      No messages match the current filters.
                    </td>
                  </tr>
                ) : (
                  sortedRows.map((r) => (
                    <tr key={r.id}>
                      <td className="id-cell">{r.id}</td>
                      <td>{r.thread}</td>
                      <td className="small" style={{ whiteSpace: 'nowrap' }}>{r.date || '—'}</td>
                      <td>{r.sender}</td>
                      <td className="hide-mobile">{r.recipient || '—'}</td>
                      <td>
                        <span className="pill">{r.theme}</span>
                      </td>
                      <td>
                        <span className={`sentiment ${r.sentiment}`}>{r.sentiment}</span>
                      </td>
                      <td>
                        <a
                          className="table-source"
                          href={sourceByThread[r.thread]}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open source video for ${r.thread}`}
                        >
                          Video
                          <svg viewBox="0 0 24 24" fill="none">
                            <path
                              d="M14 5h5v5M10 14 19 5M19 14v5H5V5h5"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </a>
                      </td>
                      <td className="hide-mobile">{r.text}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <aside className="side-stack" id="insights">
          <div className="panel panel-pad">
            <div className="section-head">
              <div>
                <h2>Key advisory</h2>
                <p>Evidence-led recommendation</p>
              </div>
            </div>
            <div className="advisory">{advisory}</div>
            <p className="small">Leading signal: Route / Schedule Information</p>
          </div>
          <div className="notice">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="M12 9v4m0 4h.01M10.3 4.5 2.7 18a2 2 0 0 0 1.8 3h15a2 2 0 0 0 1.8-3L13.7 4.5a2 2 0 0 0-3.4 0Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
            <div>
              <b>Preliminary dataset</b>
              <br />
              Findings are screenshot-derived and should be verified against source threads before publication.
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
