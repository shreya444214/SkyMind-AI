'use client';

import React, { useState, useMemo } from 'react';
import { 
  Briefcase, 
  Search, 
  Clock, 
  MapPin, 
  CheckCircle, 
  AlertCircle, 
  ChevronRight, 
  Plane,
  X,
  User,
  AlertTriangle,
  RefreshCw,
  HelpCircle,
  Truck
} from 'lucide-react';

// Interfaces
type Milestone = 'Bag Checked' | 'Security Cleared' | 'Loaded' | 'In Transit' | 'Arrived' | 'Reclaimed';

interface Baggage {
  id: string;
  tagNumber: string;
  flightNumber: string;
  ownerName: string;
  status: 'normal' | 'delayed' | 'missing';
  currentMilestone: Milestone;
  lastUpdated: string;
  location: string;
  weight: number; // kg
  disruptionReason?: string;
  resolutionStatus?: string;
  milestonesHistory: {
    name: Milestone;
    time: string;
    completed: boolean;
    location: string;
  }[];
}

// Mock Baggage Registry
const MOCK_BAGGAGE: Baggage[] = [
  {
    id: "bag-1",
    tagNumber: "QR-789210",
    flightNumber: "QR101",
    ownerName: "Aisha Al-Thani",
    status: "normal",
    currentMilestone: "Arrived",
    lastUpdated: "2026-06-28 14:32",
    location: "DOH baggage claim carousel 4",
    weight: 22.4,
    milestonesHistory: [
      { name: 'Bag Checked', time: '2026-06-28 07:15', completed: true, location: 'LHR Desk C2' },
      { name: 'Security Cleared', time: '2026-06-28 07:45', completed: true, location: 'LHR Security Zone 4' },
      { name: 'Loaded', time: '2026-06-28 08:30', completed: true, location: 'LHR Airside Loader' },
      { name: 'In Transit', time: '2026-06-28 09:10', completed: true, location: 'In Flight QR101' },
      { name: 'Arrived', time: '2026-06-28 14:20', completed: true, location: 'DOH Ramp Ground Handling' },
      { name: 'Reclaimed', time: '', completed: false, location: '' }
    ]
  },
  {
    id: "bag-2",
    tagNumber: "QR-342091",
    flightNumber: "QR702",
    ownerName: "Marcus Vance",
    status: "normal",
    currentMilestone: "Loaded",
    lastUpdated: "2026-06-28 15:10",
    location: "JFK Airside Cargo Hold",
    weight: 18.5,
    milestonesHistory: [
      { name: 'Bag Checked', time: '2026-06-28 12:45', completed: true, location: 'JFK Desk A12' },
      { name: 'Security Cleared', time: '2026-06-28 13:20', completed: true, location: 'JFK TSA Screening' },
      { name: 'Loaded', time: '2026-06-28 14:55', completed: true, location: 'JFK Gate B22 Hold' },
      { name: 'In Transit', time: '', completed: false, location: '' },
      { name: 'Arrived', time: '', completed: false, location: '' },
      { name: 'Reclaimed', time: '', completed: false, location: '' }
    ]
  },
  {
    id: "bag-3",
    tagNumber: "QR-110482",
    flightNumber: "QR039",
    ownerName: "Fatima Al-Sayed",
    status: "normal",
    currentMilestone: "Security Cleared",
    lastUpdated: "2026-06-28 15:25",
    location: "DOH North security belt",
    weight: 25.0,
    milestonesHistory: [
      { name: 'Bag Checked', time: '2026-06-28 15:00', completed: true, location: 'DOH Desk C12' },
      { name: 'Security Cleared', time: '2026-06-28 15:20', completed: true, location: 'DOH automated scanning' },
      { name: 'Loaded', time: '', completed: false, location: '' },
      { name: 'In Transit', time: '', completed: false, location: '' },
      { name: 'Arrived', time: '', completed: false, location: '' },
      { name: 'Reclaimed', time: '', completed: false, location: '' }
    ]
  },
  {
    id: "bag-4",
    tagNumber: "QR-902148",
    flightNumber: "QR101",
    ownerName: "Yuki Tanaka",
    status: "normal",
    currentMilestone: "Reclaimed",
    lastUpdated: "2026-06-28 14:50",
    location: "DOH baggage claim carousel 4",
    weight: 29.1,
    milestonesHistory: [
      { name: 'Bag Checked', time: '2026-06-28 07:10', completed: true, location: 'LHR Desk C1' },
      { name: 'Security Cleared', time: '2026-06-28 07:40', completed: true, location: 'LHR Security Zone 4' },
      { name: 'Loaded', time: '2026-06-28 08:35', completed: true, location: 'LHR Airside Loader' },
      { name: 'In Transit', time: '2026-06-28 09:10', completed: true, location: 'In Flight QR101' },
      { name: 'Arrived', time: '2026-06-28 14:20', completed: true, location: 'DOH Ramp Ground Handling' },
      { name: 'Reclaimed', time: '2026-06-28 14:48', completed: true, location: 'DOH carousel 4 (Retrieved)' }
    ]
  },
  {
    id: "bag-5",
    tagNumber: "QR-502188",
    flightNumber: "QR101",
    ownerName: "John Smith",
    status: "delayed",
    currentMilestone: "Security Cleared",
    lastUpdated: "2026-06-28 15:00",
    location: "LHR T4 Transfer Hub",
    weight: 21.0,
    disruptionReason: "Conveyor sortation fault: Bag missed the flight boarding window.",
    resolutionStatus: "Investigating / locating bag in LHR T4 transfer bins.",
    milestonesHistory: [
      { name: 'Bag Checked', time: '2026-06-28 07:05', completed: true, location: 'LHR Desk C6' },
      { name: 'Security Cleared', time: '2026-06-28 07:35', completed: true, location: 'LHR Conveyor sorting' },
      { name: 'Loaded', time: '', completed: false, location: '' },
      { name: 'In Transit', time: '', completed: false, location: '' },
      { name: 'Arrived', time: '', completed: false, location: '' },
      { name: 'Reclaimed', time: '', completed: false, location: '' }
    ]
  },
  {
    id: "bag-6",
    tagNumber: "QR-711928",
    flightNumber: "QR836",
    ownerName: "Sarah Jenkins",
    status: "missing",
    currentMilestone: "Loaded",
    lastUpdated: "2026-06-28 11:30",
    location: "DOH Transfer Belt B",
    weight: 19.8,
    disruptionReason: "Tight connecting flight window: Bag was left behind during aircraft transfer.",
    resolutionStatus: "Rerouted: Booked on upcoming flight QR838, scheduled arrival 19:40.",
    milestonesHistory: [
      { name: 'Bag Checked', time: '2026-06-28 04:10', completed: true, location: 'CDG Desk B4' },
      { name: 'Security Cleared', time: '2026-06-28 04:40', completed: true, location: 'CDG Security' },
      { name: 'Loaded', time: '2026-06-28 05:25', completed: true, location: 'CDG Hold' },
      { name: 'In Transit', time: '2026-06-28 06:00', completed: true, location: 'In Flight CDG-DOH' },
      { name: 'Arrived', time: '', completed: false, location: '' },
      { name: 'Reclaimed', time: '', completed: false, location: '' }
    ]
  }
];

