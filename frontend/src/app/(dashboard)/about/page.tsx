'use client';

import { useTenantStore } from '@/store/tenantStore';
import {
  Layers,
  Server,
  Database,
  Brain,
  Shield,
  ExternalLink,
  Code,
  CheckCircle2,
  Terminal,
  Cpu,
  Globe,
  Award,
} from 'lucide-react';

export default function AboutAeroIntelPage() {
  const { currentTenant } = useTenantStore();

  return (
    <div className="space-y-8">
      {/* Banner */}
      <div className="glass rounded-2xl p-6 bg-gradient-to-r from-midnight via-surface-light to-midnight border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full bg-gold/20 text-gold text-xs font-semibold uppercase tracking-wider">
              🏆 Hidden Recruiter Showcase
            </span>
            <span className="text-xs text-muted">AeroIntel AI Cloud Technical Architecture</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-heading font-extrabold text-white">
            About AeroIntel AI Cloud
          </h1>
          <p className="text-muted text-sm mt-1">
            Enterprise multi-tenant operations platform built with Next.js 14 App Router, FastAPI async microservices, and MongoDB Atlas.
          </p>
        </div>

        <a
          href="http://127.0.0.1:8000/docs"
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2"
        >
          <ExternalLink className="w-4 h-4" />
          Interactive FastAPI Swagger Docs
        </a>
      </div>

      {/* Architecture Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass rounded-2xl p-6 border border-white/5 bg-surface/40">
          <div className="flex items-center gap-3 mb-3">
            <Server className="w-6 h-6 text-emerald-400" />
            <h3 className="font-heading font-bold text-base text-white">Multi-Tenant SaaS Backend</h3>
          </div>
          <p className="text-xs text-muted leading-relaxed">
            Asynchronous Python FastAPI backend supporting multi-tenant isolation (`tenant_id`), RBAC permissions, JWT auth, and rate-limiting.
          </p>
        </div>

        <div className="glass rounded-2xl p-6 border border-white/5 bg-surface/40">
          <div className="flex items-center gap-3 mb-3">
            <Database className="w-6 h-6 text-amber-400" />
            <h3 className="font-heading font-bold text-base text-white">MongoDB Data Lake</h3>
          </div>
          <p className="text-xs text-muted leading-relaxed">
            Schema-flexible Motor driver indexing collections for Flights, Passengers, Crew, Fleet, Baggage, Feedback, and ETL import logs.
          </p>
        </div>

        <div className="glass rounded-2xl p-6 border border-white/5 bg-surface/40">
          <div className="flex items-center gap-3 mb-3">
            <Brain className="w-6 h-6 text-purple-400" />
            <h3 className="font-heading font-bold text-base text-white">Explainable AI & ML Pipeline</h3>
          </div>
          <p className="text-xs text-muted leading-relaxed">
            Scikit-learn XGBoost delay predictors, RUL maintenance models, and SHAP feature attribution overlays.
          </p>
        </div>
      </div>

      {/* Demo Credentials Card for Recruiters */}
      <div className="glass rounded-2xl p-6 border border-gold/40 bg-black/50">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/5">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-gold" />
            <h3 className="font-heading font-bold text-lg text-white">Demo Credentials & Role Matrix</h3>
          </div>
          <span className="text-xs text-gold font-bold">Password for all: demo123</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          {[
            { role: 'Admin', email: 'admin@skymind.ai' },
            { role: 'Ops Manager', email: 'ops@skymind.ai' },
            { role: 'Data Analyst', email: 'analyst@skymind.ai' },
            { role: 'Maintenance', email: 'maint@skymind.ai' },
            { role: 'Customer Support', email: 'support@skymind.ai' },
            { role: 'Passenger', email: 'passenger@skymind.ai' },
          ].map((creds) => (
            <div key={creds.role} className="p-3 rounded-xl bg-white/5 border border-white/5 text-center">
              <span className="text-[10px] text-gold font-bold uppercase block">{creds.role}</span>
              <span className="text-xs text-white/80 font-mono block mt-1 truncate">{creds.email}</span>
            </div>
          ))}
        </div>
      </div>
      {/* Active Workspace Status */}
      <div className="glass rounded-2xl p-4 border border-gold/30 bg-gold/10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Globe className="w-5 h-5 text-gold" />
          <span className="text-sm font-heading font-bold text-white">
            Active Multi-Tenant Context: {currentTenant.flag} {currentTenant.name} ({currentTenant.code} / {currentTenant.icaoCode || currentTenant.code})
          </span>
        </div>
        <span className="text-xs font-mono text-gold px-2.5 py-1 rounded bg-black/40 border border-gold/30 font-bold">
          Hub: {currentTenant.hub} • {currentTenant.timezoneOffset}
        </span>
      </div>
    </div>
  );
}
