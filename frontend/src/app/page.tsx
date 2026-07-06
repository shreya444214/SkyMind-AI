'use client';

import { useEffect, useRef, useState, useMemo } from 'react';
import Link from 'next/link';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import { useTenantStore, airlineTenants } from '@/store/tenantStore';
import {
  Plane,
  BarChart3,
  Brain,
  Shield,
  ChevronDown,
  TrendingUp,
  MessageSquare,
  Wrench,
  DollarSign,
  Users,
  Clock,
  Activity,
  Cpu,
  Database,
  Cloud,
  Globe,
  ChevronRight,
  Sparkles,
  Zap,
  Star,
  ArrowRight,
  Layers,
  MonitorDot,
  ServerCog,
  BrainCircuit,
  HardDrive,
  CloudCog,
} from 'lucide-react';

const Github = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
);

/* ─────────────────────────────────────────
   Starfield (CSS-only particle layer)
   ───────────────────────────────────────── */
function Starfield() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const stars = useMemo(() => {
    return Array.from({ length: 80 }, (_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      size: Math.random() * 2.5 + 1,
      duration: `${Math.random() * 4 + 2}s`,
      delay: `${Math.random() * 4}s`,
      opacity: Math.random() * 0.5 + 0.15,
    }));
  }, []);

  if (!mounted) return null;

  return (
    <div className="starfield">
      {stars.map((s) => (
        <div
          key={s.id}
          className="star"
          style={{
            left: s.left,
            top: s.top,
            width: s.size,
            height: s.size,
            opacity: s.opacity,
            ['--duration' as string]: s.duration,
            ['--delay' as string]: s.delay,
          }}
        />
      ))}
    </div>
  );
}

/* ─────────────────────────────────────────
   SkyMind Flight Pilot Mini-Game
   ───────────────────────────────────────── */
