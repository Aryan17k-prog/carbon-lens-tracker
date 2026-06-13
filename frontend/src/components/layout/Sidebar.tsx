import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useStore } from '../../store';
import { supabase } from '../../services/supabase';
import XPBar from '../gamification/XPBar';
import {
  LayoutDashboard,
  Calculator,
  User,
  LogOut,
  Leaf,
  ChevronLeft,
  ChevronRight,
  Flame,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', id: 'nav-dashboard' },
  { to: '/calculator', icon: Calculator, label: 'Calculator', id: 'nav-calculator' },
  { to: '/profile', icon: User, label: 'Profile & Badges', id: 'nav-profile' },
];

const Sidebar: React.FC = () => {
  const { user, status, sidebarOpen, setSidebarOpen, setUser } = useStore((s) => ({
    user: s.user,
    status: s.status,
    sidebarOpen: s.sidebarOpen,
    setSidebarOpen: s.setSidebarOpen,
    setUser: s.setUser,
  }));
  const navigate = useNavigate();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    navigate('/');
  };

  return (
    <aside
      className="relative flex flex-col h-full transition-all duration-300"
      style={{
        width: sidebarOpen ? '240px' : '72px',
        background: 'rgba(9,9,11,0.95)',
        borderRight: '1px solid rgba(63,63,70,0.4)',
        backdropFilter: 'blur(20px)',
      }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 p-4 h-16 border-b" style={{ borderColor: 'rgba(63,63,70,0.3)' }}>
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: 'linear-gradient(135deg, #10b981, #06b6d4)', boxShadow: '0 0 16px rgba(16,185,129,0.4)' }}
        >
          <Leaf size={18} className="text-white" />
        </div>
        {sidebarOpen && (
          <div>
            <div className="text-sm font-bold text-white leading-tight" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
              CarbonIQ
            </div>
            <div className="text-xs text-zinc-500">Awareness Platform</div>
          </div>
        )}
      </div>

      {/* Nav Items */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map(({ to, icon: Icon, label, id }) => (
          <NavLink
            key={to}
            to={to}
            id={id}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group ${
                isActive
                  ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
                  : 'text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800/50'
              }`
            }
          >
            <Icon size={18} className="flex-shrink-0" />
            {sidebarOpen && <span className="text-sm font-medium truncate">{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* XP Section */}
      {sidebarOpen && status && (
        <div className="px-4 py-3 border-t" style={{ borderColor: 'rgba(63,63,70,0.3)' }}>
          <div className="flex items-center gap-2 mb-2">
            <Flame size={14} className="text-amber-400" />
            <span className="text-xs text-zinc-500">
              {status.current_streak > 0
                ? `${status.current_streak}-day streak`
                : 'Start a streak today'}
            </span>
          </div>
          <XPBar
            totalXP={status.total_xp}
            level={status.level}
            levelName={status.level_name}
            xpToNext={status.xp_to_next_level}
          />
        </div>
      )}

      {/* User / Logout */}
      <div className="p-3 border-t" style={{ borderColor: 'rgba(63,63,70,0.3)' }}>
        {sidebarOpen && user && (
          <div className="px-2 py-1 mb-2 text-xs text-zinc-500 truncate">
            {user.email}
          </div>
        )}
        <button
          id="sidebar-logout"
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-all duration-200"
        >
          <LogOut size={18} className="flex-shrink-0" />
          {sidebarOpen && <span className="text-sm font-medium">Sign Out</span>}
        </button>
      </div>

      {/* Collapse Toggle */}
      <button
        id="sidebar-toggle"
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="absolute -right-3 top-20 w-6 h-6 rounded-full flex items-center justify-center transition-all hover:scale-110"
        style={{
          background: '#18181b',
          border: '1px solid rgba(63,63,70,0.6)',
          color: '#71717a',
          zIndex: 10,
        }}
        aria-label={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
      >
        {sidebarOpen ? <ChevronLeft size={12} /> : <ChevronRight size={12} />}
      </button>
    </aside>
  );
};

export default Sidebar;
