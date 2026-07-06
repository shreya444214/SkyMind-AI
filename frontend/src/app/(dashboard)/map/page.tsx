'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { Map, Plane } from 'lucide-react';

// Dynamic import with ssr: false to prevent Leaflet hydration errors in App Router
const FlightMapContainer = dynamic(
  () => import('@/components/map/FlightMapContainer'),
  {
    ssr: false,
    loading: () => (
      <div className="h-[calc(100vh-120px)] w-full rounded-2xl bg-slate-950/40 border border-white/5 flex flex-col items-center justify-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#8D1B3D]/20 to-[#C5A871]/20 border border-[#C5A871]/30 flex items-center justify-center animate-pulse">
          <Plane className="w-5 h-5 text-[#C5A871] animate-spin" />
        </div>
        <span className="text-slate-400 text-xs font-heading font-semibold uppercase tracking-widest animate-pulse">
          Initializing Radar Feed...
        </span>
      </div>
    )
  }
);

export default function LiveFlightMapPage() {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-heading font-extrabold text-white tracking-tight flex items-center gap-3">
            Live Flight <span className="text-[#C5A871]">Map</span>
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Real-time interactive tracking center. Monitor active flights, routes, delay probabilities, and crew schedules.
          </p>
        </div>
      </div>

      {/* Map component */}
      <div className="relative z-10">
        <FlightMapContainer />
      </div>
    </div>
  );
}