function AviationGame() {
  const [planeY, setPlaneY] = useState(50);
  const [obstacles, setObstacles] = useState<{ x: number; y: number; type: 'storm' | 'cloud' | 'passenger' }[]>([]);
  const [score, setScore] = useState(0);
  const [gameState, setGameState] = useState<'idle' | 'playing' | 'gameover'>('idle');
  const [highScore, setHighScore] = useState(0);
  
  const gameRef = useRef<HTMLDivElement>(null);
  
  const startGame = () => {
    setPlaneY(50);
    setObstacles([
      { x: 100, y: 30, type: 'cloud' },
      { x: 140, y: 60, type: 'storm' },
      { x: 180, y: 45, type: 'passenger' }
    ]);
    setScore(0);
    setGameState('playing');
  };

  useEffect(() => {
    if (gameState !== 'playing') return;

    const interval = setInterval(() => {
      // Apply gravity
      setPlaneY((prev) => Math.min(prev + 1.8, 95));

      // Move obstacles
      setObstacles((prev) => {
        const next = prev.map((obs) => ({ ...obs, x: obs.x - 2 }));
        
        // Filter offscreen obstacles and add new ones
        const filtered = next.filter((obs) => obs.x > -10);
        if (filtered.length < 3) {
          const lastX = filtered.length > 0 ? Math.max(...filtered.map(o => o.x)) : 100;
          filtered.push({
            x: lastX + 40 + Math.random() * 20,
            y: 15 + Math.random() * 70,
            type: Math.random() > 0.4 ? 'cloud' : (Math.random() > 0.5 ? 'storm' : 'passenger')
          });
        }
        return filtered;
      });

      // Score increment
      setScore((s) => s + 1);
    }, 50);

    return () => clearInterval(interval);
  }, [gameState]);

  // Collision detection
  useEffect(() => {
    if (gameState !== 'playing') return;

    obstacles.forEach((obs) => {
      if (obs.x > 15 && obs.x < 28) {
        const dist = Math.abs(planeY - obs.y);
        if (dist < 10) {
          if (obs.type === 'storm') {
            setGameState('gameover');
            if (score > highScore) setHighScore(score);
          } else if (obs.type === 'passenger') {
            setScore((s) => s + 150);
            setObstacles((prev) => prev.filter((o) => o !== obs));
          }
        }
      }
    });
  }, [planeY, obstacles, gameState, score, highScore]);

  const jump = () => {
    if (gameState === 'playing') {
      setPlaneY((prev) => Math.max(prev - 15, 5));
    }
  };

  return (
    <div 
      ref={gameRef}
      onClick={jump}
      className="relative w-full h-64 rounded-2xl glass border border-white/10 bg-black/40 overflow-hidden cursor-pointer select-none"
    >
      {gameState === 'idle' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 bg-black/75 z-20">
          <Plane className="w-12 h-12 text-gold mb-3 animate-float" />
          <h3 className="text-lg font-heading font-bold text-white mb-1">SkyMind Flight Pilot</h3>
          <p className="text-xs text-muted max-w-xs mb-4">Click to fly the plane. Collect passengers (+150 pts), avoid storm clouds!</p>
          <button 
            onClick={(e) => { e.stopPropagation(); startGame(); }}
            className="px-6 py-2.5 rounded-xl bg-burgundy hover:bg-burgundy-light text-white text-xs font-semibold glow transition-all"
          >
            Start Flight Simulation
          </button>
        </div>
      )}

      {gameState === 'gameover' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 bg-black/85 z-20">
          <h3 className="text-xl font-heading font-bold text-[#ef4444] mb-1">Disruption Encountered</h3>
          <p className="text-xs text-muted mb-4">Flight terminated. You scored {score} points.</p>
          <button 
            onClick={(e) => { e.stopPropagation(); startGame(); }}
            className="px-6 py-2.5 rounded-xl bg-gold text-midnight text-xs font-bold hover:bg-gold-light transition-all"
          >
            Restart Flight
          </button>
        </div>
      )}

      {/* Score HUD */}
      <div className="absolute top-4 left-4 z-10 flex gap-4 text-xs font-semibold text-white/80">
        <div>SCORE: <span className="text-gold font-bold">{score}</span></div>
        <div>HIGH: <span className="text-white/60">{highScore}</span></div>
      </div>

      {/* Plane */}
      {gameState === 'playing' && (
        <div 
          className="absolute transition-all duration-75 ease-out" 
          style={{ top: `${planeY}%`, left: '20%', transform: 'translate(-50%, -50%)' }}
        >
          <Plane className="w-8 h-8 text-gold rotate-[-10deg]" />
        </div>
      )}

      {/* Obstacles */}
      {gameState === 'playing' && obstacles.map((obs, idx) => (
        <div 
          key={idx}
          className="absolute flex items-center justify-center animate-fade-in"
          style={{ top: `${obs.y}%`, left: `${obs.x}%`, transform: 'translate(-50%, -50%)' }}
        >
          {obs.type === 'storm' && (
            <div className="w-8 h-8 rounded-full bg-danger/20 border border-danger/60 animate-pulse flex items-center justify-center text-danger text-[10px] font-bold">⛈️</div>
          )}
          {obs.type === 'cloud' && (
            <div className="w-8 h-6 bg-white/10 border border-white/5 rounded-full flex items-center justify-center text-[10px]">☁️</div>
          )}
          {obs.type === 'passenger' && (
            <div className="w-6 h-6 bg-success/20 border border-success/50 rounded-full flex items-center justify-center text-[10px] animate-bounce">👤</div>
          )}
        </div>
      ))}
    </div>
  );
}

/* ─────────────────────────────────────────
   AI Crew Conversation Chatroom
   ───────────────────────────────────────── */
const crewDialogue = [
  {
    sender: 'Captain Tariq',
    role: 'A350 Captain',
    avatar: '👨‍✈️',
    text: "Checking in from QR101 flight deck. SkyMind AI is predicting minor route weather delays near London.",
  },
  {
    sender: 'Layla (Operations)',
    role: 'Flight Operations Dispatcher',
    avatar: '👩‍💻',
    text: "Copy that, Captain Tariq. Re-routing plan sent. AI slots optimization saved us 18 minutes in the holding pattern.",
  },
  {
    sender: 'Youssef (Analyst)',
    role: 'Lead Data Analyst',
    avatar: '📊',
    text: "Exactly. The predictive model updated the LHR terminal ETA instantly. Crew compliance hours look good.",
  },
  {
    sender: 'Captain Tariq',
    role: 'A350 Captain',
    avatar: '👨‍✈️',
    text: "Excellent. Autopilot route uploaded. SkyMind really keeps the flight deck and dispatch in perfect harmony.",
  },
  {
    sender: 'Layla (Operations)',
    role: 'Flight Operations Dispatcher',
    avatar: '👩‍💻',
    text: "Agree. No more manual METAR decoding or guess-work slots. It is all integrated on our live analytics.",
  }
];

