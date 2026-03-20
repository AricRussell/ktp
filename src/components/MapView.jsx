import React, { useEffect, useRef, useState } from 'react';
import { NODE_TYPES, RELICS } from '../gameData';

// ── Config ────────────────────────────────────────────────────────────────────

const NODE_CONFIG = {
  [NODE_TYPES.MONSTER]:  { label: 'Fight',  color: '#ef5350', dimColor: '#5a2020', bg: '#2a0808' },
  [NODE_TYPES.ELITE]:    { label: 'Elite',  color: '#e040fb', dimColor: '#4a1a50', bg: '#230030' },
  [NODE_TYPES.BOSS]:     { label: 'Boss',   color: '#ff1744', dimColor: '#5a1010', bg: '#3a0000' },
  [NODE_TYPES.REST]:     { label: 'Rest',   color: '#ffa726', dimColor: '#4a2e10', bg: '#2a1400' },
  [NODE_TYPES.SHOP]:     { label: 'Shop',   color: '#66bb6a', dimColor: '#1a3a1a', bg: '#0a1e0a' },
  [NODE_TYPES.TREASURE]: { label: 'Chest',  color: '#ffd700', dimColor: '#3a2e00', bg: '#1e1800' },
  [NODE_TYPES.EVENT]:    { label: 'Event',  color: '#ce93d8', dimColor: '#2e1040', bg: '#150028' },
};

const NODE_LETTER = {
  [NODE_TYPES.MONSTER]:  'M',
  [NODE_TYPES.ELITE]:    'E',
  [NODE_TYPES.BOSS]:     'B',
  [NODE_TYPES.REST]:     'R',
  [NODE_TYPES.SHOP]:     '$',
  [NODE_TYPES.TREASURE]: '★',
  [NODE_TYPES.EVENT]:    '?',
};

const SPECIAL_FLOORS = {
  3:  { color: '#ffa72614', side: 'REST',  sideColor: '#ffa726' },
  6:  { color: '#e040fb14', side: 'ELITE', sideColor: '#e040fb' },
  7:  { color: '#ffd70014', side: 'CHEST', sideColor: '#ffd700' },
  11: { color: '#ffa72614', side: 'REST',  sideColor: '#ffa726' },
  13: { color: '#e040fb14', side: 'ELITE', sideColor: '#e040fb' },
  14: { color: '#ff174420', side: 'BOSS',  sideColor: '#ff1744' },
};

// Non-combat node descriptions shown in the preview panel
const NODE_DESCRIPTION = {
  [NODE_TYPES.REST]:     'Heal 30% max HP, or save it for later.',
  [NODE_TYPES.SHOP]:     'Buy cards and relics with gold.',
  [NODE_TYPES.TREASURE]: 'Guaranteed rare relic — no combat.',
  [NODE_TYPES.EVENT]:    'Unknown — risk and reward.',
};

// ── Layout ────────────────────────────────────────────────────────────────────

const TOTAL_FLOORS = 15;
const COL_GAP      = 76;
const ROW_HEIGHT   = 76;
const NODE_R       = 22;
const PAD_X        = 80;
const PAD_Y        = 52;
const MAP_W        = PAD_X * 2 + 6 * COL_GAP;
const MAP_H        = PAD_Y * 2 + (TOTAL_FLOORS - 1) * ROW_HEIGHT;

function nx(pos)   { return PAD_X + pos * COL_GAP; }
function ny(floor) { return PAD_Y + (TOTAL_FLOORS - 1 - floor) * ROW_HEIGHT; }
function curve(x1, y1, x2, y2) {
  const cy = (y1 + y2) / 2;
  return `M ${x1} ${y1} C ${x1} ${cy}, ${x2} ${cy}, ${x2} ${y2}`;
}

