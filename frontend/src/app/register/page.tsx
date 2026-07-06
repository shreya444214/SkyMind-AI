'use client';

import { useState, useMemo } from 'react';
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
  User,
  ChevronDown,
  Shield,
  CheckCircle2,
  XCircle,
  ArrowRight,
  UserPlus,
} from 'lucide-react';

/* ─────────────────────────────────────────
   Roles
   ───────────────────────────────────────── */
const roles = [
  'Operations Manager',
  'Flight Dispatcher',
  'Maintenance Engineer',
  'Data Analyst',
  'Customer Support',
  'Viewer',
];

/* ─────────────────────────────────────────
   Password strength evaluator
   ───────────────────────────────────────── */
function getPasswordStrength(pw: string): { score: number; label: string; color: string } {
  let score = 0;
  if (pw.length >= 6) score++;
  if (pw.length >= 10) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;

  if (score <= 1) return { score, label: 'Weak', color: 'bg-danger' };
  if (score <= 2) return { score, label: 'Fair', color: 'bg-warning' };
  if (score <= 3) return { score, label: 'Good', color: 'bg-blue-400' };
  return { score, label: 'Strong', color: 'bg-success' };
}

export default function RegisterPage() {
  const router = useRouter();
  const { login } = useAuthStore();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [role, setRole] = useState('');
  const [roleOpen, setRoleOpen] = useState(false);
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const strength = useMemo(() => getPasswordStrength(password), [password]);
  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword;
  const passwordsMismatch = confirmPassword.length > 0 && password !== confirmPassword;

  const mapRoleToEnum = (roleName: string): string => {
    const mapping: Record<string, string> = {
      'Admin': 'admin',
      'Operations Manager': 'operations_manager',
      'Flight Dispatcher': 'operations_manager',
      'Maintenance Engineer': 'maintenance_engineer',
      'Data Analyst': 'data_analyst',
      'Customer Support': 'customer_support',
      'Viewer': 'passenger',
    };
    return mapping[roleName] || 'passenger';
  };

  const getRedirectPath = (role: string) => {
    const norm = role.toLowerCase().replace(' ', '_');
    if (norm === 'admin' || norm === 'analyst' || norm === 'data_analyst') return '/executive';
    if (norm === 'operations_manager' || norm === 'ops_manager' || norm === 'ops') return '/operations';
    if (norm === 'flight_dispatcher' || norm === 'dispatch') return '/flights';
    if (norm === 'maintenance_engineer' || norm === 'maint') return '/aircraft';
    if (norm === 'customer_support' || norm === 'support') return '/passengers';
    return '/flights';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreedTerms || passwordsMismatch) return;
    setIsLoading(true);
    setError('');

    try {
      const selectedRole = mapRoleToEnum(role);
      const response = await api.post('/auth/register', {
        email,
        password,
        full_name: fullName,
        role: selectedRole,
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
      console.error('Registration error:', err);
      const errMsg = err.response?.data?.detail || err.response?.data?.message || err.message || 'Registration failed';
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
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gold/5 rounded-full blur-[120px]" />

        <div className="relative z-10 flex flex-col items-center justify-center w-full px-12">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <div className="w-20 h-20 rounded-2xl glass flex items-center justify-center mx-auto mb-8">
              <Plane className="w-10 h-10 text-gold" strokeWidth={1.5} />
            </div>

            <h1 className="text-5xl font-heading font-extrabold text-white mb-4">
              Sky<span className="text-gold">Mind</span> AI
            </h1>
            <p className="text-white/60 text-lg max-w-md leading-relaxed">
              Join the next generation of airline intelligence.
              Your journey to smarter operations starts here.
            </p>

            {/* Steps */}
            <div className="mt-16 space-y-4 text-left max-w-xs mx-auto">
              {[
                'Create your account',
                'Select your role',
                'Access the platform',
              ].map((step, i) => (
                <motion.div
                  key={step}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6 + i * 0.15 }}
                  className="flex items-center gap-3"
                >
                  <div className="w-8 h-8 rounded-full glass flex items-center justify-center text-gold text-sm font-bold">
                    {i + 1}
                  </div>
                  <span className="text-white/70 text-sm">{step}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* ── Right Panel: Form ── */}
      <div className="flex-1 flex items-center justify-center bg-midnight p-6 sm:p-8 relative overflow-y-auto">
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
              <h2 className="text-2xl font-heading font-bold text-white mb-2">Create Account</h2>
              <p className="text-muted text-sm">Start your SkyMind AI experience</p>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-lg border border-danger/30 bg-danger/10 text-[#ef4444] text-xs font-medium text-center">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Full Name */}
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Full name"
                  className="input-field"
                  required
                />
              </div>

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
              <div>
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

                {/* Strength indicator */}
                {password.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="mt-2 space-y-1.5"
                  >
                    <div className="flex gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <div
                          key={i}
                          className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
                            i < strength.score ? strength.color : 'bg-white/10'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-xs text-muted">
                      Password strength:{' '}
                      <span
                        className={`font-semibold ${
                          strength.label === 'Weak'
                            ? 'text-danger'
                            : strength.label === 'Fair'
                              ? 'text-warning'
                              : strength.label === 'Good'
                                ? 'text-blue-400'
                                : 'text-success'
                        }`}
                      >
                        {strength.label}
                      </span>
                    </p>
                  </motion.div>
                )}
              </div>

              {/* Confirm Password */}
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm password"
                  className={`input-field pr-11 ${
                    passwordsMatch
                      ? 'border-success/40'
                      : passwordsMismatch
                        ? 'border-danger/40'
                        : ''
                  }`}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-white transition-colors"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>

                {/* Match indicator */}
                {confirmPassword.length > 0 && (
                  <div className="absolute right-10 top-1/2 -translate-y-1/2">
                    {passwordsMatch ? (
                      <CheckCircle2 className="w-4 h-4 text-success" />
                    ) : (
                      <XCircle className="w-4 h-4 text-danger" />
                    )}
                  </div>
                )}
              </div>

              {/* Role selector */}
              <div className="relative">
                <Shield className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted z-10" />
                <button
                  type="button"
                  onClick={() => setRoleOpen(!roleOpen)}
                  className="input-field text-left flex items-center justify-between cursor-pointer"
                >
                  <span className={role ? 'text-white' : 'text-[#64748b]'}>
                    {role || 'Select your role'}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-muted transition-transform duration-200 ${
                      roleOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {roleOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -8, scale: 0.96 }}
                      transition={{ duration: 0.2 }}
                      className="absolute left-0 right-0 top-full mt-1 glass-dark rounded-xl p-1.5 z-50"
                    >
                      {roles.map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => {
                            setRole(r);
                            setRoleOpen(false);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                            role === r
                              ? 'bg-burgundy/20 text-burgundy-light font-medium'
                              : 'text-white/80 hover:bg-white/5'
                          }`}
                        >
                          {r}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Terms */}
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreedTerms}
                  onChange={(e) => setAgreedTerms(e.target.checked)}
                  className="w-4 h-4 mt-0.5 rounded border-white/20 bg-white/5 text-burgundy focus:ring-burgundy/50 cursor-pointer accent-burgundy"
                  required
                />
                <span className="text-muted text-sm leading-snug">
                  I agree to the{' '}
                  <Link href="/terms" target="_blank" className="text-gold hover:text-gold-light transition-colors font-medium">
                    Terms of Service
                  </Link>{' '}
                  and{' '}
                  <Link href="/privacy" target="_blank" className="text-gold hover:text-gold-light transition-colors font-medium">
                    Privacy Policy
                  </Link>
                </span>
              </label>

              {/* Submit */}
              <button
                type="submit"
                disabled={isLoading || !agreedTerms || passwordsMismatch}
                className="btn-primary w-full flex items-center justify-center gap-2 py-3 text-base disabled:opacity-60 mt-2"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <UserPlus className="w-4 h-4" />
                    Create Account
                  </>
                )}
              </button>
            </form>

            {/* Sign in link */}
            <p className="text-center text-sm text-muted mt-6">
              Already have an account?{' '}
              <Link href="/login" className="text-gold hover:text-gold-light transition-colors font-semibold">
                Sign In
              </Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
