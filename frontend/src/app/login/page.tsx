'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';
import {
  Plane,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ChevronDown,
  Shield,
  Users,
  BarChart3,
  Wrench,
  Brain,
  Headphones,
  Sparkles,
  ArrowRight,
  LogIn,
} from 'lucide-react';

/* ─────────────────────────────────────────
   Demo accounts
   ───────────────────────────────────────── */
const demoAccounts = [
  { role: 'Admin', email: 'admin@skymind.ai', password: 'demo123', icon: Shield, color: 'text-red-400' },
  { role: 'Operations Manager', email: 'ops@skymind.ai', password: 'demo123', icon: BarChart3, color: 'text-blue-400' },
  { role: 'Data Analyst', email: 'analyst@skymind.ai', password: 'demo123', icon: Brain, color: 'text-purple-400' },
  { role: 'Maintenance Engineer', email: 'maint@skymind.ai', password: 'demo123', icon: Wrench, color: 'text-amber-400' },
  { role: 'Customer Support', email: 'support@skymind.ai', password: 'demo123', icon: Headphones, color: 'text-cyan-400' },
  { role: 'Passenger', email: 'passenger@skymind.ai', password: 'demo123', icon: Users, color: 'text-emerald-400' },
];

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [showDemoDropdown, setShowDemoDropdown] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const getRedirectPath = (role: string) => {
    const norm = role.toLowerCase().replace(' ', '_');
    if (norm === 'admin' || norm === 'analyst' || norm === 'data_analyst') return '/executive';
    if (norm === 'operations_manager' || norm === 'ops_manager' || norm === 'ops') return '/operations';
    if (norm === 'flight_dispatcher' || norm === 'dispatch') return '/flights';
    if (norm === 'maintenance_engineer' || norm === 'maint') return '/aircraft';
    if (norm === 'customer_support' || norm === 'support') return '/passengers';
    return '/flights';
  };

  const handleDemoSelect = (account: (typeof demoAccounts)[0]) => {
    setEmail(account.email);
    setPassword(account.password);
    setShowDemoDropdown(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const response = await api.post('/auth/login', {
        email,
        password,
      });

      const resData = response.data.data;
      const user = resData.user;
      const tokens = resData.tokens;

      // Perform Zustand store login
      login(tokens.access_token, tokens.refresh_token, {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        role: user.role,
      });

      // Role based routing
      const targetPath = getRedirectPath(user.role);
      router.push(targetPath);
    } catch (err: any) {
      console.error('Login error:', err);
      const errMsg = err.response?.data?.detail || err.response?.data?.message || err.message || 'Invalid email or password';
      setError(errMsg);
    } finally {
      setIsLoading(false);
    }
  };


  return (
    <div className="min-h-screen flex">
      {/* ── Left Panel: Branding ── */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        <div className="absolute inset-0 gradient-primary" />
        <div className="absolute inset-0 grid-overlay opacity-50" />
        {/* Radial glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gold/5 rounded-full blur-[120px]" />

        <div className="relative z-10 flex flex-col items-center justify-center w-full px-12">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            {/* Logo */}
            <div className="w-20 h-20 rounded-2xl glass flex items-center justify-center mx-auto mb-8">
              <Plane className="w-10 h-10 text-gold" strokeWidth={1.5} />
            </div>

            <h1 className="text-5xl font-heading font-extrabold text-white mb-4">
              Sky<span className="text-gold">Mind</span> AI
            </h1>
            <p className="text-white/60 text-lg max-w-md leading-relaxed">
              Enterprise Airline Intelligence Platform — AI-powered operations
              for modern aviation.
            </p>

            {/* Decorative floating elements */}
            <div className="mt-16 flex justify-center gap-6">
              {[BarChart3, Brain, Plane].map((Icon, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.8 + i * 0.2 }}
                  className="w-12 h-12 rounded-xl glass flex items-center justify-center animate-float"
                  style={{ animationDelay: `${i * 0.8}s` }}
                >
                  <Icon className="w-6 h-6 text-gold/70" />
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* ── Right Panel: Form ── */}
      <div className="flex-1 flex items-center justify-center bg-midnight p-6 sm:p-8 relative">
        {/* Mobile brand header */}
        <div className="lg:hidden absolute top-6 left-6 flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
            <Plane className="w-4 h-4 text-gold" />
          </div>
          <span className="font-heading font-bold text-lg text-white">SkyMind AI</span>
        </div>

        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-md mt-12 lg:mt-0"
        >
          <div className="glass rounded-2xl p-8 sm:p-10">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-heading font-bold text-white mb-2">Welcome back</h2>
              <p className="text-muted text-sm">Sign in to your SkyMind AI account</p>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-lg border border-danger/30 bg-danger/10 text-[#ef4444] text-xs font-medium text-center">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Email */}
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  className="input-field"
                  required
                />
              </div>

              {/* Password */}
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  className="input-field pr-11"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {/* Remember / Forgot */}
              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-white/20 bg-white/5 text-burgundy focus:ring-burgundy/50 cursor-pointer accent-burgundy"
                  />
                  <span className="text-muted">Remember me</span>
                </label>
                <a href="#" className="text-gold hover:text-gold-light transition-colors font-medium">
                  Forgot password?
                </a>
              </div>

              {/* Sign In */}
              <button
                type="submit"
                disabled={isLoading}
                className="btn-primary w-full flex items-center justify-center gap-2 py-3 text-base disabled:opacity-60"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <LogIn className="w-4 h-4" />
                    Sign In
                  </>
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="flex items-center gap-4 my-6">
              <div className="flex-1 h-px bg-white/10" />
              <span className="text-muted text-xs font-medium">or</span>
              <div className="flex-1 h-px bg-white/10" />
            </div>

            {/* Try Demo */}
            <div className="relative">
              <button
                onClick={() => setShowDemoDropdown(!showDemoDropdown)}
                className="btn-outline w-full flex items-center justify-center gap-2 text-sm py-3"
              >
                <Sparkles className="w-4 h-4 text-gold" />
                Try Demo Account
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${showDemoDropdown ? 'rotate-180' : ''}`}
                />
              </button>

              <AnimatePresence>
                {showDemoDropdown && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.96 }}
                    transition={{ duration: 0.2 }}
                    className="absolute left-0 right-0 top-full mt-2 glass-dark rounded-xl p-2 z-50 max-h-72 overflow-y-auto"
                  >
                    {demoAccounts.map((account) => {
                      const Icon = account.icon;
                      return (
                        <button
                          key={account.role}
                          onClick={() => handleDemoSelect(account)}
                          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-white/5 transition-colors text-left"
                        >
                          <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center shrink-0">
                            <Icon className={`w-4 h-4 ${account.color}`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium text-white">{account.role}</div>
                            <div className="text-xs text-muted truncate">{account.email}</div>
                          </div>
                          <ArrowRight className="w-3 h-3 text-muted shrink-0" />
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Register link */}
            <p className="text-center text-sm text-muted mt-6">
              Don&apos;t have an account?{' '}
              <Link href="/register" className="text-gold hover:text-gold-light transition-colors font-semibold">
                Register
              </Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
