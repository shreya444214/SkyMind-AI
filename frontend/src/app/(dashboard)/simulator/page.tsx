'use client';

import { useState, useEffect } from 'react';
import { useTenantStore } from '@/store/tenantStore';
import api from '@/lib/api';
import {
  Brain,
  Zap,
  Play,
  TrendingDown,
  AlertTriangle,
  Clock,
  DollarSign,
  ShieldAlert,
  Users,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';

export default function SimulatorPage() {
  const { currentTenant } = useTenantStore();

  const [scenarioType, setScenarioType] = useState('hub_storm');
  const [intensity, setIntensity] = useState(6);
  const [duration, setDuration] = useState(8);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>({
    scenario: "Severe Hub Thunderstorm",
    tenant_id: currentTenant.id,
    impact: {
      predicted_delays_count: 84,
      avg_delay_increase_mins: 54,
      cancelled_flights_count: 14,
      estimated_revenue_loss_usd: 680000,
      crew_fatigue_index: 7.2,
      customer_satisfaction_impact: 1.8,
      recommended_mitigations: [
        "Initiate ground stop at Hub for 45 minutes",
        "Divert incoming flights to alternate regional hubs",
        "Deploy fast-track passenger rebooking vouchers"
      ],
      affected_routes: [`${currentTenant.code}-LHR`, `${currentTenant.code}-JFK`, `DXB-${currentTenant.code}`, `SIN-${currentTenant.code}`]
    }
  });

  useEffect(() => {
    setResult({
      scenario: `Severe ${currentTenant.hub} Hub Thunderstorm`,
      tenant_id: currentTenant.id,
      impact: {
        predicted_delays_count: 84,
        avg_delay_increase_mins: 54,
        cancelled_flights_count: 14,
        estimated_revenue_loss_usd: 680000,
        crew_fatigue_index: 7.2,
        customer_satisfaction_impact: 1.8,
        recommended_mitigations: [
          `Initiate ground stop at ${currentTenant.hub} Hub for 45 minutes`,
          `Divert incoming ${currentTenant.name} flights to alternate regional hubs`,
          "Deploy fast-track passenger rebooking vouchers"
        ],
        affected_routes: [`${currentTenant.code}101 (${currentTenant.hub}-LHR)`, `${currentTenant.code}702 (${currentTenant.hub}-JFK)`, `${currentTenant.code}305 (${currentTenant.hub}-SIN)`]
      }
    });
  }, [currentTenant]);

  const runSimulation = async () => {
    setLoading(true);
    try {
      const res = await api.post('/simulation/run', {
        scenario_type: scenarioType,
        intensity: intensity,
        duration_hours: duration,
        affected_hub: currentTenant.hub,
        tenant_id: currentTenant.id
      });
      if (res.data) setResult(res.data);
    } catch (err) {
      console.error("Simulation error", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="glass rounded-2xl p-6 bg-gradient-to-r from-midnight via-surface-light to-midnight border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full bg-gold/20 text-gold text-xs font-semibold uppercase tracking-wider">
              🔮 What-If Disruption Engine
            </span>
            <span className="text-xs text-muted">Multi-Tenant Simulator</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-heading font-extrabold text-white">
            AI Operational Scenario Simulator
          </h1>
          <p className="text-muted text-sm mt-1">
            Simulate weather disruptions, runway closures, fuel price spikes, or fleet groundings to predict operational impact.
          </p>
        </div>
      </div>

      {/* Simulator Inputs & Config */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="glass rounded-2xl p-6 border border-white/5 bg-surface/40 space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-white/5">
            <h3 className="font-heading font-bold text-lg text-white">Scenario Parameters</h3>
            <Brain className="w-5 h-5 text-gold" />
          </div>

          <div>
            <label className="text-xs font-semibold text-white/80 block mb-2">Disruption Scenario</label>
            <select
              value={scenarioType}
              onChange={(e) => setScenarioType(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-gold"
            >
              <option value="hub_storm">Severe Hub Thunderstorm ({currentTenant.hub})</option>
              <option value="runway_closure">Main Runway Maintenance Closure</option>
              <option value="fuel_spike">+20% Fuel Price Market Surge</option>
              <option value="fleet_grounding">A350 Fleet Safety Inspection Grounding</option>
            </select>
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold mb-2">
              <span className="text-white/80">Severity Level: {intensity} / 10</span>
              <span className="text-gold">{intensity > 7 ? 'Critical' : intensity > 4 ? 'Moderate' : 'Low'}</span>
            </div>
            <input
              type="range"
              min={1}
              max={10}
              value={intensity}
              onChange={(e) => setIntensity(Number(e.target.value))}
              className="w-full accent-gold cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold mb-2">
              <span className="text-white/80">Duration: {duration} Hours</span>
              <span className="text-muted">Max 72 hrs</span>
            </div>
            <input
              type="range"
              min={1}
              max={24}
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
              className="w-full accent-gold cursor-pointer"
            />
          </div>

          <button
            onClick={runSimulation}
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-burgundy hover:bg-burgundy-light text-white font-bold text-sm glow flex items-center justify-center gap-2 transition-all"
          >
            {loading ? (
              <RefreshCw className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <Play className="w-5 h-5 fill-current" />
                Execute AI Impact Simulation
              </>
            )}
          </button>
        </div>

        {/* Output Results Panel */}
        <div className="lg:col-span-2 glass rounded-2xl p-6 border border-white/5 bg-surface/40 space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-white/5">
            <div>
              <span className="text-[10px] uppercase font-bold text-gold tracking-widest block">Simulated Outcome</span>
              <h3 className="font-heading font-bold text-xl text-white">{result?.scenario}</h3>
            </div>
            <span className="text-xs px-3 py-1 rounded-full bg-success/20 text-success font-semibold border border-success/30">
              Confidence 96.4%
            </span>
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-black/40 border border-white/5">
              <div className="flex items-center gap-2 text-warning mb-1">
                <Clock className="w-4 h-4" />
                <span className="text-[10px] font-semibold uppercase">Est. Delays</span>
              </div>
              <div className="text-2xl font-bold text-white font-heading">{result?.impact?.predicted_delays_count}</div>
              <span className="text-[10px] text-muted">+{result?.impact?.avg_delay_increase_mins} mins avg</span>
            </div>

            <div className="p-4 rounded-xl bg-black/40 border border-white/5">
              <div className="flex items-center gap-2 text-danger mb-1">
                <AlertTriangle className="w-4 h-4" />
                <span className="text-[10px] font-semibold uppercase">Cancellations</span>
              </div>
              <div className="text-2xl font-bold text-white font-heading">{result?.impact?.cancelled_flights_count}</div>
              <span className="text-[10px] text-muted">flights grounded</span>
            </div>

            <div className="p-4 rounded-xl bg-black/40 border border-white/5">
              <div className="flex items-center gap-2 text-gold mb-1">
                <DollarSign className="w-4 h-4" />
                <span className="text-[10px] font-semibold uppercase">Financial Impact</span>
              </div>
              <div className="text-2xl font-bold text-white font-heading">
                ${(result?.impact?.estimated_revenue_loss_usd / 1000).toFixed(0)}K
              </div>
              <span className="text-[10px] text-muted">revenue impact</span>
            </div>

            <div className="p-4 rounded-xl bg-black/40 border border-white/5">
              <div className="flex items-center gap-2 text-purple-400 mb-1">
                <Users className="w-4 h-4" />
                <span className="text-[10px] font-semibold uppercase">Fatigue Index</span>
              </div>
              <div className="text-2xl font-bold text-white font-heading">{result?.impact?.crew_fatigue_index} / 10</div>
              <span className="text-[10px] text-muted">crew stress rating</span>
            </div>
          </div>

          {/* AI Recommended Mitigations */}
          <div className="space-y-3 pt-2">
            <h4 className="text-sm font-bold text-white font-heading flex items-center gap-2">
              <Zap className="w-4 h-4 text-gold" />
              AI Recommended Mitigations
            </h4>
            <div className="space-y-2">
              {result?.impact?.recommended_mitigations?.map((m: string, idx: number) => (
                <div key={idx} className="p-3 rounded-xl bg-black/40 border border-white/5 flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
                  <span className="text-xs text-white/90 font-medium">{m}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
