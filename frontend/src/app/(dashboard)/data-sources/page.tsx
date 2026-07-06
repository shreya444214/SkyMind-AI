'use client';

import React, { useState, useEffect } from 'react';
import { useTenantStore } from '@/store/tenantStore';
import {
  Database,
  Radio,
  Cloud,
  Globe,
  RefreshCw,
  Zap,
  Activity,
  CheckCircle2,
  Clock,
  Layers,
  ArrowRight,
  ShieldCheck,
  Cpu,
  FileCode,
  DollarSign,
  Calendar,
  Newspaper,
  Compass,
  Play,
} from 'lucide-react';
import { motion } from 'framer-motion';

export default function DataSourcesPage() {
  const { currentTenant } = useTenantStore();

  const [etlRunning, setEtlRunning] = useState(false);
  const [lastEtlRun, setLastEtlRun] = useState('2 mins ago');
  const [totalIngestedRows, setTotalIngestedRows] = useState(148920);

  const apiIntegrations = [
    {
      name: 'OpenSky Network API',
      category: 'Live ADS-B Aircraft Tracking',
      status: 'ONLINE',
      type: 'Live External API',
      frequency: 'Every 5 Seconds',
      fields: 'ICAO24 Transponder, Callsign, Lat, Lon, Barometric Altitude, Velocity, Heading',
      icon: Radio,
      color: 'text-amber-400 border-amber-400/30 bg-amber-400/10',
    },
    {
      name: 'AviationStack & AeroDataBox API',
      category: 'Flight Status & Schedule Engine',
      status: 'ONLINE',
      type: 'Live External API',
      frequency: 'Every 5 Minutes',
      fields: 'Flight Schedules, Real-time Delays, Arrival/Departure Gates, Terminal Codes',
      icon: Activity,
      color: 'text-blue-400 border-blue-400/30 bg-blue-400/10',
    },
    {
      name: 'OpenWeather & Open-Meteo API',
      category: 'Aviation Weather METAR Feed',
      status: 'ONLINE',
      type: 'Live External API',
      frequency: 'Every 5 Minutes',
      fields: 'Temperature C, Wind Vectors (kt), Visibility (km), Rain/Storm METAR, Safety Index',
      icon: Cloud,
      color: 'text-emerald-400 border-emerald-400/30 bg-emerald-400/10',
    },
    {
      name: 'OurAirports & OpenFlights DB',
      category: 'Global Airport & Route Registry',
      status: 'LOADED',
      type: 'Global Database',
      frequency: 'Static Sync',
      fields: '40,000+ Global Airports, ICAO/IATA Codes, Runway Lengths, Coordinates, Time Zones',
      icon: Compass,
      color: 'text-purple-400 border-purple-400/30 bg-purple-400/10',
    },
    {
      name: 'TimeZoneDB & Currency APIs',
      category: 'Geo-Temporal & FX Engine',
      status: 'ONLINE',
      type: 'Live Financial/Geo API',
      frequency: 'Hourly',
      fields: 'Timezone Offsets (UTC+5:30), Daylight Savings, Live Currency Conversion',
      icon: DollarSign,
      color: 'text-gold border-gold/30 bg-gold/10',
    },
    {
      name: 'Holiday & NewsAPIs',
      category: 'Contextual Surge Predictors',
      status: 'ONLINE',
      type: 'News & Calendar Feed',
      frequency: 'Daily',
      fields: 'Global National Holidays, Peak Travel Seasonality, Aviation Industry News Headings',
      icon: Newspaper,
      color: 'text-rose-400 border-rose-400/30 bg-rose-400/10',
    },
  ];

  const simulatedEnterpriseSystems = [
    { name: 'Passenger Booking Engine', description: 'Simulates flight reservations, ticket fare pricing, seat maps, and passenger manifests.', metric: '300+ Active Bookings' },
    { name: 'Crew Management & Duty Roster', description: 'Generates pilot and cabin crew rosters, checking monthly duty hour limits (100h max).', metric: '100+ Crew Members' },
    { name: 'Aircraft Maintenance & Telemetry Sensors', description: 'Simulates powerplant EGT temperatures, cabin pressure PSI, and engine vibration.', metric: '50+ Airframes Monitored' },
    { name: 'Loyalty & Privilege Program', description: 'Tracks passenger tier statuses (Bronze, Silver, Gold, Platinum) and accumulated miles.', metric: '200+ Member Profiles' },
  ];

  const handleRunEtl = () => {
    setEtlRunning(true);
    setTimeout(() => {
      setEtlRunning(false);
      setLastEtlRun('Just now');
      setTotalIngestedRows((prev) => prev + 1420);
    }, 1500);
  };

  return (
    <div className="space-y-8">
      {/* Banner */}
      <div className="glass rounded-2xl p-6 bg-gradient-to-r from-midnight via-surface-light to-midnight border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full bg-gold/20 text-gold text-xs font-semibold uppercase tracking-wider flex items-center gap-1">
              <Database className="w-3.5 h-3.5" /> AeroIntel Data Ingestion Pipeline
            </span>
            <span className="text-xs text-success flex items-center gap-1 font-medium">
              <span className="w-2 h-2 rounded-full bg-success animate-pulse" /> MongoDB Atlas Continuous Sync
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-heading font-extrabold text-white flex items-center gap-2">
            <span>Live Data Sources & Background ETL Scheduler</span>
          </h1>
          <p className="text-muted text-sm mt-1">
            Integrating 11 live external APIs & simulated enterprise systems to continuously power AI delay predictions for {currentTenant.flag} {currentTenant.name} ({currentTenant.code}).
          </p>
        </div>

        <button
          onClick={handleRunEtl}
          disabled={etlRunning}
          className="btn-primary flex items-center gap-2 text-xs py-2.5 px-4 cursor-pointer"
        >
          <Play className={`w-3.5 h-3.5 ${etlRunning ? 'animate-spin' : ''}`} />
          {etlRunning ? 'Executing 5-Min ETL Pipeline...' : 'Run ETL Scheduler Now'}
        </button>
      </div>

      {/* Background ETL Pipeline Flow */}
      <div className="glass rounded-2xl p-6 border border-white/10 bg-midnight/90 space-y-4">
        <div className="flex items-center justify-between border-b border-white/5 pb-3">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-gold" />
            <h3 className="font-heading font-bold text-lg text-white">
              Automated 5-Minute Ingestion & AI Pipeline Architecture
            </h3>
          </div>
          <span className="text-xs font-mono text-slate-400">
            Last Sync: <strong className="text-gold">{lastEtlRun}</strong> • Ingested: <strong className="text-emerald-400">{totalIngestedRows.toLocaleString()} Rows</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 text-xs text-center">
          <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-1">
            <Radio className="w-5 h-5 text-amber-400 mx-auto" />
            <span className="font-bold text-white block">1. OpenSky & OpenWeather</span>
            <span className="text-[10px] text-slate-400">Live ADS-B & METAR Feeds</span>
          </div>

          <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-1">
            <RefreshCw className="w-5 h-5 text-blue-400 mx-auto" />
            <span className="font-bold text-white block">2. Python Async Scheduler</span>
            <span className="text-[10px] text-slate-400">Normalizes & Cleans Payload</span>
          </div>

          <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-1">
            <Database className="w-5 h-5 text-emerald-400 mx-auto" />
            <span className="font-bold text-white block">3. MongoDB Atlas DB</span>
            <span className="text-[10px] text-slate-400">Persists Tenant Isolation</span>
          </div>

          <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-1">
            <Cpu className="w-5 h-5 text-purple-400 mx-auto" />
            <span className="font-bold text-white block">4. AI Prediction Engine</span>
            <span className="text-[10px] text-slate-400">SageMaker XGBoost & SHAP</span>
          </div>

          <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-1">
            <Activity className="w-5 h-5 text-gold mx-auto" />
            <span className="font-bold text-white block">5. Multi-Tenant Dashboard</span>
            <span className="text-[10px] text-slate-400">Live Telemetry & Radar Sync</span>
          </div>
        </div>
      </div>

      {/* External Live API Matrix */}
      <div className="space-y-4">
        <h3 className="font-heading font-bold text-xl text-white">External Live API Integrations</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {apiIntegrations.map((api) => {
            const Icon = api.icon;
            return (
              <div key={api.name} className="glass rounded-2xl p-6 border border-white/10 bg-surface/40 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className={`p-3 rounded-xl border ${api.color}`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-emerald-400/10 text-emerald-400 border border-emerald-400/30">
                      ✅ {api.status}
                    </span>
                  </div>

                  <span className="text-[10px] font-bold uppercase tracking-wider text-gold block">{api.category}</span>
                  <h4 className="font-heading font-extrabold text-lg text-white">{api.name}</h4>
                  <span className="text-[10px] font-mono text-slate-400 block mt-1">Sync: {api.frequency} • {api.type}</span>

                  <p className="text-xs text-slate-300 mt-3 leading-relaxed bg-black/40 p-2.5 rounded-xl border border-white/5">
                    {api.fields}
                  </p>
                </div>

                <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[10px] text-slate-400">
                  <span>Enriching: {currentTenant.name}</span>
                  <span className="font-mono text-gold">JSON / REST</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Simulated Enterprise Operations Systems */}
      <div className="glass rounded-2xl p-6 border border-white/10 bg-midnight/80 space-y-4">
        <div className="flex items-center justify-between border-b border-white/5 pb-3">
          <div>
            <h3 className="font-heading font-bold text-lg text-white">Simulated Enterprise Commercial Systems</h3>
            <p className="text-xs text-muted">Airlines keep commercial booking and crew data private; AeroIntel simulates these systems for commercial demonstrations.</p>
          </div>
          <span className="text-xs font-bold text-gold bg-gold/10 px-3 py-1 rounded-full border border-gold/30">Commercial Demo Mode</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {simulatedEnterpriseSystems.map((sys) => (
            <div key={sys.name} className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2">
              <span className="font-bold text-white text-sm block">{sys.name}</span>
              <p className="text-xs text-slate-400 leading-normal">{sys.description}</p>
              <span className="text-xs font-mono font-bold text-emerald-400 block pt-1">{sys.metric}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
