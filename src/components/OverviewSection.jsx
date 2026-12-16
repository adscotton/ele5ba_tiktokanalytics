import { useState } from 'react';
import { data as allUsableData, excludedMessages, shortThemeLabels, themes, threads } from '../data/commuterData.js';
import { allCsvExcludedCount } from '../data/allCommentsData.js';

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

function buildSmoothPath(points) {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x},${points[0].y}`;
  let d = `M ${points[0].x},${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const cx = (p0.x + p1.x) / 2;
    d += ` C ${cx},${p0.y} ${cx},${p1.y} ${p1.x},${p1.y}`;
  }
  return d;
}

function buildAreaPath(points, baselineY) {
  if (points.length === 0) return '';
  const line = buildSmoothPath(points);
  const last = points[points.length - 1];
  const first = points[0];
  return `${line} L ${last.x},${baselineY} L ${first.x},${baselineY} Z`;
}

export default function OverviewSection({ rows, activeTheme, onThemeSelect, datasetScope, totalInScope }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const totalCollected =
    datasetScope === 'TOP50' ? allUsableData.length + excludedMessages.length : totalInScope + allCsvExcludedCount;
  const totalMessages = rows.length;
  const activeThreads =
    datasetScope === 'TOP50'
      ? threads.filter((t) => allUsableData.some((r) => r.thread === t.thread))
      : threads;
  const sourceThreadsCount = new Set(rows.map((r) => r.thread)).size;
  const contributorsCount = new Set(rows.map((r) => r.sender)).size;
  const interactionsCount = rows.filter((r) => r.recipient && r.sender !== r.recipient).length;
  const routeCount = rows.filter((r) => r.theme === 'Route / Schedule Information').length;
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

  const threadCounts = activeThreads.map((t) => rows.filter((r) => r.thread === t.thread).length);
  const positiveCounts = activeThreads.map(
    (t) => rows.filter((r) => r.thread === t.thread && r.sentiment === 'positive').length
  );
  const chartMax = Math.max(1, ...threadCounts);
  const baselineY = 186;
  const topY = 34;

  const stepX = activeThreads.length > 1 ? (648 - 68) / (activeThreads.length - 1) : 0;
  const msgPoints = threadCounts.map((v, i) => ({
    x: 68 + i * stepX,
    y: baselineY - (v / chartMax) * (baselineY - topY),
    value: v,
  }));
  const posPoints = positiveCounts.map((v, i) => ({
    x: 68 + i * stepX,
    y: baselineY - (v / chartMax) * (baselineY - topY),
    value: v,
  }));

  return (
    <section id="overview">
      <div className="overview-header-meta">
        <span className="meta-pill">
          {datasetScope === 'ALL_CSV' ? 'Full CSV Export (T01–T05, T07–T09)' : 'Long Test 4 Top 50 Sample'}
        </span>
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
              <defs>
                <linearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#38c8ea" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#38c8ea" stopOpacity="0" />
                </linearGradient>
              </defs>
              {(() => {
                const maxSpark = Math.max(1, ...threadCounts);
                const pts = threadCounts.map((v, i) => {
                  const sx = threadCounts.length > 1 ? 2 + (i * 66) / (threadCounts.length - 1) : 35;
                  const sy = 26 - (v / maxSpark) * 22;
                  return `${sx.toFixed(1)},${sy.toFixed(1)}`;
                });
                const lineStr = `M ${pts.join(' L ')}`;
                const areaStr = `${lineStr} L 68,28 L 2,28 Z`;
                return (
                  <>
                    <path d={areaStr} fill="url(#sparkFill)" />
                    <path
                      d={lineStr}
                      fill="none"
                      stroke="#43d0f2"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </>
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
              <span>Route info share</span>
              <b>{routeShare}</b>
              <small className="metric-denom">{routeCount} / {totalMessages} msgs</small>
            </div>
          </article>
          <article className="ref-metric">
            <div>
              <span>Active themes</span>
              <b>{Object.keys(themes).length}</b>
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
            subValue={activeThreads.length}
            ratio={Math.min(1, activeThreads.length / Math.max(1, contributorsCount))}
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
            value={Object.keys(themes).length}
            subLabel="Top signal"
            subValue={topThemeShort}
            ratio={topThemeRatio}
          />
        </div>
      </div>

      <div className="chart-row">
        <article className="analytics-panel">
          <h2>Thread activity insights</h2>
          <div className="legend">
            <span>
              <i className="cyan" />
              Messages
            </span>
            <span>
              <i className="pink" />
              Positive sentiment
            </span>
          </div>
          <div className="timeline-wrap">
            {hoveredIdx !== null && activeThreads[hoveredIdx] && (
              <div className="timeline-tooltip">
                <b>{activeThreads[hoveredIdx].thread}</b>
                <span className="dot-cyan">● {threadCounts[hoveredIdx]} messages</span>
                <span className="dot-pink">● {positiveCounts[hoveredIdx]} positive</span>
              </div>
            )}
            <svg
              className="timeline-svg"
              viewBox="0 0 700 220"
              role="img"
              aria-label="Messages and positive sentiment by source thread"
              onMouseLeave={() => setHoveredIdx(null)}
            >
              <defs>
                <linearGradient id="cyanAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#38c8ea" stopOpacity="0.34" />
                  <stop offset="100%" stopColor="#38c8ea" stopOpacity="0.0" />
                </linearGradient>
                <linearGradient id="pinkAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ee4c81" stopOpacity="0.34" />
                  <stop offset="100%" stopColor="#ee4c81" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {[34, 72, 110, 148, 186].map((y, idx) => {
                const tickVal = Math.round(((186 - y) / (186 - 34)) * chartMax);
                return (
                  <g key={y}>
                    <line className="gridline" x1="40" y1={y} x2="675" y2={y} />
                    <text x="32" y={y + 3} textAnchor="end" className="y-tick">
                      {idx === 4 ? 0 : tickVal}
                    </text>
                  </g>
                );
              })}

              <path d={buildAreaPath(msgPoints, baselineY)} fill="url(#cyanAreaGrad)" />
              <path d={buildAreaPath(posPoints, baselineY)} fill="url(#pinkAreaGrad)" />

              <path className="line-a" d={buildSmoothPath(msgPoints)} />
              <path className="line-b" d={buildSmoothPath(posPoints)} />

              {activeThreads.map((t, i) => {
                const mp = msgPoints[i];
                const pp = posPoints[i];
                const isHover = hoveredIdx === i;
                return (
                  <g
                    key={t.thread}
                    onMouseEnter={() => setHoveredIdx(i)}
                    style={{ cursor: 'pointer' }}
                  >
                    <rect x={mp.x - 45} y={16} width={90} height={196} fill="transparent" />
                    {isHover && (
                      <line
                        x1={mp.x}
                        y1={topY}
                        x2={mp.x}
                        y2={baselineY}
                        stroke="rgba(255,255,255,0.14)"
                        strokeDasharray="4 4"
                      />
                    )}
                    <circle
                      cx={mp.x}
                      cy={mp.y}
                      r={isHover ? 6.5 : 5}
                      fill="#40cef0"
                      stroke="#111722"
                      strokeWidth="2.5"
                    />
                    <circle
                      cx={pp.x}
                      cy={pp.y}
                      r={isHover ? 6.5 : 5}
                      fill="#f04c82"
                      stroke="#111722"
                      strokeWidth="2.5"
                    />
                    <text x={mp.x} y={210} textAnchor="middle">
                      {t.thread}
                    </text>
                  </g>
                );
              })}
            </svg>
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
