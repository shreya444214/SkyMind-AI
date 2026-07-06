'use client';

import { useState } from 'react';
import { useTenantStore } from '@/store/tenantStore';
import {
  TrendingUp,
  Brain,
  Cpu,
  BarChart3,
  CheckCircle,
  Zap,
  Layers,
  Sparkles,
  Award,
} from 'lucide-react';

export default function ForecastingPage() {
  const { currentTenant } = useTenantStore();

  const [models] = useState([
    { name: 'XGBoost Delay Classifier v4', type: 'Gradient Boosting', accuracy: '94.8%', latency: '12ms', status: 'Active (Production)', features: ['METAR Wind Vector', 'Concourse Slot', 'EGT Temperature'] },
    { name: 'LSTM Passenger Demand Neural Net', type: 'Deep Learning', accuracy: '91.2%', latency: '28ms', status: 'Deployed', features: ['Seasonality', 'GDP Index', 'Competitor Fares'] },
    { name: 'Random Forest RUL Maintenance', type: 'Ensemble Trees', accuracy: '89.6%', latency: '18ms', status: 'Trained', features: ['Engine Cycles', 'Vibration Metric', 'Flight Hours'] },
  ]);

  const shapFeatures = [
    { feature: `${currentTenant.hub} Hub METAR Wind Vector`, weight: 0.42, impact: 'High (+24 mins delay)' },
    { feature: `${currentTenant.hub} Concourse Stand Occupancy`, weight: 0.28, impact: 'Medium (+12 mins delay)' },
    { feature: `${currentTenant.name} Fleet Hydraulic Calibration`, weight: 0.18, impact: 'Low (+5 mins delay)' },
    { feature: 'Boarding Gate Queue Density', weight: 0.12, impact: 'Low (+3 mins delay)' },
  ];

  return (
    <div className="space-y-8">
      {/* Banner */}
      <div className="glass rounded-2xl p-6 bg-gradient-to-r from-midnight via-surface-light to-midnight border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full bg-gold/20 text-gold text-xs font-semibold uppercase tracking-wider">
              🧠 AutoML & SHAP Engine
            </span>
            <span className="text-xs text-muted">Explainable Machine Learning</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-heading font-extrabold text-white">
            Forecasting Center & AutoML Studio
          </h1>
          <p className="text-muted text-sm mt-1">
            Train, compare, and deploy predictive models for {currentTenant.name} operations with full SHAP feature attribution.
          </p>
        </div>
      </div>

      {/* Model Benchmark Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {models.map((m, idx) => (
          <div key={m.name} className={`glass rounded-2xl p-6 border relative overflow-hidden ${idx === 0 ? 'border-gold/50 bg-black/60 shadow-[0_0_20px_rgba(197,168,113,0.15)]' : 'border-white/5 bg-surface/40'}`}>
            {idx === 0 && (
              <div className="absolute top-3 right-3 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-gold bg-gold/10 px-2.5 py-1 rounded-full border border-gold/30">
                <Award className="w-3 h-3" /> Best Model
              </div>
            )}
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-burgundy/20 border border-burgundy/40 flex items-center justify-center text-gold font-bold">
                <Brain className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-heading font-bold text-sm text-white">{m.name}</h3>
                <span className="text-xs text-muted">{m.type}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-4 text-xs">
              <div className="p-2.5 rounded-xl bg-black/40 border border-white/5">
                <span className="text-[10px] text-muted block">Accuracy</span>
                <span className="text-base font-bold text-success font-heading">{m.accuracy}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-black/40 border border-white/5">
                <span className="text-[10px] text-muted block">Inference Latency</span>
                <span className="text-base font-bold text-gold font-heading">{m.latency}</span>
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] text-muted uppercase font-bold tracking-wider">Top Features:</span>
              <div className="flex flex-wrap gap-1">
                {m.features.map((f) => (
                  <span key={f} className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-white/80 border border-white/5">
                    {f}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* SHAP Explainable AI Panel */}
      <div className="glass rounded-2xl p-6 border border-white/5 bg-surface/40 space-y-6">
        <div className="flex items-center justify-between pb-3 border-b border-white/5">
          <div>
            <h3 className="font-heading font-bold text-lg text-white">Explainable AI (SHAP Feature Attribution)</h3>
            <p className="text-xs text-muted">Feature contributions to current delay prediction model outputs</p>
          </div>
          <Sparkles className="w-5 h-5 text-gold" />
        </div>

        <div className="space-y-4">
          {shapFeatures.map((sf) => (
            <div key={sf.feature} className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-white">{sf.feature}</span>
                <span className="text-gold">Attribution: {(sf.weight * 100).toFixed(0)}%</span>
              </div>
              <div className="w-full h-3 rounded-full bg-black/50 overflow-hidden border border-white/5">
                <div
                  className="h-full bg-gradient-to-r from-burgundy via-burgundy-light to-gold rounded-full transition-all duration-1000"
                  style={{ width: `${sf.weight * 100}%` }}
                />
              </div>
              <span className="text-[10px] text-muted italic block">{sf.impact}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
