import { threads } from '../data/commuterData.js';

export default function SourcesSection() {
  return (
    <section className="section" id="sources">
      <div className="section-head">
        <div>
          <h2>Source threads</h2>
          <p>Open the {threads.length} original TikTok videos used for this preliminary analysis.</p>
        </div>
        <span className="small">External links open in a new tab</span>
      </div>
      <div className="source-grid">
        {threads.map((t) => (
          <a key={t.thread} className="source-card" href={t.source} target="_blank" rel="noopener noreferrer">
            <div className="source-card-top">
              <span className="thread-tag">{t.thread}</span>
              <span className="tiktok-mark">
                <svg viewBox="0 0 24 24" fill="none">
                  <path
                    d="M14 4v10.2a4.2 4.2 0 1 1-3.2-4.1"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                  <path d="M14 4c.7 2.2 2.1 3.4 4 3.7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                </svg>
              </span>
            </div>
            <h3>{t.topic}</h3>
            <p>
              Seed {t.seed_account} · {t.date_range} (cap. {t.capture_date})
            </p>
            <span className="table-source">
              Open source video
              <svg viewBox="0 0 24 24" fill="none">
                <path
                  d="M14 5h5v5M10 14 19 5M19 14v5H5V5h5"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
