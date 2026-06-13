import React from 'react';
import type { DailyChallenge } from '../../types';
import { completeChallenge } from '../../services/api';
import { useStore } from '../../store';

interface ChallengeCardProps {
  challenge: DailyChallenge;
  userId: string;
  onComplete?: () => void;
}

const CHALLENGE_ICONS: Record<string, string> = {
  log_activity: '📊',
  use_ev: '⚡',
  eat_vegan: '🥦',
  zero_flights: '✈️',
  reduce_electricity: '💡',
};

const ChallengeCard: React.FC<ChallengeCardProps> = ({ challenge, userId, onComplete }) => {
  const addXP = useStore((s) => s.addXP);

  const handleComplete = async () => {
    if (challenge.completed) return;
    try {
      const result = await completeChallenge(userId, challenge.id);
      addXP(result.xp_awarded);
      onComplete?.();
    } catch (err) {
      console.error('Failed to complete challenge:', err);
    }
  };

  return (
    <div
      className="glass-card-sm p-4 transition-all duration-300 hover:scale-[1.02]"
      style={{
        background: challenge.completed ? 'rgba(16,185,129,0.08)' : 'rgba(24,24,27,0.4)',
        borderColor: challenge.completed ? 'rgba(16,185,129,0.3)' : 'rgba(63,63,70,0.4)',
      }}
    >
      <div className="flex items-start gap-3">
        <div
          className="text-2xl flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-xl"
          style={{ background: 'rgba(63,63,70,0.4)' }}
        >
          {CHALLENGE_ICONS[challenge.challenge_type] || '🎯'}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="text-sm font-bold text-zinc-200">{challenge.title}</span>
            {challenge.completed && (
              <span className="text-xs px-1.5 py-0.5 rounded-full font-semibold"
                style={{ background: 'rgba(16,185,129,0.2)', color: '#10b981' }}>
                ✓ Done
              </span>
            )}
          </div>
          <p className="text-xs text-zinc-500 leading-relaxed">{challenge.description}</p>
          <div className="flex items-center justify-between mt-2">
            <span className="text-xs font-semibold" style={{ color: '#06b6d4' }}>
              +{challenge.xp_reward} XP
            </span>
            {!challenge.completed && (
              <button
                id={`complete-challenge-${challenge.id}`}
                onClick={handleComplete}
                className="text-xs px-2.5 py-1 rounded-lg font-semibold transition-all hover:opacity-80 active:scale-95"
                style={{ background: 'rgba(6,182,212,0.15)', color: '#06b6d4', border: '1px solid rgba(6,182,212,0.25)' }}
              >
                Mark Complete
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChallengeCard;
