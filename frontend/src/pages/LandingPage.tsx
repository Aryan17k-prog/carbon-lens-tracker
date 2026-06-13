import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Leaf, ArrowRight, Zap, Shield, BarChart3, ChevronDown } from 'lucide-react';
import { useStore } from '../store';

// Animated canvas particles
const useParticleCanvas = (canvasRef: React.RefObject<HTMLCanvasElement | null>) => {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles: Array<{
      x: number; y: number; vx: number; vy: number;
      size: number; color: string; opacity: number;
    }> = [];

    const colors = ['#10b981', '#06b6d4', '#8b5cf6', '#f59e0b'];
    for (let i = 0; i < 80; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        size: Math.random() * 2.5 + 0.5,
        color: colors[Math.floor(Math.random() * colors.length)],
        opacity: Math.random() * 0.6 + 0.1,
      });
    }

    let rafId: number;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color + Math.floor(p.opacity * 255).toString(16).padStart(2, '0');
        ctx.fill();
      });

      // Draw connections
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(16,185,129,${(1 - dist / 120) * 0.12})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }
      rafId = requestAnimationFrame(draw);
    };
    draw();

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, [canvasRef]);
};

const FEATURES = [
  {
    icon: BarChart3,
    color: '#10b981',
    title: 'Multi-Category Tracking',
    desc: 'Electricity, transport, flights, diet — comprehensive IPCC/EPA-based calculation engine.',
  },
  {
    icon: Zap,
    color: '#8b5cf6',
    title: 'AI Eco-Concierge',
    desc: 'Google Gemini generates highly personalized reduction strategies for your lifestyle.',
  },
  {
    icon: Shield,
    color: '#06b6d4',
    title: 'Gamification Layer',
    desc: 'XP system, daily challenges, and badges from Green Sprout to Carbon Buster.',
  },
];

