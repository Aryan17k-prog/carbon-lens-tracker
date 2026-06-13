import React, { useState, useEffect } from 'react';

interface XPBarProps {
  totalXP: number;
  level: number;
  levelName: string;
  xpToNext: number;
}

const XPBar: React.FC<XPBarProps> = ({ totalXP, level, levelName, xpToNext }) => {
  const [animatedWidth, setAnimatedWidth] = useState(0);

  const xpInCurrentLevel = xpToNext > 0
    ? totalXP - (totalXP - (xpToNext > 0 ? xpToNext : 1))
    : 100;

  // Rough percentage through current level
  const pct = xpToNext > 0
    ? Math.min(100, Math.max(0, 100 - (xpToNext / (xpToNext + 50)) * 100))
    : 100;

  useEffect(() => {
    const t = setTimeout(() => setAnimatedWidth(pct), 100);
    return () => clearTimeout(t);
  }, [pct]);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
            style={{
              background: 'linear-gradient(135deg, #06b6d4, #8b5cf6)',
              boxShadow: '0 0 12px rgba(6,182,212,0.4)',
            }}
          >
            {level}
          </div>
          <div>
            <div className="text-sm font-semibold text-zinc-200">{levelName}</div>
            <div className="text-xs text-zinc-500">{totalXP.toLocaleString()} XP total</div>
          </div>
        </div>
        {xpToNext > 0 && (
          <div className="text-xs text-zinc-500 text-right">
            <span className="text-cyan-400 font-semibold">{xpToNext}</span> XP to next
          </div>
        )}
      </div>
      <div className="xp-bar">
        <div
          className="xp-bar-fill"
          style={{ width: `${animatedWidth}%` }}
        />
      </div>
    </div>
  );
};

export default XPBar;