// ── BFS: all nodes reachable forward from a given node ────────────────────────
function getReachableSet(startId, nodeById) {
  const visited = new Set();
  const queue = [startId];
  while (queue.length) {
    const id = queue.shift();
    if (visited.has(id)) continue;
    visited.add(id);
    nodeById[id]?.connections.forEach(c => queue.push(c));
  }
  return visited;
}

// BFS results grouped by floor (excludes the start node itself)
function getLookahead(startId, nodeById, maxFloors = 5) {
  const start = nodeById[startId];
  if (!start) return new Map();
  const byFloor = new Map();
  const visited = new Set([startId]);
  const queue = [...start.connections];
  while (queue.length) {
    const id = queue.shift();
    if (visited.has(id)) continue;
    visited.add(id);
    const node = nodeById[id];
    if (!node || node.floor > start.floor + maxFloors) continue;
    if (!byFloor.has(node.floor)) byFloor.set(node.floor, []);
    byFloor.get(node.floor).push(node);
    node.connections.forEach(c => queue.push(c));
  }
  return byFloor;
}

// ── Node shapes ───────────────────────────────────────────────────────────────

function NodeShape({ type, r, fill, stroke, strokeW, opacity, filter }) {
  const p = { fill, stroke, strokeWidth: strokeW, opacity, filter };
  switch (type) {
    case NODE_TYPES.ELITE: {
      const d = r * 1.15;
      return <polygon points={`0,${-d} ${d},0 0,${d} ${-d},0`} {...p} />;
    }
    case NODE_TYPES.BOSS:
      return <>
        <circle r={r + 8} fill="none" stroke={stroke} strokeWidth={1.5} opacity={opacity * 0.35} />
        <circle r={r + 4} fill="none" stroke={stroke} strokeWidth={1}   opacity={opacity * 0.2}  />
        <circle r={r} {...p} />
      </>;
    case NODE_TYPES.REST: {
      const s = r * 0.88;
      return <rect x={-s} y={-s} width={s*2} height={s*2} rx="7" {...p} />;
    }
    case NODE_TYPES.TREASURE: {
      const out = r * 1.05, inn = r * 0.45;
      const pts = Array.from({length:8},(_,i)=>{
        const a=(i*45-90)*(Math.PI/180), rad = i%2===0 ? out : inn;
        return `${rad*Math.cos(a)},${rad*Math.sin(a)}`;
      }).join(' ');
      return <polygon points={pts} {...p} />;
    }
    case NODE_TYPES.SHOP: {
      const pts = Array.from({length:6},(_,i)=>{
        const a=(i*60-30)*(Math.PI/180);
        return `${r*Math.cos(a)},${r*Math.sin(a)}`;
      }).join(' ');
      return <polygon points={pts} {...p} />;
    }
    default:
      return <circle r={r} {...p} />;
  }
}

// ── Hover panel (sidebar) ─────────────────────────────────────────────────────

