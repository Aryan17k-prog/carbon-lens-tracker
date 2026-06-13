import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '@supabase/supabase-js';
import type { EmissionBreakdown, GamificationStatus, ActivityLog } from '../types';

interface AuthState {
  user: User | null;
  setUser: (user: User | null) => void;
}

interface CalculatorState {
  lastBreakdown: EmissionBreakdown | null;
  lastLogId: string | null;
  setLastResult: (breakdown: EmissionBreakdown, logId: string) => void;
}

interface GamificationState {
  status: GamificationStatus | null;
  setStatus: (status: GamificationStatus) => void;
  addXP: (amount: number) => void;
}

interface HistoryState {
  logs: ActivityLog[];
  setLogs: (logs: ActivityLog[]) => void;
  prependLog: (log: ActivityLog) => void;
}

interface UIState {
  sidebarOpen: boolean;
  badgeModalBadge: string | null;
  setSidebarOpen: (open: boolean) => void;
  openBadgeModal: (badge: string) => void;
  closeBadgeModal: () => void;
}

type AppStore = AuthState & CalculatorState & GamificationState & HistoryState & UIState;

export const useStore = create<AppStore>()(
  persist(
    (set) => ({
      // Auth
      user: null,
      setUser: (user) => set({ user }),

      // Calculator
      lastBreakdown: null,
      lastLogId: null,
      setLastResult: (breakdown, logId) => set({ lastBreakdown: breakdown, lastLogId: logId }),

      // Gamification
      status: null,
      setStatus: (status) => set({ status }),
      addXP: (amount) =>
        set((state) => ({
          status: state.status
            ? { ...state.status, total_xp: state.status.total_xp + amount }
            : null,
        })),

      // History
      logs: [],
      setLogs: (logs) => set({ logs }),
      prependLog: (log) => set((state) => ({ logs: [log, ...state.logs] })),

      // UI
      sidebarOpen: true,
      badgeModalBadge: null,
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      openBadgeModal: (badge) => set({ badgeModalBadge: badge }),
      closeBadgeModal: () => set({ badgeModalBadge: null }),
    }),
    {
      name: 'carbon-platform-store',
      partialize: (state) => ({ user: state.user, lastBreakdown: state.lastBreakdown }),
    }
  )
);
