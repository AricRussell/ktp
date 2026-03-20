import React from 'react';
import { ALL_CARDS } from '../gameData';

const TYPE_COLORS = {
  attack: { bg: '#8B2020', border: '#C44040', glow: '#ff4444' },
  skill: { bg: '#1A3A5C', border: '#2A6FAF', glow: '#4499ff' },
  power: { bg: '#3D1A5C', border: '#7A2FAF', glow: '#aa44ff' },
  curse: { bg: '#2A2A2A', border: '#555555', glow: '#888888' },
};

export default function Card({ cardId, onClick, disabled, selected, showCost = true, compact = false }) {
  const card = ALL_CARDS[cardId];
  if (!card) return null;

  const colors = TYPE_COLORS[card.type] || TYPE_COLORS.attack;
  const isUnplayable = card.unplayable || disabled;

  const style = {
    width: compact ? '80px' : '120px',
    height: compact ? '100px' : '180px',
    background: `linear-gradient(160deg, ${colors.bg} 0%, #1a1a2e 100%)`,
    border: `2px solid ${selected ? '#FFD700' : colors.border}`,
    borderRadius: '10px',
    padding: compact ? '6px' : '10px',
    cursor: isUnplayable ? 'not-allowed' : 'pointer',
    opacity: isUnplayable ? 0.5 : 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '4px',
    boxShadow: selected
      ? `0 0 16px #FFD700, 0 4px 12px rgba(0,0,0,0.5)`
      : `0 0 8px ${colors.glow}44, 0 4px 8px rgba(0,0,0,0.4)`,
    transition: 'all 0.15s ease',
    transform: selected ? 'translateY(-8px) scale(1.05)' : 'none',
    userSelect: 'none',
    position: 'relative',
    flexShrink: 0,
  };

  const costBadge = {
    position: 'absolute',
    top: '-8px',
    left: '-8px',
    width: '24px',
    height: '24px',
    borderRadius: '50%',
    background: card.cost === 'U' ? '#333' : '#1565c0',
    border: '2px solid #90caf9',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '12px',
    fontWeight: 'bold',
    color: '#fff',
    zIndex: 1,
  };

  return (
    <div style={style} onClick={!isUnplayable ? onClick : undefined}
      onMouseEnter={e => { if (!isUnplayable) { e.currentTarget.style.transform = selected ? 'translateY(-8px) scale(1.05)' : 'translateY(-4px) scale(1.02)'; e.currentTarget.style.boxShadow = `0 0 16px ${colors.glow}88, 0 8px 16px rgba(0,0,0,0.5)`; } }}
      onMouseLeave={e => { if (!isUnplayable) { e.currentTarget.style.transform = selected ? 'translateY(-8px) scale(1.05)' : 'none'; e.currentTarget.style.boxShadow = selected ? `0 0 16px #FFD700, 0 4px 12px rgba(0,0,0,0.5)` : `0 0 8px ${colors.glow}44, 0 4px 8px rgba(0,0,0,0.4)`; } }}>
      {showCost && <div style={costBadge}>{card.cost}</div>}
      {card.isUpgraded && (
        <div style={{
          position: 'absolute', top: '-8px', right: '-8px',
          width: '18px', height: '18px', borderRadius: '50%',
          background: '#7c3aed', border: '2px solid #c084fc',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '9px', color: '#fff', fontWeight: 'bold', zIndex: 1,
        }}>✦</div>
      )}

      {/* Card art placeholder */}
      <div style={{
        width: '100%',
        height: compact ? '40px' : '55px',
        background: `radial-gradient(circle, ${colors.border}44 0%, transparent 70%)`,
        borderRadius: '6px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: compact ? '20px' : '24px',
        border: `1px solid ${colors.border}44`,
      }}>
        {card.type === 'attack' ? '⚔️' : card.type === 'skill' ? '🛡️' : card.type === 'power' ? '✨' : '💀'}
      </div>

      <div style={{ fontSize: compact ? '9px' : '11px', fontWeight: 'bold', color: card.isUpgraded ? '#c084fc' : '#fff', textAlign: 'center', lineHeight: 1.2 }}>
        {card.name}
      </div>

      {!compact && (
        <>
          <div style={{
            fontSize: '9px',
            color: colors.glow,
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
            fontWeight: 'bold',
          }}>
            {card.type}
          </div>
          <div style={{
            fontSize: '10px',
            color: '#ccc',
            textAlign: 'center',
            lineHeight: 1.3,
            flex: 1,
            overflow: 'hidden',
          }}>
            {card.description}
          </div>
        </>
      )}
    </div>
  );
}
