import { useEffect, useRef, useState } from 'react';

export default function ProjectDialog({ open, onClose }) {
  const [name, setName] = useState('');
  const [owner, setOwner] = useState('Alex Morgan');
  const inputRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const prevFocus = document.activeElement;
    const timer = setTimeout(() => inputRef.current?.focus(), 0);
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('keydown', handleKey);
      if (prevFocus && typeof prevFocus.focus === 'function') {
        prevFocus.focus();
      }
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      inputRef.current?.focus();
      return;
    }
    setName('');
    onClose();
  };

  return (
    <div
      className="dialog-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dialogTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form className="dialog" onSubmit={handleSubmit}>
        <h2 id="dialogTitle">Create a new project</h2>
        <p>Start a fresh analysis workspace for a new commuter research topic.</p>
        <div className="field">
          <label htmlFor="projectName">Project name</label>
          <input
            ref={inputRef}
            id="projectName"
            placeholder="e.g. Metro Manila Route Study"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="projectOwner">Project owner</label>
          <input id="projectOwner" value={owner} onChange={(e) => setOwner(e.target.value)} />
        </div>
        <div className="dialog-actions">
          <button type="button" className="secondary-btn" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="primary-btn">
            <span>Create project</span>
          </button>
        </div>
      </form>
    </div>
  );
}
