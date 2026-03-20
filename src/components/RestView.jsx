import React, { useState } from 'react';
import { ALL_CARDS, COMPANION_TYPES, MAX_COMPANIONS } from '../gameData';

const TYPE_COLORS = {
  attack: { bg: '#8B2020', border: '#C44040', glow: '#ff4444' },
  skill:  { bg: '#1A3A5C', border: '#2A6FAF', glow: '#4499ff' },
  power:  { bg: '#3D1A5C', border: '#7A2FAF', glow: '#aa44ff' },
  curse:  { bg: '#2A2A2A', border: '#555555', glow: '#888888' },
};

function MiniCard({ cardId, onClick, selected, highlightUpgrade }) {
  const card = ALL_CARDS[cardId];
  if (!card) return null;
  const colors = TYPE_COLORS[card.type] || TYPE_COLORS.attack;
  const upgradeable = !!card.upgradedId;
  const upgraded = !!card.isUpgraded;

  return (
    <div
      onClick={onClick}
      title={card.description}
      style={{
        width: '96px',
        minHeight: '130px',
        background: `linear-gradient(160deg, ${colors.bg} 0%, #1a1a2e 100%)`,
        border: `2px solid ${selected ? '#FFD700' : upgradeable && highlightUpgrade ? '#ffd700aa' : upgraded ? '#c084fc' : colors.border}`,
        borderRadius: '9px',
        padding: '8px 6px',
        cursor: onClick ? 'pointer' : 'default',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '4px',
        boxShadow: selected
          ? '0 0 18px #FFD700, 0 4px 12px rgba(0,0,0,0.6)'
          : upgradeable && highlightUpgrade
          ? '0 0 12px #ffd70066'
          : `0 0 6px ${colors.glow}33`,
        transition: 'all 0.12s',
        transform: selected ? 'translateY(-6px) scale(1.05)' : 'none',
        position: 'relative',
        flexShrink: 0,
        userSelect: 'none',
      }}
      onMouseEnter={e => { if (onClick) e.currentTarget.style.transform = selected ? 'translateY(-6px) scale(1.05)' : 'translateY(-3px) scale(1.02)'; }}
      onMouseLeave={e => { if (onClick) e.currentTarget.style.transform = selected ? 'translateY(-6px) scale(1.05)' : 'none'; }}
    >
      {/* cost badge */}
      <div style={{
        position: 'absolute', top: '-7px', left: '-7px',
        width: '22px', height: '22px', borderRadius: '50%',
        background: card.cost === 'U' ? '#333' : '#1565c0',
        border: '2px solid #90caf9',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '11px', fontWeight: 'bold', color: '#fff',
      }}>{card.cost}</div>

      {/* upgraded badge */}
      {upgraded && (
        <div style={{
          position: 'absolute', top: '-7px', right: '-7px',
          width: '16px', height: '16px', borderRadius: '50%',
          background: '#7c3aed', border: '1px solid #c084fc',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '9px', color: '#fff', fontWeight: 'bold',
        }}>✦</div>
      )}

      {/* art area */}
      <div style={{
        width: '100%', height: '50px',
        background: `radial-gradient(circle, ${colors.border}44 0%, transparent 70%)`,
        borderRadius: '5px',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '22px',
        border: `1px solid ${colors.border}44`,
      }}>
        {card.type === 'attack' ? '⚔️' : card.type === 'skill' ? '🛡️' : card.type === 'power' ? '✨' : '💀'}
      </div>

      <div style={{
        fontSize: '10px', fontWeight: 'bold', color: upgraded ? '#c084fc' : '#fff',
        textAlign: 'center', lineHeight: 1.2,
      }}>
        {card.name}
      </div>
      <div style={{ fontSize: '9px', color: '#aaa', textAlign: 'center', lineHeight: 1.3 }}>
        {card.description}
      </div>
    </div>
  );
}

