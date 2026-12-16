import { useMemo, useState } from 'react';
import { data } from '../data/commuterData.js';

function computeLargestWcc(nodes, edges, excludedAccount = null) {
  const adj = {};
  nodes.forEach((n) => {
    if (n !== excludedAccount) adj[n] = new Set();
  });
  edges.forEach(({ source, target }) => {
    if (source === excludedAccount || target === excludedAccount) return;
    if (adj[source] && adj[target]) {
      adj[source].add(target);
      adj[target].add(source);
    }
  });

  const visited = new Set();
  let maxSize = 0;
  for (const n of nodes) {
    if (n === excludedAccount || visited.has(n)) continue;
    const queue = [n];
    visited.add(n);
    let size = 0;
    while (queue.length > 0) {
      const curr = queue.shift();
      size += 1;
      for (const nxt of adj[curr]) {
        if (!visited.has(nxt)) {
          visited.add(nxt);
          queue.push(nxt);
        }
      }
    }
    if (size > maxSize) maxSize = size;
  }
  return maxSize;
}

export default function NetworkSection({ rows = data }) {
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [threadFilter, setThreadFilter] = useState('ALL');
  const [rankSort, setRankSort] = useState({ key: 'windeg', direction: 'desc' });

  const {
    edges,
    nodes,
    indeg,
    windeg,
    topInDegLeader,
    topWeightedLeader,
    wccBefore,
    graphWidth,
    graphHeight,
    positions,
    threadByNode,
    clusterLabels,
  } = useMemo(() => {
    const ed = {};
    const nodeThread = {};
    rows.forEach((r) => {
      if (r.sender && !nodeThread[r.sender]) nodeThread[r.sender] = r.thread;
      if (r.recipient && !nodeThread[r.recipient]) nodeThread[r.recipient] = r.thread;
      if (r.recipient && r.sender !== r.recipient) {
        const key = `${r.sender}|${r.recipient}`;
        if (!ed[key]) ed[key] = { weight: 0, messageIds: [], thread: r.thread };
        ed[key].weight += 1;
        ed[key].messageIds.push(r.id);
      }
    });

    const indegMap = {};
    const windegMap = {};
    Object.entries(ed).forEach(([k, info]) => {
      const [, recipient] = k.split('|');
      indegMap[recipient] = (indegMap[recipient] || 0) + 1;
      windegMap[recipient] = (windegMap[recipient] || 0) + info.weight;
    });

    const nodeList = [...new Set(rows.flatMap((r) => [r.sender, r.recipient]).filter(Boolean))];
    nodeList.sort((a, b) => (windegMap[b] || 0) - (windegMap[a] || 0) || (indegMap[b] || 0) - (indegMap[a] || 0));

    // Group nodes by thread component into a clean multi-cluster grid
    const byThread = {};
    nodeList.forEach((n) => {
      const th = nodeThread[n] || 'Other';
      if (!byThread[th]) byThread[th] = [];
      byThread[th].push(n);
    });
    const threadKeys = Object.keys(byThread).sort();
    const cols = 3;
    const isLarge = nodeList.length > 80;
    const cellW = isLarge ? 420 : 350;
    const cellH = isLarge ? 350 : 270;
    const W = cols * cellW;
    const H = Math.max(520, Math.ceil(threadKeys.length / cols) * cellH);
    const pos = {};
    const labels = [];

    threadKeys.forEach((th, tIdx) => {
      const members = byThread[th];
      const col = tIdx % cols;
      const row = Math.floor(tIdx / cols);
      const cx = col * cellW + cellW / 2;
      const cy = row * cellH + cellH / 2 + 12;
      labels.push({ thread: th, x: cx, y: row * cellH + 22, count: members.length });

      if (members.length === 1) {
        pos[members[0]] = [cx, cy];
        return;
      }
      // Put highest weighted-indegree hub at center of cluster
      const hub = members[0];
      pos[hub] = [cx, cy];
      const satellites = members.slice(1);
      if (satellites.length <= 14) {
        const r = Math.min(108, 62 + satellites.length * 4);
        satellites.forEach((n, i) => {
          const angle = (2 * Math.PI * i) / satellites.length - Math.PI / 2;
          pos[n] = [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
        });
      } else {
        // Multi-ring placement for large clusters (e.g. Overall 275 export)
        const rings = satellites.length > 40 ? [16, 26, satellites.length - 42] : [14, satellites.length - 14];
        const radii = satellites.length > 40 ? [68, 114, 158] : [76, 132];
        let offset = 0;
        rings.forEach((count, ringIdx) => {
          const r = radii[ringIdx];
          for (let i = 0; i < count; i++) {
            const n = satellites[offset + i];
            if (!n) break;
            const angle = (2 * Math.PI * i) / count - Math.PI / 2 + ringIdx * 0.25;
            pos[n] = [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
          }
          offset += count;
        });
      }
    });

    const edgeList = Object.entries(ed).map(([k, info]) => {
      const [source, target] = k.split('|');
      return { source, target, weight: info.weight, messageIds: info.messageIds, thread: info.thread };
    });

    const inDegLeader = Object.entries(indegMap).sort((a, b) => b[1] - a[1])[0];
    const weightedLeader = Object.entries(windegMap).sort((a, b) => b[1] - a[1])[0];
    const baseWcc = computeLargestWcc(nodeList, edgeList, null);

    return {
      edges: edgeList,
      nodes: nodeList,
      indeg: indegMap,
      windeg: windegMap,
      topInDegLeader: inDegLeader,
      topWeightedLeader: weightedLeader,
      wccBefore: baseWcc,
      graphWidth: W,
      graphHeight: H,
      positions: pos,
      threadByNode: nodeThread,
      clusterLabels: labels,
    };
  }, [rows]);

  const testedAccount = selectedAccount || (topInDegLeader ? topInDegLeader[0] : null);
  const wccAfter = useMemo(
    () => (testedAccount ? computeLargestWcc(nodes, edges, testedAccount) : wccBefore),
    [nodes, edges, testedAccount, wccBefore]
  );
  const connectedEdges = useMemo(
    () => (selectedAccount ? edges.filter((e) => e.source === selectedAccount || e.target === selectedAccount) : []),
    [edges, selectedAccount]
  );

  const sortedRankingNodes = useMemo(() => {
    const dir = rankSort.direction === 'asc' ? 1 : -1;
    return [...nodes].sort((a, b) => {
      if (rankSort.key === 'account') {
        return a.localeCompare(b, undefined, { numeric: true }) * dir;
      }
      const va = rankSort.key === 'indeg' ? indeg[a] || 0 : windeg[a] || 0;
      const vb = rankSort.key === 'indeg' ? indeg[b] || 0 : windeg[b] || 0;
      if (va !== vb) return (va - vb) * dir;
      return a.localeCompare(b, undefined, { numeric: true });
    });
  }, [nodes, indeg, windeg, rankSort]);

  const toggleRankSort = (key) => {
    setRankSort((prev) =>
      prev.key === key
        ? { key, direction: prev.direction === 'asc' ? 'desc' : 'asc' }
        : { key, direction: key === 'account' ? 'asc' : 'desc' }
    );
  };

  const renderRankArrow = (key) => {
    if (rankSort.key !== key) return '⇅';
    return rankSort.direction === 'asc' ? '▲' : '▼';
  };

  const toggleAccount = (account) => {
    setSelectedAccount((prev) => (prev === account ? null : account));
  };

  return (
    <section className="section" id="network-section">
      <div className="section-head">
        <div>
          <h2>Interaction network</h2>
          <p>Directed sender-to-recipient relationships across the sample. Click any account to highlight links.</p>
        </div>
        <div className="filters">
          <div className="filter">
            <label htmlFor="networkThread">Highlight thread cluster</label>
            <select
              id="networkThread"
              value={threadFilter}
              onChange={(e) => setThreadFilter(e.target.value)}
            >
              <option value="ALL">All thread clusters</option>
              {[...new Set(Object.values(threadByNode))].sort().map((th) => (
                <option key={th} value={th}>
                  {th} cluster
                </option>
              ))}
            </select>
          </div>
          {selectedAccount && (
            <button type="button" className="secondary-btn" onClick={() => setSelectedAccount(null)}>
              Clear highlight ({selectedAccount})
            </button>
          )}
        </div>
      </div>
      <div className="two">
        <div className="panel network-panel">
          <div className="graph">
            <svg viewBox={`0 0 ${graphWidth} ${graphHeight}`} width="100%" height={graphHeight} xmlns="http://www.w3.org/2000/svg">
              <defs>
                <marker id="arrow" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
                  <path d="M0,0 L0,6 L7,3 z" fill="#38c8ea" />
                </marker>
                <marker id="arrow-active" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
                  <path d="M0,0 L0,6 L7,3 z" fill="#ee4c81" />
                </marker>
              </defs>
              {clusterLabels.map((cl) => (
                <text
                  key={cl.thread}
                  x={cl.x}
                  y={cl.y}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="700"
                  fill="#65dbf6"
                  opacity={threadFilter === 'ALL' || threadFilter === cl.thread ? 0.9 : 0.25}
                >
                  {cl.thread} ({cl.count} accounts)
                </text>
              ))}
              {edges.map(({ source, target, weight, messageIds, thread }) => {
                const [x1, y1] = positions[source];
                const [x2, y2] = positions[target];
                const isConnected = selectedAccount === source || selectedAccount === target;
                const matchesThread = threadFilter === 'ALL' || thread === threadFilter;
                const dimmed = !matchesThread || (selectedAccount && !isConnected);
                const showWeight = weight > 1 || isConnected;
                return (
                  <g key={`${source}-${target}`} style={{ opacity: dimmed ? 0.14 : 1 }}>
                    <title>{`${source} → ${target} (w=${weight}: ${messageIds.join(', ')})`}</title>
                    <line
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke={isConnected ? '#ee4c81' : '#266d87'}
                      strokeWidth={isConnected ? 2 + weight : 1 + weight}
                      markerEnd={isConnected ? 'url(#arrow-active)' : 'url(#arrow)'}
                    />
                    {showWeight && (
                      <text x={(x1 + x2) / 2} y={(y1 + y2) / 2 - 4} fontSize="11" fontWeight="700" fill="#e6ecf5">
                        {weight}
                      </text>
                    )}
                  </g>
                );
              })}
              {nodes.map((node) => {
                const [x, y] = positions[node];
                const isSelected = selectedAccount === node;
                const isNeighbor =
                  selectedAccount &&
                  edges.some(
                    (e) =>
                      (e.source === selectedAccount && e.target === node) ||
                      (e.target === selectedAccount && e.source === node)
                  );
                const matchesThread = threadFilter === 'ALL' || threadByNode[node] === threadFilter;
                const dimmed = !matchesThread || (selectedAccount && !isSelected && !isNeighbor);
                return (
                  <g
                    key={node}
                    className="network-node"
                    onClick={() => toggleAccount(node)}
                    style={{ opacity: dimmed ? 0.2 : 1 }}
                  >
                    <circle
                      cx={x}
                      cy={y}
                      r={nodes.length > 80 ? '14' : '20'}
                      fill={isSelected ? '#162838' : '#111722'}
                      stroke={isSelected ? '#ee4c81' : '#38c8ea'}
                      strokeWidth={isSelected ? 3 : 2}
                    />
                    <text x={x} y={y + 4} textAnchor="middle" fontSize={nodes.length > 80 ? '9' : '11'} fontWeight="700" fill="#f3f6fb">
                      {node}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
          {testedAccount && (
            <div className="network-diagnostics">
              <p className="small">
                <b>Definitions &amp; interpretation (Ch. 10):</b> Nodes = anonymized accounts (<code>A01–A52</code>);
                directed edges = valid replies (<code>Sender → Recipient</code>, self-loops excluded). High centrality
                reflects structural prominence in observed replies—not proof of real-world persuasion—and cluster
                spacing is visual, not physical distance.
              </p>
              <p className="small">
                <b>Rankings:</b>{' '}
                {topInDegLeader && `${topInDegLeader[0]} leads in-degree (${topInDegLeader[1]} distinct senders)`}
                {topWeightedLeader &&
                  ` and ${topWeightedLeader[0]} leads weighted in-degree (${topWeightedLeader[1]} incoming interactions)`}
                . {topInDegLeader?.[0] === topWeightedLeader?.[0]
                  ? `${topInDegLeader?.[0]} receives broad star replies in T07 (M040–M052), followed by A05 (11/11 in T05), while A01 (6/6 in T01) and A03 (4/5 in T03) anchor commuter route and experience threads.`
                  : 'Compare broad reach vs. repeated replies.'}
              </p>
              <p className="small">
                <b>Connector test ({testedAccount}):</b> Largest WCC before removal = <b>{wccBefore}</b> nodes; after
                removing {testedAccount} = <b>{wccAfter}</b> nodes.{' '}
                {wccAfter === wccBefore
                  ? 'Component size is unchanged—independent thread components remain intact, so this account is not a cross-thread bridge.'
                  : `Removing ${testedAccount} shrinks the largest WCC from ${wccBefore} to ${wccAfter} nodes (isolating its thread replies while T01 M001–M012 and T05 M027–M037 remain 12-node components), confirming threads are disconnected and an advisory must be seeded across multiple hubs (e.g., A01 and A03).`}
              </p>
              {selectedAccount && connectedEdges.length > 0 && (
                <p className="small">
                  <b>Traceable edges for {selectedAccount}:</b>{' '}
                  {connectedEdges
                    .map((e) => `${e.source}→${e.target} (w=${e.weight}: ${e.messageIds.join(', ')})`)
                    .join(' · ')}
                </p>
              )}
            </div>
          )}
        </div>

        <div className="panel">
          <div className="panel-pad">
            <h2 style={{ fontSize: '16px', margin: 0 }}>Account ranking</h2>
            <p className="small">Ranked by weighted in-degree</p>
          </div>
          <div className="tablewrap">
            <table>
              <thead>
                <tr>
                  <th>
                    <button
                      type="button"
                      className={`sort-header-btn${rankSort.key === 'account' ? ' is-sorted' : ''}`}
                      onClick={() => toggleRankSort('account')}
                    >
                      <span>Account</span>
                      <span className="sort-arrow" aria-hidden="true">{renderRankArrow('account')}</span>
                    </button>
                  </th>
                  <th>
                    <button
                      type="button"
                      className={`sort-header-btn${rankSort.key === 'indeg' ? ' is-sorted' : ''}`}
                      onClick={() => toggleRankSort('indeg')}
                    >
                      <span>In-degree</span>
                      <span className="sort-arrow" aria-hidden="true">{renderRankArrow('indeg')}</span>
                    </button>
                  </th>
                  <th>
                    <button
                      type="button"
                      className={`sort-header-btn${rankSort.key === 'windeg' ? ' is-sorted' : ''}`}
                      onClick={() => toggleRankSort('windeg')}
                    >
                      <span>Weighted</span>
                      <span className="sort-arrow" aria-hidden="true">{renderRankArrow('windeg')}</span>
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody>
                {sortedRankingNodes.map((account) => (
                  <tr
                    key={account}
                    className={`network-row${selectedAccount === account ? ' selected-row' : ''}`}
                    onClick={() => toggleAccount(account)}
                  >
                    <td>{account}</td>
                    <td>{indeg[account] || 0}</td>
                    <td>{windeg[account] || 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
