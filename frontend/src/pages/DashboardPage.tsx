import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { TrendingDown, Zap, Clock, Calendar, RefreshCw, Bot } from 'lucide-react';
import DonutChart from '../components/dashboard/DonutChart';
import ChallengeCard from '../components/gamification/ChallengeCard';
import { useStore } from '../store';
import { fetchGamificationStatus, fetchHistory, fetchInsight } from '../services/api';
import type { ActivityLog } from '../types';
import { COMMUTE_LABELS, DIET_LABELS, INTENSITY_CONFIG } from '../types';

const MetricCard: React.FC<{
  label: string;
  value: string;
  sub?: string;
  color: string;
  icon: React.ReactNode;
}> = ({ label, value, sub, color, icon }) => (
  <div className="glass-card-sm p-5 transition-all duration-300 hover:scale-[1.02]">
    <div className="flex items-center justify-between mb-3">
      <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">{label}</span>
      <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${color}18` }}>
        <div style={{ color }}>{icon}</div>
      </div>
    </div>
    <div className="text-3xl font-black" style={{ color, fontFamily: 'Space Grotesk, sans-serif' }}>{value}</div>
    {sub && <div className="text-xs text-zinc-600 mt-1">{sub}</div>}
  </div>
);

const DashboardPage: React.FC = () => {
  const { user, lastBreakdown, lastLogId, status, setStatus } = useStore((s) => ({
    user: s.user,
    lastBreakdown: s.lastBreakdown,
    lastLogId: s.lastLogId,
    status: s.status,
    setStatus: s.setStatus,
  }));
  const navigate = useNavigate();
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [insightLoading, setInsightLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    if (!user) return;
    try {
      const [statusData, historyData] = await Promise.all([
        fetchGamificationStatus(user.id),
        fetchHistory(user.id, 10),
      ]);
      setStatus(statusData);
      setLogs(historyData.logs);
    } catch (err) {
      console.error('Dashboard load error:', err);
    }
  }, [user, setStatus]);

  const loadInsight = useCallback(async () => {
    if (!lastLogId) return;
    setInsightLoading(true);
    try {
      const data = await fetchInsight(lastLogId);
      if (data.ai_insight) setAiInsight(data.ai_insight);
    } catch (_) {}
    finally { setInsightLoading(false); }
  }, [lastLogId]);

  useEffect(() => { loadData(); }, [loadData]);
  useEffect(() => { loadInsight(); }, [loadInsight]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const breakdown = lastBreakdown;
  const intensityConfig = breakdown ? INTENSITY_CONFIG[breakdown.intensity_level] : INTENSITY_CONFIG.low;

  const donutSegments = breakdown ? [
    { label: 'Electricity', value: breakdown.electricity_kg, color: '#8b5cf6' },
    { label: 'Transport', value: breakdown.commute_kg, color: '#06b6d4' },
    { label: 'Flights', value: breakdown.flights_kg, color: '#f59e0b' },
    { label: 'Diet', value: breakdown.diet_kg, color: '#10b981' },
  ] : [];

  return (
    <div className="p-6 md:p-8 min-h-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
            Dashboard
          </h1>
          <p className="text-zinc-500 text-sm mt-1">
            {user?.email} · {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            id="dashboard-refresh"
            onClick={handleRefresh}
            disabled={refreshing}
            className="p-2 rounded-xl transition-all hover:bg-zinc-800/50 text-zinc-500 hover:text-zinc-300"
          >
            <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
          </button>
          <button
            id="dashboard-calculate-cta"
            onClick={() => navigate('/calculator')}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all hover:opacity-90 active:scale-95"
            style={{ background: 'linear-gradient(135deg, #10b981, #06b6d4)', color: '#fff', boxShadow: '0 0 16px rgba(16,185,129,0.3)' }}
          >
            <Zap size={14} /> New Log
          </button>
        </div>
      </div>

      {!breakdown ? (
        /* Empty state */
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="text-6xl mb-4 animate-float">🌍</div>
          <h2 className="text-xl font-bold text-white mb-2">No data yet</h2>
          <p className="text-zinc-500 mb-6">Run your first carbon calculation to see your footprint dashboard.</p>
          <button
            id="dashboard-empty-cta"
            onClick={() => navigate('/calculator')}
            className="px-6 py-3 rounded-xl font-bold text-sm transition-all hover:opacity-90"
            style={{ background: 'linear-gradient(135deg, #10b981, #06b6d4)', color: '#fff' }}
          >
            Start Calculator →
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Left: Donut Chart */}
          <div className="xl:col-span-1">
            <div className="glass-card p-6 flex flex-col items-center">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500 mb-6">Emission Breakdown</h2>
              <DonutChart
                segments={donutSegments}
                totalDailyKg={breakdown.total_daily_kg}
                intensityLevel={breakdown.intensity_level}
                size={260}
              />
            </div>
          </div>

          {/* Right: Metrics + Insights */}
          <div className="xl:col-span-2 space-y-6">
            {/* Metric Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <MetricCard label="Daily" value={`${breakdown.total_daily_kg.toFixed(1)}`} sub="kg CO₂" color={intensityConfig.color} icon={<TrendingDown size={14} />} />
              <MetricCard label="Monthly" value={`${(breakdown.total_monthly_kg / 1000).toFixed(2)}`} sub="tonnes CO₂" color="#06b6d4" icon={<Calendar size={14} />} />
              <MetricCard label="Annual" value={`${(breakdown.annual_kg / 1000).toFixed(2)}`} sub="tonnes CO₂" color="#8b5cf6" icon={<Clock size={14} />} />
              <MetricCard label="Streak" value={`${status?.current_streak ?? 0}`} sub="days" color="#f59e0b" icon={<Zap size={14} />} />
            </div>

            {/* AI Insight Panel */}
            <div className="glass-card p-6">
              <div className="flex items-center gap-2 mb-4">
                <Bot size={16} className="text-violet-400" />
                <h3 className="text-sm font-bold text-zinc-300">AI Eco-Concierge</h3>
                {insightLoading && (
                  <span className="text-xs text-zinc-600 animate-pulse ml-1">Generating…</span>
                )}
              </div>
              {aiInsight ? (
                <p className="text-sm text-zinc-400 leading-relaxed whitespace-pre-line">{aiInsight}</p>
              ) : (
                <p className="text-sm text-zinc-600 italic">
                  {insightLoading ? 'Analyzing your footprint with Gemini AI…' : 'AI insights will appear here after your calculation.'}
                </p>
              )}
            </div>

            {/* Recent Logs */}
            {logs.length > 0 && (
              <div className="glass-card p-6">
                <h3 className="text-sm font-bold text-zinc-300 mb-4">Recent Activity</h3>
                <div className="space-y-2">
                  {logs.slice(0, 5).map((log) => (
                    <div key={log.id} className="flex items-center justify-between py-2 border-b border-zinc-800/50 last:border-0">
                      <div>
                        <div className="text-sm font-medium text-zinc-300">
                          {COMMUTE_LABELS[log.commute_type]} · {DIET_LABELS[log.diet_type]}
                        </div>
                        <div className="text-xs text-zinc-600">
                          {new Date(log.logged_at).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="text-sm font-bold" style={{ color: intensityConfig.color }}>
                        {log.total_co2_kg.toFixed(2)} kg
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Daily Challenges */}
          {status && status.active_challenges.length > 0 && (
            <div className="xl:col-span-3">
              <div className="glass-card p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-bold text-zinc-300">Today's Challenges</h3>
                  <span className="text-xs text-zinc-600">{status.active_challenges.filter(c => c.completed).length}/{status.active_challenges.length} completed</span>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {status.active_challenges.map((challenge) => (
                    <ChallengeCard
                      key={challenge.id}
                      challenge={challenge}
                      userId={user?.id ?? ''}
                      onComplete={loadData}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
