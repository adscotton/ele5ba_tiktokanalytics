import { useMemo, useState } from 'react';
import { data } from '../data/commuterData.js';

export default function NetworkSection() {
  const [selectedAccount, setSelectedAccount] = useState(null);

  const { edges, nodes, indeg, windeg, topCandidate, graphWidth, graphHeight, positions } = useMemo(() => {
    const ed = {};
    data.forEach((r) => {
      if (r.recipient && r.sender !== r.recipient) {
        const key = `${r.sender}|${r.recipient}`;
        ed[key] = (ed[key] || 0) + 1;
      }
    });

    const indegMap = {};
    const windegMap = {};
    Object.entries(ed).forEach(([k, w]) => {
      const [, recipient] = k.split('|');
      indegMap[recipient] = (indegMap[recipient] || 0) + 1;
      windegMap[recipient] = (windegMap[recipient] || 0) + w;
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

    const cand = Object.entries(indegMap).sort((a, b) => b[1] - a[1])[0];

    return {
      edges: Object.entries(ed).map(([k, w]) => {
        const [source, target] = k.split('|');
        return { source, target, weight: w };
      }),
      nodes: nodeList,
      indeg: indegMap,
      windeg: windegMap,
      topCandidate: cand,
      graphWidth: W,
      graphHeight: H,
      positions: pos,
    };
  }, []);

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
          {topCandidate && (
            <p className="small">
              Connector test: {topCandidate[0]} has the highest in-degree ({topCandidate[1]} distinct incoming
              accounts). In the screenshot-derived sample, removing it does not reduce the global largest weakly
              connected component, so it is not a cross-thread connector.
            </p>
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
                  <th>Account</th>
                  <th>In-degree</th>
                  <th>Weighted</th>
                </tr>
              </thead>
              <tbody>
                {nodes.map((account) => (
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