export default function RestView({ state, dispatch }) {
  const { player, deck } = state;
  const healAmount = Math.floor(player.maxHp * 0.3);
  const canHeal = player.hp < player.maxHp;
  const [mode, setMode] = useState(null); // null | 'smith' | 'train'
  const [selectedCard, setSelectedCard] = useState(null);
  const [selectedCompanion, setSelectedCompanion] = useState(null);

  // Deduplicate the deck for display, tracking which are upgradeable
  const deckCounts = {};
  deck.forEach(id => { deckCounts[id] = (deckCounts[id] || 0) + 1; });
  const uniqueIds = Object.keys(deckCounts);

  const upgradeableIds = uniqueIds.filter(id => ALL_CARDS[id]?.upgradedId);

  function confirmUpgrade() {
    if (!selectedCard) return;
    dispatch({ type: 'UPGRADE_CARD', cardId: selectedCard });
  }

  if (mode === 'smith') {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(180deg, #0a0a00 0%, #1a0a00 100%)',
        color: '#fff',
        fontFamily: '"Segoe UI", sans-serif',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '32px 24px',
        gap: '20px',
      }}>
        <div style={{ fontSize: '48px' }}>⚒️</div>
        <h2 style={{ color: '#ffd700', margin: 0 }}>Smith — Choose a Card to Upgrade</h2>

        {upgradeableIds.length === 0 ? (
          <p style={{ color: '#888' }}>No upgradeable cards in your deck.</p>
        ) : (
          <>
            <p style={{ color: '#aaa', fontSize: '13px', margin: 0 }}>
              Select a card to see its upgrade, then confirm.
            </p>

            {/* Card grid */}
            <div style={{
              display: 'flex', flexWrap: 'wrap', gap: '12px',
              justifyContent: 'center', maxWidth: '780px',
            }}>
              {uniqueIds.map(id => {
                const card = ALL_CARDS[id];
                if (!card) return null;
                const isUpgradeable = !!card.upgradedId;
                return (
                  <div key={id} style={{ position: 'relative' }}>
                    <MiniCard
                      cardId={id}
                      selected={selectedCard === id}
                      highlightUpgrade={isUpgradeable}
                      onClick={isUpgradeable ? () => setSelectedCard(selectedCard === id ? null : id) : undefined}
                    />
                    {deckCounts[id] > 1 && (
                      <div style={{
                        position: 'absolute', bottom: '-8px', right: '-6px',
                        background: '#333', border: '1px solid #666',
                        borderRadius: '10px', fontSize: '10px', color: '#ccc',
                        padding: '1px 6px',
                      }}>×{deckCounts[id]}</div>
                    )}
                    {!isUpgradeable && (
                      <div style={{
                        position: 'absolute', inset: 0, borderRadius: '9px',
                        background: 'rgba(0,0,0,0.55)', display: 'flex',
                        alignItems: 'center', justifyContent: 'center',
                        fontSize: '10px', color: '#555', pointerEvents: 'none',
                      }}>max</div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Preview: before → after */}
            {selectedCard && (() => {
              const base = ALL_CARDS[selectedCard];
              const upgraded = ALL_CARDS[base.upgradedId];
              return (
                <div style={{
                  display: 'flex', alignItems: 'center', gap: '20px',
                  background: 'rgba(255,215,0,0.06)',
                  border: '1px solid rgba(255,215,0,0.2)',
                  borderRadius: '12px', padding: '16px 24px',
                }}>
                  <MiniCard cardId={selectedCard} />
                  <div style={{ fontSize: '24px', color: '#ffd700' }}>→</div>
                  <MiniCard cardId={base.upgradedId} />
                </div>
              );
            })()}
          </>
        )}

        <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
          <button
            onClick={confirmUpgrade}
            disabled={!selectedCard}
            style={{
              background: selectedCard ? 'linear-gradient(135deg, #5c3317, #8b5a2b)' : '#222',
              border: `2px solid ${selectedCard ? '#ffd700' : '#444'}`,
              color: selectedCard ? '#ffd700' : '#555',
              padding: '12px 28px', borderRadius: '8px',
              cursor: selectedCard ? 'pointer' : 'not-allowed',
              fontSize: '15px', fontWeight: 'bold',
              transition: 'all 0.15s',
            }}
          >
            ⚒️ Forge Upgrade
          </button>
          <button
            onClick={() => { setMode(null); setSelectedCard(null); }}
            style={{
              background: 'transparent',
              border: '2px solid #444',
              color: '#888', padding: '12px 20px',
              borderRadius: '8px', cursor: 'pointer', fontSize: '14px',
            }}
          >
            ← Back
          </button>
        </div>
      </div>
    );
  }

  if (mode === 'train') {
    const companions = state.companions || [];
    const trainable = companions.filter(c => !c.upgraded);
    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(180deg, #0a0a00 0%, #1a0a00 100%)',
        color: '#fff',
        fontFamily: '"Segoe UI", sans-serif',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '32px 24px',
        gap: '20px',
      }}>
        <div style={{ fontSize: '48px' }}>🐾</div>
        <h2 style={{ color: '#4caf50', margin: 0 }}>Train — Choose a Companion to Upgrade</h2>

        {trainable.length === 0 ? (
          <p style={{ color: '#888' }}>All companions are already trained.</p>
        ) : (
          <>
            <p style={{ color: '#aaa', fontSize: '13px', margin: 0 }}>
              Select a companion to upgrade their ability permanently.
            </p>

            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', justifyContent: 'center' }}>
              {companions.map(c => {
                const ct = COMPANION_TYPES[c.typeId];
                if (!ct) return null;
                const isTrainable = !c.upgraded;
                const isSelected = selectedCompanion === c.id;
                return (
                  <div
                    key={c.id}
                    onClick={isTrainable ? () => setSelectedCompanion(isSelected ? null : c.id) : undefined}
                    style={{
                      background: isSelected
                        ? 'rgba(76,175,80,0.15)'
                        : isTrainable ? 'rgba(20,40,20,0.6)' : 'rgba(20,20,20,0.4)',
                      border: `2px solid ${isSelected ? '#4caf50' : isTrainable ? '#2e7d32' : '#333'}`,
                      borderRadius: '12px',
                      padding: '16px 20px',
                      cursor: isTrainable ? 'pointer' : 'default',
                      minWidth: '180px',
                      textAlign: 'center',
                      transition: 'all 0.12s',
                      transform: isSelected ? 'translateY(-4px) scale(1.03)' : 'none',
                      boxShadow: isSelected ? '0 0 18px rgba(76,175,80,0.4)' : 'none',
                      position: 'relative',
                    }}
                  >
                    {c.upgraded && (
                      <div style={{
                        position: 'absolute', top: '-8px', right: '-8px',
                        background: '#2e7d32', border: '1px solid #4caf50',
                        borderRadius: '10px', fontSize: '10px', color: '#a5d6a7',
                        padding: '2px 8px',
                      }}>✦ Trained</div>
                    )}
                    <div style={{ fontSize: '36px', marginBottom: '8px' }}>{ct.emoji}</div>
                    <div style={{ fontWeight: 'bold', fontSize: '14px', color: '#a5d6a7', marginBottom: '4px' }}>
                      {c.name}
                    </div>
                    <div style={{ fontSize: '11px', color: '#666', marginBottom: '8px' }}>
                      {c.hp}/{c.maxHp} HP
                    </div>
                    {isTrainable ? (
                      <div style={{ fontSize: '11px' }}>
                        <div style={{ color: '#888', marginBottom: '3px' }}>Now: <span style={{ color: '#ccc' }}>{ct.actionLabel}</span></div>
                        <div style={{ color: '#2e7d32' }}>→ <span style={{ color: '#a5d6a7' }}>{ct.upgradedActionLabel}</span></div>
                      </div>
                    ) : (
                      <div style={{ fontSize: '11px', color: '#555' }}>Already trained</div>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}

        <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
          <button
            onClick={() => { if (selectedCompanion) dispatch({ type: 'UPGRADE_COMPANION', companionId: selectedCompanion }); }}
            disabled={!selectedCompanion}
            style={{
              background: selectedCompanion ? 'linear-gradient(135deg, #1a3a1a, #2d5a2d)' : '#222',
              border: `2px solid ${selectedCompanion ? '#4caf50' : '#444'}`,
              color: selectedCompanion ? '#a5d6a7' : '#555',
              padding: '12px 28px', borderRadius: '8px',
              cursor: selectedCompanion ? 'pointer' : 'not-allowed',
              fontSize: '15px', fontWeight: 'bold',
              transition: 'all 0.15s',
            }}
          >
            🐾 Train Companion
          </button>
          <button
            onClick={() => { setMode(null); setSelectedCompanion(null); }}
            style={{
              background: 'transparent',
              border: '2px solid #444',
              color: '#888', padding: '12px 20px',
              borderRadius: '8px', cursor: 'pointer', fontSize: '14px',
            }}
          >
            ← Back
          </button>
        </div>
      </div>
    );
  }

  // Default rest screen
  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(180deg, #0a0a00 0%, #1a0a00 100%)',
      color: '#fff',
      fontFamily: '"Segoe UI", sans-serif',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '24px',
    }}>
      <div style={{ fontSize: '60px' }}>🔥</div>
      <h2 style={{ color: '#ff9800', margin: 0 }}>Rest Site</h2>
      <p style={{ color: '#aaa' }}>You find a quiet place to rest...</p>

      <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', justifyContent: 'center' }}>
        {canHeal ? (
          <button
            onClick={() => dispatch({ type: 'REST_HEAL' })}
            style={{
              background: 'linear-gradient(135deg, #b71c1c, #c62828)',
              border: '2px solid #ef5350',
              color: '#fff', padding: '14px 28px',
              borderRadius: '10px', cursor: 'pointer',
              fontSize: '15px', textAlign: 'center', minWidth: '160px',
              boxShadow: '0 0 16px rgba(239,83,80,0.3)', transition: 'all 0.15s',
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.05)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; }}
          >
            <div style={{ fontSize: '24px', marginBottom: '4px' }}>❤️</div>
            <div style={{ fontWeight: 'bold' }}>Rest</div>
            <div style={{ fontSize: '12px', color: '#ffaaaa', marginTop: '4px' }}>
              Heal {healAmount} HP ({player.hp} → {Math.min(player.maxHp, player.hp + healAmount)})
            </div>
          </button>
        ) : (
          <div style={{ color: '#555', padding: '20px', fontSize: '14px' }}>Already at full HP</div>
        )}

        <button
          onClick={() => setMode('smith')}
          style={{
            background: 'linear-gradient(135deg, #2a1a00, #5c3317)',
            border: '2px solid #ffd700',
            color: '#ffd700', padding: '14px 28px',
            borderRadius: '10px', cursor: 'pointer',
            fontSize: '15px', textAlign: 'center', minWidth: '160px',
            boxShadow: '0 0 14px rgba(255,215,0,0.2)', transition: 'all 0.15s',
          }}
          onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.05)'; }}
          onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; }}
        >
          <div style={{ fontSize: '24px', marginBottom: '4px' }}>⚒️</div>
          <div style={{ fontWeight: 'bold' }}>Smith</div>
          <div style={{ fontSize: '12px', color: '#aa9944', marginTop: '4px' }}>
            Upgrade a card permanently
          </div>
        </button>

        {(state.companions || []).some(c => !c.upgraded) && (
          <button
            onClick={() => setMode('train')}
            style={{
              background: 'linear-gradient(135deg, #0a2a0a, #1a4a1a)',
              border: '2px solid #4caf50',
              color: '#a5d6a7', padding: '14px 28px',
              borderRadius: '10px', cursor: 'pointer',
              fontSize: '15px', textAlign: 'center', minWidth: '160px',
              boxShadow: '0 0 14px rgba(76,175,80,0.2)', transition: 'all 0.15s',
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.05)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; }}
          >
            <div style={{ fontSize: '24px', marginBottom: '4px' }}>🐾</div>
            <div style={{ fontWeight: 'bold' }}>Train</div>
            <div style={{ fontSize: '12px', color: '#4caf50', marginTop: '4px' }}>
              Upgrade a companion
            </div>
          </button>
        )}

        <button
          onClick={() => dispatch({ type: 'LEAVE_REST' })}
          style={{
            background: 'rgba(255,255,255,0.04)',
            border: '2px solid #333',
            color: '#666', padding: '14px 28px',
            borderRadius: '10px', cursor: 'pointer',
            fontSize: '15px', textAlign: 'center', minWidth: '160px',
            transition: 'all 0.15s',
          }}
          onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.05)'; }}
          onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; }}
        >
          <div style={{ fontSize: '24px', marginBottom: '4px' }}>🚶</div>
          <div style={{ fontWeight: 'bold' }}>Leave</div>
          <div style={{ fontSize: '12px', color: '#555', marginTop: '4px' }}>
            Continue without resting
          </div>
        </button>
      </div>

      {(state.companions || []).length > 0 && (
        <div style={{
          marginTop: '8px',
          padding: '14px',
          background: 'rgba(20,40,20,0.5)',
          border: '1px solid rgba(76,175,80,0.3)',
          borderRadius: '10px',
          minWidth: '340px',
        }}>
          <div style={{ fontSize: '13px', color: '#4caf50', marginBottom: '10px', fontWeight: 'bold' }}>
            🐾 Companions ({state.companions.length}/{MAX_COMPANIONS})
          </div>
          {state.companions.map(c => {
            const ct = COMPANION_TYPES[c.typeId];
            return (
              <div key={c.id} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                marginBottom: '8px', gap: '12px',
              }}>
                <span style={{ fontSize: '13px', color: '#a5d6a7' }}>
                  {ct?.emoji} {c.name}
                  {c.upgraded && <span style={{ color: '#4caf50', fontSize: '11px', marginLeft: '4px' }}>✦</span>}
                  {' — '}
                  <span style={{ color: '#666', fontSize: '11px' }}>
                    {c.upgraded ? ct?.upgradedActionLabel : ct?.actionLabel} each turn
                  </span>
                </span>
                <button
                  onClick={() => dispatch({ type: 'DISMISS_COMPANION', companionId: c.id })}
                  style={{
                    background: 'transparent', border: '1px solid #444',
                    color: '#666', padding: '2px 8px', borderRadius: '4px',
                    cursor: 'pointer', fontSize: '11px',
                  }}
                >
                  Dismiss
                </button>
              </div>
            );
          })}
        </div>
      )}

      <div style={{ color: '#666', fontSize: '13px' }}>
        Current HP: {player.hp}/{player.maxHp}
      </div>
    </div>
  );
}