const LandingPage: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const user = useStore((s) => s.user);
  const navigate = useNavigate();
  useParticleCanvas(canvasRef);

  return (
    <div className="relative min-h-screen overflow-hidden" style={{ background: '#09090b' }}>
      {/* Particle Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" style={{ zIndex: 0 }} />

      {/* Ambient blobs */}
      <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 1 }}>
        <div className="absolute" style={{
          width: '800px', height: '800px',
          background: 'radial-gradient(circle, rgba(16,185,129,0.12) 0%, transparent 70%)',
          top: '-300px', left: '-200px',
        }} />
        <div className="absolute" style={{
          width: '600px', height: '600px',
          background: 'radial-gradient(circle, rgba(139,92,246,0.1) 0%, transparent 70%)',
          bottom: '-200px', right: '-100px',
        }} />
      </div>

      {/* Navbar */}
      <nav className="relative z-10 flex items-center justify-between px-8 h-16 border-b" style={{ borderColor: 'rgba(63,63,70,0.3)', background: 'rgba(9,9,11,0.8)', backdropFilter: 'blur(12px)' }}>
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #10b981, #06b6d4)', boxShadow: '0 0 16px rgba(16,185,129,0.4)' }}>
            <Leaf size={16} className="text-white" />
          </div>
          <span className="text-lg font-bold text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>CarbonIQ</span>
        </div>
        <div className="flex items-center gap-3">
          {user ? (
            <button
              id="hero-go-dashboard"
              onClick={() => navigate('/dashboard')}
              className="px-4 py-2 rounded-xl text-sm font-semibold transition-all hover:opacity-90"
              style={{ background: 'linear-gradient(135deg, #10b981, #06b6d4)', color: '#fff' }}
            >
              Go to Dashboard
            </button>
          ) : (
            <>
              <button
                id="hero-login"
                onClick={() => navigate('/auth')}
                className="px-4 py-2 text-sm font-medium text-zinc-400 hover:text-white transition-colors"
              >
                Sign In
              </button>
              <button
                id="hero-signup"
                onClick={() => navigate('/auth?mode=signup')}
                className="px-4 py-2 rounded-xl text-sm font-semibold transition-all hover:opacity-90 active:scale-95"
                style={{ background: 'linear-gradient(135deg, #10b981, #06b6d4)', color: '#fff', boxShadow: '0 0 16px rgba(16,185,129,0.3)' }}
              >
                Get Started Free
              </button>
            </>
          )}
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 flex flex-col items-center justify-center text-center min-h-[calc(100vh-64px)] px-6 py-20">
        {/* Badge */}
        <div
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold mb-8 animate-fade-in-up"
          style={{ background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.25)', color: '#10b981' }}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse-glow" />
          IPCC/EPA Standard Emission Factors · Gemini AI Powered
        </div>

        {/* Headline */}
        <h1
          className="text-6xl md:text-7xl font-black mb-6 leading-tight animate-fade-in-up"
          style={{ fontFamily: 'Space Grotesk, sans-serif', animationDelay: '0.1s', opacity: 0 }}
        >
          <span className="text-white">Know Your</span>
          <br />
          <span className="gradient-text-brand">Carbon Footprint.</span>
          <br />
          <span className="text-white">Change Your World.</span>
        </h1>

        <p
          className="text-lg text-zinc-400 max-w-2xl mb-10 leading-relaxed animate-fade-in-up"
          style={{ animationDelay: '0.2s', opacity: 0 }}
        >
          Track electricity, transport, flights, and diet in one cinematic dashboard.
          Get AI-powered eco-concierge advice and earn badges as you reduce your impact.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-wrap gap-4 justify-center animate-fade-in-up" style={{ animationDelay: '0.3s', opacity: 0 }}>
          <button
            id="hero-cta-primary"
            onClick={() => navigate(user ? '/calculator' : '/auth?mode=signup')}
            className="flex items-center gap-2 px-8 py-4 rounded-2xl text-base font-bold transition-all hover:scale-105 active:scale-95"
            style={{ background: 'linear-gradient(135deg, #10b981, #06b6d4)', color: '#fff', boxShadow: '0 0 30px rgba(16,185,129,0.4)' }}
          >
            Calculate My Footprint <ArrowRight size={18} />
          </button>
          <button
            id="hero-cta-secondary"
            onClick={() => navigate(user ? '/dashboard' : '/auth')}
            className="flex items-center gap-2 px-8 py-4 rounded-2xl text-base font-bold transition-all hover:scale-105 border"
            style={{ border: '1px solid rgba(63,63,70,0.6)', color: '#a1a1aa', background: 'rgba(24,24,27,0.5)', backdropFilter: 'blur(8px)' }}
          >
            View Dashboard
          </button>
        </div>

        <ChevronDown size={24} className="mt-16 text-zinc-600 animate-float" />
      </section>

      {/* Features Section */}
      <section className="relative z-10 px-8 py-24 max-w-6xl mx-auto">
        <h2 className="text-center text-3xl font-black text-white mb-4" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
          Enterprise-Grade Carbon Intelligence
        </h2>
        <p className="text-center text-zinc-500 mb-16 max-w-xl mx-auto">
          Built on scientific standards, powered by AI, gamified for daily habit building.
        </p>
        <div className="grid md:grid-cols-3 gap-6">
          {FEATURES.map((f, i) => (
            <div
              key={f.title}
              className="glass-card p-6 group transition-all duration-300 hover:scale-[1.02]"
              style={{ animationDelay: `${i * 0.1}s` }}
            >
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4"
                style={{ background: `${f.color}18`, border: `1px solid ${f.color}30` }}
              >
                <f.icon size={22} style={{ color: f.color }} />
              </div>
              <h3 className="text-lg font-bold text-white mb-2" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>{f.title}</h3>
              <p className="text-sm text-zinc-500 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Footer Band */}
      <section className="relative z-10 py-20 px-8 text-center">
        <div
          className="glass-card max-w-2xl mx-auto p-12"
          style={{ background: 'rgba(16,185,129,0.05)', borderColor: 'rgba(16,185,129,0.2)' }}
        >
          <div className="text-5xl mb-4">🌍</div>
          <h2 className="text-3xl font-black text-white mb-3" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
            Ready to make an impact?
          </h2>
          <p className="text-zinc-400 mb-8">Join thousands tracking and reducing their carbon footprint daily.</p>
          <button
            id="footer-cta"
            onClick={() => navigate(user ? '/calculator' : '/auth?mode=signup')}
            className="px-10 py-4 rounded-2xl text-base font-bold transition-all hover:scale-105 active:scale-95"
            style={{ background: 'linear-gradient(135deg, #10b981, #06b6d4)', color: '#fff', boxShadow: '0 0 30px rgba(16,185,129,0.3)' }}
          >
            Start Tracking Free →
          </button>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
