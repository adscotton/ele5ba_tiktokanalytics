import { useState } from 'react';
import { data as allUsableData, excludedMessages, shortThemeLabels, themes, threads } from '../data/commuterData.js';

const RING_RADIUS = 69;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function RingGauge({ label, value, subLabel, subValue, ratio }) {
  const clamped = Math.max(0.08, Math.min(1, ratio));
  const offset = RING_CIRCUMFERENCE * (1 - clamped);
  return (
    <div className="ring-stat">
      <svg className="ring-svg" viewBox="0 0 160 160" aria-hidden="true">
        <circle className="ring-track" cx="80" cy="80" r={RING_RADIUS} />
        <circle
          className="ring-progress"
          cx="80"
          cy="80"
          r={RING_RADIUS}
          strokeDasharray={RING_CIRCUMFERENCE}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="ring-copy">
        <span>{label}</span>
        <b>{value}</b>
        <small>{subLabel}</small>
        <em>{subValue}</em>
      </div>
    </div>
  );
}

export default function OverviewSection({ rows, activeTheme, onThemeSelect }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const totalCollected = allUsableData.length + excludedMessages.length;
  const totalMessages = rows.length;
  const sourceThreadsCount = new Set(rows.map((r) => r.thread)).size;
  const contributorsCount = new Set(rows.map((r) => r.sender)).size;
  const interactionsCount = rows.filter((r) => r.recipient && r.sender !== r.recipient).length;
  const routeCount = rows.filter((r) => r.theme === 'Travel information').length;
  const routeShare = totalMessages ? `${Math.round((routeCount / totalMessages) * 1000) / 10}%` : '0%';
  const includedRate = totalCollected ? `${Math.round((totalMessages / totalCollected) * 1000) / 10}%` : '0%';
  const edgeCoverage = totalMessages ? `${Math.round((interactionsCount / totalMessages) * 100)}%` : '0%';

  const themeCounts = {};
  const themeAuthors = {};
  rows.forEach((r) => {
    themeCounts[r.theme] = (themeCounts[r.theme] || 0) + 1;
    if (!themeAuthors[r.theme]) themeAuthors[r.theme] = new Set();
    themeAuthors[r.theme].add(r.sender);
  });
  const maxTheme = Math.max(1, ...Object.values(themeCounts));
  const topThemeEntry = Object.entries(themeCounts).sort((a, b) => b[1] - a[1])[0];
  const topThemeShort = topThemeEntry ? shortThemeLabels[topThemeEntry[0]] || topThemeEntry[0] : '—';
  const topThemeRatio = topThemeEntry && totalMessages ? topThemeEntry[1] / totalMessages : 0;

  const threadCounts = threads.map((t) => rows.filter((r) => r.thread === t.thread).length);
  const positiveCounts = threads.map(
    (t) => rows.filter((r) => r.thread === t.thread && r.sentiment === 'positive').length
  );
  const chartMax = Math.max(1, ...threadCounts);

  return (
    <section id="overview">
      <div className="overview-header-meta">
        <span className="meta-pill">Reporting: Nov 17 – Dec 16, 2026 · dates estimated</span>
        <span className="meta-pill">Coverage: {totalMessages}/{totalCollected} retained ({includedRate})</span>
        <span className="meta-pill">Privacy: Anonymized IDs (RA 10173 aligned)</span>
      </div>
      <div className="overview-board">
        <div className="metric-cluster">
          <article className="ref-metric wide">
            <svg className="metric-clock" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="9.5" fill="currentColor" opacity="0.88" />
              <path d="M12 7v5l3.2 2" stroke="#111722" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div>
              <span>Total coded messages</span>
              <b>{totalMessages}</b>
            </div>
            <svg className="metric-sparkline" viewBox="0 0 70 30" aria-hidden="true">
              {(() => {
                const maxSpark = Math.max(1, ...threadCounts);
                const pts = threadCounts.map((v, i) => {
                  const sx = threadCounts.length > 1 ? 2 + (i * 66) / (threadCounts.length - 1) : 35;
                  const sy = 26 - (v / maxSpark) * 22;
                  return `${sx.toFixed(1)},${sy.toFixed(1)}`;
                });
                const lineStr = `M ${pts.join(' L ')}`;
                return (
                  <path
                    d={lineStr}
                    fill="none"
                    stroke="#8e95a2"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                );
              })()}
            </svg>
          </article>

          <article className="ref-metric">
            <div>
              <span>Source threads</span>
              <b>{sourceThreadsCount}</b>
            </div>
          </article>
          <article className="ref-metric">
            <div>
              <span>Contributors</span>
              <b>{contributorsCount}</b>
            </div>
          </article>
          <article className="ref-metric">
            <div>
              <span>Travel info share</span>
              <b>{routeShare}</b>
              <small className="metric-denom">{routeCount} / {totalMessages} msgs</small>
            </div>
          </article>
          <article className="ref-metric">
            <div>
              <span>Active themes</span>
              <b>{Object.keys(themeCounts).length}</b>
            </div>
          </article>
        </div>

        <div className="funnel">
          <RingGauge
            label="Messages"
            value={totalMessages}
            subLabel="Included rate"
            subValue={includedRate}
            ratio={totalCollected ? totalMessages / totalCollected : 0}
          />
          <span className="flow-arrow">→</span>
          <RingGauge
            label="Accounts"
            value={contributorsCount}
            subLabel="Seed accounts"
            subValue={threads.length}
            ratio={Math.min(1, threads.length / Math.max(1, contributorsCount))}
          />
          <span className="flow-arrow">→</span>
          <RingGauge
            label="Interactions"
            value={interactionsCount}
            subLabel="Edge coverage"
            subValue={edgeCoverage}
            ratio={totalMessages ? interactionsCount / totalMessages : 0}
          />
          <span className="flow-arrow">→</span>
          <RingGauge
            label="Themes"
            value={Object.keys(themeCounts).length}
            subLabel="Top signal"
            subValue={topThemeShort}
            ratio={topThemeRatio}
          />
        </div>
      </div>

      <div className="chart-row">
        <article className="analytics-panel">
          <div className="panel-head-inline">
            <div>
              <h2>Thread activity comparison</h2>
              <p>Total coded messages vs. positive sentiment across discrete source threads</p>
            </div>
            <div className="legend">
              <span>
                <i className="cyan" />
                Messages
              </span>
              <span>
                <i className="pink" />
                Positive
              </span>
            </div>
          </div>
          <div className="grouped-bars-wrap" onMouseLeave={() => setHoveredIdx(null)}>
            {hoveredIdx !== null && (
              <div className="timeline-tooltip">
                <b>{threads[hoveredIdx].thread}</b>
                <span className="dot-cyan">● {threadCounts[hoveredIdx]} messages</span>
                <span className="dot-pink">● {positiveCounts[hoveredIdx]} positive</span>
              </div>
            )}
            <div className="grouped-bars" role="img" aria-label="Grouped bar chart of messages and positive sentiment by source thread">
              {threads.map((t, i) => {
                const msgVal = threadCounts[i];
                const posVal = positiveCounts[i];
                const msgH = msgVal > 0 ? Math.max(24, Math.round((msgVal / chartMax) * 168)) : 22;
                const posH = posVal > 0 ? Math.max(24, Math.round((posVal / chartMax) * 168)) : 22;
                return (
                  <div
                    key={t.thread}
                    className={`grouped-col${hoveredIdx === i ? ' is-hovered' : ''}`}
                    onMouseEnter={() => setHoveredIdx(i)}
                    title={`${t.thread} (${t.topic}): ${msgVal} messages, ${posVal} positive`}
                  >
                    <div className="grouped-pair">
                      <div
                        className={`g-bar g-bar-cyan${msgVal === 0 ? ' is-zero' : ''}`}
                        style={{ '--h': `${msgH}px` }}
                      >
                        <b>{msgVal}</b>
                      </div>
                      <div
                        className={`g-bar g-bar-pink${posVal === 0 ? ' is-zero' : ''}`}
                        style={{ '--h': `${posH}px` }}
                      >
                        <b>{posVal}</b>
                      </div>
                    </div>
                    <span className="grouped-label">{t.thread}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </article>

        <article className="analytics-panel">
          <h2>Your most active themes</h2>
          <p>*Click a bar to filter messages by theme</p>
          <div className="theme-columns">
            {Object.keys(themes).map((themeName) => {
              const count = themeCounts[themeName] || 0;
              const authorCount = themeAuthors[themeName]?.size || 0;
              const height = Math.max(26, (count / maxTheme) * 185);
              const isSelected = activeTheme === themeName;
              const isDimmed = activeTheme !== 'ALL' && !isSelected;
              return (
                <div
                  key={themeName}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isSelected}
                  className={`theme-col${isSelected ? ' is-active' : ''}${isDimmed ? ' is-dimmed' : ''}`}
                  title={`${themeName}: ${count} messages, ${authorCount} distinct authors`}
                  onClick={() => onThemeSelect(themeName)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onThemeSelect(themeName);
                    }
                  }}
                >
                  <div className="theme-column" style={{ '--h': `${height}px` }}>
                    <b>{count}</b>
                  </div>
                  <label>{shortThemeLabels[themeName]}</label>
                </div>
              );
            })}
          </div>
        </article>
      </div>
    </section>
  );
}
