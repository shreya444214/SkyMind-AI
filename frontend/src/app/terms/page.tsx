'use client';

import Link from 'next/link';
import { Plane, ArrowLeft, Shield, FileText, Lock, Scale, CheckCircle2 } from 'lucide-react';
import { useTenantStore } from '@/store/tenantStore';

export default function TermsOfServicePage() {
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
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-xs text-gold font-medium mb-6">
          <Scale className="w-4 h-4" /> Legal Terms & Agreements
        </div>
        <h1 className="text-4xl sm:text-5xl font-heading font-extrabold tracking-tight mb-4">
          Terms of <span className="text-gradient">Service</span>
        </h1>
        <p className="text-muted text-base max-w-2xl mx-auto">
          Please review the operational terms, software license conditions, and service level agreements governing the use of AeroIntel AI Cloud by {currentTenant.name} and partner carriers.
        </p>
        <span className="text-xs text-muted/60 block mt-4">Last Updated: July 2026 • Version 3.4.0</span>
      </section>

      {/* Content Body */}
      <main className="relative z-10 max-w-4xl mx-auto px-6 pb-24 space-y-8">
        {/* Section 1 */}
        <div className="glass rounded-2xl p-8 border border-white/5 bg-black/40 space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-white/5">
            <FileText className="w-5 h-5 text-gold" />
            <h2 className="text-xl font-heading font-bold text-white">1. Acceptance of Enterprise Terms</h2>
          </div>
          <p className="text-sm text-white/80 leading-relaxed">
            By accessing or integrating with the AeroIntel AI Cloud platform ("Service"), your enterprise organization, airline carrier, ground services partner, or authorized operator agrees to be bound by these Terms of Service. AeroIntel AI Cloud provides enterprise decision intelligence, flight telemetry analytics, predictive maintenance modeling, and automated crew optimization services.
          </p>
        </div>

        {/* Section 2 */}
        <div className="glass rounded-2xl p-8 border border-white/5 bg-black/40 space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-white/5">
            <Shield className="w-5 h-5 text-gold" />
            <h2 className="text-xl font-heading font-bold text-white">2. Multi-Tenant Authorization & Role Access</h2>
          </div>
          <p className="text-sm text-white/80 leading-relaxed">
            AeroIntel AI operates under strict multi-tenant data isolation protocol (`tenant_id`). Authorized personnel must log in using designated Role-Based Access Control (RBAC) credentials:
          </p>
          <ul className="space-y-2 text-xs text-white/70">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
              <span><strong>Operations Managers:</strong> Authorized for dispatch control, scenario simulation, and slot re-allocation.</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
              <span><strong>Maintenance Engineers:</strong> Granted read/write access to airframe sensor telemetry, engine EGT logs, and RUL forecasts.</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
              <span><strong>Data Analysts:</strong> Access restricted to anonymized ETL data lakes and AutoML model comparisons.</span>
            </li>
          </ul>
        </div>

        {/* Section 3 */}
        <div className="glass rounded-2xl p-8 border border-white/5 bg-black/40 space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-white/5">
            <Lock className="w-5 h-5 text-gold" />
            <h2 className="text-xl font-heading font-bold text-white">3. Data Integrity & Telemetry Usage</h2>
          </div>
          <p className="text-sm text-white/80 leading-relaxed">
            AeroIntel AI processes telemetry data from simulated IoT avionics, METAR airport weather feeds, ADS-B radar, and passenger passenger manifest systems. Users must ensure that imported CSV/Excel data files follow schema validation standards prior to ingestion into the MongoDB production data lake.
          </p>
        </div>

        {/* Section 4 */}
        <div className="glass rounded-2xl p-8 border border-white/5 bg-black/40 space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-white/5">
            <Scale className="w-5 h-5 text-gold" />
            <h2 className="text-xl font-heading font-bold text-white">4. Service Level Agreement (SLA) & Uptime</h2>
          </div>
          <p className="text-sm text-white/80 leading-relaxed">
            AeroIntel AI maintains a target operational uptime of 99.9% for core REST API endpoints and predictive inference services. Scheduled maintenance windows are communicated 48 hours in advance to dispatch command centers.
          </p>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 bg-black/60 text-center text-xs text-muted">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span>© 2026 AeroIntel AI Cloud. All rights reserved.</span>
          <div className="flex items-center gap-6">
            <Link href="/terms" className="text-gold hover:underline font-semibold">Terms of Service</Link>
            <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
