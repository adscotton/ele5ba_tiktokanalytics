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

export default function NetworkSection() {
  const [selectedAccount, setSelectedAccount] = useState(null);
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
  } = useMemo(() => {
    const ed = {};
    data.forEach((r) => {
      if (r.recipient && r.sender !== r.recipient) {
        const key = `${r.sender}|${r.recipient}`;
        if (!ed[key]) ed[key] = { weight: 0, messageIds: [] };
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

    const nodeList = [...new Set(data.flatMap((r) => [r.sender, r.recipient]).filter(Boolean))];
    nodeList.sort((a, b) => (windegMap[b] || 0) - (windegMap[a] || 0) || (indegMap[b] || 0) - (indegMap[a] || 0));

    const W = 1050;
    const H = Math.max(500, Math.ceil(nodeList.length / 5) * 95);
    const cx = W / 2;
    const cy = H / 2;
    const pos = {};
    nodeList.forEach((n, i) => {
      const angle = (2 * Math.PI * i) / nodeList.length - Math.PI / 2;
      pos[n] = [cx + W * 0.39 * Math.cos(angle), cy + H * 0.38 * Math.sin(angle)];
    });

    const edgeList = Object.entries(ed).map(([k, info]) => {
      const [source, target] = k.split('|');
      return { source, target, weight: info.weight, messageIds: info.messageIds };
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
    };
  }, []);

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
        {selectedAccount && (
          <button type="button" className="secondary-btn" onClick={() => setSelectedAccount(null)}>
            Clear highlight ({selectedAccount})
          </button>
        )}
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
              {edges.map(({ source, target, weight }) => {
                const [x1, y1] = positions[source];
                const [x2, y2] = positions[target];
                const isConnected = selectedAccount === source || selectedAccount === target;
                const dimmed = selectedAccount && !isConnected;
                return (
                  <g key={`${source}-${target}`} style={{ opacity: dimmed ? 0.16 : 1 }}>
                    <line
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke={isConnected ? '#ee4c81' : '#266d87'}
                      strokeWidth={isConnected ? 2 + weight : 1 + weight}
                      markerEnd={isConnected ? 'url(#arrow-active)' : 'url(#arrow)'}
                    />
                    <text x={(x1 + x2) / 2} y={(y1 + y2) / 2} fontSize="11" fill="#e6ecf5">
                      {weight}
                    </text>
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
                const dimmed = selectedAccount && !isSelected && !isNeighbor;
                return (
                  <g
                    key={node}
                    className="network-node"
                    onClick={() => toggleAccount(node)}
                    style={{ opacity: dimmed ? 0.28 : 1 }}
                  >
                    <circle
                      cx={x}
                      cy={y}
                      r="23"
                      fill={isSelected ? '#162838' : '#111722'}
                      stroke={isSelected ? '#ee4c81' : '#38c8ea'}
                      strokeWidth={isSelected ? 3 : 2}
                    />
                    <text x={x} y={y + 4} textAnchor="middle" fontSize="12" fontWeight="700" fill="#f3f6fb">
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
                <b>Rankings:</b>{' '}
                {topInDegLeader && `${topInDegLeader[0]} leads in-degree (${topInDegLeader[1]} distinct senders)`}
                {topWeightedLeader &&
                  ` and ${topWeightedLeader[0]} leads weighted in-degree (${topWeightedLeader[1]} incoming interactions)`}
                . {topInDegLeader?.[0] === topWeightedLeader?.[0]
                  ? `${topInDegLeader?.[0]} receives broad one-off replies in T05, whereas A01 (6/6) and A03 (4/5) anchor route and experience threads.`
                  : 'Compare broad reach vs. repeated replies.'}
              </p>
              <p className="small">
                <b>Connector test ({testedAccount}):</b> Largest WCC before removal = <b>{wccBefore}</b> nodes; after
                removing {testedAccount} = <b>{wccAfter}</b> nodes.{' '}
                {wccAfter === wccBefore
                  ? 'Component size is unchanged—T01 remains a 12-node component (M001–M012) independent of T05 (M027–M037), so this account is not a cross-thread bridge.'
                  : `Removing ${testedAccount} shrinks the largest WCC by ${wccBefore - wccAfter} node(s).`}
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
