'use client';

import Link from 'next/link';
import { Plane, ArrowLeft, ShieldCheck, Lock, Eye, Database, Server, CheckCircle2 } from 'lucide-react';
import { useTenantStore } from '@/store/tenantStore';

export default function PrivacyPolicyPage() {
  const { currentTenant } = useTenantStore();

  return (
    <div className="min-h-screen bg-[#0a0f1d] text-white relative overflow-hidden select-none">
      {/* Background Glow Halos */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-burgundy/15 rounded-full blur-[140px] pointer-events-none z-0" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-[400px] h-[400px] bg-gold/10 rounded-full blur-[120px] pointer-events-none z-0" />

      {/* Header */}
      <header className="relative z-10 border-b border-white/5 bg-black/40 backdrop-blur-md sticky top-0">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center glow-sm shadow-[0_0_15px_rgba(141,27,61,0.3)]">
                <Plane className="w-5 h-5 text-gold" strokeWidth={1.8} />
              </div>
              <span className="font-heading font-extrabold text-xl text-white tracking-wide">
                AeroIntel <span className="text-gold">AI</span>
              </span>
            </Link>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-white/80 hover:text-gold transition-colors px-4 py-2 rounded-xl glass border border-white/5"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Platform
          </Link>
        </div>
      </header>

      {/* Hero Header */}
      <section className="relative z-10 max-w-4xl mx-auto px-6 pt-16 pb-10 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-xs text-emerald-400 font-medium mb-6">
          <ShieldCheck className="w-4 h-4" /> Data Protection & Security Standard
        </div>
        <h1 className="text-4xl sm:text-5xl font-heading font-extrabold tracking-tight mb-4">
          Privacy <span className="text-gradient">Policy</span>
        </h1>
        <p className="text-muted text-base max-w-2xl mx-auto">
          Learn how AeroIntel AI Cloud protects sensitive flight operations data, passenger records, crew rosters, and airframe telemetry across multi-tenant deployments.
        </p>
        <span className="text-xs text-muted/60 block mt-4">Last Updated: July 2026 • Compliant with IATA & GDPR Standards</span>
      </section>

      {/* Content Body */}
      <main className="relative z-10 max-w-4xl mx-auto px-6 pb-24 space-y-8">
        {/* Section 1 */}
        <div className="glass rounded-2xl p-8 border border-white/5 bg-black/40 space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-white/5">
            <Eye className="w-5 h-5 text-gold" />
            <h2 className="text-xl font-heading font-bold text-white">1. Data Collection & Processing Scope</h2>
          </div>
          <p className="text-sm text-white/80 leading-relaxed">
            AeroIntel AI processes operational datasets required for flight scheduling, predictive delay management, passenger churn risk calculation, and airframe RUL estimation. Collected categories include:
          </p>
          <ul className="space-y-2 text-xs text-white/70">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
              <span><strong>Flight & Route Telemetry:</strong> Flight numbers, scheduled/actual departure times, gate assignments, and delay reason logs.</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
              <span><strong>Passenger 360° Data:</strong> Anonymized travel frequency, loyalty tier indicators, seat preferences, and CSAT review sentiment.</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
              <span><strong>Fleet Sensor Streams:</strong> Engine EGT temperatures, N1 fan vibration, cabin pressure PSI, and remaining useful life (RUL) metrics.</span>
            </li>
          </ul>
        </div>

        {/* Section 2 */}
        <div className="glass rounded-2xl p-8 border border-white/5 bg-black/40 space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-white/5">
            <Lock className="w-5 h-5 text-gold" />
            <h2 className="text-xl font-heading font-bold text-white">2. Multi-Tenant Encryption & Storage</h2>
          </div>
          <p className="text-sm text-white/80 leading-relaxed">
            All database collections stored in MongoDB Atlas are encrypted at rest using AES-256 and in transit using TLS 1.3. Tenant data is isolated at the database collection query level via strict tenant tokens (`tenant_id`), ensuring zero cross-tenant leakage between airline workspaces.
          </p>
        </div>

        {/* Section 3 */}
        <div className="glass rounded-2xl p-8 border border-white/5 bg-black/40 space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-white/5">
            <Server className="w-5 h-5 text-gold" />
            <h2 className="text-xl font-heading font-bold text-white">3. Artificial Intelligence & Machine Learning Privacy</h2>
          </div>
          <p className="text-sm text-white/80 leading-relaxed">
            Machine learning models (XGBoost delay predictors, Neural Net demand forecasters, SHAP explainers) are trained exclusively on customer-approved operational data. AeroIntel AI does not sell, export, or train global models on proprietary carrier route profitability data.
          </p>
        </div>

        {/* Section 4 */}
        <div className="glass rounded-2xl p-8 border border-white/5 bg-black/40 space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-white/5">
            <Database className="w-5 h-5 text-gold" />
            <h2 className="text-xl font-heading font-bold text-white">4. Data Retention & Right to Erasure</h2>
          </div>
          <p className="text-sm text-white/80 leading-relaxed">
            Enterprise tenant administrators retain full control to purge, archive, or export operational records via the Data Engineering Studio. System audit logs are retained for 90 days for security auditing compliance.
          </p>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 bg-black/60 text-center text-xs text-muted">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span>© 2026 AeroIntel AI Cloud. All rights reserved.</span>
          <div className="flex items-center gap-6">
            <Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
            <Link href="/privacy" className="text-gold hover:underline font-semibold">Privacy Policy</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
