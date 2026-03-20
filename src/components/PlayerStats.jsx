import React from 'react';
import { RELICS } from '../gameData';

function StatusBadge({ name, value }) {
  if (!value || value <= 0) return null;
  const colors = {
    vulnerable: { bg: '#8B0000', icon: '🔴', label: 'Vulnerable' },
    weak: { bg: '#8B6000', icon: '🟡', label: 'Weak' },
    strength: { bg: '#006000', icon: '💪', label: 'Strength' },
    dexterity: { bg: '#005580', icon: '🎯', label: 'Dexterity' },
    metallicize: { bg: '#304060', icon: '⚙️', label: 'Metallicize' },
    berserk: { bg: '#6B0000', icon: '😡', label: 'Berserk' },
    poison: { bg: '#006B00', icon: '☠️', label: 'Poison' },
  };
  const c = colors[name] || { bg: '#333', icon: '?', label: name };
  return (
    <div title={`${c.label}: ${value}`} style={{
      background: c.bg,
      borderRadius: '6px',
      padding: '3px 7px',
      fontSize: '11px',
      color: '#fff',
      display: 'flex',
      alignItems: 'center',
      gap: '3px',
      border: '1px solid rgba(255,255,255,0.15)',
    }}>
      {c.icon} {value}
    </div>
  );
}

export default function PlayerStats({ player, drawPileSize, discardPileSize, exhaustSize, gold, deck, onViewDeck }) {
  const hpPct = player.hp / player.maxHp;

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: '10px',
      padding: '16px',
      background: 'rgba(0,0,0,0.5)',
      borderRadius: '12px',
      border: '1px solid rgba(255,255,255,0.1)',
      minWidth: '180px',
    }}>
      {/* Player avatar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div style={{
          width: '50px', height: '50px',
          background: 'radial-gradient(circle, #4455aa44 0%, transparent 70%)',
          borderRadius: '50%',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '28px',
          border: '2px solid #4466aa',
        }}>🧙</div>
        <div>
          <div style={{ fontWeight: 'bold', color: '#fff', fontSize: '14px' }}>The Ironclad</div>
          <div style={{ fontSize: '12px', color: '#aaa' }}>Floor {player.floor ?? 0}</div>
        </div>
      </div>

      {/* HP */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
          <span style={{ fontSize: '12px', color: '#ff8888' }}>❤️ HP</span>
          <span style={{ fontSize: '12px', color: '#fff' }}>{player.hp}/{player.maxHp}</span>
        </div>
        <div style={{ background: '#333', borderRadius: '4px', height: '10px', overflow: 'hidden' }}>
          <div style={{
            width: `${(player.hp / player.maxHp) * 100}%`,
            height: '100%',
            background: hpPct > 0.5 ? '#e53935' : hpPct > 0.25 ? '#ff9800' : '#f44336',
            transition: 'width 0.3s ease',
          }} />
        </div>
      </div>

      {/* Block */}
      {player.block > 0 && (
        <div style={{ fontSize: '14px', color: '#90caf9', display: 'flex', alignItems: 'center', gap: '6px' }}>
          🛡️ <span style={{ fontWeight: 'bold' }}>{player.block}</span> Block
        </div>
      )}

      {/* Energy */}
      <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
        <span style={{ fontSize: '12px', color: '#aaa' }}>Energy:</span>
        <div style={{ display: 'flex', gap: '4px' }}>
          {Array.from({ length: player.maxEnergy }).map((_, i) => (
            <div key={i} style={{
              width: '20px', height: '20px',
              borderRadius: '50%',
              background: i < player.energy ? '#ffd700' : '#333',
              border: '2px solid ' + (i < player.energy ? '#ffa000' : '#555'),
              transition: 'all 0.2s',
            }} />
          ))}
        </div>
        <span style={{ fontSize: '12px', color: '#ffd700', fontWeight: 'bold' }}>{player.energy}/{player.maxEnergy}</span>
      </div>

      {/* Gold */}
      <div style={{ fontSize: '13px', color: '#ffd700' }}>
        💰 {gold} Gold
      </div>

      {/* Statuses */}
      {Object.keys(player.statuses || {}).length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
          {Object.entries(player.statuses).map(([k, v]) =>
            <StatusBadge key={k} name={k} value={v} />
          )}
        </div>
      )}

      {/* Relics */}
      {(player.relics || []).length > 0 && (
        <div>
          <div style={{ fontSize: '11px', color: '#aaa', marginBottom: '4px' }}>Relics</div>
          <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
            {player.relics.map(relicId => {
              const relic = RELICS[relicId];
              if (!relic) return null;
              return (
                <div key={relicId} title={`${relic.name}: ${relic.description}`} style={{
                  background: '#2a1a4a',
                  border: '1px solid #7a44af',
                  borderRadius: '6px',
                  padding: '3px 7px',
                  fontSize: '11px',
                  color: '#cc99ff',
                  cursor: 'help',
                }}>
                  🔮 {relic.name}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Deck info */}
      <div style={{ display: 'flex', gap: '8px', fontSize: '11px', color: '#aaa' }}>
        <span title="Draw pile">📚 {drawPileSize}</span>
        <span title="Discard pile">🗑️ {discardPileSize}</span>
        <span title="Exhaust pile">💨 {exhaustSize}</span>
      </div>

      <button onClick={onViewDeck} style={{
        background: '#1a1a3e',
        border: '1px solid #4466aa',
        color: '#aaccff',
        borderRadius: '6px',
        padding: '4px 8px',
        fontSize: '11px',
        cursor: 'pointer',
      }}>
        View Deck ({deck?.length ?? 0})
      </button>
    </div>
  );
}
