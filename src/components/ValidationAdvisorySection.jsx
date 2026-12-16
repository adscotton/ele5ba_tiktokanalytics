import { advisory, method, themes } from '../data/commuterData.js';
import {
  comparison,
  decisions as answers,
  explanation,
  notes,
  review,
  selection,
  totals,
} from '../data/results.js';

function DataTable({ columns, rows }) {
  return (
    <div className="tablewrap compact-tablewrap">
      <table>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[0]}>
              {row.map((v, i) => (
                <td key={i} className={i === 0 ? 'id-cell' : undefined}>
                  {v}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function ValidationAdvisorySection() {
  const count = (v, h) =>
    review.filter((r) => (r.theme === 'Travel information') === v && answers[r.id] === h).length;
  const tp = count(true, 'Yes');
  const fp = count(true, 'No');
  const fn = count(false, 'Yes');
  const tn = count(false, 'No');
  const totalReviewed = tp + fp + fn + tn;
  const ratio = (n, d) => (d ? `${((100 * n) / d).toFixed(2)}%` : 'Undefined');
  const done = totalReviewed === 10;

  return (
    <>
      <section className="section" id="validation">
        <div className="section-head">
          <div>
            <h2>Text analysis &amp; worksheet validation</h2>
            <p>Full-sample theme distribution (Manual v1) and 10-message review scoring.</p>
          </div>
          <span className="meta-pill">Worksheet review · {totalReviewed}/10</span>
        </div>

        <div className="val-grid">
          <article className="panel panel-pad val-stack">
            <div className="kpi-card-head">
              <h3 className="sub-heading">Full sample breakdown</h3>
              <span className="small">n = 33 coded messages</span>
            </div>
            <DataTable
              columns={['Theme', 'Messages', 'Authors', 'Positive', 'Neutral', 'Negative', 'Mixed']}
              rows={totals}
            />
            <div className="val-callout">
              <p className="small">
                <b>Coding method:</b> {method}
              </p>
              <div className="theme-def-list">
                {Object.entries(themes).map(([k, v]) => (
                  <p key={k} className="small">
                    <b>{k}:</b> {v}
                  </p>
                ))}
              </div>
              <p className="small">
                <b>Context notes:</b> {notes.Context}
              </p>
            </div>
          </article>

          <article className="panel panel-pad val-stack">
            <div className="kpi-card-head">
              <h3 className="sub-heading">Worksheet review · {totalReviewed}/10</h3>
              <span className="window-badge is-warn">Unverified review</span>
            </div>
            <p className="small">
              Submitted answers are the reference for scoring. Independent review by another member is unverified.{' '}
              {selection}
            </p>

            {done && (
              <>
                <div className="val-metrics">
                  <div className="val-metric-tile">
                    <span>Precision</span>
                    <b>{ratio(tp, tp + fp)}</b>
                  </div>
                  <div className="val-metric-tile">
                    <span>Recall</span>
                    <b>{ratio(tp, tp + fn)}</b>
                  </div>
                  <div className="val-metric-tile">
                    <span>F1 Score</span>
                    <b className="accent-val">{ratio(2 * tp, 2 * tp + fp + fn)}</b>
                  </div>
                  <div className="val-metric-tile">
                    <span>Agreement</span>
                    <b>{ratio(tp + tn, 10)}</b>
                  </div>
                </div>

                <DataTable
                  columns={['Initial / Reviewer', 'Yes', 'No']}
                  rows={[
                    ['Yes (Travel info)', `${tp} (TP)`, `${fp} (FP)`],
                    ['No (Other)', `${fn} (FN)`, `${tn} (TN)`],
                  ]}
                />

                <div className="val-callout">
                  <p className="small">
                    <b>Disagreement note:</b> {explanation}
                  </p>
                </div>
              </>
            )}

            <details className="review-details">
              <summary>Inspect all 10 reviewed messages</summary>
              <DataTable
                columns={['ID', 'Reviewer', 'Initial label']}
                rows={review.map((r) => [
                  r.id,
                  answers[r.id],
                  r.theme === 'Travel information' ? 'Yes' : 'No',
                ])}
              />
            </details>
          </article>
        </div>
      </section>

      <section className="section" id="advisory">
        <div className="section-head">
          <div>
            <h2>Transfer advisory &amp; operator KPI</h2>
            <p>Actionable commuter guidance, partner outreach, and 30-day response target.</p>
          </div>
          <span className="meta-pill">Baseline: 14.3% → Goal: ≥30%</span>
        </div>

        <div className="val-grid">
          <div className="val-stack">
            <article className="panel panel-pad val-stack">
              <span className="analytic-layer-tag">Commuter Advisory</span>
              <p className="advisory" style={{ margin: 0 }}>
                {advisory}
              </p>

              <div className="kpi-box">
                <div className="kpi-card-head">
                  <div>
                    <span className="analytic-layer-tag">30-Day Response KPI</span>
                    <h3 className="sub-heading" style={{ marginTop: '2px' }}>
                      Direct answers to travel-info messages
                    </h3>
                  </div>
                  <b className="accent-val" style={{ fontSize: '15px' }}>
                    14.3% <span className="small" style={{ fontWeight: 500 }}>→ ≥30% goal</span>
                  </b>
                </div>
                <div className="kpi-bar-track" role="img" aria-label="Baseline 14.3% against 30% target">
                  <div className="kpi-bar-fill" style={{ width: '14.3%' }} />
                  <div className="kpi-bar-target" style={{ left: '30%' }} title="30% Goal" />
                </div>
                <div className="kpi-bar-labels">
                  <span>Baseline: 2 / 14 (M060→M061, M087→M088)</span>
                  <span className="dot-pink">Target: ≥30%</span>
                </div>
                <p className="small" style={{ marginTop: '8px' }}>
                  {notes.KPI}
                </p>
              </div>
            </article>

            <div className="partner-grid">
              <article className="partner-card">
                <div className="partner-head">
                  <span className="thread-tag">Partner A53</span>
                  <span className="small">24 incoming senders</span>
                </div>
                <p className="small" style={{ marginTop: '8px', lineHeight: 1.55 }}>
                  Ask A53 to clarify live tracker availability for the 24 distinct incoming commenters. Confirm
                  willingness first.
                </p>
              </article>
              <article className="partner-card">
                <div className="partner-head">
                  <span className="thread-tag">Partner A55</span>
                  <span className="small">Two-way A86 exchange</span>
                </div>
                <p className="small" style={{ marginTop: '8px', lineHeight: 1.55 }}>
                  Ask A55 to share Guadalupe transfer guidance through the two-way A86 exchange. Confirm willingness
                  first.
                </p>
              </article>
            </div>
          </div>

          <article className="panel panel-pad val-stack">
            <div className="kpi-card-head">
              <h3 className="sub-heading">Travel vs. Cost by thread</h3>
              <span className="small">4 captured threads</span>
            </div>
            <DataTable
              columns={['Thread', 'Travel msgs', 'Travel authors', 'Cost msgs', 'Cost authors']}
              rows={comparison}
            />
            <div className="val-callout">
              {['Findings', 'Evidence', 'Checks', 'Network'].map((key) => (
                <p key={key} className="small">
                  <b>{key}:</b> {notes[key]}
                </p>
              ))}
            </div>
          </article>
        </div>
      </section>
    </>
  );
}
