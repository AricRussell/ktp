import React, { useState } from 'react';
import Card from './Card';
import Enemy from './Enemy';
import { ALL_CARDS, RELICS, COMPANION_TYPES } from '../gameData';

function StatusBadge({ name, value }) {
  if (!value || value <= 0) return null;
  const colors = {
    vulnerable:  { bg: '#7f1d1d', icon: '🔴', label: 'Vulnerable' },
    weak:        { bg: '#78350f', icon: '🟡', label: 'Weak' },
    strength:    { bg: '#14532d', icon: '💪', label: 'Strength' },
    dexterity:   { bg: '#164e63', icon: '🎯', label: 'Dexterity' },
    metallicize: { bg: '#1e3a5f', icon: '⚙️', label: 'Metallicize' },
    berserk:     { bg: '#4c0519', icon: '😡', label: 'Berserk' },
    poison:      { bg: '#14532d', icon: '☠️', label: 'Poison' },
  };
  const c = colors[name] || { bg: '#333', icon: '?', label: name };
  return (
    <div title={`${c.label}: ${value}`} style={{
      background: c.bg, borderRadius: '5px', padding: '2px 6px',
      fontSize: '11px', color: '#fff', display: 'flex', alignItems: 'center',
      gap: '3px', border: '1px solid rgba(255,255,255,0.12)', flexShrink: 0,
    }}>
      {c.icon} {value}
    </div>
  );
}

function PlayerStrip({ player, drawPile, discardPile, exhaustSize, deck, onViewDeck, onViewPile }) {
  const drawPileSize = drawPile.length;
  const discardPileSize = discardPile.length;
  const hpPct = player.hp / player.maxHp;
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: '14px',
      padding: '8px 16px',
      background: 'rgba(0,0,0,0.55)',
      borderTop: '1px solid rgba(255,255,255,0.08)',
      borderBottom: '1px solid rgba(255,255,255,0.06)',
      flexShrink: 0,
    }}>
      {/* Avatar */}
      <div style={{
        width: '36px', height: '36px', borderRadius: '50%', flexShrink: 0,
        background: 'radial-gradient(circle, #4455aa55 0%, transparent 70%)',
        border: '2px solid #4466aa',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '20px',
      }}>🧙</div>

      {/* HP */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', minWidth: '120px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px' }}>
          <span style={{ color: '#ff8888' }}>❤️ HP</span>
          <span style={{ color: hpPct > 0.5 ? '#fff' : hpPct > 0.25 ? '#ff9800' : '#f44336', fontWeight: 'bold' }}>
            {player.hp}/{player.maxHp}
          </span>
        </div>
        <div style={{ background: '#2a2a2a', borderRadius: '3px', height: '7px', overflow: 'hidden' }}>
          <div style={{
            width: `${hpPct * 100}%`, height: '100%', borderRadius: '3px',
            background: hpPct > 0.5 ? '#e53935' : hpPct > 0.25 ? '#ff9800' : '#f44336',
            transition: 'width 0.3s',
          }} />
        </div>
      </div>

      {/* Block */}
      {player.block > 0 && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: '4px',
          background: '#1a2a3a', border: '1px solid #4488cc',
          borderRadius: '6px', padding: '4px 10px', flexShrink: 0,
        }}>
          <span style={{ fontSize: '14px' }}>🛡️</span>
          <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#90caf9' }}>{player.block}</span>
        </div>
      )}

      {/* Energy */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
        {Array.from({ length: Math.max(player.maxEnergy, player.energy) }).map((_, i) => {
          const isBonus = i >= player.maxEnergy;
          const isFilled = i < player.energy;
          return (
            <div key={i} style={{
              width: '26px', height: '26px', borderRadius: '50%',
              background: isFilled
                ? isBonus
                  ? 'radial-gradient(circle, #a0ffb0, #4caf50)'
                  : 'radial-gradient(circle, #ffe57f, #ffd700)'
                : '#2a2a2a',
              border: `2px solid ${isFilled ? (isBonus ? '#2e7d32' : '#ffa000') : '#444'}`,
              boxShadow: isFilled ? (isBonus ? '0 0 8px #4caf5088' : '0 0 8px #ffd70088') : 'none',
              transition: 'all 0.2s',
            }} />
          );
        })}
        <span style={{ fontSize: '13px', color: '#ffd700', fontWeight: 'bold' }}>
          {player.energy}
        </span>
      </div>

      {/* Statuses */}
      {Object.keys(player.statuses || {}).length > 0 && (
        <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', flex: 1 }}>
          {Object.entries(player.statuses).map(([k, v]) =>
            <StatusBadge key={k} name={k} value={v} />
          )}
        </div>
      )}

      {/* Relics */}
      {(player.relics || []).length > 0 && (
        <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
          {player.relics.map(id => {
            const r = RELICS[id];
            return r ? (
              <div key={id} title={`${r.name}: ${r.description}`} style={{
                background: '#2a1a4a', border: '1px solid #7a44af',
                borderRadius: '5px', padding: '3px 7px',
                fontSize: '11px', color: '#cc99ff', cursor: 'help', flexShrink: 0,
              }}>🔮</div>
            ) : null;
          })}
        </div>
      )}

      {/* Deck piles + view deck — pushed to far right */}
      <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
        {[
          { icon: '📚', label: 'Draw', pile: drawPile, color: '#aaccff', border: '#4466aa', bg: '#1a1a3e' },
          { icon: '🗑️', label: 'Discard', pile: discardPile, color: '#ffbb88', border: '#885533', bg: '#2a1a0e' },
        ].map(({ icon, label, pile, color, border, bg }) => (
          <button key={label} onClick={() => onViewPile(label, pile)} style={{
            background: bg, border: `1px solid ${border}`, color,
            borderRadius: '5px', padding: '3px 8px', fontSize: '11px',
            cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px',
          }}>
            {icon} {pile.length} <span style={{ opacity: 0.6, fontSize: '10px' }}>{label}</span>
          </button>
        ))}
        {exhaustSize > 0 && (
          <span style={{ fontSize: '11px', color: '#555', padding: '3px 6px' }} title="Exhausted cards">💨 {exhaustSize}</span>
        )}
        <button onClick={onViewDeck} style={{
          background: '#1a1a3e', border: '1px solid #4466aa',
          color: '#aaccff', borderRadius: '5px', padding: '3px 8px',
          fontSize: '11px', cursor: 'pointer',
        }}>
          Deck ({deck?.length ?? 0})
        </button>
      </div>
    </div>
  );
}

