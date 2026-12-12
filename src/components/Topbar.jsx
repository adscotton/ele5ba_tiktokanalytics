import { useEffect, useRef, useState } from 'react';

export default function Topbar({ search, onSearchChange, onOpenNewProject }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const profileRef = useRef(null);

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
        <a href="#entries">Entries</a>
        <a href="#sources">Sources</a>
        <a href="#validation">Validation</a>
        <a href="#network-section">Network</a>
        <a href="#advisory">Advisory</a>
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
              <b>Group 3 — TikTok</b>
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
