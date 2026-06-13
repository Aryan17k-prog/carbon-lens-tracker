import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Flame, Trophy, Star, Target, BarChart3 } from 'lucide-react';
import { useStore } from '../store';
import { fetchGamificationStatus } from '../services/api';
import XPBar from '../components/gamification/XPBar';
import ChallengeCard from '../components/gamification/ChallengeCard';
import type { BadgeId } from '../types';
import { BADGE_DEFINITIONS } from '../types';

const ProfilePage: React.FC = () => {
  const { user, status, setStatus } = useStore((s) => ({
    user: s.user,
    status: s.status,
    setStatus: s.setStatus,
  }));
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) return;
    fetchGamificationStatus(user.id)
      .then(setStatus)
      .catch(console.error);
  }, [user, setStatus]);

  const allBadgeIds = Object.keys(BADGE_DEFINITIONS) as BadgeId[];
  const earned = new Set(status?.badges_earned ?? []);

  return (
    <div className="p-6 md:p-8 min-h-full">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-black text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
          Profile & Badges
        </h1>
        <p className="text-zinc-500 text-sm mt-1">{user?.email}</p>
      </div>

      <div className="grid xl:grid-cols-3 gap-6">
        {/* Left: XP & Stats */}
        <div className="xl:col-span-1 space-y-4">
          {/* XP Card */}
          <div className="glass-card p-6 space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <Star size={16} className="text-amber-400" />
              <h2 className="text-sm font-bold text-zinc-300">Level Progress</h2>
            </div>
            {status ? (
              <XPBar
                totalXP={status.total_xp}
                level={status.level}
                levelName={status.level_name}
                xpToNext={status.xp_to_next_level}
              />
            ) : (
              <div className="h-12 rounded-xl animate-pulse" style={{ background: 'rgba(63,63,70,0.3)' }} />
            )}
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: Flame, label: 'Streak', value: `${status?.current_streak ?? 0}d`, color: '#f59e0b' },
              { icon: Trophy, label: 'Badges', value: `${earned.size}/${allBadgeIds.length}`, color: '#8b5cf6' },
              { icon: Target, label: 'Challenges', value: `${status?.active_challenges.filter(c => c.completed).length ?? 0}`, color: '#06b6d4' },
              { icon: BarChart3, label: 'This Week', value: `${status?.logs_this_week ?? 0} logs`, color: '#10b981' },
            ].map(({ icon: Icon, label, value, color }) => (
              <div key={label} className="glass-card-sm p-4">
                <div className="w-7 h-7 rounded-lg flex items-center justify-center mb-2" style={{ background: `${color}18` }}>
                  <Icon size={14} style={{ color }} />
                </div>
                <div className="text-xl font-black" style={{ color, fontFamily: 'Space Grotesk, sans-serif' }}>{value}</div>
                <div className="text-xs text-zinc-600 mt-0.5">{label}</div>
              </div>
            ))}
          </div>

          {/* Quick Actions */}
          <div className="glass-card p-4 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-600 mb-3">Quick Actions</h3>
            <button
              id="profile-to-calculator"
              onClick={() => navigate('/calculator')}
              className="w-full text-sm py-2.5 px-4 rounded-xl font-semibold text-left transition-all hover:opacity-80 flex items-center gap-2"
              style={{ background: 'linear-gradient(135deg, rgba(16,185,129,0.15), rgba(6,182,212,0.1))', color: '#10b981', border: '1px solid rgba(16,185,129,0.2)' }}
            >
              ⚡ Log Today's Footprint
            </button>
            <button
              id="profile-to-dashboard"
              onClick={() => navigate('/dashboard')}
              className="w-full text-sm py-2.5 px-4 rounded-xl font-semibold text-left transition-all hover:opacity-80 flex items-center gap-2"
              style={{ background: 'rgba(63,63,70,0.2)', color: '#a1a1aa', border: '1px solid rgba(63,63,70,0.3)' }}
            >
              📊 View Dashboard
            </button>
          </div>
        </div>

        {/* Right: Badges + Challenges */}
        <div className="xl:col-span-2 space-y-6">
          {/* Badge Gallery */}
          <div className="glass-card p-6">
            <div className="flex items-center gap-2 mb-6">
              <Trophy size={16} className="text-amber-400" />
              <h2 className="text-sm font-bold text-zinc-300">Badge Collection</h2>
              <span className="ml-auto text-xs text-zinc-600">{earned.size} of {allBadgeIds.length} unlocked</span>
            </div>
            <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {allBadgeIds.map((badgeId) => {
                const badge = BADGE_DEFINITIONS[badgeId];
                const isEarned = earned.has(badgeId);
                return (
                  <div
                    key={badgeId}
                    id={`badge-${badgeId}`}
                    className="flex flex-col items-center gap-2 p-3 rounded-xl transition-all duration-300"
                    style={{
                      background: isEarned ? 'rgba(16,185,129,0.08)' : 'rgba(24,24,27,0.4)',
                      border: isEarned ? '1px solid rgba(16,185,129,0.25)' : '1px solid rgba(63,63,70,0.3)',
                      opacity: isEarned ? 1 : 0.4,
                      filter: isEarned ? 'none' : 'grayscale(1)',
                    }}
                  >
                    <span
                      className="text-3xl"
                      style={{ filter: isEarned ? 'drop-shadow(0 0 8px rgba(16,185,129,0.5))' : 'none' }}
                    >
                      {badge.icon}
                    </span>
                    <div className="text-center">
                      <div className="text-xs font-bold leading-tight" style={{ color: isEarned ? '#d4d4d8' : '#52525b' }}>
                        {badge.name}
                      </div>
                      {isEarned && (
                        <div className="text-xs mt-0.5" style={{ color: '#10b981' }}>+{badge.xp_reward} XP</div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Daily Challenges */}
          {status && (
            <div className="glass-card p-6">
              <div className="flex items-center gap-2 mb-4">
                <Target size={16} className="text-cyan-400" />
                <h2 className="text-sm font-bold text-zinc-300">Daily Challenges</h2>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                {status.active_challenges.map((c) => (
                  <ChallengeCard key={c.id} challenge={c} userId={user?.id ?? ''} onComplete={() => {
                    fetchGamificationStatus(user?.id ?? '').then(setStatus).catch(console.error);
                  }} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
