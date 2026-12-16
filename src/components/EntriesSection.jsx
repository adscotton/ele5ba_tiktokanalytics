import { useMemo, useState } from 'react';
import { themes, threads } from '../data/commuterData.js';

const SORTABLE_COLUMNS = [
  { key: 'id', label: 'ID' },
  { key: 'thread', label: 'Thread' },
  { key: 'date', label: 'Date' },
  { key: 'sender', label: 'Sender' },
  { key: 'recipient', label: 'Recipient', className: 'hide-mobile' },
  { key: 'theme', label: 'Theme' },
  { key: 'sentiment', label: 'Sentiment' },
  { key: 'diggs', label: 'Likes', className: 'hide-mobile' },
];

export default function EntriesSection({
  rows,
  totalCount,
  datasetScope,
  onDatasetScopeChange,
  top50Count,
  allCsvCount,
  threadFilter,
  themeFilter,
  sentimentFilter,
  windowPreset,
  customStart,
  customEnd,
  onThreadChange,
  onThemeChange,
  onSentimentChange,
  onWindowPresetChange,
  onCustomStartChange,
  onCustomEndChange,
  onResetFilters,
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
      if (sortConfig.key === 'diggs') {
        return ((a.diggs || 0) - (b.diggs || 0)) * dir;
      }
      const va = String(a[sortConfig.key] || '');
      const vb = String(b[sortConfig.key] || '');
      return va.localeCompare(vb, undefined, { numeric: true, sensitivity: 'base' }) * dir;
    });
  }, [rows, sortConfig]);

  const windowDays = useMemo(() => {
    if (windowPreset !== 'CUSTOM' || !customStart || !customEnd) return null;
    const ms = new Date(customEnd) - new Date(customStart);
    return Math.floor(ms / (1000 * 60 * 60 * 24)) + 1;
  }, [windowPreset, customStart, customEnd]);

  const renderArrow = (key) => {
    if (sortConfig.key !== key) return '⇅';
    return sortConfig.direction === 'asc' ? '▲' : '▼';
  };

  return (
    <section className="section" id="entries">
      <div className="section-head">
        <div>
          <h2>Message entries</h2>
          <p>
            Search and filter the coded commuter conversations · Showing <b>{sortedRows.length}</b> of{' '}
            <b>{totalCount}</b> messages
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <a
            className="source-link"
            href="/Group1_TikTok_Commuter_Advisory_Data.xlsx"
            download="Group1_TikTok_Commuter_Advisory_Data.xlsx"
          >
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="M12 4v11m0 0-4-4m4 4 4-4M4 17v2a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-2"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>Export Excel (.xlsx)</span>
          </a>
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
        </div>
      </div>

      <div className="panel">
          <div className="table-toolbar">
            <div className="filters">
              <div className="filter">
                <label htmlFor="datasetScope">Dataset scope</label>
                <select
                  id="datasetScope"
                  value={datasetScope}
                  onChange={(e) => onDatasetScopeChange(e.target.value)}
                >
                  <option value="TOP50">Top {top50Count} (Long Test 4 Sample)</option>
                  <option value="WINDOW_30">30-Day Window (Nov 17 – Dec 16)</option>
                  <option value="ALL_CSV">All CSV Comments ({allCsvCount} total)</option>
                </select>
              </div>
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
              <div className="filter">
                <label htmlFor="windowFilter">Observation window</label>
                <select
                  id="windowFilter"
                  value={windowPreset}
                  onChange={(e) => onWindowPresetChange(e.target.value)}
                >
                  <option value="ALL">All dates (Full capture)</option>
                  <option value="LATEST_30">30-day: Nov 17 – Dec 16, 2026</option>
                  <option value="LAST_30">30-day: Nov 14 – Dec 13, 2026</option>
                  <option value="NOV_2026">30-day: Oct 15 – Nov 13, 2026</option>
                  <option value="JUN_2025">30-day: Jun 1 – Jun 30, 2025</option>
                  <option value="CUSTOM">Custom ≤30-day window…</option>
                </select>
              </div>
              {windowPreset === 'CUSTOM' && (
                <div className="date-window-inputs">
                  <input
                    type="date"
                    aria-label="Observation window start date"
                    value={customStart}
                    onChange={(e) => onCustomStartChange(e.target.value)}
                  />
                  <span className="small">to</span>
                  <input
                    type="date"
                    aria-label="Observation window end date"
                    value={customEnd}
                    onChange={(e) => onCustomEndChange(e.target.value)}
                  />
                  {windowDays !== null && (
                    <span className={`window-badge${windowDays > 30 || windowDays < 1 ? ' is-warn' : ''}`}>
                      {windowDays < 1
                        ? 'Invalid range'
                        : windowDays > 30
                          ? `${windowDays} days (>30d limit)`
                          : `${windowDays}d window`}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
          <div className="tablewrap desktop-table">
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
                    <td colSpan={10} style={{ textAlign: 'center', color: 'var(--muted)', padding: '28px' }}>
                      No messages match the current filters.{' '}
                      <button type="button" className="filter-clear-all" onClick={onResetFilters}>
                        Reset filters
                      </button>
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
                      <td className="hide-mobile">{r.diggs ?? '—'}</td>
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
          <div className="mobile-cards">
            {sortedRows.length === 0 ? (
              <div className="mobile-empty">
                <p className="small">No messages match the current filters.</p>
                <button type="button" className="filter-clear-all" onClick={onResetFilters}>
                  Reset filters
                </button>
              </div>
            ) : (
              sortedRows.map((r) => (
                <article key={r.id} className="mobile-msg-card">
                  <div className="mobile-msg-head">
                    <span className="id-cell">{r.id}</span>
                    <span>{r.thread}</span>
                    <span className="small">{r.date || '—'}</span>
                    <span className={`sentiment ${r.sentiment}`}>{r.sentiment}</span>
                  </div>
                  <p className="mobile-msg-text">{r.text}</p>
                  <div className="mobile-msg-foot">
                    <span className="pill">{r.theme}</span>
                    <span className="small">
                      {r.sender} → {r.recipient || '—'}
                    </span>
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
        <div className="notice" style={{ marginTop: '14px' }}>
          <svg viewBox="0 0 24 24" fill="none">
            <path
              d="M12 9v4m0 4h.01M10.3 4.5 2.7 18a2 2 0 0 0 1.8 3h15a2 2 0 0 0 1.8-3L13.7 4.5a2 2 0 0 0-3.4 0Z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          <div>
            <b>Preliminary dataset</b> — Findings are screenshot-derived and should be verified against source threads
            before publication.
          </div>
        </div>
    </section>
  );
}
