import React, { useEffect, useRef } from 'react';
import type { IntensityLevel } from '../../types';
import { INTENSITY_CONFIG } from '../../types';

interface DonutSegment {
  label: string;
  value: number;
  color: string;
}

interface DonutChartProps {
  segments: DonutSegment[];
  totalDailyKg: number;
  intensityLevel: IntensityLevel;
  size?: number;
}

const DonutChart: React.FC<DonutChartProps> = ({
  segments,
  totalDailyKg,
  intensityLevel,
  size = 280,
}) => {
  const config = INTENSITY_CONFIG[intensityLevel];
  const strokeWidth = 28;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  const total = segments.reduce((sum, s) => sum + s.value, 0);
  const prevOffsetRef = useRef<number[]>([]);

  let currentOffset = 0;
  const segmentsWithOffsets = segments.map((seg, i) => {
    const pct = total > 0 ? seg.value / total : 0;
    const dashArray = pct * circumference;
    const dashOffset = circumference - currentOffset * circumference;
    currentOffset += pct;
    return { ...seg, dashArray, dashOffset, pct };
  });

  // Glow filter id unique per instance
  const filterId = `glow-${intensityLevel}`;

  return (
    <div className="relative flex flex-col items-center">
      {/* SVG Chart */}
      <div className={`transition-all duration-700 ${config.glow}`}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          style={{ transform: 'rotate(-90deg)' }}
        >
          <defs>
            <filter id={filterId} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="4" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Background track */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="rgba(63,63,70,0.4)"
            strokeWidth={strokeWidth}
          />

          {/* Data segments */}
          {total === 0 ? (
            <circle
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke="rgba(63,63,70,0.3)"
              strokeWidth={strokeWidth}
              strokeDasharray={`${circumference * 0.99} ${circumference * 0.01}`}
              strokeLinecap="round"
            />
          ) : (
            segmentsWithOffsets.map((seg, i) => (
              <circle
                key={seg.label}
                cx={center}
                cy={center}
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth={strokeWidth}
                strokeDasharray={`${seg.dashArray - 4} ${circumference - (seg.dashArray - 4)}`}
                strokeDashoffset={-circumference + seg.dashOffset + 4}
                strokeLinecap="round"
                filter={`url(#${filterId})`}
                style={{
                  transition: 'stroke-dasharray 1s cubic-bezier(0.34,1.56,0.64,1), stroke-dashoffset 1s cubic-bezier(0.34,1.56,0.64,1)',
                }}
              />
            ))
          )}

          {/* Inner highlight ring */}
          <circle
            cx={center}
            cy={center}
            r={radius - strokeWidth / 2 - 4}
            fill="none"
            stroke={config.color}
            strokeWidth={1}
            strokeDasharray="4 8"
            opacity={0.3}
          />
        </svg>
      </div>

      {/* Center Label */}
      <div
        className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none"
        style={{ transform: 'rotate(0deg)' }}
      >
        <div className="text-xs font-medium uppercase tracking-widest mb-1" style={{ color: 'rgba(161,161,170,0.7)' }}>
          Daily CO₂
        </div>
        <div className="text-4xl font-black" style={{ color: config.color, fontFamily: 'Space Grotesk, sans-serif' }}>
          {totalDailyKg.toFixed(1)}
        </div>
        <div className="text-sm font-medium" style={{ color: 'rgba(161,161,170,0.8)' }}>
          kg CO₂
        </div>
        <div
          className="mt-2 text-xs font-semibold px-2 py-0.5 rounded-full"
          style={{ background: config.bg, color: config.color, border: `1px solid ${config.color}40` }}
        >
          {config.label}
        </div>
      </div>

      {/* Legend */}
      <div className="mt-6 grid grid-cols-2 gap-x-8 gap-y-2 w-full max-w-xs">
        {segmentsWithOffsets.map((seg) => (
          <div key={seg.label} className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-full flex-shrink-0"
              style={{ background: seg.color, boxShadow: `0 0 6px ${seg.color}` }}
            />
            <div className="flex-1 min-w-0">
              <div className="text-xs font-medium truncate" style={{ color: 'rgba(161,161,170,0.9)' }}>
                {seg.label}
              </div>
              <div className="text-xs font-bold" style={{ color: seg.color }}>
                {seg.value.toFixed(2)} kg
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DonutChart;
