import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useStore } from './store';
import { supabase } from './services/supabase';

// Layout
import AppShell from './components/layout/AppShell';

// Pages
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import CalculatorPage from './pages/CalculatorPage';
import ProfilePage from './pages/ProfilePage';

// Protected Route wrapper
const Protected: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const user = useStore((s) => s.user);
  if (!user) return <Navigate to="/auth" replace />;
  return <>{children}</>;
};

const App: React.FC = () => {
  const setUser = useStore((s) => s.setUser);

  // Sync Supabase auth state (gracefully handles missing credentials)
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data?.session?.user) {
        localStorage.setItem('sb-access-token', data.session.access_token);
        setUser(data.session.user);
      }
    }).catch(() => {
      // Supabase not configured — app renders in demo mode
    });

    let unsubscribe: (() => void) | undefined;
    try {
      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        if (session?.user) {
          localStorage.setItem('sb-access-token', session.access_token);
          setUser(session.user);
        } else {
          localStorage.removeItem('sb-access-token');
          setUser(null);
        }
      });
      unsubscribe = () => subscription.unsubscribe();
    } catch {
      // Supabase not configured
    }

    return () => unsubscribe?.();
  }, [setUser]);

  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth" element={<AuthPage />} />

        {/* Protected — inside AppShell */}
        <Route
          element={
            <Protected>
              <AppShell />
            </Protected>
          }
        >
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/calculator" element={<CalculatorPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
