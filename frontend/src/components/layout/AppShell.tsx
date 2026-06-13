import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import { useStore } from '../../store';
import BadgeModal from '../gamification/BadgeModal';
import type { BadgeId } from '../../types';

const AppShell: React.FC = () => {
  const { badgeModalBadge } = useStore((s) => ({ badgeModalBadge: s.badgeModalBadge }));

  return (
    <div className="flex h-screen overflow-hidden bg-grid" style={{ background: '#09090b' }}>
      {/* Ambient light blobs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div
          className="absolute rounded-full opacity-20 animate-float"
          style={{
            width: '600px', height: '600px',
            background: 'radial-gradient(circle, rgba(16,185,129,0.3) 0%, transparent 70%)',
            top: '-200px', left: '-100px',
          }}
        />
        <div
          className="absolute rounded-full opacity-15 animate-float"
          style={{
            width: '500px', height: '500px',
            background: 'radial-gradient(circle, rgba(139,92,246,0.3) 0%, transparent 70%)',
            bottom: '-150px', right: '-100px',
            animationDelay: '1.5s',
          }}
        />
        <div
          className="absolute rounded-full opacity-10"
          style={{
            width: '400px', height: '400px',
            background: 'radial-gradient(circle, rgba(6,182,212,0.25) 0%, transparent 70%)',
            top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
          }}
        />
      </div>

      {/* Sidebar */}
      <div className="relative z-10 flex-shrink-0">
        <Sidebar />
      </div>

      {/* Main content */}
      <main className="relative z-10 flex-1 overflow-y-auto">
        <Outlet />
      </main>

      {/* Badge Modal */}
      {badgeModalBadge && <BadgeModal badgeId={badgeModalBadge as BadgeId} />}
    </div>
  );
};

export default AppShell;
