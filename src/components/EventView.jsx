import React from 'react';

export default function EventView({ state, dispatch }) {
  const { currentEvent } = state;
  if (!currentEvent) return null;

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(180deg, #0a001a 0%, #1a001a 100%)',
      color: '#fff',
      fontFamily: '"Segoe UI", sans-serif',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px',
    }}>
      <div style={{ fontSize: '50px', marginBottom: '16px' }}>❓</div>
      <h2 style={{ color: '#9c27b0', margin: '0 0 12px' }}>{currentEvent.title}</h2>
      <p style={{
        color: '#ccc',
        maxWidth: '400px',
        textAlign: 'center',
        lineHeight: 1.6,
        marginBottom: '32px',
        fontSize: '15px',
      }}>
        {currentEvent.description}
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', width: '100%', maxWidth: '400px' }}>
        {currentEvent.options.map((option, i) => (
          <button
            key={i}
            onClick={() => dispatch({ type: 'EVENT_CHOICE', optionIndex: i })}
            style={{
              background: 'linear-gradient(135deg, #1a0a2e, #2a1a3e)',
              border: '2px solid #6a2a9e',
              color: '#fff',
              padding: '14px 20px',
              borderRadius: '10px',
              cursor: 'pointer',
              fontSize: '14px',
              textAlign: 'left',
              transition: 'all 0.15s',
            }}
            onMouseEnter={e => { e.currentTarget.style.border = '2px solid #9c27b0'; e.currentTarget.style.transform = 'translateX(4px)'; }}
            onMouseLeave={e => { e.currentTarget.style.border = '2px solid #6a2a9e'; e.currentTarget.style.transform = 'translateX(0)'; }}
          >
            {option.text}
          </button>
        ))}
      </div>
    </div>
  );
}
