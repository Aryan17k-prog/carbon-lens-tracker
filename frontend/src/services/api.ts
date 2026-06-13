import axios from 'axios';
import type { CalculatorInput, CalculatorOutput, GamificationStatus, ActivityLog } from '../types';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000',
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach Supabase access token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sb-access-token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const calculateEmissions = (payload: CalculatorInput): Promise<CalculatorOutput> =>
  api.post<CalculatorOutput>('/api/calculate', payload).then((r) => r.data);

export const fetchHistory = (userId: string, limit = 30): Promise<{ logs: ActivityLog[]; count: number }> =>
  api.get('/api/history', { params: { user_id: userId, limit } }).then((r) => r.data);

export const fetchInsight = (logId: string): Promise<{ ai_insight: string; total_co2_kg: number; logged_at: string }> =>
  api.get(`/api/history/insight/${logId}`).then((r) => r.data);

export const fetchGamificationStatus = (userId: string): Promise<GamificationStatus> =>
  api.get('/api/gamification/status', { params: { user_id: userId } }).then((r) => r.data);

export const completeChallenge = (userId: string, challengeId: string): Promise<{ success: boolean; xp_awarded: number }> =>
  api.post('/api/gamification/challenge/complete', null, { params: { user_id: userId, challenge_id: challengeId } }).then((r) => r.data);

export default api;
