import React from 'react';
import Card from './Card';
import { RELICS } from '../gameData';

export default function ShopView({ state, dispatch }) {
  const { shopItems, gold, player } = state;

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(180deg, #0a1a0a 0%, #1a1500 100%)',
      color: '#fff',
      fontFamily: '"Segoe UI", sans-serif',
      padding: '24px',
    }}>
      <div style={{ maxWidth: '700px', margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h2 style={{ color: '#4caf50', margin: 0 }}>🛒 Shop</h2>
          <div style={{ color: '#ffd700', fontSize: '18px' }}>💰 {gold} Gold</div>
        </div>

        <div style={{ marginBottom: '8px', color: '#aaa', fontSize: '13px' }}>Cards for Sale</div>
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginBottom: '32px' }}>
          {(shopItems || []).map(({ cardId, cost }, i) => (
            <div key={`${cardId}-${i}`} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
              <Card cardId={cardId} disabled={gold < cost} />
              <button
                onClick={() => dispatch({ type: 'BUY_CARD', cardId, cost })}
                disabled={gold < cost}
                style={{
                  background: gold >= cost ? 'linear-gradient(135deg, #1b5e20, #2e7d32)' : '#1a1a1a',
                  border: `1px solid ${gold >= cost ? '#4caf50' : '#333'}`,
                  color: gold >= cost ? '#fff' : '#555',
                  padding: '5px 12px',
                  borderRadius: '6px',
                  cursor: gold >= cost ? 'pointer' : 'not-allowed',
                  fontSize: '13px',
                }}
              >
                💰 {cost}
              </button>
            </div>
          ))}
          {(!shopItems || shopItems.length === 0) && (
            <div style={{ color: '#555', padding: '20px' }}>Sold out!</div>
          )}
        </div>

        <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '20px' }}>
          <button
            onClick={() => dispatch({ type: 'LEAVE_SHOP' })}
            style={{
              background: 'linear-gradient(135deg, #333, #444)',
              border: '1px solid #555',
              color: '#fff',
              padding: '10px 24px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '14px',
            }}
          >
            Leave Shop
          </button>
        </div>
      </div>
    </div>
  );
}
