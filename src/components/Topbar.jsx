import { useEffect, useRef, useState } from 'react';

export default function Topbar({ search, onSearchChange, onOpenNewProject }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('entries');
  const profileRef = useRef(null);

  useEffect(() => {
    const ids = ['entries', 'sources', 'network-section', 'validation', 'advisory'];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-30% 0px -55% 0px' }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const handleClick = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('click', handleClick);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('click', handleClick);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  return (
    <nav className="topbar" aria-label="Main navigation">
      <a className="brand" href="#overview">
        <span className="brandmark">
          <svg viewBox="0 0 24 24" fill="none">
            <path d="M17 7a7 7 0 1 0 0 10M11 12h8" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          </svg>
        </span>
        <span>COMMUTER.IQ</span>
      </a>
      <div className="dashboard-title">
        TikTok Commuter <span className="tik-note">♪</span>
      </div>
      <div className="navlinks">
        <a href="#entries" className={activeSection === 'entries' ? 'active' : ''}>Entries</a>
        <a href="#sources" className={activeSection === 'sources' ? 'active' : ''}>Sources</a>
        <a href="#network-section" className={activeSection === 'network-section' ? 'active' : ''}>Network</a>
        <a href="#validation" className={activeSection === 'validation' ? 'active' : ''}>Validation</a>
        <a href="#advisory" className={activeSection === 'advisory' ? 'active' : ''}>Advisory</a>
      </div>
      <div className="nav-actions">
        <div className="nav-search">
          <svg viewBox="0 0 24 24" fill="none">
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
        <button type="button" className="primary-btn" onClick={onOpenNewProject}>
          <svg viewBox="0 0 24 24" fill="none">
            <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
          <span>New project</span>
        </button>
        <div className="profile" ref={profileRef}>
          <button
            type="button"
            className="avatar-btn"
            aria-label="Open profile menu"
            aria-expanded={menuOpen}
            onClick={(e) => {
              e.stopPropagation();
              setMenuOpen((prev) => !prev);
            }}
          >
            <span className="avatar">G3</span>
            <svg viewBox="0 0 24 24" fill="none">
              <path d="m7 10 5 5 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
          <div className={`profile-menu${menuOpen ? ' open' : ''}`}>
            <div className="profile-head">
              <b>Group 1 — TikTok</b>
              <span>Commuter Advisory</span>
            </div>
            <a href="#overview" onClick={() => setMenuOpen(false)}>Profile settings</a>
            <a href="#entries" onClick={() => setMenuOpen(false)}>Team workspace</a>
            <a href="#overview" onClick={() => setMenuOpen(false)}>Sign out</a>
          </div>
        </div>
      </div>
    </nav>
  );
}