const MILESTONES_ORDER: Milestone[] = ['Bag Checked', 'Security Cleared', 'Loaded', 'In Transit', 'Arrived', 'Reclaimed'];

export default function BaggageTrackerPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBagId, setSelectedBagId] = useState<string>("bag-1");
  const [activeTab, setActiveTab] = useState<'all' | 'disrupted'>('all');

  const selectedBag = useMemo(() => {
    return MOCK_BAGGAGE.find(bag => bag.id === selectedBagId) || MOCK_BAGGAGE[0];
  }, [selectedBagId]);

  // Filter bag list by search query (tag number, flight number, owner name)
  const filteredBags = useMemo(() => {
    return MOCK_BAGGAGE.filter(bag => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch = 
        bag.tagNumber.toLowerCase().includes(q) ||
        bag.flightNumber.toLowerCase().includes(q) ||
        bag.ownerName.toLowerCase().includes(q);
      
      const matchesTab = activeTab === 'all' || bag.status !== 'normal';
      
      return matchesSearch && matchesTab;
    });
  }, [searchQuery, activeTab]);

  // Resolution status styles
  const getDisruptionStatusColor = (status: Baggage['status']) => {
    switch (status) {
      case 'delayed':
        return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
      case 'missing':
        return 'text-rose-400 bg-rose-500/10 border-rose-500/20';
      default:
        return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
    }
  };

  return (
    <div className="space-y-6">
      {/* ────────────────── Header ────────────────── */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-heading font-extrabold text-white tracking-tight flex items-center gap-3">
            Baggage <span className="text-[#C5A871]">Tracing Desk</span>
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Real-time baggage tracking console, tag route verification, and baggage disruption logs.
          </p>
        </div>
        <div className="bg-slate-900/60 border border-white/5 px-4 py-2 rounded-xl flex items-center gap-3 text-xs">
          <Briefcase className="w-4 h-4 text-[#C5A871]" />
          <span className="text-slate-400">Total Tracked:</span>
          <span className="text-white font-extrabold">{MOCK_BAGGAGE.length}</span>
        </div>
      </div>

      {/* ────────────────── Split Layout ────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Left Panel: Search & Roster list */}
        <div className="lg:col-span-1 space-y-4">
          
          {/* Tabs */}
          <div className="flex bg-slate-950/60 p-1 border border-white/5 rounded-xl">
            <button
              onClick={() => setActiveTab('all')}
              className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer text-center ${
                activeTab === 'all'
                  ? 'bg-[#8D1B3D] text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              Active Registry
            </button>
            <button
              onClick={() => setActiveTab('disrupted')}
              className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer text-center flex items-center justify-center gap-1.5 ${
                activeTab === 'disrupted'
                  ? 'bg-rose-950 text-rose-300 border border-rose-500/20 shadow-md'
                  : 'text-slate-400 hover:text-rose-400 hover:bg-white/5'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              Disrupted Logs
            </button>
          </div>

          {/* Search box */}
          <div className="relative">
            <Search className="absolute left-3 top-3.5 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search tag number, flight, or owner..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs pl-9 pr-3 py-3 bg-slate-950/60 border border-white/5 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-[#C5A871] transition-all"
            />
          </div>

          {/* Baggage Cards List */}
          <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
            {filteredBags.map((bag) => {
              const isSelected = selectedBagId === bag.id;
              return (
                <div
                  key={bag.id}
                  onClick={() => setSelectedBagId(bag.id)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all flex flex-col gap-2.5 ${
                    isSelected 
                      ? 'border-[#C5A871] bg-slate-900/50 shadow-[0_0_15px_rgba(197,168,113,0.1)]'
                      : 'border-white/5 bg-slate-900/10 hover:border-white/10'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="font-mono text-xs font-bold text-white block">{bag.tagNumber}</span>
                      <span className="text-[10px] text-slate-500 block mt-0.5">Flight: <strong className="text-slate-300">{bag.flightNumber}</strong></span>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full border text-[9px] uppercase font-bold tracking-wider ${
                      bag.status === 'normal' 
                        ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' 
                        : bag.status === 'delayed'
                          ? 'text-amber-400 bg-amber-500/10 border-amber-500/20'
                          : 'text-rose-400 bg-rose-500/10 border-rose-500/20'
                    }`}>
                      {bag.status}
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-[10px] text-slate-400 border-t border-white/5 pt-2">
                    <span className="truncate">Owner: <strong className="text-slate-200">{bag.ownerName}</strong></span>
                    <span className="shrink-0">{bag.currentMilestone}</span>
                  </div>
                </div>
              );
            })}

            {filteredBags.length === 0 && (
              <div className="glass border border-white/5 rounded-2xl p-12 text-center text-xs text-slate-500">
                No luggage records matching the active filters.
              </div>
            )}
          </div>
        </div>

        {/* Right Panel: Interactive Tracing Timeline & Logs */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Baggage Detail & Timeline */}
          <div className="glass rounded-2xl border border-white/5 bg-slate-900/40 p-6 space-y-6">
            
            {/* Bag Header info */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/5 pb-5">
              <div>
                <span className="text-[10px] text-[#C5A871] font-bold uppercase tracking-wider block">Tag Details</span>
                <h2 className="text-xl font-mono font-extrabold text-white flex items-center gap-2">
                  {selectedBag.tagNumber}
                  <span className="text-slate-600 font-sans font-normal text-xs">| Route: {selectedBag.flightNumber}</span>
                </h2>
                <span className="text-xs text-slate-400 block mt-1">Owner Name: <strong className="text-slate-200">{selectedBag.ownerName}</strong> • Weight: <strong className="text-slate-200">{selectedBag.weight} kg</strong></span>
              </div>

              <div className="text-right sm:text-right text-[11px] text-slate-400">
                <span>Last Scan:</span>
                <p className="font-semibold text-white mt-0.5">{selectedBag.location}</p>
                <span className="text-[10px] text-slate-500">{selectedBag.lastUpdated}</span>
              </div>
            </div>

            {/* Tracing Timeline checkpoints */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#C5A871]" />
                Bag Route Journey
              </h3>

              {/* Horizontal Timeline */}
              <div className="relative pt-6 pb-2 px-1">
                {/* Connecting Line */}
                <div className="absolute top-[37px] left-8 right-8 h-0.5 bg-slate-800 z-0" />
                
                {/* Active Colored line */}
                <div 
                  className="absolute top-[37px] left-8 h-0.5 bg-[#C5A871] z-0 transition-all duration-700" 
                  style={{
                    width: `${
                      Math.max(
                        0,
                        (MILESTONES_ORDER.indexOf(selectedBag.currentMilestone) / (MILESTONES_ORDER.length - 1)) * 90
                      )
                    }%`
                  }}
                />

                {/* Milestones nodes */}
                <div className="flex justify-between relative z-10">
                  {MILESTONES_ORDER.map((milestone, idx) => {
                    const activeIndex = MILESTONES_ORDER.indexOf(selectedBag.currentMilestone);
                    const isCompleted = idx <= activeIndex;
                    const isCurrent = idx === activeIndex;

                    const matchHistory = selectedBag.milestonesHistory.find(m => m.name === milestone);
                    const timeStr = matchHistory?.time || '';
                    const locStr = matchHistory?.location || '';

                    return (
                      <div key={milestone} className="flex flex-col items-center text-center w-16">
                        {/* Dot */}
                        <div 
                          className={`w-6 h-6 rounded-full flex items-center justify-center border text-[10px] font-bold transition-all duration-300 ${
                            isCurrent
                              ? 'bg-[#8D1B3D] border-[#C5A871] text-white scale-110 shadow-[0_0_10px_rgba(197,168,113,0.4)]'
                              : isCompleted
                                ? 'bg-slate-900 border-[#C5A871] text-[#C5A871]'
                                : 'bg-slate-950 border-slate-800 text-slate-600'
                          }`}
                        >
                          {isCompleted && !isCurrent ? '✓' : idx + 1}
                        </div>

                        {/* Label */}
                        <span className={`text-[9px] font-bold mt-2 leading-tight ${
                          isCurrent 
                            ? 'text-white' 
                            : isCompleted 
                              ? 'text-slate-300' 
                              : 'text-slate-500'
                        }`}>
                          {milestone}
                        </span>

                        {/* Info details below node */}
                        {timeStr && (
                          <div className="hidden sm:block mt-1">
                            <span className="text-[8px] text-slate-500 block leading-none font-mono">{timeStr.split(' ')[1]}</span>
                            <span className="text-[7px] text-slate-400 truncate max-w-[70px] block mt-0.5 leading-none" title={locStr}>{locStr}</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

              </div>
            </div>

            {/* If bag has status delayed or missing, display the Disruption Banner inside timeline area */}
            {selectedBag.status !== 'normal' && (
              <div className="bg-rose-500/5 border border-rose-500/20 rounded-xl p-4.5 space-y-2">
                <div className="flex items-center gap-2 text-rose-400 text-xs font-bold uppercase tracking-wider">
                  <AlertCircle className="w-4 h-4 text-rose-500" />
                  <span>Luggage Disruption Alert</span>
                </div>
                <div className="space-y-1.5 text-xs">
                  <p className="text-slate-300">
                    <strong className="text-white">Reason:</strong> {selectedBag.disruptionReason}
                  </p>
                  <p className="text-slate-300">
                    <strong className="text-white">Resolution Pipeline:</strong> {selectedBag.resolutionStatus}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Bottom disruption registry logger logs */}
          <div className="glass rounded-2xl border border-white/5 bg-slate-900/20 p-6 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-500" />
              Recent Baggage Disruption Roster
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs text-slate-300">
                <thead>
                  <tr className="border-b border-white/5 text-[9px] text-slate-500 font-bold uppercase tracking-wider">
                    <th className="pb-2">Tag No</th>
                    <th className="pb-2">Flight</th>
                    <th className="pb-2">Passenger</th>
                    <th className="pb-2">Status</th>
                    <th className="pb-2">Current Location</th>
                    <th className="pb-2 text-right">Updated</th>
                  </tr>
                </thead>
                <tbody>
                  {MOCK_BAGGAGE.filter(b => b.status !== 'normal').map(bag => (
                    <tr 
                      key={bag.id}
                      onClick={() => setSelectedBagId(bag.id)}
                      className="border-b border-white/5 last:border-0 hover:bg-white/2 cursor-pointer transition-all"
                    >
                      <td className="py-2.5 font-mono font-extrabold text-[#C5A871]">{bag.tagNumber}</td>
                      <td className="py-2.5 font-bold text-white">{bag.flightNumber}</td>
                      <td className="py-2.5 text-slate-300">{bag.ownerName}</td>
                      <td className="py-2.5">
                        <span className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded-full border ${getDisruptionStatusColor(bag.status)}`}>
                          {bag.status}
                        </span>
                      </td>
                      <td className="py-2.5 text-slate-400">{bag.location}</td>
                      <td className="py-2.5 text-right font-mono text-[10px] text-slate-500">{bag.lastUpdated.split(' ')[1]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