export default function CombatView({ state, dispatch }) {
  const [selectedCard, setSelectedCard] = useState(null);
  const [targetedEnemy, setTargetedEnemy] = useState(null);
  const [showDeck, setShowDeck] = useState(false);
  const [pileModal, setPileModal] = useState(null); // { title, cards }

  const { player, enemies, hand, drawPile, discardPile, exhaustPile, gold, deck, combatLog, turn } = state;
  const aliveEnemies = enemies.filter(e => e.hp > 0);

  function handleCardClick(cardId) {
    const card = ALL_CARDS[cardId];
    if (!card || card.unplayable) return;
    const cost = card.cost === 'X' ? player.energy : card.cost;
    if (typeof cost === 'number' && player.energy < cost) return;

    if (!card.needsTarget || card.targetAll || aliveEnemies.length <= 1) {
      dispatch({ type: 'PLAY_CARD', cardId, targetId: aliveEnemies[0]?.id });
      setSelectedCard(null);
      setTargetedEnemy(null);
    } else if (selectedCard === cardId) {
      setSelectedCard(null);
    } else {
      setSelectedCard(cardId);
    }
  }

  function handleEnemyClick(enemyId) {
    if (selectedCard) {
      dispatch({ type: 'PLAY_CARD', cardId: selectedCard, targetId: enemyId });
      setSelectedCard(null);
      setTargetedEnemy(null);
    } else {
      setTargetedEnemy(enemyId === targetedEnemy ? null : enemyId);
    }
  }

  const recentLog = combatLog.slice(-3).reverse();

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', height: '100vh',
      background: 'linear-gradient(180deg, #0a0a1a 0%, #1a0a0a 100%)',
      color: '#fff', fontFamily: '"Segoe UI", sans-serif', overflow: 'hidden',
    }}>

      {/* ── Header ── */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '7px 20px',
        background: 'rgba(0,0,0,0.7)',
        borderBottom: '1px solid rgba(255,255,255,0.08)',
        fontSize: '13px', flexShrink: 0,
      }}>
        <span style={{ color: '#888' }}>Floor {state.floor + 1} · Turn {turn}</span>
        <span style={{ color: '#ffd700' }}>💰 {gold}</span>
      </div>

      {/* ── Enemy arena ── */}
      <div style={{
        flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
        gap: '32px', padding: '24px 40px', position: 'relative',
        cursor: selectedCard ? 'crosshair' : 'default', overflow: 'hidden',
      }}>
        {aliveEnemies.map(enemy => (
          <Enemy
            key={enemy.id}
            enemy={enemy}
            onClick={() => handleEnemyClick(enemy.id)}
            targeted={targetedEnemy === enemy.id || (selectedCard && aliveEnemies.length === 1)}
            selectionPending={!!selectedCard && aliveEnemies.length > 1}
            onTame={() => dispatch({ type: 'TAME_ENEMY', enemyId: enemy.id })}
          />
        ))}

        {/* Recent log — subtle overlay bottom-left of arena */}
        <div style={{
          position: 'absolute', bottom: '10px', left: '16px',
          pointerEvents: 'none',
        }}>
          {recentLog.map((msg, i) => (
            <div key={i} style={{
              fontSize: '11px',
              color: i === 0 ? 'rgba(255,255,255,0.75)' : 'rgba(255,255,255,0.28)',
              lineHeight: 1.6,
            }}>{msg}</div>
          ))}
        </div>
      </div>

      {/* ── Companion bar ── */}
      {(state.companions || []).length > 0 && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: '10px',
          padding: '6px 16px',
          background: 'rgba(20, 40, 20, 0.7)',
          borderTop: '1px solid rgba(76,175,80,0.2)',
          flexShrink: 0,
        }}>
          <span style={{ fontSize: '11px', color: '#4caf50', flexShrink: 0 }}>Companions</span>
          {state.companions.map(companion => {
            const ct = COMPANION_TYPES[companion.typeId];
            const hpPct = companion.hp / companion.maxHp;
            return (
              <div key={companion.id} style={{
                display: 'flex', alignItems: 'center', gap: '8px',
                background: 'rgba(76,175,80,0.1)',
                border: '1px solid rgba(76,175,80,0.3)',
                borderRadius: '8px', padding: '5px 10px', fontSize: '12px',
              }}>
                <span style={{ fontSize: '16px' }}>{ct?.emoji ?? '?'}</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', minWidth: '80px' }}>
                  <span style={{ color: '#a5d6a7', fontWeight: 'bold', fontSize: '11px' }}>{companion.name}</span>
                  <div style={{ background: '#1a2a1a', borderRadius: '3px', height: '5px', overflow: 'hidden', width: '80px' }}>
                    <div style={{
                      width: `${hpPct * 100}%`, height: '100%', borderRadius: '3px',
                      background: hpPct > 0.5 ? '#4caf50' : hpPct > 0.25 ? '#ff9800' : '#f44336',
                      transition: 'width 0.3s',
                    }} />
                  </div>
                  <span style={{ color: '#555', fontSize: '9px' }}>{companion.hp}/{companion.maxHp} HP</span>
                </div>
                <span style={{ color: '#4a4a4a', fontSize: '10px' }}>— {companion.upgraded ? ct?.upgradedActionLabel : ct?.actionLabel}</span>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Player strip ── */}
      <PlayerStrip
        player={player}
        drawPile={drawPile}
        discardPile={discardPile}
        exhaustSize={exhaustPile.length}
        deck={deck}
        onViewDeck={() => setShowDeck(true)}
        onViewPile={(title, cards) => setPileModal({ title, cards })}
      />

      {/* ── Hand area ── */}
      <div style={{
        background: 'rgba(0,0,0,0.65)',
        borderTop: '1px solid rgba(255,255,255,0.06)',
        padding: '8px 16px 12px',
        flexShrink: 0,
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
          {selectedCard && ALL_CARDS[selectedCard]?.needsTarget && aliveEnemies.length > 1 ? (
            <div style={{ fontSize: '13px', fontWeight: 'bold', color: '#ffd700', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontSize: '16px' }}>⬆</span>
              Click an enemy to target
              <span style={{ fontSize: '11px', color: '#666', fontWeight: 'normal', cursor: 'pointer' }}
                onClick={() => setSelectedCard(null)}>[cancel]</span>
            </div>
          ) : (
            <div style={{ fontSize: '12px', color: '#555' }}>Hand ({hand.length})</div>
          )}
          <button
            onClick={() => dispatch({ type: 'END_TURN' })}
            style={{
              background: 'linear-gradient(135deg, #c62828, #b71c1c)',
              border: '2px solid #ef5350', color: '#fff',
              padding: '7px 22px', borderRadius: '8px',
              fontSize: '14px', fontWeight: 'bold', cursor: 'pointer',
              boxShadow: '0 0 10px rgba(244,67,54,0.35)', transition: 'all 0.15s',
            }}
            onMouseEnter={e => { e.target.style.transform = 'scale(1.05)'; }}
            onMouseLeave={e => { e.target.style.transform = 'scale(1)'; }}
          >
            End Turn
          </button>
        </div>

        <div style={{
          display: 'flex', gap: '8px', overflowX: 'auto',
          paddingTop: '12px', paddingBottom: '4px',
          minHeight: '196px', alignItems: 'flex-end',
        }}>
          {hand.map((cardId, i) => {
            const card = ALL_CARDS[cardId];
            const cost = card?.cost === 'X' ? 0 : card?.cost;
            const canPlay = !card?.unplayable && (cost === 'U' ? false : player.energy >= cost);
            return (
              <Card
                key={`${cardId}-${i}`}
                cardId={cardId}
                onClick={() => handleCardClick(cardId)}
                disabled={!canPlay}
                selected={selectedCard === cardId}
              />
            );
          })}
          {hand.length === 0 && (
            <div style={{ color: '#444', fontSize: '14px', margin: 'auto' }}>No cards in hand</div>
          )}
        </div>
      </div>

      {/* ── Pile viewer modal (Draw / Discard) ── */}
      {pileModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100,
        }} onClick={() => setPileModal(null)}>
          <div style={{
            background: '#1a1a2e', border: '1px solid #444', borderRadius: '12px',
            padding: '20px', maxWidth: '700px', maxHeight: '80vh', overflow: 'auto',
          }} onClick={e => e.stopPropagation()}>
            <h3 style={{ margin: '0 0 4px', color: '#fff' }}>
              {pileModal.title === 'Draw' ? '📚' : '🗑️'} {pileModal.title} Pile ({pileModal.cards.length} cards)
            </h3>
            <p style={{ margin: '0 0 14px', fontSize: '12px', color: '#555' }}>
              {pileModal.title === 'Draw'
                ? 'Cards are in a random order — you will draw from the top.'
                : 'Cards played this turn. Shuffled into draw pile when it runs out.'}
            </p>
            {pileModal.cards.length === 0 ? (
              <p style={{ color: '#555', fontSize: '13px' }}>Empty.</p>
            ) : (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {pileModal.cards.map((cardId, i) => (
                  <Card key={`${cardId}-${i}`} cardId={cardId} disabled showCost />
                ))}
              </div>
            )}
            <button onClick={() => setPileModal(null)} style={{
              marginTop: '16px', background: '#333', border: '1px solid #555',
              color: '#fff', padding: '8px 20px', borderRadius: '6px',
              cursor: 'pointer', fontSize: '13px',
            }}>Close</button>
          </div>
        </div>
      )}

      {/* ── Deck viewer modal ── */}
      {showDeck && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100,
        }} onClick={() => setShowDeck(false)}>
          <div style={{
            background: '#1a1a2e', border: '1px solid #444', borderRadius: '12px',
            padding: '20px', maxWidth: '700px', maxHeight: '80vh', overflow: 'auto',
          }} onClick={e => e.stopPropagation()}>
            <h3 style={{ margin: '0 0 16px', color: '#fff' }}>Your Deck ({deck.length} cards)</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {[...deck].sort().map((cardId, i) => (
                <Card key={`${cardId}-${i}`} cardId={cardId} disabled showCost />
              ))}
            </div>
            <button onClick={() => setShowDeck(false)} style={{
              marginTop: '16px', background: '#333', border: '1px solid #555',
              color: '#fff', padding: '8px 20px', borderRadius: '6px',
              cursor: 'pointer', fontSize: '13px',
            }}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
