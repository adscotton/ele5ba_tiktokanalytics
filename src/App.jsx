import { useMemo, useState } from 'react';
import { advisory, data } from './data/commuterData.js';
import { allCsvComments } from './data/allCommentsData.js';
import Topbar from './components/Topbar.jsx';
import OverviewSection from './components/OverviewSection.jsx';
import EntriesSection from './components/EntriesSection.jsx';
import SourcesSection from './components/SourcesSection.jsx';
import NetworkSection from './components/NetworkSection.jsx';
import ValidationAdvisorySection from './components/ValidationAdvisorySection.jsx';
import ProjectDialog from './components/ProjectDialog.jsx';

const WINDOW_PRESETS = {
  LATEST_30: { start: '2026-11-17', end: '2026-12-16' },
  LAST_30: { start: '2026-11-14', end: '2026-12-13' },
  NOV_2026: { start: '2026-10-15', end: '2026-11-13' },
  JUN_2025: { start: '2025-06-01', end: '2025-06-30' },
};

export default function App() {
  const [search, setSearch] = useState('');
  const [threadFilter, setThreadFilter] = useState('ALL');
  const [themeFilter, setThemeFilter] = useState('ALL');
  const [sentimentFilter, setSentimentFilter] = useState('ALL');
  const [windowPreset, setWindowPreset] = useState('ALL');
  const [customStart, setCustomStart] = useState('2026-11-14');
  const [customEnd, setCustomEnd] = useState('2026-12-13');
  const [datasetScope, setDatasetScope] = useState('TOP50');
  const [projectDialogOpen, setProjectDialogOpen] = useState(false);

  const activeDataset = datasetScope === 'ALL_CSV' || datasetScope === 'WINDOW_30' ? allCsvComments : data;

  const applyAnalysisMode = (mode) => {
    setDatasetScope(mode);
    if (mode === 'WINDOW_30') {
      setWindowPreset('LATEST_30');
    } else if (windowPreset === 'LATEST_30') {
      setWindowPreset('ALL');
    }
  };

  const activeRange = useMemo(() => {
    if (windowPreset === 'ALL') return null;
    if (windowPreset === 'CUSTOM') return { start: customStart, end: customEnd };
    return WINDOW_PRESETS[windowPreset] || null;
  }, [windowPreset, customStart, customEnd]);

  const filteredRows = useMemo(() => {
    const q = search.toLowerCase().trim();
    return activeDataset.filter((r) => {
      const matchesWindow =
        !activeRange ||
        (r.date &&
          r.date !== 'Not shown' &&
          (!activeRange.start || r.date >= activeRange.start) &&
          (!activeRange.end || r.date <= activeRange.end));
      return (
        matchesWindow &&
        (threadFilter === 'ALL' || r.thread === threadFilter) &&
        (themeFilter === 'ALL' || r.theme === themeFilter) &&
        (sentimentFilter === 'ALL' || r.sentiment === sentimentFilter) &&
        (!q || `${r.id} ${r.text}`.toLowerCase().includes(q))
      );
    });
  }, [activeDataset, search, threadFilter, themeFilter, sentimentFilter, activeRange]);

  const handleThemeBarSelect = (themeName) => {
    setThemeFilter((prev) => (prev === themeName ? 'ALL' : themeName));
  };

  const resetFilters = () => {
    setSearch('');
    setThreadFilter('ALL');
    setThemeFilter('ALL');
    setSentimentFilter('ALL');
    setWindowPreset('ALL');
  };

  const activeFilterChips = [];
  if (search.trim()) activeFilterChips.push({ key: 'search', label: `Search: "${search.trim()}"`, clear: () => setSearch('') });
  if (threadFilter !== 'ALL') activeFilterChips.push({ key: 'thread', label: `Thread: ${threadFilter}`, clear: () => setThreadFilter('ALL') });
  if (themeFilter !== 'ALL') activeFilterChips.push({ key: 'theme', label: `Theme: ${themeFilter}`, clear: () => setThemeFilter('ALL') });
  if (sentimentFilter !== 'ALL') activeFilterChips.push({ key: 'sentiment', label: `Sentiment: ${sentimentFilter}`, clear: () => setSentimentFilter('ALL') });
  if (windowPreset !== 'ALL') activeFilterChips.push({ key: 'window', label: `Window: ${activeRange?.start || '…'} → ${activeRange?.end || '…'}`, clear: () => setWindowPreset('ALL') });

  return (
    <>
      <Topbar
        search={search}
        onSearchChange={setSearch}
        onOpenNewProject={() => setProjectDialogOpen(true)}
      />
      <main>
        {activeFilterChips.length > 0 && (
          <div className="active-filters-bar" role="region" aria-label="Active filters">
            <span className="small">Active filters ({filteredRows.length}/{activeDataset.length} messages):</span>
            {activeFilterChips.map((chip) => (
              <button key={chip.key} type="button" className="filter-chip" onClick={chip.clear}>
                <span>{chip.label}</span>
                <span aria-hidden="true">×</span>
              </button>
            ))}
            <button type="button" className="filter-clear-all" onClick={resetFilters}>
              Clear all
            </button>
          </div>
        )}
        <section className="top-advisory-banner" aria-label="Key commuter advisory">
          <div className="top-advisory-head">
            <div className="top-advisory-title">
              <span className="pill">Key Advisory · Group 1</span>
              <span className="small">Evidence-led recommendation (M001–M012, M017, M019, M023, M033)</span>
            </div>
            <a className="table-source" href="#advisory">
              Full evidence &amp; KPI ↓
            </a>
          </div>
          <p className="top-advisory-text">{advisory}</p>
        </section>
        <section className="analysis-mode-bar" aria-label="Analysis scope">
          <div className="analysis-mode-copy">
            <span className="analytic-layer-tag">Analysis Scope</span>
            <span className="small">Switch between the curated 50-message sample, 30-day window, or full CSV export</span>
          </div>
          <div className="analysis-mode-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={datasetScope === 'TOP50'}
              className={`mode-tab${datasetScope === 'TOP50' ? ' is-active' : ''}`}
              onClick={() => applyAnalysisMode('TOP50')}
            >
              Top 50 Sample ({data.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={datasetScope === 'WINDOW_30'}
              className={`mode-tab${datasetScope === 'WINDOW_30' ? ' is-active' : ''}`}
              onClick={() => applyAnalysisMode('WINDOW_30')}
            >
              30-Day Window (Nov 17 – Dec 16)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={datasetScope === 'ALL_CSV'}
              className={`mode-tab${datasetScope === 'ALL_CSV' ? ' is-active' : ''}`}
              onClick={() => applyAnalysisMode('ALL_CSV')}
            >
              Overall Full Export ({allCsvComments.length})
            </button>
          </div>
        </section>
        <OverviewSection
          rows={filteredRows}
          activeTheme={themeFilter}
          onThemeSelect={handleThemeBarSelect}
          datasetScope={datasetScope}
          totalInScope={activeDataset.length}
        />
        <EntriesSection
          rows={filteredRows}
          totalCount={activeDataset.length}
          datasetScope={datasetScope}
          onDatasetScopeChange={applyAnalysisMode}
          top50Count={data.length}
          allCsvCount={allCsvComments.length}
          threadFilter={threadFilter}
          themeFilter={themeFilter}
          sentimentFilter={sentimentFilter}
          windowPreset={windowPreset}
          customStart={customStart}
          customEnd={customEnd}
          onThreadChange={setThreadFilter}
          onThemeChange={setThemeFilter}
          onSentimentChange={setSentimentFilter}
          onWindowPresetChange={setWindowPreset}
          onCustomStartChange={setCustomStart}
          onCustomEndChange={setCustomEnd}
          onResetFilters={resetFilters}
        />
        <SourcesSection />
        <NetworkSection rows={filteredRows} />
        <ValidationAdvisorySection />
      </main>
      <ProjectDialog open={projectDialogOpen} onClose={() => setProjectDialogOpen(false)} />
    </>
  );
}
