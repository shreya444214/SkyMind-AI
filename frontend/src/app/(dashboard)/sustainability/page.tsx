'use client';

import { useState } from 'react';
import { useTenantStore } from '@/store/tenantStore';
import {
  Leaf,
  Zap,
  TrendingDown,
  Globe,
  Award,
  BarChart3,
  CheckCircle,
} from 'lucide-react';

export default function SustainabilityPage() {
  const { currentTenant } = useTenantStore();

  const [safRatio, setSafRatio] = useState(15);
  const [co2Saved, setCo2Saved] = useState(1420);

  return (
    <div className="space-y-8">
      {/* Banner */}
      <div className="glass rounded-2xl p-6 bg-gradient-to-r from-midnight via-surface-light to-midnight border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-semibold uppercase tracking-wider">
              🌱 Net Zero 2050 Goal
            </span>
            <span className="text-xs text-muted">Multi-Tenant Sustainability</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-heading font-extrabold text-white">
            Sustainability & Carbon Tracker
          </h1>
          <p className="text-muted text-sm mt-1">
            Monitor jet fuel burn, carbon emissions, and calculate Sustainable Aviation Fuel (SAF) blending savings for {currentTenant.name}.
          </p>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass rounded-2xl p-6 border border-white/5 bg-surface/40">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-muted uppercase font-semibold">Total CO₂ Intensity</span>
            <Leaf className="w-5 h-5 text-emerald-400" />
          </div>
          <div className="text-3xl font-heading font-bold text-white mb-1">68.2 g/RPK</div>
          <span className="text-xs text-success font-medium">↓ 6.4% reduction vs 2023 baseline</span>
        </div>

        <div className="glass rounded-2xl p-6 border border-white/5 bg-surface/40">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-muted uppercase font-semibold">SAF Fuel Blend</span>
            <Zap className="w-5 h-5 text-gold" />
          </div>
          <div className="text-3xl font-heading font-bold text-white mb-1">{safRatio}% SAF</div>
          <span className="text-xs text-gold font-medium">Targeting 30% by 2030</span>
        </div>

        <div className="glass rounded-2xl p-6 border border-white/5 bg-surface/40">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-muted uppercase font-semibold">Annual CO₂ Offset</span>
            <Globe className="w-5 h-5 text-blue-400" />
          </div>
          <div className="text-3xl font-heading font-bold text-white mb-1">{(co2Saved * (safRatio / 10)).toFixed(0)} Tonnes</div>
          <span className="text-xs text-emerald-400 font-medium">Verified {currentTenant.name} IATA offsets</span>
        </div>
      </div>

      {/* Interactive SAF Blend Slider */}
      <div className="glass rounded-2xl p-6 border border-white/10 bg-midnight/80 space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-heading font-bold text-white text-base">
            Simulate Sustainable Aviation Fuel (SAF) Blend Ratio for {currentTenant.name}
          </h3>
          <span className="text-xs font-bold text-gold px-3 py-1 rounded-full bg-gold/10 border border-gold/30">
            {safRatio}% SAF Blend
          </span>
        </div>
        <input
          type="range"
          min="5"
          max="50"
          value={safRatio}
          onChange={(e) => setSafRatio(parseInt(e.target.value))}
          className="w-full accent-gold cursor-pointer"
        />
        <div className="flex justify-between text-xs text-slate-400 font-mono">
          <span>5% Mandatory Minimum</span>
          <span>25% IATA Target</span>
          <span>50% Net Zero Peak</span>
        </div>
      </div>
    </div>
  );
}
