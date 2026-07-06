'use client';

import { useState } from 'react';
import { useTenantStore } from '@/store/tenantStore';
import {
  Activity,
  Plane,
  Users,
  AlertTriangle,
  Zap,
  CheckCircle,
  Wind,
  Layers,
  ShieldAlert,
  Radio,
  Clock,
  Server,
} from 'lucide-react';

export default function DigitalTwinPage() {
  const { currentTenant } = useTenantStore();

  const activeGates = [
    { gate: 'A1', flight: `${currentTenant.code}101`, destination: 'LHR', status: 'Boarding', load: '92%' },
    { gate: 'A4', flight: `${currentTenant.code}702`, destination: 'JFK', status: 'De-boarding', load: '96%' },
    { gate: 'B2', flight: `${currentTenant.code}305`, destination: 'CDG', status: 'On-Stand', load: '88%' },
    { gate: 'B8', flight: `${currentTenant.code}882`, destination: 'SIN', status: 'Pushback', load: '94%' },
    { gate: 'C3', flight: `${currentTenant.code}441`, destination: 'DEL', status: 'Final Call', load: '99%' },
    { gate: 'C10', flight: `${currentTenant.code}900`, destination: 'SYD', status: 'Pre-flight', load: '85%' },
  ];

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="glass rounded-2xl p-6 bg-gradient-to-r from-midnight via-surface-light to-midnight border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full bg-gold/20 text-gold text-xs font-semibold uppercase tracking-wider">
              {currentTenant.flag} {currentTenant.name} Virtual Twin
            </span>
            <span className="flex items-center gap-1 text-xs text-success font-medium">
              <span className="w-2 h-2 rounded-full bg-success animate-pulse" /> Live Telemetry Sync
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-heading font-extrabold text-white">
            Digital Twin Operations Hub
          </h1>
          <p className="text-muted text-sm mt-1">
            Virtual replica of {currentTenant.name} ({currentTenant.hub} Hub) operations, gate occupancy, and airspace risks.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="glass px-4 py-2 rounded-xl text-center border border-white/5">
            <span className="text-[10px] text-muted uppercase font-semibold block">Hub Congestion</span>
            <span className="text-sm font-heading font-bold text-warning">Medium (64%)</span>
          </div>
          <div className="glass px-4 py-2 rounded-xl text-center border border-white/5">
            <span className="text-[10px] text-muted uppercase font-semibold block">Active Airframes</span>
            <span className="text-sm font-heading font-bold text-white">42 / 48</span>
          </div>
        </div>
      </div>

      {/* Grid Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="glass rounded-2xl p-5 border border-white/5 bg-surface/50">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-muted font-semibold uppercase tracking-wider">Active Airspace</span>
            <Plane className="w-5 h-5 text-gold" />
          </div>
          <div className="text-3xl font-heading font-bold text-white mb-1">128</div>
          <p className="text-xs text-success font-medium">↑ 12 flights in climb phase</p>
        </div>

        <div className="glass rounded-2xl p-5 border border-white/5 bg-surface/50">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-muted font-semibold uppercase tracking-wider">Gate Utilization</span>
            <Layers className="w-5 h-5 text-gold" />
          </div>
          <div className="text-3xl font-heading font-bold text-white mb-1">87.4%</div>
          <p className="text-xs text-warning font-medium">32 / 38 concourse gates occupied</p>
        </div>

        <div className="glass rounded-2xl p-5 border border-white/5 bg-surface/50">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-muted font-semibold uppercase tracking-wider">Sustainability Index</span>
            <Zap className="w-5 h-5 text-gold" />
          </div>
          <div className="text-3xl font-heading font-bold text-white mb-1">94.1</div>
          <p className="text-xs text-success font-medium">-4.2% CO₂ intensity vs target</p>
        </div>

        <div className="glass rounded-2xl p-5 border border-white/5 bg-surface/50">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-muted font-semibold uppercase tracking-wider">Operational Risk Score</span>
            <ShieldAlert className="w-5 h-5 text-gold" />
          </div>
          <div className="text-3xl font-heading font-bold text-white mb-1">Low (14)</div>
          <p className="text-xs text-muted">Normal atmospheric stability</p>
        </div>
      </div>

      {/* Main Twin Displays */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Gate Occupancy Matrix */}
        <div className="lg:col-span-2 glass rounded-2xl p-6 border border-white/5 bg-surface/40">
          <div className="flex items-center justify-between mb-6 pb-3 border-b border-white/5">
            <div>
              <h3 className="font-heading font-bold text-lg text-white">Hub Terminal Gate Occupancy Matrix</h3>
              <p className="text-xs text-muted">Real-time status of concourse loading stands at {currentTenant.hubName}</p>
            </div>
            <span className="text-xs font-semibold text-gold bg-gold/10 px-3 py-1 rounded-full border border-gold/30">
              Concourse A, B & C
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {activeGates.map((g) => (
              <div key={g.gate} className="p-4 rounded-xl bg-black/40 border border-white/5 hover:border-gold/30 transition-all">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="w-8 h-8 rounded-lg bg-burgundy/30 border border-burgundy/50 text-gold font-bold text-xs flex items-center justify-center font-heading">
                      {g.gate}
                    </span>
                    <div>
                      <h4 className="text-sm font-bold text-white font-heading">{g.flight} → {g.destination}</h4>
                      <span className="text-[10px] text-muted">Seat Load Factor: {g.load}</span>
                    </div>
                  </div>
                  <span className={`text-[10px] px-2.5 py-1 rounded-full font-semibold border ${
                    g.status === 'Boarding' ? 'bg-success/20 text-success border-success/40 animate-pulse' :
                    g.status === 'Final Call' ? 'bg-warning/20 text-warning border-warning/40' :
                    'bg-white/10 text-white/80 border-white/10'
                  }`}>
                    {g.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Operational Telemetry Stream */}
        <div className="glass rounded-2xl p-6 border border-white/5 bg-surface/40 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/5">
              <h3 className="font-heading font-bold text-base text-white">Live AI Digital Stream</h3>
              <Radio className="w-4 h-4 text-gold animate-pulse" />
            </div>

            <div className="space-y-4 text-xs">
              <div className="p-3 rounded-xl bg-black/50 border border-white/5">
                <div className="flex items-center justify-between text-gold font-semibold mb-1">
                  <span>[Twin Engine #1]</span>
                  <span>16:49:12 UTC</span>
                </div>
                <p className="text-white/80">Flight {currentTenant.code}101 reached CRZ FL370. Optimal wind vector saved 140kg fuel.</p>
              </div>

              <div className="p-3 rounded-xl bg-black/50 border border-white/5">
                <div className="flex items-center justify-between text-warning font-semibold mb-1">
                  <span>[Slot Telemetry]</span>
                  <span>16:48:02 UTC</span>
                </div>
                <p className="text-white/80">Gate B2 deboarding complete. Turnaround buffer increased by +8 mins.</p>
              </div>

              <div className="p-3 rounded-xl bg-black/50 border border-white/5">
                <div className="flex items-center justify-between text-success font-semibold mb-1">
                  <span>[Baggage Node]</span>
                  <span>16:45:30 UTC</span>
                </div>
                <p className="text-white/80">RFID scanners logged 342 bags transferred to Stand C3 with zero misconnects.</p>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-white/5 text-center">
            <span className="text-[10px] text-muted">Digital Twin Model v3.4 • Refreshes every 2000ms</span>
          </div>
        </div>
      </div>
    </div>
  );
}
