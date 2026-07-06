'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import api from '@/lib/api';
import {
  PlaneTakeoff,
  PlaneLanding,
  Clock,
  XOctagon,
  CloudLightning,
  AlertTriangle,
  RefreshCw,
  Clock3,
  Search,
  Wind,
  Eye,
  Thermometer,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Dynamically import ECharts to bypass Next.js SSR and prevent hydration mismatches
const ReactECharts = dynamic(() => import('echarts-for-react'), { ssr: false });

// ── Realistic Mock Data as Fallback ──
const defaultOperationsData = {
  totals: {
    flightsToday: { value: '482', subtext: 'Scheduled operations' },
    activeInFlight: { value: '154', subtext: 'Currently airborne' },
    delayedFlights: { value: '38', subtext: '7.8% of daily total' },
    cancelledFlights: { value: '2', subtext: '0.4% cancellation rate' },
  },
  weatherAlerts: [
    {
      code: 'DOH',
      name: 'Hamad International (Doha)',
      severity: 'moderate',
      raw: 'OTHH 281400Z 33015G25KT 9999 NSC 38/20 Q1008 NOSIG',
      decoded: 'Wind 330 degrees at 15 knots, gusting to 25 knots. Temperature 38°C. No significant changes expected.',
      conditions: ['High Winds', 'Heat Alert'],
    },
    {
      code: 'JFK',
      name: 'John F. Kennedy (New York)',
      severity: 'severe',
      raw: 'KJFK 281351Z 02008KT 1/2SM R04R/4000FT FG OVC002 18/17 Q1012',
      decoded: 'Visibility 0.5 miles in dense fog. Ceiling 200 feet overcast. Temperature 18°C. Low-visibility operations active.',
      conditions: ['Dense Fog', 'Low Ceilings'],
    },
    {
      code: 'SIN',
      name: 'Changi Airport (Singapore)',
      severity: 'warning',
      raw: 'WSSS 281200Z 2812/2918 09012KT TEMPO 2813/2816 2000 TSRA FEW010CB',
      decoded: 'Wind 90 degrees at 12 knots. Temporary thunderstorms with heavy rain reducing visibility to 2000m. Cumulonimbus clouds at 1000 feet.',
      conditions: ['Thunderstorms', 'Heavy Rain'],
    },
    {
      code: 'LHR',
      name: 'Heathrow Airport (London)',
      severity: 'normal',
      raw: 'EGLL 281100Z 21010KT 9000 -RA OVC012 15/12 Q1005',
      decoded: 'Wind 210 degrees at 10 knots. Visibility 9km in light rain. Ceiling 1200 feet overcast. Standard operations.',
      conditions: ['Light Rain'],
    },
  ],
  recentDelays: [
    {
      flightNumber: 'QR083',
      destination: 'London Heathrow (LHR)',
      delayMinutes: 42,
      reason: 'Late Incoming Aircraft',
      description: 'Late arrival of inbound rotation from CDG. Fast turnaround initiated.',
      status: 'Boarding',
    },
    {
      flightNumber: 'QR147',
      destination: 'Madrid Barajas (MAD)',
      delayMinutes: 28,
      reason: 'Air Traffic Control (ATC)',
      description: 'European slots restriction due to convective weather over France.',
      status: 'Delayed',
    },
    {
      flightNumber: 'QR301',
      destination: 'Mumbai Chhatrapati (BOM)',
      delayMinutes: 55,
      reason: 'Maintenance Hold',
      description: 'Minor engine sync sensor issue resolved. Aircraft cleared for departure.',
      status: 'Final Call',
    },
    {
      flightNumber: 'QR015',
      destination: 'New York JFK (JFK)',
      delayMinutes: 15,
      reason: 'Baggage Offload',
      description: 'Security luggage removal for no-show transit passenger.',
      status: 'Taxiing',
    },
  ],
  distribution: [
    { value: 382, name: 'On Time / Arrived' },
    { value: 60, name: 'Active Airborne' },
    { value: 38, name: 'Delayed' },
    { value: 2, name: 'Cancelled' },
  ],
};

export default function OperationsDashboard() {
  const [data, setData] = useState(defaultOperationsData);
  const [selectedStation, setSelectedStation] = useState<string | null>(null);
  const [showRawWeather, setShowRawWeather] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async () => {
    try {
      setRefreshing(true);
      const response = await api.get('/dashboard/operations');
      if (response.data) {
        setData({
          totals: { ...defaultOperationsData.totals, ...response.data.totals },
          weatherAlerts: response.data.weatherAlerts || defaultOperationsData.weatherAlerts,
          recentDelays: response.data.recentDelays || defaultOperationsData.recentDelays,
          distribution: response.data.distribution || defaultOperationsData.distribution,
        });
      }
    } catch (error) {
      console.log('Using default mock operations data (API endpoint offline).');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleStationClick = (stationCode: string) => {
    if (selectedStation === stationCode) {
      setSelectedStation(null);
    } else {
      setSelectedStation(stationCode);
    }
  };

  // ECharts Pie option for today's status distribution
  const statusPieOption = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(15, 23, 42, 0.95)',
      borderColor: 'rgba(148, 163, 184, 0.1)',
      borderWidth: 1,
      textStyle: { color: '#f1f5f9' },
      formatter: '{b}: <strong>{c} flights ({d}%)</strong>',
    },
    legend: {
      orient: 'horizontal',
      bottom: 0,
      left: 'center',
      textStyle: { color: '#94a3b8' },
    },
    series: [
      {
        name: 'Flight Status',
        type: 'pie',
        radius: ['45%', '70%'],
        center: ['50%', '42%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 8,
          borderColor: '#0C1B33',
          borderWidth: 2,
        },
        label: {
          show: false,
        },
        data: data.distribution,
        color: ['#C5A871', '#10b981', '#8D1B3D', '#ef4444'], // Gold, Emerald, Burgundy, Red
      },
    ],
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-heading font-extrabold text-white tracking-tight">
            Operations <span className="text-[#C5A871]">Dashboard</span>
          </h1>
          <p className="text-slate-450 text-sm mt-1">
            Real-time tracking of today&apos;s flights, weather dispatch, and delay feeds.
          </p>
        </div>

        <button
          onClick={fetchData}
          disabled={refreshing}
          className="btn-outline flex items-center gap-2 text-xs py-2 px-4 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          {refreshing ? 'Refreshing Operations...' : 'Sync Flight Desk'}
        </button>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Flights Scheduled */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-2xl p-5 border border-white/5 flex items-center justify-between group cursor-pointer hover:border-white/10 transition-colors"
        >
          <div>
            <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Today&apos;s Flights</span>
            <div className="text-3xl font-heading font-extrabold text-white tracking-tight mt-1.5">
              {data.totals.flightsToday.value}
            </div>
            <span className="text-[10px] text-slate-450 mt-1 block">{data.totals.flightsToday.subtext}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-white/10 to-transparent flex items-center justify-center border border-white/5">
            <PlaneTakeoff className="w-5 h-5 text-[#C5A871]" />
          </div>
        </motion.div>

        {/* Airborne Flights */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="glass rounded-2xl p-5 border border-white/5 flex items-center justify-between group cursor-pointer hover:border-white/10 transition-colors"
        >
          <div>
            <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Active Airborne</span>
            <div className="text-3xl font-heading font-extrabold text-white tracking-tight mt-1.5">
              {data.totals.activeInFlight.value}
            </div>
            <span className="text-[10px] text-slate-455 mt-1 block">{data.totals.activeInFlight.subtext}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500/10 to-transparent flex items-center justify-center border border-emerald-500/10">
            <PlaneLanding className="w-5 h-5 text-emerald-400" />
          </div>
        </motion.div>

        {/* Delayed Flights */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass rounded-2xl p-5 border border-white/5 flex items-center justify-between group cursor-pointer hover:border-white/10 transition-colors"
        >
          <div>
            <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Delayed Flights</span>
            <div className="text-3xl font-heading font-extrabold text-white tracking-tight mt-1.5 text-[#8D1B3D]">
              {data.totals.delayedFlights.value}
            </div>
            <span className="text-[10px] text-slate-450 mt-1 block">{data.totals.delayedFlights.subtext}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#8D1B3D]/10 to-transparent flex items-center justify-center border border-[#8D1B3D]/10">
            <Clock className="w-5 h-5 text-[#8D1B3D]" />
          </div>
        </motion.div>

        {/* Cancelled Flights */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="glass rounded-2xl p-5 border border-white/5 flex items-center justify-between group cursor-pointer hover:border-white/10 transition-colors"
        >
          <div>
            <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Cancelled Flights</span>
            <div className="text-3xl font-heading font-extrabold text-white tracking-tight mt-1.5 text-red-500">
              {data.totals.cancelledFlights.value}
            </div>
            <span className="text-[10px] text-slate-450 mt-1 block">{data.totals.cancelledFlights.subtext}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500/10 to-transparent flex items-center justify-center border border-red-500/10">
            <XOctagon className="w-5 h-5 text-red-400" />
          </div>
        </motion.div>
      </div>

      {/* Main Grid: Weather, Delays & Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Hub Weather Desk - 7 cols */}
        <div className="glass rounded-2xl p-5 border border-white/5 lg:col-span-7 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-sm font-semibold text-white">Hub Dispatch Weather Alerts</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">Decoded METAR/TAF updates from global airports</p>
              </div>
              <button
                onClick={() => setShowRawWeather(!showRawWeather)}
                className="text-[10px] font-semibold text-[#C5A871] hover:underline cursor-pointer border border-[#C5A871]/20 rounded-md px-2 py-0.5 hover:bg-[#C5A871]/5 transition-colors"
              >
                {showRawWeather ? 'Decoded METAR' : 'Raw METAR'}
              </button>
            </div>

            {/* Hub list */}
            <div className="space-y-3.5 mt-5">
              {data.weatherAlerts.map((station) => {
                const isSelected = selectedStation === station.code;
                
                // Set borders based on severity
                const severityColors = {
                  severe: 'border-red-500/30 bg-red-500/5 hover:bg-red-500/10',
                  warning: 'border-orange-500/30 bg-orange-500/5 hover:bg-orange-500/10',
                  moderate: 'border-amber-500/30 bg-amber-500/5 hover:bg-amber-500/10',
                  normal: 'border-white/5 bg-white/5 hover:bg-white/10',
                };

                const tagColors = {
                  severe: 'text-red-400 bg-red-500/10',
                  warning: 'text-orange-400 bg-orange-500/10',
                  moderate: 'text-amber-400 bg-amber-500/10',
                  normal: 'text-slate-400 bg-white/5',
                };

                return (
                  <div
                    key={station.code}
                    onClick={() => handleStationClick(station.code)}
                    className={`border rounded-xl p-3.5 transition-all duration-200 cursor-pointer ${
                      severityColors[station.severity as keyof typeof severityColors]
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <span className="font-heading font-extrabold text-base text-white tracking-wider">
                          {station.code}
                        </span>
                        <div className="h-4 w-px bg-white/10" />
                        <span className="text-xs text-slate-300 font-medium truncate max-w-[200px] sm:max-w-none">
                          {station.name}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        {station.conditions.map((cond) => (
                          <span
                            key={cond}
                            className={`text-[9px] font-semibold px-2 py-0.5 rounded-full ${
                              tagColors[station.severity as keyof typeof tagColors]
                            }`}
                          >
                            {cond}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Expandable detailed panel */}
                    <AnimatePresence>
                      {isSelected && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="mt-3.5 pt-3.5 border-t border-white/5 space-y-2 text-xs">
                            <div className="flex gap-2">
                              <span className="text-slate-400 font-semibold w-12 shrink-0">
                                {showRawWeather ? 'RAW:' : 'DECODED:'}
                              </span>
                              <span className={`font-mono leading-relaxed ${showRawWeather ? 'text-cyan-400' : 'text-slate-205'}`}>
                                {showRawWeather ? station.raw : station.decoded}
                              </span>
                            </div>
                            <div className="flex gap-3 text-[10px] text-slate-400 pt-1">
                              <div className="flex items-center gap-1">
                                <Wind className="w-3 h-3 text-[#C5A871]" />
                                <span>330° / 15-25kts</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Eye className="w-3 h-3 text-[#C5A871]" />
                                <span>{station.severity === 'severe' ? '800m RVR' : '10km+ Visibility'}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Thermometer className="w-3 h-3 text-[#C5A871]" />
                                <span>{station.severity === 'normal' ? '15°C' : '38°C'}</span>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
          <p className="text-[10px] text-slate-450 mt-4">
            *Click on any airport station to view full decoded METAR weather alerts and active dispatch advisories.
          </p>
        </div>

        {/* Flight Status Distribution Chart - 5 cols */}
        <div className="glass rounded-2xl p-5 border border-white/5 lg:col-span-5 flex flex-col justify-between h-[390px] lg:h-auto">
          <div>
            <h3 className="text-sm font-semibold text-white">Daily Operations Distribution</h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Real-time status proportions of scheduled departures</p>
          </div>
          <div className="flex-1 w-full mt-4">
            <ReactECharts option={statusPieOption} style={{ height: '100%', width: '100%' }} />
          </div>
        </div>
      </div>

      {/* Recent Delays Feed */}
      <div className="glass rounded-2xl p-5 border border-white/5">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h3 className="text-sm font-semibold text-white">Active Delay Dispatch Feed</h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Real-time breakdown of ongoing turnaround bottlenecks</p>
          </div>
          <span className="text-[10px] font-bold text-[#8D1B3D] bg-[#8D1B3D]/10 px-2 py-0.5 rounded-full">
            Recent Logs
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 text-[11px] text-slate-400 font-semibold uppercase tracking-wider">
                <th className="pb-2.5">Flight</th>
                <th className="pb-2.5">Destination</th>
                <th className="pb-2.5">Delay Duration</th>
                <th className="pb-2.5">Primary Reason</th>
                <th className="pb-2.5">Disruption Details</th>
                <th className="pb-2.5">Status</th>
              </tr>
            </thead>
            <tbody>
              {data.recentDelays.map((delay, index) => (
                <tr
                  key={index}
                  className="border-b border-white/5 last:border-0 text-xs text-slate-300 hover:bg-white/2 transition-colors group"
                >
                  <td className="py-3 font-heading font-bold text-white group-hover:text-[#C5A871] transition-colors">
                    {delay.flightNumber}
                  </td>
                  <td className="py-3">{delay.destination}</td>
                  <td className="py-3 font-mono font-bold text-amber-400 flex items-center gap-1">
                    <Clock3 className="w-3.5 h-3.5 text-amber-500" />
                    {delay.delayMinutes} mins
                  </td>
                  <td className="py-3">
                    <span className="bg-white/5 border border-white/10 rounded-md px-1.5 py-0.5 text-[10px] font-medium text-slate-200">
                      {delay.reason}
                    </span>
                  </td>
                  <td className="py-3 text-slate-400 truncate max-w-xs" title={delay.description}>
                    {delay.description}
                  </td>
                  <td className="py-3">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      delay.status === 'Taxiing' || delay.status === 'Final Call'
                        ? 'text-emerald-400 bg-emerald-500/10'
                        : 'text-amber-400 bg-amber-500/10'
                    }`}>
                      {delay.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
