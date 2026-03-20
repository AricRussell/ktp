import React from 'react';
import { TAME_THRESHOLD } from '../gameData';

const INTENT_INFO = {
  attack_13:      { icon: '⚔️', label: 'Attack 13',              color: '#ff4444' },
  attack_18:      { icon: '⚔️', label: 'Attack 18',              color: '#ff2222' },
  chomp:          { icon: '🦷', label: 'Attack 11',              color: '#ff4444' },
  thrash:         { icon: '💢', label: 'Attack 7 + Block 5',     color: '#ff8800' },
  bellow:         { icon: '💪', label: 'Str +3 + Block 6',       color: '#aa44ff' },
  nob_bellow:     { icon: '😤', label: 'Str +3',                 color: '#aa44ff' },
  ritual:         { icon: '🔮', label: 'Ritual +3 Str',          color: '#aa44ff' },
  bite:           { icon: '🩸', label: 'Attack 5',               color: '#ff4444' },
  grow:           { icon: '💪', label: 'Str +3',                 color: '#aa44ff' },
  spit_web:       { icon: '🕸️', label: '2 Weak',                color: '#ffaa00' },
  corrosive_spit: { icon: '☠️', label: 'Attack 7 + Curse',       color: '#ff4444' },
  tackle:         { icon: '⚔️', label: 'Attack 10',              color: '#ff4444' },
  lick:           { icon: '👅', label: '1 Weak',                 color: '#ffaa00' },
  skull_bash:     { icon: '💀', label: 'Attack 6 + 2 Vuln',      color: '#ff4444' },
  rush:           { icon: '⚡', label: 'Attack 14',              color: '#ff2200' },
  sleep:          { icon: '😴', label: 'Block 8',                color: '#4499ff' },
  siphon_soul:    { icon: '🌀', label: '-1 Str, -1 Dex',         color: '#aa00ff' },
  charging_up:    { icon: '⚡', label: 'Block 9',                color: '#4499ff' },
  fierce_bash:    { icon: '💥', label: 'Attack 36',              color: '#ff0000' },
  vent_steam:     { icon: '💨', label: '2 Weak + 2 Vuln',        color: '#ffaa00' },
  whirlwind:      { icon: '🌪️', label: '4× Attack 5',           color: '#ff4444' },
  defensive_mode: { icon: '🛡️', label: 'Block 30',              color: '#4499ff' },
};

function StatusBadge({ name, value, positive }) {
  if (!value || value <= 0) return null;
  const colors = {
    vulnerable: { bg: '#8B0000', icon: '🔴' },
    weak: { bg: '#8B6000', icon: '🟡' },
    strength: { bg: '#006000', icon: '💪' },
    enrage: { bg: '#6B0000', icon: '😤' },
    ritual_strength: { bg: '#400080', icon: '🔮' },
  };
  const c = colors[name] || { bg: '#333', icon: '?' };
  return (
    <div style={{
      background: c.bg,
      borderRadius: '4px',
      padding: '2px 5px',
      fontSize: '10px',
      color: '#fff',
      display: 'flex',
      alignItems: 'center',
      gap: '2px',
    }}>
      {c.icon} {value}
    </div>
  );
}

export default function Enemy({ enemy, onClick, targeted, selectionPending, onTame }) {
  if (enemy.hp <= 0) return null;
  const hpPct = enemy.hp / enemy.maxHp;
  const tameable = onTame && enemy.hp / enemy.maxHp <= TAME_THRESHOLD;
  const intent = INTENT_INFO[enemy.currentIntent] || { icon: '❓', label: '?', color: '#999' };
  const isBoss = enemy.boss;

  let border, background;
  if (targeted) {
    border = '2px solid #FFD700';
    background = 'rgba(255,215,0,0.1)';
  } else if (selectionPending) {
    border = '2px solid #ff6600';
    background = 'rgba(255,100,0,0.08)';
  } else {
    border = `2px solid ${isBoss ? '#ff4444' : 'transparent'}`;
    background = isBoss ? 'rgba(255,50,50,0.05)' : 'transparent';
  }

  return (
    <div
      onClick={onClick}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '6px',
        cursor: selectionPending ? 'crosshair' : 'pointer',
        padding: '12px',
        borderRadius: '12px',
        border,
        background,
        transition: 'all 0.15s',
        minWidth: '110px',
        boxShadow: selectionPending ? '0 0 12px rgba(255,100,0,0.35)' : undefined,
      }}>

      {/* Intent indicator */}
      <div style={{
        background: intent.color + '33',
        border: `1px solid ${intent.color}`,
        borderRadius: '8px',
        padding: '3px 8px',
        fontSize: '11px',
        color: intent.color,
        display: 'flex',
        alignItems: 'center',
        gap: '4px',
        whiteSpace: 'nowrap',
      }}>
        {intent.icon} {intent.label}
      </div>

      {/* Enemy sprite */}
      <div style={{
        width: isBoss ? '90px' : '70px',
        height: isBoss ? '90px' : '70px',
        background: isBoss
          ? 'radial-gradient(circle, #ff220044 0%, transparent 70%)'
          : 'radial-gradient(circle, #44444444 0%, transparent 70%)',
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: isBoss ? '50px' : '40px',
        boxShadow: isBoss ? '0 0 20px #ff2200aa' : 'none',
      }}>
        {isBoss ? '👹' : enemy.name.includes('Louse') ? '🐛' : enemy.name.includes('Slime') ? '🟢' : enemy.name.includes('Cultist') ? '🧙' : enemy.name.includes('Gremlin') ? '👺' : '👾'}
      </div>

      {/* Block */}
      {enemy.block > 0 && (
        <div style={{ fontSize: '13px', color: '#90caf9' }}>🛡️ {enemy.block}</div>
      )}

      {/* Name */}
      <div style={{ fontSize: '13px', fontWeight: 'bold', color: isBoss ? '#ff8888' : '#fff' }}>
        {enemy.name}
      </div>

      {/* HP Bar */}
      <div style={{ width: '100%', background: '#333', borderRadius: '4px', height: '10px', overflow: 'hidden' }}>
        <div style={{
          width: `${Math.max(0, hpPct * 100)}%`,
          height: '100%',
          background: hpPct > 0.5 ? '#4caf50' : hpPct > 0.25 ? '#ff9800' : '#f44336',
          transition: 'width 0.3s ease',
        }} />
      </div>
      <div style={{ fontSize: '11px', color: '#ccc' }}>{enemy.hp}/{enemy.maxHp}</div>

      {tameable && (
        <button
          onClick={e => { e.stopPropagation(); onTame(); }}
          style={{
            background: 'linear-gradient(135deg, #1a3a1a, #2d5a2d)',
            border: '2px solid #4caf50',
            color: '#a5d6a7',
            padding: '4px 12px',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '12px',
            fontWeight: 'bold',
            boxShadow: '0 0 10px rgba(76,175,80,0.4)',
          }}
        >
          🤝 Tame
        </button>
      )}

      {/* Statuses */}
      <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', justifyContent: 'center' }}>
        {Object.entries(enemy.statuses || {}).map(([k, v]) =>
          <StatusBadge key={k} name={k} value={v} />
        )}
      </div>
    </div>
  );
}