function AICrewChatroom() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [visibleMessages, setVisibleMessages] = useState<typeof crewDialogue>([]);

  useEffect(() => {
    setVisibleMessages([crewDialogue[0]]);
    const interval = setInterval(() => {
      setCurrentIndex((prev) => {
        const nextIdx = (prev + 1) % crewDialogue.length;
        setVisibleMessages((m) => {
          const updated = [...m, crewDialogue[nextIdx]];
          if (updated.length > 3) updated.shift();
          return updated;
        });
        return nextIdx;
      });
    }, 6000);

    return () => clearInterval(interval);
  }, []);

  const currentSpeaker = crewDialogue[currentIndex];

  return (
    <div className="glass rounded-2xl p-6 bg-black/40 border border-white/10 relative overflow-hidden h-64 flex flex-col justify-between">
      <div className="flex items-center justify-between border-b border-white/5 pb-2 mb-3">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
          <span className="text-[10px] font-semibold text-white/70 uppercase tracking-wider">AI Operations Dialogue</span>
        </div>
        <div className="text-[10px] text-gold font-medium">Live Hub Sync</div>
      </div>

      {/* Crew Avatars */}
      <div className="flex justify-around gap-2 mb-4 shrink-0">
        {[
          { name: 'Captain Tariq', role: 'Pilot', avatar: '👨‍✈️', speakerKey: 'Captain Tariq' },
          { name: 'Layla (Ops)', role: 'Dispatcher', avatar: '👩‍💻', speakerKey: 'Layla (Operations)' },
          { name: 'Youssef (Analyst)', role: 'Analytics', avatar: '📊', speakerKey: 'Youssef (Analyst)' }
        ].map((crew) => {
          const isActive = currentSpeaker.sender === crew.speakerKey;
          return (
            <div key={crew.name} className="flex flex-col items-center">
              <div className={`relative w-10 h-10 rounded-full flex items-center justify-center text-xl border transition-all duration-300 ${isActive ? 'border-gold bg-gold/10 scale-105 shadow-[0_0_10px_rgba(197,168,113,0.3)]' : 'border-white/5 bg-white/5 opacity-50'}`}>
                {crew.avatar}
                {isActive && (
                  <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 flex items-end gap-0.5 h-2 bg-black/80 px-1 py-0.5 rounded-full border border-gold/30">
                    <div className="w-0.5 h-1 bg-gold animate-bounce" style={{ animationDelay: '0.1s' }} />
                    <div className="w-0.5 h-1.5 bg-gold animate-bounce" style={{ animationDelay: '0.3s' }} />
                    <div className="w-0.5 h-0.5 bg-gold animate-bounce" style={{ animationDelay: '0.5s' }} />
                  </div>
                )}
              </div>
              <span className="text-[9px] font-heading font-semibold text-white/95 mt-1">{crew.name}</span>
            </div>
          );
        })}
      </div>

      {/* Subtitles Overlay Panel */}
      <div className="flex-1 p-3 rounded-xl bg-black/60 border border-white/5 flex items-start gap-2 overflow-y-auto">
        <div className="w-2 h-2 rounded-full bg-gold shrink-0 mt-1 animate-pulse" />
        <div className="flex-1">
          <div className="text-[9px] text-gold font-bold uppercase tracking-wider mb-0.5">{currentSpeaker.sender} ({currentSpeaker.role})</div>
          <p className="text-xs text-white leading-relaxed italic transition-all duration-300">
            "{currentSpeaker.text}"
          </p>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────
   Animated counter hook
   ───────────────────────────────────────── */
function useCounter(end: number, duration: number = 2000, inView: boolean = false) {
  const [count, setCount] = useState(0);
  const hasRun = useRef(false);

  useEffect(() => {
    if (!inView || hasRun.current) return;
    hasRun.current = true;

    let start = 0;
    const increment = end / (duration / 16);
    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);

    return () => clearInterval(timer);
  }, [end, duration, inView]);

  return count;
}

