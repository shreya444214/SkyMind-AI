'use client';

import { useState, useEffect } from 'react';
import { useTenantStore } from '@/store/tenantStore';
import {
  Activity,
  Gauge,
  Radio,
  Zap,
  CheckCircle2,
  AlertTriangle,
  Flame,
  Wind,
} from 'lucide-react';

export default function IoTPage() {
  const { currentTenant } = useTenantStore();

  const [egtTemp, setEgtTemp] = useState(645);
  const [cabinPressure, setCabinPressure] = useState(11.4);
  const [vibration, setVibration] = useState(0.18);
  const [tirePSI, setTirePSI] = useState(205);

  useEffect(() => {
    const interval = setInterval(() => {
      setEgtTemp((prev) => +(prev + (Math.random() * 4 - 2)).toFixed(1));
      setCabinPressure((prev) => +(prev + (Math.random() * 0.2 - 0.1)).toFixed(2));
      setVibration((prev) => +(prev + (Math.random() * 0.02 - 0.01)).toFixed(3));
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-8">
      {/* Banner */}
      <div className="glass rounded-2xl p-6 bg-gradient-to-r from-midnight via-surface-light to-midnight border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full bg-gold/20 text-gold text-xs font-semibold uppercase tracking-wider">
              📡 IoT Sensor Telemetry
            </span>
            <span className="text-xs text-success flex items-center gap-1 font-medium">
              <span className="w-2 h-2 rounded-full bg-success animate-pulse" /> Live Telemetry Feed
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-heading font-extrabold text-white">
            Simulated IoT Aircraft Sensor Center
          </h1>
          <p className="text-muted text-sm mt-1">
            Real-time telemetry stream monitoring powerplants, cabin environment, fuel flow, and landing gear sensors.
          </p>
        </div>

        <div className="glass px-4 py-2 rounded-xl border border-white/5 text-right">
          <span className="text-[10px] text-muted uppercase font-bold block">Selected Airframe</span>
          <span className="text-sm font-heading font-bold text-gold">
            {currentTenant.code}-Airframe ({currentTenant.code === '6E' ? 'VT-IZI A320neo' : currentTenant.code === 'EY' ? 'A6-XWB A350-1000' : currentTenant.code === 'EK' ? 'A6-EEO A380' : currentTenant.code === 'AI' ? 'VT-ALN B777-300ER' : currentTenant.code === 'DL' ? 'N401DX A330neo' : currentTenant.code === 'LH' ? 'D-ABYA B747-8' : 'A7-ALA A350-900'})
          </span>
        </div>
      </div>

      {/* Sensor Gauges Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass rounded-2xl p-5 border border-white/5 bg-surface/50">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-muted uppercase tracking-wider">Engine EGT Temp</span>
            <Flame className="w-5 h-5 text-gold animate-pulse" />
          </div>
          <div className="text-3xl font-heading font-bold text-white mb-1">{egtTemp} °C</div>
          <p className="text-xs text-success font-medium">Normal operating envelope (&lt;720°C)</p>
        </div>

        <div className="glass rounded-2xl p-5 border border-white/5 bg-surface/50">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-muted uppercase tracking-wider">Cabin Altitude PSI</span>
            <Gauge className="w-5 h-5 text-gold" />
          </div>
          <div className="text-3xl font-heading font-bold text-white mb-1">{cabinPressure} PSI</div>
          <p className="text-xs text-success font-medium">Differential pressure nominal</p>
        </div>

        <div className="glass rounded-2xl p-5 border border-white/5 bg-surface/50">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-muted uppercase tracking-wider">N1 Fan Vibration</span>
            <Activity className="w-5 h-5 text-gold" />
          </div>
          <div className="text-3xl font-heading font-bold text-white mb-1">{vibration} ips</div>
          <p className="text-xs text-success font-medium">Vibration index well below threshold</p>
        </div>

        <div className="glass rounded-2xl p-5 border border-white/5 bg-surface/50">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-muted uppercase tracking-wider">Main Tire Pressure</span>
            <Radio className="w-5 h-5 text-gold" />
          </div>
          <div className="text-3xl font-heading font-bold text-white mb-1">{tirePSI} PSI</div>
          <p className="text-xs text-success font-medium">Gear #2 pressure balanced</p>
        </div>
      </div>
    </div>
  );
}
