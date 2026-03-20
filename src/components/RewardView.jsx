import React from 'react';
import Card from './Card';
import { RELICS } from '../gameData';

export default function RewardView({ state, dispatch }) {
  const { pendingReward, floor } = state;
  if (!pendingReward) return null;

  const { cards, gold, relic, taken } = pendingReward;
  const allTaken = (!cards || taken.card) && taken.gold && (!relic || taken.relic);

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(180deg, #0a0a1a 0%, #1a1500 100%)',
      color: '#fff',
      fontFamily: '"Segoe UI", sans-serif',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px',
    }}>
      <h2 style={{ color: '#ffd700', fontSize: '28px', marginBottom: '8px' }}>
        {pendingReward.type === 'treasure' ? '💎 Treasure Room' : '🏆 Victory!'}
      </h2>
      <p style={{ color: '#aaa', marginBottom: '32px' }}>Floor {floor + 1}</p>

      {/* Gold reward */}
      {gold && !taken.gold && (
        <div
          onClick={() => dispatch({ type: 'TAKE_REWARD_GOLD' })}
          style={{
            background: '#2a2000',
            border: '2px solid #ffd700',
            borderRadius: '10px',
            padding: '16px 32px',
            marginBottom: '16px',
            cursor: 'pointer',
            fontSize: '18px',
            color: '#ffd700',
            boxShadow: '0 0 16px rgba(255,215,0,0.3)',
            transition: 'all 0.15s',
          }}
          onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.05)'; }}
          onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; }}
        >
          💰 Take {gold} Gold
        </div>
      )}
      {taken.gold && gold && (
        <div style={{ color: '#555', marginBottom: '16px', fontSize: '14px' }}>✓ {gold} Gold taken</div>
      )}

      {/* Relic reward */}
      {relic && (
        <div style={{ marginBottom: '24px' }}>
          {!taken.relic ? (
            <div
              onClick={() => dispatch({ type: 'TAKE_REWARD_RELIC' })}
              style={{
                background: '#1a0a2e',
                border: '2px solid #9c27b0',
                borderRadius: '10px',
                padding: '16px 24px',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '6px',
                boxShadow: '0 0 16px rgba(156,39,176,0.3)',
                transition: 'all 0.15s',
                maxWidth: '250px',
              }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.05)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; }}
            >
              <div style={{ fontSize: '32px' }}>🔮</div>
              <div style={{ color: '#cc99ff', fontWeight: 'bold', fontSize: '16px' }}>
                {RELICS[relic]?.name || relic}
              </div>
              <div style={{ color: '#888', fontSize: '12px', textAlign: 'center' }}>
                {RELICS[relic]?.description}
              </div>
              <div style={{ color: '#9c27b0', fontSize: '12px', marginTop: '4px' }}>Click to take</div>
            </div>
          ) : (
            <div style={{ color: '#555', fontSize: '14px' }}>✓ Relic taken</div>
          )}
        </div>
      )}

      {/* Card rewards */}
      {cards && !taken.card && (
        <div>
          <div style={{ color: '#aaa', fontSize: '14px', textAlign: 'center', marginBottom: '12px' }}>
            Choose a card to add to your deck
          </div>
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', justifyContent: 'center' }}>
            {cards.map((cardId, i) => (
              <div key={`${cardId}-${i}`} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                <Card
                  cardId={cardId}
                  onClick={() => dispatch({ type: 'TAKE_REWARD_CARD', cardId })}
                />
              </div>
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: '16px' }}>
            <button
              onClick={() => dispatch({ type: 'SKIP_REWARD_CARD' })}
              style={{
                background: '#1a1a1a',
                border: '1px solid #444',
                color: '#888',
                padding: '8px 20px',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '13px',
              }}
            >
              Skip card
            </button>
          </div>
        </div>
      )}
      {taken.card && cards && (
        <div style={{ color: '#555', fontSize: '14px', marginTop: '8px' }}>✓ Card added to deck</div>
      )}

      {/* Continue button */}
      <button
        onClick={() => dispatch({ type: 'LEAVE_REWARD' })}
        style={{
          marginTop: '32px',
          background: allTaken ? 'linear-gradient(135deg, #1b5e20, #2e7d32)' : 'linear-gradient(135deg, #333, #444)',
          border: `2px solid ${allTaken ? '#4caf50' : '#555'}`,
          color: '#fff',
          padding: '12px 32px',
          borderRadius: '8px',
          fontSize: '16px',
          fontWeight: 'bold',
          cursor: 'pointer',
          boxShadow: allTaken ? '0 0 12px rgba(76,175,80,0.4)' : 'none',
          transition: 'all 0.15s',
        }}
        onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.05)'; }}
        onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; }}
      >
        Continue →
      </button>
    </div>
  );
}
