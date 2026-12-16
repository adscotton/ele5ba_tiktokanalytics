import { useEffect, useState } from 'react';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview' },
  { id: 'entries', label: 'Entries' },
  { id: 'sources', label: 'Sources' },
  { id: 'network-section', label: 'Network' },
  { id: 'validation', label: 'Validation' },
  { id: 'advisory', label: 'Advisory' },
];

export default function Topbar({ search, onSearchChange }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('overview');

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-25% 0px -60% 0px' }
    );
    NAV_ITEMS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, []);

  return (
    <header className="topbar-wrap">
      <nav className="topbar" aria-label="Main navigation">
        <a className="dashboard-title" href="#overview">
          <span>TikTok Commuter</span>
          <span className="tik-note">♪</span>
          <span className="group-badge">Group 1</span>
        </a>
        <div className="navlinks">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={activeSection === item.id ? 'active' : ''}
            >
              {item.label}
            </a>
          ))}
        </div>
        <div className="nav-actions">
          <div className="nav-search">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
              <path d="m20 20-4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              aria-label="Search entries"
              placeholder="Search messages…"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>
          <a className="primary-btn" href="/Carousel.xlsx" download="Carousel.xlsx">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M12 4v11m0 0-4-4m4 4 4-4M4 17v2a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-2"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>Export .xlsx</span>
          </a>
          <button
            type="button"
            className="mobile-menu-btn"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            <span>Menu</span>
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d={mobileOpen ? 'M6 18 18 6M6 6l12 12' : 'M4 7h16M4 12h16M4 17h16'}
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
      </nav>
      {mobileOpen && (
        <div className="mobile-drawer" role="region" aria-label="Mobile navigation">
          <div className="mobile-drawer-search">
            <input
              type="search"
              aria-label="Search entries"
              placeholder="Search messages…"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>
          <div className="mobile-drawer-links">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={activeSection === item.id ? 'active' : ''}
                onClick={() => setMobileOpen(false)}
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
