import React, { useReducer } from 'react';
import { gameReducer, createInitialState, PHASES } from './gameReducer';
import CombatView from './components/CombatView';
import MapView from './components/MapView';
import RewardView from './components/RewardView';
import ShopView from './components/ShopView';
import RestView from './components/RestView';
import EventView from './components/EventView';

function TitleScreen({ onStart }) {
  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(180deg, #050508 0%, #0a0515 50%, #050508 100%)',
      color: '#fff',
      fontFamily: '"Segoe UI", sans-serif',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '24px',
      position: 'relative',
      overflow: 'hidden',
    }}>
      <div style={{
        position: 'absolute', inset: 0,
        background: 'radial-gradient(ellipse at 50% 30%, rgba(100,50,200,0.15) 0%, transparent 60%)',
        pointerEvents: 'none',
      }} />

      <div style={{ fontSize: '72px', filter: 'drop-shadow(0 0 20px rgba(200,100,255,0.5))' }}>🗡️</div>

      <div style={{ textAlign: 'center' }}>
        <h1 style={{
          fontSize: '48px',
          margin: '0 0 8px',
          paddingBottom: '6px',
          background: 'linear-gradient(135deg, #c0a060, #ffd700, #c0a060)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          letterSpacing: '2px',
          filter: 'drop-shadow(0 0 20px rgba(255,200,50,0.3))',
        }}>
          KILL THE PILLAR
        </h1>
        <p style={{ color: '#8a7a5a', fontSize: '16px', letterSpacing: '4px', textTransform: 'uppercase' }}>
          A Card Roguelite
        </p>
      </div>

      <div style={{ color: '#666', fontSize: '14px', maxWidth: '400px', textAlign: 'center', lineHeight: 1.7 }}>
        Build your deck, tame monsters, and topple the Pillar. Each run is unique — forge powerful synergies or fall to a brutal elite.
      </div>

      <button
        onClick={onStart}
        style={{
          background: 'linear-gradient(135deg, #4a1a8a, #6a2aaa)',
          border: '2px solid #9c4fea',
          color: '#fff',
          padding: '16px 48px',
          borderRadius: '12px',
          fontSize: '20px',
          fontWeight: 'bold',
          cursor: 'pointer',
          letterSpacing: '1px',
          boxShadow: '0 0 24px rgba(156,79,234,0.4)',
          transition: 'all 0.2s',
        }}
        onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.05)'; e.currentTarget.style.boxShadow = '0 0 36px rgba(156,79,234,0.6)'; }}
        onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.boxShadow = '0 0 24px rgba(156,79,234,0.4)'; }}
      >
        Begin the Climb
      </button>

      <div style={{ fontSize: '12px', color: '#444', marginTop: '8px' }}>
        Click enemies to target · Click cards to play · End Turn to proceed
      </div>
    </div>
  );
}

function GameOverScreen({ state, dispatch }) {
  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(180deg, #050505 0%, #1a0000 100%)',
      color: '#fff',
      fontFamily: '"Segoe UI", sans-serif',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '20px',
    }}>
      <div style={{ fontSize: '72px' }}>💀</div>
      <h2 style={{ color: '#ef5350', fontSize: '36px', margin: 0 }}>DEFEATED</h2>
      <p style={{ color: '#888', fontSize: '16px' }}>You fell on Floor {state.floor + 1}</p>

      <div style={{
        background: 'rgba(0,0,0,0.5)',
        border: '1px solid #333',
        borderRadius: '10px',
        padding: '16px 24px',
        minWidth: '250px',
      }}>
        <div style={{ fontSize: '13px', color: '#aaa', marginBottom: '8px' }}>Run Summary</div>
        <div style={{ fontSize: '14px', color: '#fff', lineHeight: 2 }}>
          <div>🗡️ Floor reached: {state.floor + 1}</div>
          <div>📚 Cards in deck: {state.deck.length}</div>
          <div>💰 Gold: {state.gold}</div>
          <div>🔮 Relics: {(state.player.relics || []).length}</div>
        </div>
      </div>

      <button
        onClick={() => dispatch({ type: 'RESTART' })}
        style={{
          background: 'linear-gradient(135deg, #4a1a8a, #6a2aaa)',
          border: '2px solid #9c4fea',
          color: '#fff',
          padding: '14px 36px',
          borderRadius: '10px',
          fontSize: '16px',
          cursor: 'pointer',
          transition: 'all 0.2s',
        }}
        onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'}
        onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
      >
        Try Again
      </button>
    </div>
  );
}

function VictoryScreen({ state, dispatch }) {
  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(180deg, #050515 0%, #001a05 100%)',
      color: '#fff',
      fontFamily: '"Segoe UI", sans-serif',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '20px',
    }}>
      <div style={{ fontSize: '72px' }}>🏆</div>
      <h2 style={{ color: '#ffd700', fontSize: '36px', margin: 0 }}>VICTORY!</h2>
      <p style={{ color: '#aaa', fontSize: '16px' }}>You have conquered the Spire!</p>

      <div style={{
        background: 'rgba(0,0,0,0.5)',
        border: '1px solid #ffd70044',
        borderRadius: '10px',
        padding: '16px 24px',
      }}>
        <div style={{ fontSize: '14px', color: '#fff', lineHeight: 2 }}>
          <div>❤️ Remaining HP: {state.player.hp}/{state.player.maxHp}</div>
          <div>📚 Cards in deck: {state.deck.length}</div>
          <div>💰 Gold: {state.gold}</div>
          <div>🔮 Relics: {(state.player.relics || []).length}</div>
        </div>
      </div>

      <button
        onClick={() => dispatch({ type: 'RESTART' })}
        style={{
          background: 'linear-gradient(135deg, #4a1a8a, #6a2aaa)',
          border: '2px solid #9c4fea',
          color: '#fff',
          padding: '14px 36px',
          borderRadius: '10px',
          fontSize: '16px',
          cursor: 'pointer',
          transition: 'all 0.2s',
        }}
        onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'}
        onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
      >
        Play Again
      </button>
    </div>
  );
}

export default function App() {
  const [state, dispatch] = useReducer(gameReducer, null, createInitialState);
  const [started, setStarted] = React.useState(false);

  if (!started) {
    return <TitleScreen onStart={() => setStarted(true)} />;
  }

  switch (state.phase) {
    case PHASES.MAP:
      return <MapView state={state} dispatch={dispatch} />;
    case PHASES.COMBAT:
      return <CombatView state={state} dispatch={dispatch} />;
    case PHASES.REWARD:
      return <RewardView state={state} dispatch={dispatch} />;
    case PHASES.SHOP:
      return <ShopView state={state} dispatch={dispatch} />;
    case PHASES.REST:
      return <RestView state={state} dispatch={dispatch} />;
    case PHASES.EVENT:
      return <EventView state={state} dispatch={dispatch} />;
    case PHASES.GAME_OVER:
      return <GameOverScreen state={state} dispatch={dispatch} />;
    case PHASES.VICTORY:
      return <VictoryScreen state={state} dispatch={dispatch} />;
    default:
      return <MapView state={state} dispatch={dispatch} />;
  }
}
