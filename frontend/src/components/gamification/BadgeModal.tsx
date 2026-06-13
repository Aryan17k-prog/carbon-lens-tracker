import React, { useEffect, useRef } from 'react';
import type { BadgeId } from '../../types';
import { BADGE_DEFINITIONS } from '../../types';
import { useStore } from '../../store';

interface BadgeModalProps {
  badgeId: BadgeId;
}

const Particle: React.FC<{ color: string; style: React.CSSProperties }> = ({ color, style }) => (
  <div
    className="confetti-particle"
    style={{ background: color, ...style }}
  />
);

const BadgeModal: React.FC<BadgeModalProps> = ({ badgeId }) => {
  const closeBadgeModal = useStore((s) => s.closeBadgeModal);
  const badge = BADGE_DEFINITIONS[badgeId];
  const particles = Array.from({ length: 20 }, (_, i) => i);
  const colors = ['#10b981', '#06b6d4', '#8b5cf6', '#f59e0b', '#f43f5e'];

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') closeBadgeModal(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [closeBadgeModal]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)' }}
      onClick={closeBadgeModal}
    >
      <div
        className="glass-card relative overflow-hidden max-w-sm w-full mx-4 p-8 text-center animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Confetti particles */}
        {particles.map((_, i) => (
          <Particle
            key={i}
            color={colors[i % colors.length]}
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 60 + 20}%`,
              animationDelay: `${Math.random() * 0.5}s`,
              transform: `rotate(${Math.random() * 360}deg)`,
            }}
          />
        ))}

        {/* Badge Icon */}
        <div
          className="text-7xl mb-4 animate-badge-pop inline-block"
          style={{ filter: 'drop-shadow(0 0 20px rgba(16,185,129,0.6))' }}
        >
          {badge.icon}
        </div>

        <div className="text-xs font-bold uppercase tracking-widest text-emerald-400 mb-2">
          Badge Unlocked!
        </div>
        <h2 className="text-2xl font-black text-white mb-2" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
          {badge.name}
        </h2>
        <p className="text-zinc-400 text-sm mb-4">{badge.description}</p>
        <div
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-bold mb-6"
          style={{ background: 'rgba(6,182,212,0.15)', color: '#06b6d4', border: '1px solid rgba(6,182,212,0.3)' }}
        >
          +{badge.xp_reward} XP Awarded
        </div>

        <button
          id="badge-modal-close"
          onClick={closeBadgeModal}
          className="w-full py-3 rounded-xl font-bold text-sm transition-all hover:opacity-90 active:scale-95"
          style={{
            background: 'linear-gradient(135deg, #10b981, #06b6d4)',
            color: '#fff',
            boxShadow: '0 0 20px rgba(16,185,129,0.3)',
          }}
        >
          Awesome! Keep Going 🌱
        </button>
      </div>
    </div>
  );
};

export default BadgeModal;
