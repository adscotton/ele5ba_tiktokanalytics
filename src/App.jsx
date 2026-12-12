import { useMemo, useState } from 'react';
import { data } from './data/commuterData.js';
import Topbar from './components/Topbar.jsx';
import OverviewSection from './components/OverviewSection.jsx';
import EntriesSection from './components/EntriesSection.jsx';
import SourcesSection from './components/SourcesSection.jsx';
import NetworkSection from './components/NetworkSection.jsx';
import ValidationAdvisorySection from './components/ValidationAdvisorySection.jsx';
import ProjectDialog from './components/ProjectDialog.jsx';

export default function App() {
  const [search, setSearch] = useState('');
  const [threadFilter, setThreadFilter] = useState('ALL');
  const [themeFilter, setThemeFilter] = useState('ALL');
  const [sentimentFilter, setSentimentFilter] = useState('ALL');
  const [projectDialogOpen, setProjectDialogOpen] = useState(false);

  const filteredRows = useMemo(() => {
    const q = search.toLowerCase().trim();
    return data.filter(
      (r) =>
        (threadFilter === 'ALL' || r.thread === threadFilter) &&
        (themeFilter === 'ALL' || r.theme === themeFilter) &&
        (sentimentFilter === 'ALL' || r.sentiment === sentimentFilter) &&
        (!q || `${r.id} ${r.text}`.toLowerCase().includes(q))
    );
  }, [search, threadFilter, themeFilter, sentimentFilter]);

  const handleThemeBarSelect = (themeName) => {
    setThemeFilter((prev) => (prev === themeName ? 'ALL' : themeName));
  };

  return (
    <>
      <Topbar
        search={search}
        onSearchChange={setSearch}
        onOpenNewProject={() => setProjectDialogOpen(true)}
      />
      <main>
        <OverviewSection rows={filteredRows} activeTheme={themeFilter} onThemeSelect={handleThemeBarSelect} />
        <EntriesSection
          rows={filteredRows}
          threadFilter={threadFilter}
          themeFilter={themeFilter}
          sentimentFilter={sentimentFilter}
          onThreadChange={setThreadFilter}
          onThemeChange={setThemeFilter}
          onSentimentChange={setSentimentFilter}
        />
        <SourcesSection />
        <NetworkSection />
        <ValidationAdvisorySection />
      </main>
      <ProjectDialog open={projectDialogOpen} onClose={() => setProjectDialogOpen(false)} />
    </>
  );
}