function HoverPanel({ node, lookahead, nodeById }) {
  if (!node) return null;
  const cfg = NODE_CONFIG[node.type] || NODE_CONFIG[NODE_TYPES.MONSTER];
  const isCombat = node.enemies?.length > 0;
  const totalHp  = (node.enemies || []).reduce((s, e) => s + e.hp, 0);

  // Danger colour for total HP
  const dangerColor = totalHp > 150 ? '#ff1744' : totalHp > 80 ? '#ff9800' : totalHp > 0 ? '#ffd700' : cfg.color;

  // Sorted lookahead floors
  const lookaheadFloors = [...lookahead.entries()].sort((a, b) => a[0] - b[0]);

  return (
    <div style={{
      background: cfg.bg,
      border: `1px solid ${cfg.color}60`,
      borderRadius: '10px',
      overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{
        background: `${cfg.color}22`,
        borderBottom: `1px solid ${cfg.color}40`,
        padding: '10px 12px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <span style={{ color: cfg.color, fontWeight: 'bold', fontSize: '13px' }}>{cfg.label}</span>
        <span style={{ color: '#666', fontSize: '11px' }}>Floor {node.floor + 1}</span>
      </div>

      <div style={{ padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: '10px' }}>

        {/* Enemy list */}
        {isCombat && (
          <div>
            {(node.enemies || []).map((e, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px' }}>
                <span style={{ fontSize: '12px', color: '#ddd' }}>{e.name}</span>
                <span style={{
                  fontSize: '11px', fontWeight: 'bold', color: '#fff',
                  background: e.hp > 80 ? '#b71c1c' : e.hp > 40 ? '#e65100' : '#1b5e20',
                  padding: '1px 6px', borderRadius: '4px',
                }}>
                  {e.hp} HP
                </span>
              </div>
            ))}
            <div style={{
              fontSize: '11px', color: dangerColor, fontWeight: 'bold',
              borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '6px', marginTop: '2px',
              display: 'flex', justifyContent: 'space-between',
            }}>
              <span>Total threat</span>
              <span>{totalHp} HP</span>
            </div>
          </div>
        )}

        {/* Non-combat description */}
        {!isCombat && NODE_DESCRIPTION[node.type] && (
          <p style={{ fontSize: '12px', color: '#aaa', margin: 0, lineHeight: 1.5 }}>
            {NODE_DESCRIPTION[node.type]}
          </p>
        )}

        {/* Path lookahead */}
        {lookaheadFloors.length > 0 && (
          <div>
            <div style={{ fontSize: '10px', color: '#555', textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: '6px' }}>
              Path ahead
            </div>
            {lookaheadFloors.map(([floorIdx, nodes]) => (
              <div key={floorIdx} style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '5px' }}>
                <span style={{ fontSize: '10px', color: '#555', width: '18px', textAlign: 'right', flexShrink: 0 }}>
                  {floorIdx + 1}
                </span>
                <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                  {nodes.map(n => {
                    const nc = NODE_CONFIG[n.type] || NODE_CONFIG[NODE_TYPES.MONSTER];
                    return (
                      <span key={n.id} style={{
                        fontSize: '10px', fontWeight: 'bold',
                        color: nc.color,
                        background: nc.color + '18',
                        border: `1px solid ${nc.color}40`,
                        padding: '1px 5px', borderRadius: '3px',
                      }}>
                        {NODE_LETTER[n.type]} {nc.label}
                      </span>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export default function MapView({ state, dispatch }) {
  const { map, currentNode, visitedNodes, floor, player, gold, deck } = state;
  const scrollRef = useRef(null);
  const [hoveredId, setHoveredId] = useState(null);

  const nodeById = {};
  map.forEach(row => row.forEach(n => { nodeById[n.id] = n; }));

  const availableIds = currentNode
    ? new Set(currentNode.connections.filter(id => !visitedNodes.has(id)))
    : new Set(map[0]?.map(n => n.id) ?? []);

  // All nodes forward-reachable from the hovered node (for path dimming)
  const reachableFromHovered = hoveredId ? getReachableSet(hoveredId, nodeById) : null;

  // Floor-by-floor lookahead for the hover panel
  const lookahead = hoveredId ? getLookahead(hoveredId, nodeById, 5) : new Map();
  const hoveredNode = hoveredId ? nodeById[hoveredId] : null;

  // Scroll current floor into view
  useEffect(() => {
    if (!scrollRef.current) return;
    const y = ny(currentNode ? currentNode.floor : 0);
    scrollRef.current.scrollTop = y - scrollRef.current.clientHeight * 0.5;
  }, [currentNode]);

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(180deg, #060610 0%, #0b0620 100%)',
      color: '#fff',
      fontFamily: '"Segoe UI", sans-serif',
      display: 'flex',
      flexDirection: 'column',
    }}>

      {/* Header */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '12px 24px',
        background: 'rgba(0,0,0,0.65)',
        borderBottom: '1px solid rgba(255,255,255,0.07)',
        flexShrink: 0,
      }}>
        <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#c8a84a' }}>🗺️ Kill the Pillar</div>
        <div style={{ display: 'flex', gap: '22px', fontSize: '14px' }}>
          <span style={{ color: '#ff8a80' }}>❤️ {player.hp}/{player.maxHp}</span>
          <span style={{ color: '#ffd700' }}>💰 {gold}</span>
          <span style={{ color: '#aaa' }}>📚 {deck.length}</span>
          <span style={{ color: '#666' }}>Floor {floor + 1} / {TOTAL_FLOORS}</span>
        </div>
      </div>

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>

        {/* ── MAP ── */}
        <div ref={scrollRef} style={{
          flex: 1, overflowY: 'auto',
          display: 'flex', justifyContent: 'center',
          padding: '20px 0 40px',
        }}>
          <svg width={MAP_W} height={MAP_H} style={{ display: 'block', overflow: 'visible', flexShrink: 0 }}>
            <defs>
              <filter id="glow-s" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="5" result="b"/>
                <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
              </filter>
              <filter id="glow-m" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="3" result="b"/>
                <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
              </filter>
            </defs>

            {/* Special floor row tints */}
            {Object.entries(SPECIAL_FLOORS).map(([f, spec]) => (
              <rect key={`tint-${f}`}
                x={0} y={ny(+f) - ROW_HEIGHT / 2} width={MAP_W} height={ROW_HEIGHT}
                fill={spec.color}
              />
            ))}

            {/* Connection lines */}
            {map.flatMap(row => row.flatMap(node =>
              node.connections.map(targetId => {
                const target = nodeById[targetId];
                if (!target) return null;
                const x1=nx(node.pos), y1=ny(node.floor), x2=nx(target.pos), y2=ny(target.floor);

                const isVisited   = visitedNodes.has(node.id) && visitedNodes.has(targetId);
                const isAvailable = currentNode?.id === node.id && availableIds.has(targetId);
                const isInHoveredPath = reachableFromHovered?.has(node.id) && reachableFromHovered?.has(targetId);
                const isHoveredEdge  = hoveredId === node.id && availableIds.has(targetId);

                // Dim lines not on the hovered path
                const isOffPath = reachableFromHovered && !isInHoveredPath && !isVisited;

                let stroke, strokeW, filterAttr, dash, opacity = 1;
                if (isHoveredEdge) {
                  const cfg = NODE_CONFIG[target.type] || NODE_CONFIG[NODE_TYPES.MONSTER];
                  stroke = cfg.color; strokeW = 4; filterAttr = 'url(#glow-s)';
                } else if (isInHoveredPath && !isHoveredEdge) {
                  stroke = 'rgba(255,255,255,0.25)'; strokeW = 2;
                } else if (isAvailable) {
                  const cfg = NODE_CONFIG[target.type] || NODE_CONFIG[NODE_TYPES.MONSTER];
                  stroke = cfg.color + 'bb'; strokeW = 2.5; filterAttr = 'url(#glow-m)';
                } else if (isVisited) {
                  stroke = 'rgba(255,200,80,0.55)'; strokeW = 2;
                } else {
                  stroke = 'rgba(255,255,255,0.12)'; strokeW = 1.5; dash = '4 3';
                }
                if (isOffPath) opacity = 0.15;

                return (
                  <path key={`${node.id}→${targetId}`}
                    d={curve(x1,y1,x2,y2)} fill="none"
                    stroke={stroke} strokeWidth={strokeW}
                    strokeDasharray={dash} filter={filterAttr}
                    opacity={opacity}
                  />
                );
              })
            ))}

            {/* Floor labels + side tags */}
            {Array.from({length: TOTAL_FLOORS}, (_, i) => {
              const spec = SPECIAL_FLOORS[i];
              const isCur = i === floor;
              return (
                <g key={`fl-${i}`}>
                  <text x={PAD_X - 18} y={ny(i) + 4}
                    fill={isCur ? 'rgba(255,220,100,0.9)' : 'rgba(255,255,255,0.22)'}
                    fontSize={isCur ? '13' : '11'} fontWeight={isCur ? 'bold' : 'normal'}
                    textAnchor="end" fontFamily="sans-serif">
                    {i + 1}
                  </text>
                  {spec && (
                    <text x={12} y={ny(i) + 4}
                      fill={spec.sideColor} fontSize="9" fontWeight="bold"
                      textAnchor="start" fontFamily="sans-serif" opacity={0.7}>
                      {spec.side}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Nodes */}
            {map.flatMap(row => row.map(node => {
              const cfg       = NODE_CONFIG[node.type] || NODE_CONFIG[NODE_TYPES.MONSTER];
              const isVisited   = visitedNodes.has(node.id);
              const isAvailable = availableIds.has(node.id);
              const isCurrent   = currentNode?.id === node.id;
              const isHovered   = hoveredId === node.id;

              // Dim nodes outside the hovered path
              const isOffPath = reachableFromHovered && !reachableFromHovered.has(node.id) && !isVisited && !isCurrent;

              const cx = nx(node.pos), cy = ny(node.floor);

              let fill, stroke, strokeW, shapeOpacity, labelOpacity, labelFill, nodeFilter, scale;

              if (isCurrent) {
                fill='#1c1400'; stroke='#ffd700'; strokeW=3; shapeOpacity=1;
                labelOpacity=1; labelFill='#ffd700'; nodeFilter='url(#glow-s)'; scale=1;
              } else if (isHovered && isAvailable) {
                fill=cfg.bg; stroke=cfg.color; strokeW=3; shapeOpacity=1;
                labelOpacity=1; labelFill=cfg.color; nodeFilter='url(#glow-s)'; scale=1.18;
              } else if (isAvailable) {
                fill=cfg.bg; stroke=cfg.color; strokeW=2.5; shapeOpacity=1;
                labelOpacity=1; labelFill=cfg.color; nodeFilter='url(#glow-m)'; scale=1;
              } else if (isVisited) {
                fill='#181818'; stroke='rgba(255,200,80,0.4)'; strokeW=1.5; shapeOpacity=0.6;
                labelOpacity=0.35; labelFill='#888'; nodeFilter=undefined; scale=1;
              } else {
                fill=cfg.bg; stroke=cfg.dimColor; strokeW=1.5;
                shapeOpacity = isOffPath ? 0.15 : 0.45;
                labelOpacity  = isOffPath ? 0.08 : 0.28;
                labelFill=cfg.color; nodeFilter=undefined; scale=1;
              }

              return (
                <g key={node.id}
                  transform={`translate(${cx},${cy}) scale(${scale})`}
                  style={{ cursor: isAvailable ? 'pointer' : 'default' }}
                  onClick={isAvailable ? () => dispatch({ type: 'SELECT_NODE', node }) : undefined}
                  onMouseEnter={isAvailable ? () => setHoveredId(node.id) : undefined}
                  onMouseLeave={isAvailable ? () => setHoveredId(null) : undefined}
                >
                  {isAvailable && !isHovered && (
                    <circle r={NODE_R+10} fill={cfg.color+'0c'} stroke={cfg.color+'28'} strokeWidth={1} />
                  )}

                  <NodeShape type={node.type} r={NODE_R}
                    fill={fill} stroke={stroke} strokeW={strokeW}
                    opacity={shapeOpacity} filter={nodeFilter}
                  />

                  <text textAnchor="middle" dominantBaseline="central"
                    fontSize={isHovered||isCurrent ? '14':'12'} fontWeight="bold"
                    fill={isCurrent ? '#ffd700' : isAvailable ? cfg.color : labelFill}
                    opacity={shapeOpacity} fontFamily="'Segoe UI',sans-serif"
                    style={{ userSelect:'none', pointerEvents:'none' }}>
                    {NODE_LETTER[node.type] ?? '?'}
                  </text>

                  {isCurrent && (
                    <text y={-NODE_R-14} textAnchor="middle" dominantBaseline="central"
                      fontSize="13" fill="#ffd700" fontFamily="sans-serif"
                      style={{ pointerEvents:'none' }}>▼</text>
                  )}

                  <text y={NODE_R+14} textAnchor="middle" dominantBaseline="central"
                    fontSize={isAvailable||isCurrent ? '10':'9'}
                    fontWeight={isAvailable||isCurrent ? 'bold':'normal'}
                    fill={labelFill} opacity={labelOpacity}
                    fontFamily="sans-serif"
                    style={{ userSelect:'none', pointerEvents:'none' }}>
                    {cfg.label}
                  </text>
                </g>
              );
            }))}
          </svg>
        </div>

        {/* ── SIDEBAR ── */}
        <div style={{
          width: '220px', padding: '14px',
          background: 'rgba(0,0,0,0.5)',
          borderLeft: '1px solid rgba(255,255,255,0.07)',
          overflowY: 'auto', flexShrink: 0,
          display: 'flex', flexDirection: 'column', gap: '14px',
        }}>

          {/* HP bar */}
          <div>
            <div style={{ display:'flex', justifyContent:'space-between', fontSize:'12px', marginBottom:'5px' }}>
              <span style={{ color:'#ff8a80' }}>Health</span>
              <span>{player.hp} / {player.maxHp}</span>
            </div>
            <div style={{ background:'#222', borderRadius:'4px', height:'8px', overflow:'hidden' }}>
              <div style={{
                width:`${(player.hp/player.maxHp)*100}%`, height:'100%', borderRadius:'4px',
                background: player.hp/player.maxHp > 0.5 ? '#e53935' : '#ff9800',
                transition:'width 0.3s',
              }}/>
            </div>
          </div>

          {/* Relics */}
          {player.relics?.length > 0 && (
            <div>
              <div style={{ fontSize:'10px', color:'#555', textTransform:'uppercase', letterSpacing:'0.8px', marginBottom:'6px' }}>Relics</div>
              {player.relics.map(id => {
                const r = RELICS[id];
                return r ? (
                  <div key={id} title={r.description} style={{
                    background:'#160a28', border:'1px solid #3a1660', borderRadius:'5px',
                    padding:'5px 8px', marginBottom:'4px', fontSize:'11px', color:'#c084fc', cursor:'help',
                  }}>{r.name}</div>
                ) : null;
              })}
            </div>
          )}

          {/* Hover panel OR legend */}
          {hoveredNode ? (
            <HoverPanel node={hoveredNode} lookahead={lookahead} nodeById={nodeById} />
          ) : (
            <div>
              <div style={{ fontSize:'10px', color:'#555', textTransform:'uppercase', letterSpacing:'0.8px', marginBottom:'8px' }}>Legend</div>
              {Object.entries(NODE_CONFIG).map(([, cfg]) => (
                <div key={cfg.label} style={{ display:'flex', alignItems:'center', gap:'8px', fontSize:'12px', marginBottom:'6px' }}>
                  <span style={{ color:cfg.color, fontWeight:'bold', width:'14px', textAlign:'center' }}>
                    {NODE_LETTER[Object.keys(NODE_CONFIG).find(k => NODE_CONFIG[k]===cfg)] ?? '?'}
                  </span>
                  <span style={{ color:cfg.color }}>{cfg.label}</span>
                </div>
              ))}
              {availableIds.size > 0 && (
                <div style={{
                  marginTop:'10px', padding:'8px 10px',
                  background:'rgba(255,215,0,0.05)', border:'1px solid rgba(255,215,0,0.15)',
                  borderRadius:'6px', fontSize:'11px', color:'#888', lineHeight:1.6,
                }}>
                  <span style={{ color:'#ffd700', fontWeight:'bold' }}>{availableIds.size}</span>
                  {' '}path{availableIds.size > 1 ? 's' : ''} available —{' '}
                  hover to preview.
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
