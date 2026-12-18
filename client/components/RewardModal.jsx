import React from 'react';
import GameIcon from './GameIcon';
import HoverTooltip from './HoverTooltip';

const RewardModal = ({ rewards, onClose }) => {
  if (!rewards) return null;

  const confidence = rewards.confidence !== undefined ? rewards.confidence : 75;

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
      background: 'rgba(11, 15, 25, 0.88)', backdropFilter: 'blur(8px)',
      zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center'
    }}>
      <div style={{
        background: '#0b0f19',
        border: '1px solid rgba(0, 240, 255, 0.35)',
        borderRadius: '16px',
        width: '90%',
        maxWidth: '420px',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7), 0 0 25px rgba(0, 240, 255, 0.15)',
        textAlign: 'center',
        padding: '2rem'
      }}>
        {rewards.leveled_up && (
          <div style={{ marginBottom: '1rem', color: '#00f0ff', fontSize: '3rem', animation: 'bounce 1s infinite' }}>
            <GameIcon name="star" />
          </div>
        )}
        
        <h2 style={{ color: '#ffffff', margin: '0 0 0.5rem 0', fontSize: '1.75rem', fontWeight: '800', letterSpacing: '-0.02em' }}>
          {rewards.leveled_up ? 'Level Up!' : 'Session Complete!'}
        </h2>
        
        <p style={{ color: 'rgba(255, 255, 255, 0.7)', fontSize: '0.9rem', marginBottom: '1.75rem' }}>
          {rewards.leveled_up 
            ? 'Outstanding performance! You reached a new training milestone.'
            : 'Here is your post-session cognitive performance summary.'}
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginBottom: '1.75rem' }}>
          {/* Post-Session Decision Confidence Rating */}
          <div style={{
            background: 'rgba(0, 240, 255, 0.05)',
            border: '1px solid rgba(0, 240, 255, 0.25)',
            padding: '0.9rem 1rem',
            borderRadius: '12px',
            textAlign: 'left'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
              <span style={{ color: 'rgba(255, 255, 255, 0.7)', fontSize: '0.78rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Decision Confidence
              </span>
              <span style={{ color: '#00f0ff', fontWeight: '900', fontSize: '1.15rem' }}>
                {confidence}%
              </span>
            </div>
            <div style={{ width: '100%', height: '6px', background: 'rgba(255, 255, 255, 0.08)', borderRadius: '999px', overflow: 'hidden' }}>
              <div style={{
                width: `${confidence}%`,
                height: '100%',
                background: '#00f0ff',
                borderRadius: '999px',
                boxShadow: '0 0 10px rgba(0, 240, 255, 0.5)',
                transition: 'width 0.8s ease-out'
              }} />
            </div>
          </div>

          {/* XP Gained */}
          <HoverTooltip text="Experience points contribute to your overall level and unlock new features." delay={200}>
            <div style={{
              background: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              padding: '0.85rem 1rem',
              borderRadius: '12px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <span style={{ color: '#ffffff', fontWeight: '700', fontSize: '0.9rem' }}>XP Gained</span>
              <span style={{ color: '#00f0ff', fontWeight: '800', fontSize: '1.15rem' }}>+{rewards.xp || 50} XP</span>
            </div>
          </HoverTooltip>

          {/* Coins Earned */}
          <HoverTooltip text="Coins can be used in the shop to purchase new themes and avatars." delay={200}>
            <div style={{
              background: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              padding: '0.85rem 1rem',
              borderRadius: '12px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <span style={{ color: '#ffffff', fontWeight: '700', fontSize: '0.9rem' }}>Coins Earned</span>
              <span style={{ color: '#ffffff', fontWeight: '800', fontSize: '1.15rem' }}>
                +{rewards.coins || 15}
              </span>
            </div>
          </HoverTooltip>
        </div>

        <button 
          onClick={onClose}
          style={{
            background: '#00f0ff',
            border: 'none',
            color: '#0b0f19',
            padding: '0.8rem 2rem',
            borderRadius: '10px',
            fontSize: '1rem',
            fontWeight: '800',
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
            cursor: 'pointer',
            width: '100%',
            boxShadow: '0 0 20px rgba(0, 240, 255, 0.35)',
            transition: 'transform 0.2s, box-shadow 0.2s'
          }}
          onMouseOver={e => { e.currentTarget.style.transform = 'scale(1.02)'; e.currentTarget.style.boxShadow = '0 0 25px rgba(0, 240, 255, 0.55)'; }}
          onMouseOut={e => { e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.boxShadow = '0 0 20px rgba(0, 240, 255, 0.35)'; }}
        >
          Continue
        </button>
      </div>
      
      <style>
        {`
          @keyframes bounce {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-8px); }
          }
        `}
      </style>
    </div>
  );
};

export default RewardModal;