/* ─────────────────────────────────────────
   Stat Counter Component
   ───────────────────────────────────────── */
function StatCounter({
  icon: Icon,
  value,
  suffix,
  label,
  inView,
}: {
  icon: React.ElementType;
  value: number;
  suffix: string;
  label: string;
  inView: boolean;
}) {
  const count = useCounter(value, 2200, inView);
  const displayValue = value >= 1000 && value < 100000
    ? `${(count / 1000).toFixed(count >= value ? 1 : 1)}K`
    : value >= 100000
      ? `${(count / 1000000).toFixed(count >= value ? 1 : 1)}M`
      : count.toString();

  return (
    <div className="flex flex-col items-center gap-2 px-4 py-3 sm:px-6">
      <Icon className="w-5 h-5 text-gold" />
      <div className="text-2xl sm:text-3xl font-heading font-bold text-white">
        {displayValue}
        <span className="text-gold">{suffix}</span>
      </div>
      <p className="text-muted text-xs sm:text-sm font-medium">{label}</p>
    </div>
  );
}

/* ─────────────────────────────────────────
   Feature Card
   ───────────────────────────────────────── */
const features = [
  {
    icon: Globe,
    title: 'Live Flight Tracking',
    description: 'Real-time aircraft monitoring on an interactive world map with live ADS-B data integration.',
  },
  {
    icon: TrendingUp,
    title: 'Predictive Analytics',
    description: 'ML-powered delay prediction with 94% accuracy using ensemble models and weather data.',
  },
  {
    icon: BarChart3,
    title: 'Executive Dashboards',
    description: 'KPI command center with drill-down analytics, real-time metrics, and custom reporting.',
  },
  {
    icon: MessageSquare,
    title: 'AI Copilot',
    description: 'Natural language queries about your operations — ask anything, get instant insights.',
  },
  {
    icon: Wrench,
    title: 'Predictive Maintenance',
    description: 'Prevent failures before they happen with IoT sensor analysis and failure pattern recognition.',
  },
  {
    icon: DollarSign,
    title: 'Revenue Intelligence',
    description: 'Route optimization, demand forecasting, and dynamic pricing recommendations.',
  },
];

/* ─────────────────────────────────────────
   Architecture layers
   ───────────────────────────────────────── */
const archLayers = [
  {
    label: 'Frontend',
    icon: MonitorDot,
    techs: ['Next.js 14', 'TypeScript', 'Tailwind CSS', 'Framer Motion', 'Leaflet'],
    color: 'text-blue-400',
  },
  {
    label: 'API Gateway',
    icon: ServerCog,
    techs: ['FastAPI', 'REST API', 'WebSocket', 'JWT Auth', 'Rate Limiting'],
    color: 'text-emerald-400',
  },
  {
    label: 'AI / ML Engine',
    icon: BrainCircuit,
    techs: ['Scikit-learn', 'XGBoost', 'TensorFlow', 'NLP Pipeline', 'LangChain'],
    color: 'text-purple-400',
  },
  {
    label: 'Data Layer',
    icon: HardDrive,
    techs: ['MongoDB', 'Redis', 'Aggregation Pipeline', 'Time Series'],
    color: 'text-amber-400',
  },
  {
    label: 'Cloud & DevOps',
    icon: CloudCog,
    techs: ['Docker', 'CI/CD', 'Monitoring', 'Auto-scaling'],
    color: 'text-cyan-400',
  },
];

/* ─────────────────────────────────────────
   Mini Dashboard KPI
   ───────────────────────────────────────── */
const kpis = [
  { label: 'Total Flights', value: '1,284', change: '+12%', icon: Plane, positive: true },
  { label: 'On-Time Rate', value: '94.7%', change: '+2.1%', icon: Clock, positive: true },
  { label: 'Revenue', value: '$12.4M', change: '+8.3%', icon: DollarSign, positive: true },
  { label: 'Satisfaction', value: '4.6/5', change: '+0.3', icon: Star, positive: true },
];

