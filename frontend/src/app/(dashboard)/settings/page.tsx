'use client';

import React, { useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useTenantStore, airlineTenants } from '@/store/tenantStore';
import {
  Settings,
  User,
  Shield,
  Key,
  Bell,
  Globe,
  Palette,
  CheckCircle2,
  Save,
  Lock,
  Cloud,
  Database,
  Radio,
  Sliders,
  Check,
} from 'lucide-react';
import { motion } from 'framer-motion';

export default function SettingsPage() {
  const { user, login } = useAuthStore();
  const { currentTenant, switchTenant } = useTenantStore();

  const [fullName, setFullName] = useState(user?.full_name || 'Operations Chief Admin');
  const [email, setEmail] = useState(user?.email || 'admin@skymind.ai');
  const [role] = useState(user?.role || 'admin');

  // Preferences
  const [units, setUnits] = useState('aviation'); // aviation (kts/nm) vs metric
  const [timezoneFormat, setTimezoneFormat] = useState('local');
  const [alertSensitivity, setAlertSensitivity] = useState('medium');
  const [openSkyKey, setOpenSkyKey] = useState('openskymember_v4_prod');
  const [openWeatherKey, setOpenWeatherKey] = useState('owm_live_7728109283');
  const [awsEndpoint, setAwsEndpoint] = useState('https://api.aerointel.ai');
  const [mongoUri, setMongoUri] = useState('mongodb+srv://skymind-cluster.mongodb.net/skymind');
  const [isSaved, setIsSaved] = useState(false);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    if (user) {
      login('demo-access-token-skymind-2026', 'demo-refresh-token', {
        ...user,
        full_name: fullName,
        email: email,
      });
    }
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2500);
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Page Header */}
      <div className="glass rounded-2xl p-6 bg-gradient-to-r from-midnight via-surface-light to-midnight border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full bg-gold/20 text-gold text-xs font-semibold uppercase tracking-wider flex items-center gap-1">
              <Settings className="w-3.5 h-3.5" /> Platform Configuration
            </span>
            <span className="text-xs text-muted">Multi-Tenant Governance</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-heading font-extrabold text-white">
            System & Tenant Settings
          </h1>
          <p className="text-muted text-sm mt-1">
            Manage your user profile, active airline tenant ({currentTenant.name}), API integration keys, and alert thresholds.
          </p>
        </div>

        <button
          onClick={handleSaveSettings}
          className="btn-primary flex items-center gap-2 text-xs py-2.5 px-5 font-bold cursor-pointer"
        >
          {isSaved ? <Check className="w-4 h-4 text-emerald-400" /> : <Save className="w-4 h-4" />}
          {isSaved ? 'Changes Saved!' : 'Save Preferences'}
        </button>
      </div>

      <form onSubmit={handleSaveSettings} className="space-y-6">
        {/* Active Airline Tenant Governance */}
        <div className="glass rounded-2xl p-6 border border-gold/30 bg-midnight/80 space-y-4">
          <div className="flex items-center justify-between border-b border-white/5 pb-3">
            <div className="flex items-center gap-2">
              <Globe className="w-5 h-5 text-gold" />
              <h3 className="font-heading font-bold text-lg text-white">Active Airline Tenant Workspace</h3>
            </div>
            <span className="text-xs font-mono text-gold font-bold px-2.5 py-1 rounded bg-black/40 border border-gold/30">
              Active: {currentTenant.flag} {currentTenant.name} ({currentTenant.code})
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {Object.values(airlineTenants).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => switchTenant(t.id)}
                className={`p-3 rounded-xl border text-left flex flex-col justify-between transition-all cursor-pointer ${
                  currentTenant.id === t.id
                    ? 'bg-gold/20 border-gold text-white font-bold ring-2 ring-gold/40'
                    : 'bg-white/5 border-white/10 hover:border-gold/40 text-slate-300'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-lg">{t.flag}</span>
                  <span className="text-[10px] font-mono text-gold font-bold">{t.code}</span>
                </div>
                <div>
                  <span className="text-xs font-bold block truncate">{t.name}</span>
                  <span className="text-[10px] text-slate-400 block">{t.hub} Hub • {t.timezoneOffset}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Two Column Section: User Profile & Display Preferences */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* User Profile & Account */}
          <div className="glass rounded-2xl p-6 border border-white/10 bg-surface/40 space-y-4">
            <div className="flex items-center gap-2 border-b border-white/5 pb-3">
              <User className="w-5 h-5 text-amber-400" />
              <h3 className="font-heading font-bold text-base text-white">User Profile & RBAC Role</h3>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-300 font-bold block mb-1">Full Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-gold"
                />
              </div>

              <div>
                <label className="text-slate-300 font-bold block mb-1">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-gold"
                />
              </div>

              <div>
                <label className="text-slate-300 font-bold block mb-1">Assigned Role</label>
                <input
                  type="text"
                  disabled
                  value={`${role.toUpperCase()} (Full Operational Authority)`}
                  className="w-full bg-slate-950 border border-white/5 rounded-xl py-2 px-3 text-gold font-mono cursor-not-allowed"
                />
              </div>
            </div>
          </div>

          {/* Measurement Units & Alert Sensitivity */}
          <div className="glass rounded-2xl p-6 border border-white/10 bg-surface/40 space-y-4">
            <div className="flex items-center gap-2 border-b border-white/5 pb-3">
              <Sliders className="w-5 h-5 text-blue-400" />
              <h3 className="font-heading font-bold text-base text-white">Display & Alert Preferences</h3>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-300 font-bold block mb-1">Measurement Unit System</label>
                <select
                  value={units}
                  onChange={(e) => setUnits(e.target.value)}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-gold"
                >
                  <option value="aviation">Aviation Standard (Knots, Feet, Nautical Miles)</option>
                  <option value="metric">Metric System (km/h, Meters, Kilometers)</option>
                  <option value="imperial">Imperial System (mph, Feet, Statute Miles)</option>
                </select>
              </div>

              <div>
                <label className="text-slate-300 font-bold block mb-1">AeroBot Alert Threshold Sensitivity</label>
                <select
                  value={alertSensitivity}
                  onChange={(e) => setAlertSensitivity(e.target.value)}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-gold"
                >
                  <option value="high">High Sensitivity (Trigger alerts for 15+ min delays)</option>
                  <option value="medium">Medium Standard (Trigger alerts for 30+ min delays)</option>
                  <option value="low">Low Sensitivity (Severe disruptions only &gt; 60 mins)</option>
                </select>
              </div>

              <div>
                <label className="text-slate-300 font-bold block mb-1">Timezone Display Format</label>
                <select
                  value={timezoneFormat}
                  onChange={(e) => setTimezoneFormat(e.target.value)}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-gold"
                >
                  <option value="local">Local Airport Timezone (e.g. UTC+5:30 for DEL, UTC+3 for DOH)</option>
                  <option value="utc">Universal Time Coordinated (UTC ZULU Time)</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* API Integration Keys & AWS Endpoint Config */}
        <div className="glass rounded-2xl p-6 border border-white/10 bg-midnight/90 space-y-4">
          <div className="flex items-center justify-between border-b border-white/5 pb-3">
            <div className="flex items-center gap-2">
              <Key className="w-5 h-5 text-emerald-400" />
              <h3 className="font-heading font-bold text-base text-white">Live Data API & AWS Endpoints</h3>
            </div>
            <span className="text-xs font-mono text-emerald-400 font-bold">KMS Encrypted</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="text-slate-300 font-bold block mb-1">OpenSky ADS-B Transponder API Credential</label>
              <input
                type="text"
                value={openSkyKey}
                onChange={(e) => setOpenSkyKey(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl py-2 px-3 text-slate-300 font-mono focus:outline-none focus:border-gold"
              />
            </div>

            <div>
              <label className="text-slate-300 font-bold block mb-1">OpenWeather Aviation METAR API Key</label>
              <input
                type="text"
                value={openWeatherKey}
                onChange={(e) => setOpenWeatherKey(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl py-2 px-3 text-slate-300 font-mono focus:outline-none focus:border-gold"
              />
            </div>

            <div>
              <label className="text-slate-300 font-bold block mb-1">AWS App Runner Production Endpoint</label>
              <input
                type="text"
                value={awsEndpoint}
                onChange={(e) => setAwsEndpoint(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl py-2 px-3 text-slate-300 font-mono focus:outline-none focus:border-gold"
              />
            </div>

            <div>
              <label className="text-slate-300 font-bold block mb-1">MongoDB Atlas Cluster URI</label>
              <input
                type="text"
                value={mongoUri}
                onChange={(e) => setMongoUri(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl py-2 px-3 text-slate-300 font-mono focus:outline-none focus:border-gold"
              />
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
