'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import api from '@/lib/api';
import {
  Plane,
  TrendingUp,
  DollarSign,
  Users,
  Clock,
  Flame,
  MessageSquare,
  AlertTriangle,
  RefreshCw,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import { motion } from 'framer-motion';

// Dynamically import ECharts to bypass Next.js SSR and prevent hydration mismatches
const ReactECharts = dynamic(() => import('echarts-for-react'), { ssr: false });

// ── Realistic Mock Data as Fallback ──
const defaultExecutiveData = {
  kpis: {
    totalFlights: { value: '14,820', change: '+4.2%', trend: 'up', subtext: 'vs last month' },
    otp: { value: '88.4%', change: '+1.8%', trend: 'up', subtext: 'vs target (86.0%)' },
    revenue: { value: '$342.5M', change: '+12.4%', trend: 'up', subtext: 'vs last quarter' },
    passengers: { value: '2.48M', change: '+8.3%', trend: 'up', subtext: 'vs last month' },
    avgDelay: { value: '14.2m', change: '-12.8%', trend: 'down', subtext: 'reduction in average' },
    fuelBurn: { value: '94.2k T', change: '-1.5%', trend: 'down', subtext: 'efficiency index' },
    csat: { value: '4.82/5', change: '+0.05', trend: 'up', subtext: 'net satisfaction score' },
    maintAlerts: { value: '12', change: '-4', trend: 'down', subtext: 'alerts resolved today' },
  },
  charts: {
    otpTrend: {
      dates: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      values: [85.2, 86.4, 87.1, 85.9, 88.0, 89.2, 88.4, 87.9, 88.1, 89.0, 88.5, 89.4],
    },
    routeRevenue: [
      { route: 'DOH-LHR', value: 45.2 },
      { route: 'DOH-JFK', value: 38.6 },
      { route: 'DOH-SIN', value: 32.4 },
      { route: 'DOH-CDG', value: 29.1 },
      { route: 'DOH-HND', value: 27.5 },
      { route: 'DOH-SYD', value: 22.8 },
    ],
    passengerVolume: {
      dates: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6', 'Week 7', 'Week 8'],
      business: [45000, 48000, 52000, 49000, 51000, 55000, 58000, 62000],
      economy: [210000, 220000, 245000, 230000, 240000, 255000, 270000, 285000],
    },
    delayCauses: [
      { value: 35, name: 'Late Arrival' },
      { value: 25, name: 'Weather' },
      { value: 20, name: 'Air Traffic Control' },
      { value: 15, name: 'Maintenance' },
      { value: 5, name: 'Security & Baggage' },
    ],
  },
};

import { useTenantStore } from '@/store/tenantStore';

export default function ExecutiveDashboard() {
  const { currentTenant } = useTenantStore();
  const [data, setData] = useState(defaultExecutiveData);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async () => {
    try {
      setRefreshing(true);
      const response = await api.get('/dashboard/executive');
      if (response.data) {
        setData({
          kpis: { ...defaultExecutiveData.kpis, ...response.data.kpis },
          charts: { ...defaultExecutiveData.charts, ...response.data.charts },
        });
      }
    } catch (error) {
      // Build tenant-specific executive data
      setData({
        kpis: {
          totalFlights: { value: `${currentTenant.activeFlightsCount * 105}`, change: '+4.2%', trend: 'up', subtext: 'vs last month' },
          otp: { value: '89.4%', change: '+1.8%', trend: 'up', subtext: 'vs target (86.0%)' },
          revenue: { value: currentTenant.revenueToday, change: '+12.4%', trend: 'up', subtext: 'vs last quarter' },
          passengers: { value: `${(currentTenant.passengersToday / 10000).toFixed(2)}M`, change: '+8.3%', trend: 'up', subtext: 'vs last month' },
          avgDelay: { value: '12.4m', change: '-12.8%', trend: 'down', subtext: 'reduction in average' },
          fuelBurn: { value: '94.2k T', change: '-1.5%', trend: 'down', subtext: 'efficiency index' },
          csat: { value: currentTenant.csatRating, change: '+0.05', trend: 'up', subtext: 'net satisfaction score' },
          maintAlerts: { value: '8', change: '-4', trend: 'down', subtext: 'alerts resolved today' },
        },
        charts: {
          ...defaultExecutiveData.charts,
          routeRevenue: [
            { route: `${currentTenant.hub}-LHR`, value: 45.2 },
            { route: `${currentTenant.hub}-JFK`, value: 38.6 },
            { route: `${currentTenant.hub}-SIN`, value: 32.4 },
            { route: `${currentTenant.hub}-CDG`, value: 29.1 },
            { route: `${currentTenant.hub}-DEL`, value: 27.5 },
            { route: `${currentTenant.hub}-SYD`, value: 22.8 },
          ]
        }
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [currentTenant]);

  const kpiConfig = [
    {
      title: 'Total Flights',
      key: 'totalFlights',
      icon: Plane,
      color: 'from-[#8D1B3D]/20 to-[#8D1B3D]/5 border-[#8D1B3D]/30',
      iconColor: 'text-[#8D1B3D]',
      goodTrend: 'up',
    },
    {
      title: 'On-Time Performance',
      key: 'otp',
      icon: TrendingUp,
      color: 'from-[#C5A871]/20 to-[#C5A871]/5 border-[#C5A871]/30',
      iconColor: 'text-[#C5A871]',
      goodTrend: 'up',
    },
    {
      title: 'Total Revenue',
      key: 'revenue',
      icon: DollarSign,
      color: 'from-emerald-500/20 to-emerald-500/5 border-emerald-500/30',
      iconColor: 'text-emerald-400',
      goodTrend: 'up',
    },
    {
      title: 'Passengers Carried',
      key: 'passengers',
      icon: Users,
      color: 'from-blue-500/20 to-blue-500/5 border-blue-500/30',
      iconColor: 'text-blue-400',
      goodTrend: 'up',
    },
    {
      title: 'Average Delay',
      key: 'avgDelay',
      icon: Clock,
      color: 'from-amber-500/20 to-amber-500/5 border-amber-500/30',
      iconColor: 'text-amber-400',
      goodTrend: 'down',
    },
    {
      title: 'Fuel Burn Rate',
      key: 'fuelBurn',
      icon: Flame,
      color: 'from-red-500/20 to-red-500/5 border-red-500/30',
      iconColor: 'text-red-400',
      goodTrend: 'down',
    },
    {
      title: 'Customer CSAT',
      key: 'csat',
      icon: MessageSquare,
      color: 'from-purple-500/20 to-purple-500/5 border-purple-500/30',
      iconColor: 'text-purple-400',
      goodTrend: 'up',
    },
    {
      title: 'Maintenance Alerts',
      key: 'maintAlerts',
      icon: AlertTriangle,
      color: 'from-indigo-500/20 to-indigo-500/5 border-indigo-500/30',
      iconColor: 'text-indigo-400',
      goodTrend: 'down',
    },
  ];

  // ── 1. On-Time Performance (Line Chart) ──
  const otpChartOption = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(15, 23, 42, 0.95)',
      borderColor: 'rgba(148, 163, 184, 0.1)',
      borderWidth: 1,
      textStyle: { color: '#f1f5f9' },
      formatter: '{b}: <strong style="color:#C5A871">{c}%</strong> OTP',
    },
    grid: { left: '4%', right: '4%', bottom: '15%', top: '10%', containLabel: true },
    xAxis: {
      type: 'category',
      data: data.charts.otpTrend.dates,
      axisLine: { lineStyle: { color: 'rgba(255,255,255,0.1)' } },
      axisLabel: { color: '#94a3b8' },
    },
    yAxis: {
      type: 'value',
      min: 75,
      max: 95,
      splitLine: { lineStyle: { color: 'rgba(255,255,255,0.05)' } },
      axisLabel: { color: '#94a3b8', formatter: '{value}%' },
    },
    dataZoom: [
      {
        type: 'slider',
        show: true,
        height: 18,
        bottom: 5,
        backgroundColor: 'rgba(255, 255, 255, 0.03)',
        borderColor: 'rgba(255, 255, 255, 0.05)',
        textStyle: { color: '#94a3b8' },
        selectedPosition: [0, 100],
        handleIcon: 'path://M-20,0.5 L20,0.5 M0,-10 L0,10',
        handleSize: '120%',
        handleStyle: {
          color: '#C5A871',
          borderColor: '#C5A871',
        },
        moveHandleStyle: {
          color: '#8D1B3D',
        },
      },
    ],
    series: [
      {
        data: data.charts.otpTrend.values,
        type: 'line',
        smooth: true,
        showSymbol: false,
        lineStyle: {
          color: '#8D1B3D',
          width: 3.5,
          shadowColor: 'rgba(141, 27, 61, 0.4)',
          shadowBlur: 10,
        },
        itemStyle: {
          color: '#C5A871',
        },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(141, 27, 61, 0.35)' },
              { offset: 1, color: 'rgba(141, 27, 61, 0.0)' },
            ],
          },
        },
      },
    ],
  };

  // ── 2. Route Revenue (Horizontal Bar Chart) ──
  const sortedRouteRevenue = [...data.charts.routeRevenue].sort((a, b) => a.value - b.value);
  const routeRevenueOption = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      backgroundColor: 'rgba(15, 23, 42, 0.95)',
      borderColor: 'rgba(148, 163, 184, 0.1)',
      borderWidth: 1,
      textStyle: { color: '#f1f5f9' },
      formatter: '{b}: <strong style="color:#C5A871">${c}M</strong> Revenue',
    },
    grid: { left: '3%', right: '6%', bottom: '3%', top: '5%', containLabel: true },
    xAxis: {
      type: 'value',
      axisLabel: { color: '#94a3b8', formatter: '${value}M' },
      splitLine: { lineStyle: { color: 'rgba(255,255,255,0.05)' } },
    },
    yAxis: {
      type: 'category',
      data: sortedRouteRevenue.map((item) => item.route),
      axisLine: { lineStyle: { color: 'rgba(255,255,255,0.1)' } },
      axisLabel: { color: '#f1f5f9', fontWeight: 'bold' },
    },
    series: [
      {
        name: 'Revenue',
        type: 'bar',
        data: sortedRouteRevenue.map((item) => item.value),
        borderRadius: [0, 6, 6, 0],
        itemStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 1,
            y2: 0,
            colorStops: [
              { offset: 0, color: 'rgba(141, 27, 61, 0.8)' }, // Burgundy base
              { offset: 1, color: '#C5A871' }, // Gold tip
            ],
          },
        },
        label: {
          show: true,
          position: 'right',
          formatter: '${c}M',
          color: '#ffffff',
          fontSize: 10,
        },
      },
    ],
  };

  // ── 3. Passenger Volume (Area Chart with Dual Gradients) ──
  const passengerVolumeOption = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(15, 23, 42, 0.95)',
      borderColor: 'rgba(148, 163, 184, 0.1)',
      borderWidth: 1,
      textStyle: { color: '#f1f5f9' },
    },
    legend: {
      data: ['First & Business', 'Economy'],
      textStyle: { color: '#94a3b8' },
      top: 5,
    },
    grid: { left: '3%', right: '4%', bottom: '5%', top: '15%', containLabel: true },
    xAxis: {
      type: 'category',
      data: data.charts.passengerVolume.dates,
      axisLine: { lineStyle: { color: 'rgba(255,255,255,0.1)' } },
      axisLabel: { color: '#94a3b8' },
    },
    yAxis: {
      type: 'value',
      splitLine: { lineStyle: { color: 'rgba(255,255,255,0.05)' } },
      axisLabel: { color: '#94a3b8' },
    },
    series: [
      {
        name: 'First & Business',
        type: 'line',
        smooth: true,
        showSymbol: false,
        lineStyle: { color: '#C5A871', width: 3 },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(197, 168, 113, 0.3)' },
              { offset: 1, color: 'rgba(197, 168, 113, 0.0)' },
            ],
          },
        },
        data: data.charts.passengerVolume.business,
      },
      {
        name: 'Economy',
        type: 'line',
        smooth: true,
        showSymbol: false,
        lineStyle: { color: '#8D1B3D', width: 3 },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(141, 27, 61, 0.3)' },
              { offset: 1, color: 'rgba(141, 27, 61, 0.0)' },
            ],
          },
        },
        data: data.charts.passengerVolume.economy,
      },
    ],
  };

  // ── 4. Delay Distribution by Cause (Donut Chart) ──
  const delayCausesOption = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(15, 23, 42, 0.95)',
      borderColor: 'rgba(148, 163, 184, 0.1)',
      borderWidth: 1,
      textStyle: { color: '#f1f5f9' },
      formatter: '{b}: <strong>{c}%</strong> of delays ({d}%)',
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      textStyle: { color: '#94a3b8' },
      top: 'center',
    },
    series: [
      {
        name: 'Delay Cause',
        type: 'pie',
        radius: ['50%', '75%'],
        center: ['65%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 8,
          borderColor: '#0C1B33',
          borderWidth: 2,
        },
        label: {
          show: false,
        },
        labelLine: {
          show: false,
        },
        data: data.charts.delayCauses,
        color: ['#8D1B3D', '#C5A871', '#b83a5e', '#a88d5a', '#1e293b'],
      },
    ],
  };

  return (
    <div className="space-y-8">
      {/* Upper header action area */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-heading font-extrabold text-white tracking-tight flex items-center gap-2">
            <span>{currentTenant.flag}</span>
            <span>{currentTenant.name}</span>
            <span className="text-gold">Executive Intelligence</span>
          </h1>
          <p className="text-slate-450 text-sm mt-1">
            Global airline business intelligence for {currentTenant.hub} Hub operations, revenue metrics, and fleet insights.
          </p>
        </div>

        <button
          onClick={fetchData}
          disabled={refreshing}
          className="btn-outline flex items-center gap-2 text-xs py-2 px-4 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          {refreshing ? 'Refreshing Real-Time Data...' : 'Refresh Insights'}
        </button>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {kpiConfig.map((kpi, idx) => {
          const Icon = kpi.icon;
          const stat = data.kpis[kpi.key as keyof typeof data.kpis];
          const isUp = stat.trend === 'up';
          const isGood = kpi.goodTrend === stat.trend;

          return (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.05 }}
              key={kpi.key}
              className="glass relative overflow-hidden rounded-2xl p-5 border border-white/5 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5 hover:border-[#8D1B3D]/30 hover:shadow-[0_0_20px_rgba(141,27,61,0.15)] group"
            >
              {/* Radial gradient background on hover */}
              <div className="absolute inset-0 bg-gradient-to-br from-[#8D1B3D]/0 to-[#C5A871]/0 group-hover:from-[#8D1B3D]/5 group-hover:to-[#C5A871]/5 transition-all duration-300 pointer-events-none" />

              <div className="flex items-start justify-between">
                <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">{kpi.title}</span>
                <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${kpi.color} flex items-center justify-center border border-white/5`}>
                  <Icon className={`w-4 h-4 ${kpi.iconColor}`} />
                </div>
              </div>

              <div className="mt-4">
                <div className="text-3xl font-heading font-extrabold text-white tracking-tight leading-none">
                  {stat.value}
                </div>

                <div className="flex items-center gap-1.5 mt-2.5">
                  <div className={`flex items-center text-xs font-bold px-1.5 py-0.5 rounded ${
                    isGood ? 'text-emerald-400 bg-emerald-500/10' : 'text-red-400 bg-red-500/10'
                  }`}>
                    {isUp ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
                    <span>{stat.change}</span>
                  </div>
                  <span className="text-[10px] text-slate-450 truncate">{stat.subtext}</span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* On-Time Performance Trend */}
        <div className="glass rounded-2xl p-5 border border-white/5 flex flex-col justify-between h-96">
          <div>
            <h3 className="text-sm font-semibold text-white">On-Time Performance (OTP) Trend</h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Historical OTP fluctuations across last 12 operational periods</p>
          </div>
          <div className="flex-1 w-full mt-4">
            <ReactECharts option={otpChartOption} style={{ height: '100%', width: '100%' }} />
          </div>
        </div>

        {/* Route Revenue */}
        <div className="glass rounded-2xl p-5 border border-white/5 flex flex-col justify-between h-96">
          <div>
            <h3 className="text-sm font-semibold text-white">Route Revenue Performance</h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Top performing routes by total revenue yields (Millions USD)</p>
          </div>
          <div className="flex-1 w-full mt-4">
            <ReactECharts option={routeRevenueOption} style={{ height: '100%', width: '100%' }} />
          </div>
        </div>

        {/* Passenger Volume */}
        <div className="glass rounded-2xl p-5 border border-white/5 flex flex-col justify-between h-96">
          <div>
            <h3 className="text-sm font-semibold text-white">Weekly Passenger Volume</h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Distribution breakdown between Premium cabins and Economy class</p>
          </div>
          <div className="flex-1 w-full mt-4">
            <ReactECharts option={passengerVolumeOption} style={{ height: '100%', width: '100%' }} />
          </div>
        </div>

        {/* Delay Causes */}
        <div className="glass rounded-2xl p-5 border border-white/5 flex flex-col justify-between h-96">
          <div>
            <h3 className="text-sm font-semibold text-white">Operational Delay Distribution</h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Primary disruption factors causing scheduling deviations</p>
          </div>
          <div className="flex-1 w-full mt-4">
            <ReactECharts option={delayCausesOption} style={{ height: '100%', width: '100%' }} />
          </div>
        </div>
      </div>
    </div>
  );
}
