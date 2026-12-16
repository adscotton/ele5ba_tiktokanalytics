import { useMemo, useState } from 'react';
import {
  advisory,
  advisoryDetails,
  codebookMeta,
  data,
  excludedMessages,
  scopeMetadata,
  themes,
  threads,
  validationConfig,
} from '../data/commuterData.js';

const STORAGE_KEY = 'tiktok_blind_validation_v1';

export default function ValidationAdvisorySection() {
  const [blindMode, setBlindMode] = useState(true);
  const [validatorChoices, setValidatorChoices] = useState(() => {
    const defaults = Object.fromEntries(validationConfig.sampleIds.map((id) => [id, null]));
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? { ...defaults, ...JSON.parse(saved) } : defaults;
    } catch {
      return defaults;
    }
  });

  const themeSummary = useMemo(() => {
    return Object.keys(themes).map((themeName) => {
      const subset = data.filter((r) => r.theme === themeName);
      const authors = new Set(subset.map((r) => r.sender)).size;
      return {
        theme: themeName,
        messages: subset.length,
        authors,
        positive: subset.filter((r) => r.sentiment === 'positive').length,
        neutral: subset.filter((r) => r.sentiment === 'neutral').length,
        negative: subset.filter((r) => r.sentiment === 'negative').length,
        mixed: subset.filter((r) => r.sentiment === 'mixed').length,
      };
    });
  }, []);

  const threadComparison = useMemo(() => {
    const issues = [advisoryDetails.mainIssue, advisoryDetails.competingIssue];
    return threads.map((t) => {
      const row = { thread: t.thread };
      issues.forEach((issue) => {
        const subset = data.filter((r) => r.thread === t.thread && r.theme === issue);
        row[issue] = {
          messages: subset.length,
          authors: new Set(subset.map((r) => r.sender)).size,
        };
      });
      return row;
    });
  }, []);

  const validationSample = useMemo(() => {
    const byId = Object.fromEntries(data.map((r) => [r.id, r]));
    return validationConfig.sampleIds.map((id) => byId[id]).filter(Boolean);
  }, []);

  const metrics = useMemo(() => {
    let tp = 0;
    let fp = 0;
    let fn = 0;
    let tn = 0;
    let completed = 0;
    validationSample.forEach((m) => {
      const valYes = validatorChoices[m.id];
      if (valYes === null) return;
      completed += 1;
      const modelYes = m.theme === validationConfig.targetTheme;
      if (modelYes && valYes) tp += 1;
      else if (modelYes && !valYes) fp += 1;
      else if (!modelYes && valYes) fn += 1;
      else tn += 1;
    });
    const precision = tp + fp > 0 ? tp / (tp + fp) : null;
    const recall = tp + fn > 0 ? tp / (tp + fn) : null;
    const f1 =
      precision !== null && recall !== null && precision + recall > 0
        ? (2 * precision * recall) / (precision + recall)
        : null;
    return { tp, fp, fn, tn, completed, precision, recall, f1 };
  }, [validationSample, validatorChoices]);

  const routeCount = data.filter((r) => r.theme === advisoryDetails.mainIssue).length;
  const baselinePct = data.length ? ((routeCount / data.length) * 100).toFixed(1) : '0.0';

  const setChoice = (id, value) => {
    setValidatorChoices((prev) => {
      const next = { ...prev, [id]: value };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  };

  const resetValidation = () => {
    const defaults = Object.fromEntries(validationConfig.sampleIds.map((id) => [id, null]));
    setValidatorChoices(defaults);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  return (
    <>
      <section className="section" id="validation">
        <div className="section-head">
          <div>
            <h2>Text analysis &amp; blind validation</h2>
            <p>
              {codebookMeta.labelVersion} · {codebookMeta.classificationMethod} · Preserves Taglish, negation &amp; emojis
              (Ch. 9)
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
            <span className="pill">Top 50 Coded Sample</span>
            <button type="button" className="secondary-btn" onClick={() => setBlindMode((b) => !b)}>
              {blindMode ? 'Reveal Label Version 1' : 'Hide Label Version 1 (Blind)'}
            </button>
            <button type="button" className="secondary-btn" onClick={resetValidation}>
              Reset Marks
            </button>
          </div>
        </div>

        <div className="two">
          <div className="panel">
            <div className="panel-pad">
              <h3 style={{ margin: '0 0 4px', fontSize: '15px' }}>Volume vs. distinct authors</h3>
              <p className="small" style={{ margin: 0 }}>
                {(() => {
                  const byMsgs = [...themeSummary].sort((a, b) => b.messages - a.messages);
                  const byAuthors = [...themeSummary].sort((a, b) => b.authors - a.authors);
                  const topMsg = byMsgs[0];
                  const topAuth = byAuthors[0];
                  const secondMsg = byMsgs[1];
                  return `${topAuth.theme} leads by distinct authors (${topAuth.authors} authors, ${topAuth.messages} messages), while ${topMsg.theme} has ${topMsg.messages} messages (${topMsg.authors} authors) vs. ${secondMsg.theme} (${secondMsg.messages} messages, ${secondMsg.authors} authors).`;
                })()}
              </p>
            </div>
            <div className="tablewrap">
              <table>
                <thead>
                  <tr>
                    <th>Theme</th>
                    <th>Msgs</th>
                    <th>Authors</th>
                    <th>Pos</th>
                    <th>Neu</th>
                    <th>Neg</th>
                    <th>Mix</th>
                  </tr>
                </thead>
                <tbody>
                  {themeSummary.map((row) => (
                    <tr key={row.theme}>
                      <td>{row.theme}</td>
                      <td>{row.messages}</td>
                      <td>{row.authors}</td>
                      <td>{row.positive}</td>
                      <td>{row.neutral}</td>
                      <td>{row.negative}</td>
                      <td>{row.mixed}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="panel-pad" style={{ borderTop: '1px solid var(--line)' }}>
              <p className="small" style={{ margin: '0 0 6px' }}>
                <b>Tie-break rule:</b> {codebookMeta.tieBreakRules}
              </p>
              {codebookMeta.contextExamples.map((ex) => (
                <p key={ex.id} className="small" style={{ margin: '4px 0 0' }}>
                  <b>{ex.id}</b> ({ex.cue}): {ex.explanation}
                </p>
              ))}
            </div>
          </div>

          <div className="panel">
            <div className="panel-pad">
              <h3 style={{ margin: '0 0 4px', fontSize: '15px' }}>
                Blind validation ({validationConfig.targetTheme})
              </h3>
              <p className="small" style={{ margin: 0 }}>
                {validationConfig.selectionMethod} ({metrics.completed}/10 reviewed)
              </p>
            </div>
            <div className="tablewrap">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Message</th>
                    <th>Validator (Target?)</th>
                    {!blindMode && <th>Label v1</th>}
                  </tr>
                </thead>
                <tbody>
                  {validationSample.map((m) => (
                    <tr key={m.id}>
                      <td className="id-cell">{m.id}</td>
                      <td>{m.text}</td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <button
                          type="button"
                          className={validatorChoices[m.id] === true ? 'primary-btn' : 'secondary-btn'}
                          style={{ padding: '4px 9px', fontSize: '12px', marginRight: '4px' }}
                          onClick={() => setChoice(m.id, true)}
                        >
                          Yes
                        </button>
                        <button
                          type="button"
                          className={validatorChoices[m.id] === false ? 'primary-btn' : 'secondary-btn'}
                          style={{ padding: '4px 9px', fontSize: '12px' }}
                          onClick={() => setChoice(m.id, false)}
                        >
                          No
                        </button>
                      </td>
                      {!blindMode && (
                        <td>
                          <span className="pill">
                            {m.theme === validationConfig.targetTheme ? 'Yes (Target)' : 'No (Other)'}
                          </span>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="panel-pad" style={{ borderTop: '1px solid var(--line)' }}>
              <p className="small" style={{ margin: 0 }}>
                <b>2×2 Matrix:</b> TP={metrics.tp} · FP={metrics.fp} · FN={metrics.fn} · TN={metrics.tn} |{' '}
                <b>Precision:</b> {metrics.precision !== null ? `${(metrics.precision * 100).toFixed(1)}%` : '—'} ·{' '}
                <b>Recall:</b> {metrics.recall !== null ? `${(metrics.recall * 100).toFixed(1)}%` : '—'} ·{' '}
                <b>F1:</b> {metrics.f1 !== null ? `${(metrics.f1 * 100).toFixed(1)}%` : '—'}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="advisory">
        <div className="section-head">
          <div>
            <h2>Advisory recommendation, partners &amp; KPI</h2>
            <p>
              {scopeMetadata.group} · {scopeMetadata.platform} · Scope &amp; evidence traceability
            </p>
          </div>
        </div>

        <div className="two">
          <div className="panel">
            <div className="panel-pad">
              <h3 style={{ margin: '0 0 4px', fontSize: '15px' }}>
                Issue comparison by thread ({advisoryDetails.mainIssue} vs. {advisoryDetails.competingIssue})
              </h3>
              <p className="small" style={{ margin: 0 }}>
                Message counts and distinct-author counts per thread
              </p>
            </div>
            <div className="tablewrap">
              <table>
                <thead>
                  <tr>
                    <th>Thread</th>
                    <th>Route Info (Msgs / Authors)</th>
                    <th>Service &amp; Queuing (Msgs / Authors)</th>
                  </tr>
                </thead>
                <tbody>
                  {threadComparison.map((row) => (
                    <tr key={row.thread}>
                      <td className="id-cell">{row.thread}</td>
                      <td>
                        {row[advisoryDetails.mainIssue].messages} / {row[advisoryDetails.mainIssue].authors}
                      </td>
                      <td>
                        {row[advisoryDetails.competingIssue].messages} / {row[advisoryDetails.competingIssue].authors}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="panel-pad" style={{ borderTop: '1px solid var(--line)' }}>
              <div className="analytic-layer-tag">Prescriptive Action (Ch. 10)</div>
              <div className="advisory" style={{ marginBottom: '10px', marginTop: '6px' }}>
                {advisory}
              </div>
              <div className="analytic-layer-tag" style={{ marginTop: '10px' }}>Observed Evidence</div>
              {advisoryDetails.citedMessages.map((c) => (
                <p key={c.id} className="small" style={{ margin: '4px 0 0' }}>
                  <b>{c.id}</b> ({c.thread}, {c.author}): {c.connection}
                </p>
              ))}
            </div>
          </div>

          <div className="side-stack">
            <div className="panel panel-pad">
              <h3 style={{ margin: '0 0 12px', fontSize: '15px' }}>Partner accounts &amp; distinct roles</h3>
              <div className="partner-grid">
                {advisoryDetails.partners.map((p) => (
                  <div key={p.accountId} className="partner-card">
                    <div className="partner-head">
                      <span className="id-cell">{p.accountId}</span>
                      <span className="pill">{p.role}</span>
                    </div>
                    <p className="small" style={{ margin: '8px 0 0' }}>
                      {p.justification}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="panel panel-pad">
              <div className="kpi-card-head">
                <h3 style={{ margin: 0, fontSize: '15px' }}>Follow-up KPI</h3>
                <span className="pill">Baseline: {baselinePct}%</span>
              </div>
              <p className="small" style={{ margin: '6px 0 10px' }}>
                {advisoryDetails.kpi.name} · <code>{advisoryDetails.kpi.formula}</code>
              </p>
              <div className="kpi-bar-track" aria-label={`Baseline ${baselinePct}% toward 34% target (0% to 50% scale)`}>
                <div
                  className="kpi-bar-fill"
                  style={{ width: `${Math.min(100, (Number(baselinePct) / 50) * 100)}%` }}
                />
                <div className="kpi-bar-target" style={{ left: `${(34 / 50) * 100}%` }} title="Target: 34.0%" />
              </div>
              <div className="kpi-bar-labels">
                <span>0%</span>
                <span>Baseline: {routeCount}/{data.length} ({baselinePct}%)</span>
                <span>Target: ≥34.0% · 50% max</span>
              </div>
              <p className="small" style={{ margin: '10px 0 0' }}>
                {advisoryDetails.kpi.target}
              </p>
            </div>

            <div className="panel panel-pad">
              <h3 style={{ margin: '0 0 8px', fontSize: '15px' }}>Verification, limitation &amp; exclusions</h3>
              <p className="small" style={{ margin: '0 0 8px' }}>
                <b>Verify before publishing:</b> {advisoryDetails.verificationSteps}
              </p>
              <p className="small" style={{ margin: '0 0 8px' }}>
                <b>Limitation:</b> {advisoryDetails.limitation}
              </p>
              <p className="small" style={{ margin: 0, paddingTop: '8px', borderTop: '1px solid var(--line)' }}>
                <b>Scope &amp; exclusions:</b> {data.length + excludedMessages.length} collected, {data.length} retained,{' '}
                {excludedMessages.length} excluded (
                {excludedMessages.map((e) => `${e.id}: ${e.exclusionReason}`).join('; ')}).{' '}
                {scopeMetadata.dataQualityNote}
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