const barData = [
  { label: 'On Time', pct: 72, color: 'bg-success' },
  { label: 'Delayed', pct: 18, color: 'bg-warning' },
  { label: 'Cancelled', pct: 4, color: 'bg-danger' },
  { label: 'Diverted', pct: 6, color: 'bg-blue-400' },
];

/* ─────────────────────────────────────────
   Section fade-in wrapper
   ───────────────────────────────────────── */
function SectionReveal({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 50 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, ease: 'easeOut' }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export default function LandingPage() {
  /* ── Stats InView ── */
  const statsRef = useRef<HTMLDivElement>(null);
  const statsInView = useInView(statsRef, { once: true, margin: '-60px' });

  return (
    <main className="relative overflow-hidden bg-[#0a0f1d]">
      {/* Fixed BG Video - Continuous across all sections */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="fixed inset-0 w-full h-full object-cover opacity-15 pointer-events-none z-0 transition-opacity duration-1000"
      >
        <source src="https://videos.pexels.com/video-files/853889/853889-hd_1920_1080_25fps.mp4" type="video/mp4" />
      </video>

      {/* ── Sticky Header Nav ── */}
      <header className="absolute top-0 left-0 right-0 z-50 flex items-center justify-between px-6 sm:px-12 py-6 max-w-7xl mx-auto">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center glow-sm shadow-[0_0_15px_rgba(141,27,61,0.3)]">
            <Plane className="w-5 h-5 text-gold" strokeWidth={1.8} />
          </div>
          <span className="font-heading font-extrabold text-xl text-white tracking-wide">
            Sky<span className="text-gold">Mind</span> AI
          </span>
        </div>
        
        <div className="flex items-center gap-6">
          <Link
            href="/login"
            className="text-sm font-semibold text-white/80 hover:text-gold transition-colors duration-300"
          >
            Sign In
          </Link>
          <Link
            href="/register"
            className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-burgundy hover:bg-burgundy-light text-white transition-all duration-300 hover:shadow-[0_0_20px_rgba(141,27,61,0.6)] glow"
          >
            Launch Platform
          </Link>
        </div>
      </header>

      {/* ─────────── HERO ─────────── */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-transparent">
        {/* BG layers */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0C1B33]/80 via-transparent to-transparent z-0" />
        <div className="absolute inset-0 grid-overlay opacity-20 z-0" />
        <Starfield />

        {/* Premium glowing light halos */}
        <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-burgundy/10 rounded-full blur-[160px] pointer-events-none z-0 animate-pulse-slow" />
        <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-[500px] h-[500px] bg-gold/5 rounded-full blur-[140px] pointer-events-none z-0" />

        {/* Content */}
        <div className="relative z-10 max-w-5xl mx-auto px-6 text-center pt-20">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-xs sm:text-sm text-gold font-medium mb-8"
          >
            <Sparkles className="w-4 h-4" />
            Enterprise Aviation Intelligence
            <Sparkles className="w-4 h-4" />
          </motion.div>

          {/* Heading */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.8 }}
            className="text-5xl sm:text-7xl lg:text-8xl font-heading font-extrabold tracking-tight mb-6"
          >
            <span className="text-gradient">SkyMind AI</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="text-xl sm:text-2xl lg:text-3xl text-white/90 font-heading font-medium mb-4"
          >
            Enterprise Airline Intelligence Platform
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="text-muted text-base sm:text-lg max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            Harness AI-powered analytics, real-time flight monitoring, and predictive models
            to transform aviation operations — built for modern airlines that demand precision.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.75 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link href="/login" className="btn-primary inline-flex items-center gap-2 text-base">
              Launch Platform
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a href="#overview" className="btn-outline inline-flex items-center gap-2 text-base">
              Project Overview
              <ChevronRight className="w-4 h-4" />
            </a>
          </motion.div>

          {/* Floating plane */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.0 }}
            className="mt-16 flex justify-center"
          >
            <div className="animate-float text-burgundy-light/70">
              <Plane className="w-16 h-16 sm:w-20 sm:h-20 rotate-[-30deg]" strokeWidth={1.2} />
            </div>
          </motion.div>
        </div>

        {/* Bottom gradient fade */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-surface to-transparent" />
      </section>

      {/* ─────────── LIVE STATS BAR ─────────── */}
      <section className="relative py-8 bg-transparent" ref={statsRef}>
        <div className="max-w-6xl mx-auto px-6">
          <div className="glass rounded-2xl py-6 grid grid-cols-2 md:grid-cols-4 divide-x divide-white/5 bg-black/35">
            <StatCounter icon={Plane} value={12847} suffix="" label="Flights Tracked" inView={statsInView} />
            <StatCounter icon={Users} value={2400000} suffix="" label="Passengers Served" inView={statsInView} />
            <StatCounter icon={Activity} value={99} suffix=".2%" label="Uptime" inView={statsInView} />
            <StatCounter icon={Cpu} value={6} suffix="" label="AI Models Active" inView={statsInView} />
          </div>
        </div>
      </section>

      {/* ─────────── INTERACTIVE SIMULATOR & AI OPERATIONS DIALOGUE ─────────── */}
      <section className="relative py-16 bg-transparent">
        <div className="max-w-6xl mx-auto px-6">
          <SectionReveal className="text-center mb-12">
            <p className="text-gold text-sm font-semibold uppercase tracking-widest mb-3">Interactive Portal</p>
            <h2 className="text-3xl sm:text-4xl font-heading font-bold text-white mb-4">
              Operational Flight Deck & AI Hub
            </h2>
            <div className="w-20 h-1 mx-auto rounded-full gradient-gold mb-4" />
            <p className="text-muted text-sm max-w-xl mx-auto leading-relaxed">
              Simulate dispatch flights directly from the home screen, and listen in on AI crew dialogues optimizing routes.
            </p>
          </SectionReveal>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
            <SectionReveal>
              <div className="flex flex-col h-full">
                <div className="flex items-center gap-2 mb-4">
                  <Plane className="w-5 h-5 text-gold animate-pulse" />
                  <h3 className="text-lg font-heading font-semibold text-white">SkyMind Flight Pilot Game</h3>
                </div>
                <AviationGame />
              </div>
            </SectionReveal>

            <SectionReveal>
              <div className="flex flex-col h-full">
                <div className="flex items-center gap-2 mb-4">
                  <Cpu className="w-5 h-5 text-gold" />
                  <h3 className="text-lg font-heading font-semibold text-white">AI Crew Operations Chat</h3>
                </div>
                <AICrewChatroom />
              </div>
            </SectionReveal>
          </div>
        </div>
      </section>

      {/* ─────────── FEATURES ─────────── */}
      <section id="overview" className="relative py-24 bg-transparent">
        <div className="max-w-6xl mx-auto px-6">
          <SectionReveal className="text-center mb-16">
            <p className="text-gold text-sm font-semibold uppercase tracking-widest mb-3">Capabilities</p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-heading font-bold text-white mb-4">
              Intelligent Aviation Operations
            </h2>
            <div className="w-20 h-1 mx-auto rounded-full gradient-gold" />
          </SectionReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <SectionReveal key={f.title}>
                  <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-40px' }}
                    transition={{ delay: i * 0.1, duration: 0.5 }}
                    className="glass rounded-2xl p-7 card-hover h-full flex flex-col"
                  >
                    <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center mb-5">
                      <Icon className="w-6 h-6 text-gold" />
                    </div>
                    <h3 className="text-lg font-heading font-semibold text-white mb-2">{f.title}</h3>
                    <p className="text-muted text-sm leading-relaxed flex-1">{f.description}</p>
                  </motion.div>
                </SectionReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─────────── ARCHITECTURE ─────────── */}
      <section className="relative py-24 bg-gradient-to-b from-surface to-midnight">
        <div className="max-w-5xl mx-auto px-6">
          <SectionReveal className="text-center mb-16">
            <p className="text-gold text-sm font-semibold uppercase tracking-widest mb-3">System Design</p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-heading font-bold text-white mb-4">
              Enterprise-Grade Architecture
            </h2>
            <div className="w-20 h-1 mx-auto rounded-full gradient-gold" />
          </SectionReveal>

          <div className="space-y-4">
            {archLayers.map((layer, i) => {
              const Icon = layer.icon;
              return (
                <SectionReveal key={layer.label}>
                  <motion.div
                    initial={{ opacity: 0, x: i % 2 === 0 ? -30 : 30 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, margin: '-40px' }}
                    transition={{ delay: i * 0.1, duration: 0.5 }}
                    className="glass rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4"
                  >
                    <div className="flex items-center gap-3 min-w-[180px]">
                      <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center">
                        <Icon className={`w-5 h-5 ${layer.color}`} />
                      </div>
                      <span className={`font-heading font-semibold text-sm sm:text-base ${layer.color}`}>
                        {layer.label}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {layer.techs.map((tech) => (
                        <span
                          key={tech}
                          className="px-3 py-1 text-xs font-medium rounded-full bg-white/5 text-white/80 border border-white/5"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </motion.div>

                  {/* Connecting line */}
                  {i < archLayers.length - 1 && (
                    <div className="flex justify-center py-1">
                      <div className="w-px h-4 bg-white/10" />
                    </div>
                  )}
                </SectionReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─────────── DASHBOARD PREVIEW ─────────── */}
      <section className="relative py-24 bg-midnight">
        <div className="max-w-6xl mx-auto px-6">
          <SectionReveal className="text-center mb-16">
            <p className="text-gold text-sm font-semibold uppercase tracking-widest mb-3">Preview</p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-heading font-bold text-white mb-4">
              Command Center Preview
            </h2>
            <div className="w-20 h-1 mx-auto rounded-full gradient-gold" />
          </SectionReveal>

          <SectionReveal>
            <div className="glass-dark rounded-3xl p-4 sm:p-8 border border-white/5">
              {/* Top bar */}
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/5">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
                    <Plane className="w-4 h-4 text-gold" />
                  </div>
                  <span className="font-heading font-semibold text-white text-sm">SkyMind Dashboard</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-success animate-pulse-slow" />
                  <span className="text-success text-xs font-medium">Live</span>
                </div>
              </div>

              {/* KPI Row */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                {kpis.map((kpi) => {
                  const Icon = kpi.icon;
                  return (
                    <div
                      key={kpi.label}
                      className="glass rounded-xl p-4 flex flex-col gap-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-muted text-xs font-medium">{kpi.label}</span>
                        <Icon className="w-4 h-4 text-gold/60" />
                      </div>
                      <div className="text-xl sm:text-2xl font-heading font-bold text-white">{kpi.value}</div>
                      <span className="text-success text-xs font-medium">{kpi.change} from last month</span>
                    </div>
                  );
                })}
              </div>

              {/* Charts Row */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Bar chart */}
                <div className="glass rounded-xl p-5">
                  <h4 className="text-sm font-heading font-semibold text-white mb-4">Flight Status Distribution</h4>
                  <div className="space-y-3">
                    {barData.map((bar) => (
                      <div key={bar.label} className="flex items-center gap-3">
                        <span className="text-xs text-muted w-20 shrink-0">{bar.label}</span>
                        <div className="flex-1 h-6 rounded-full bg-white/5 overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            whileInView={{ width: `${bar.pct}%` }}
                            viewport={{ once: true }}
                            transition={{ duration: 1.2, ease: 'easeOut' }}
                            className={`h-full rounded-full ${bar.color}`}
                          />
                        </div>
                        <span className="text-xs text-white font-semibold w-10 text-right">{bar.pct}%</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Mini map */}
                <div className="glass rounded-xl p-5 relative overflow-hidden">
                  <h4 className="text-sm font-heading font-semibold text-white mb-4">Global Route Network</h4>
                  <div className="relative h-48 rounded-lg bg-gradient-to-br from-midnight via-navy to-slate-dark overflow-hidden">
                    {/* Mock map - simplified world outlines using dots */}
                    <div className="absolute inset-0 opacity-30">
                      <div className="absolute w-1.5 h-1.5 rounded-full bg-gold animate-pulse-slow" style={{ top: '35%', left: '25%' }} />
                      <div className="absolute w-1.5 h-1.5 rounded-full bg-gold animate-pulse-slow" style={{ top: '30%', left: '48%' }} />
                      <div className="absolute w-2 h-2 rounded-full bg-burgundy-light animate-pulse-slow" style={{ top: '40%', left: '55%' }} />
                      <div className="absolute w-1.5 h-1.5 rounded-full bg-gold animate-pulse-slow" style={{ top: '45%', left: '75%' }} />
                      <div className="absolute w-1.5 h-1.5 rounded-full bg-gold animate-pulse-slow" style={{ top: '60%', left: '30%' }} />
                      <div className="absolute w-2 h-2 rounded-full bg-success animate-pulse-slow" style={{ top: '35%', left: '70%' }} />
                      <div className="absolute w-1.5 h-1.5 rounded-full bg-gold animate-pulse-slow" style={{ top: '50%', left: '85%' }} />
                    </div>

                    {/* Route lines */}
                    <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 200" fill="none">
                      <path d="M100,70 Q200,20 220,80" stroke="rgba(197,168,113,0.3)" strokeWidth="1" strokeDasharray="4 4" />
                      <path d="M220,80 Q280,60 300,70" stroke="rgba(197,168,113,0.3)" strokeWidth="1" strokeDasharray="4 4" />
                      <path d="M100,70 Q150,120 120,130" stroke="rgba(141,27,61,0.4)" strokeWidth="1" strokeDasharray="4 4" />
                      <path d="M220,80 Q300,90 340,100" stroke="rgba(197,168,113,0.3)" strokeWidth="1" strokeDasharray="4 4" />
                    </svg>

                    {/* Hub labels */}
                    <div className="absolute bottom-3 left-3 flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-gold" />
                      <span className="text-[10px] text-gold font-medium">DOH Hub</span>
                    </div>
                    <div className="absolute top-3 right-3 flex items-center gap-2">
                      <span className="text-[10px] text-muted font-medium">142 Active Routes</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </SectionReveal>
        </div>
      </section>

      {/* ─────────── CTA + FOOTER ─────────── */}
      <section className="relative py-24 bg-gradient-to-b from-midnight to-surface">
        {/* CTA */}
        <div className="max-w-3xl mx-auto px-6 text-center mb-20">
          <SectionReveal>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-heading font-bold text-white mb-6">
              Ready to Transform{' '}
              <span className="text-gradient">Aviation Operations</span>?
            </h2>
            <p className="text-muted text-lg mb-10 max-w-xl mx-auto">
              Experience the future of airline intelligence with AI-powered analytics,
              real-time monitoring, and predictive insights.
            </p>
            <Link
              href="/login"
              className="btn-primary inline-flex items-center gap-2 text-lg px-8 py-4"
            >
              <Zap className="w-5 h-5" />
              Get Started
              <ArrowRight className="w-5 h-5" />
            </Link>
          </SectionReveal>
        </div>

        {/* Footer */}
        <footer className="border-t border-white/5 pt-12 pb-8">
          <div className="max-w-6xl mx-auto px-6">
            <div className="flex flex-col md:flex-row items-center justify-between gap-8 mb-8">
              {/* Brand */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
                  <Plane className="w-5 h-5 text-gold" />
                </div>
                <span className="font-heading font-bold text-xl text-white">SkyMind AI</span>
              </div>

              {/* Tech badges */}
              <div className="flex flex-wrap justify-center gap-2">
                {['Next.js', 'FastAPI', 'MongoDB', 'Python', 'TypeScript'].map((tech) => (
                  <span
                    key={tech}
                    className="px-3 py-1 text-xs font-medium rounded-full glass text-muted"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              {/* GitHub */}
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-muted hover:text-white transition-colors"
              >
                <Github className="w-5 h-5" />
                <span className="text-sm font-medium">GitHub</span>
              </a>
            </div>

            <div className="text-center">
              <p className="text-muted text-sm">
                Built with <span className="text-burgundy-light">❤️</span> for the aviation industry
              </p>
              <div className="flex items-center justify-center gap-6 mt-3 text-xs text-muted">
                <Link href="/terms" className="hover:text-gold transition-colors font-medium">Terms of Service</Link>
                <span>•</span>
                <Link href="/privacy" className="hover:text-gold transition-colors font-medium">Privacy Policy</Link>
              </div>
              <p className="text-muted/50 text-xs mt-2">
                © {new Date().getFullYear()} AeroIntel AI Cloud. All rights reserved.
              </p>
            </div>
          </div>
        </footer>
      </section>
    </main>
  );
}
