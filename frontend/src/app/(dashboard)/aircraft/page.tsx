'use client';

import React, { useState, useMemo } from 'react';
import { 
  Wrench, 
  Settings, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  X, 
  Search, 
  Filter,
  CheckCircle,
  FileText,
  Activity,
  Plus
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Interfaces
interface Aircraft {
  id: string;
  registration: string;
  model: string;
  flightHours: number;
  status: 'active' | 'maintenance' | 'grounded';
  engineWear: number; // 0-100%
  flightCycles: number;
  lastMaintenanceDate: string;
  nextInspectionDate: string;
}

interface MaintenanceChecklist {
  id: string;
  aircraftId: string;
  task: string;
  category: 'A-Check' | 'B-Check' | 'C-Check' | 'Engine Overhaul' | 'Avionics Calibration';
  dueDate: string;
  items: { text: string; done: boolean }[];
  status: 'Scheduled' | 'In Progress' | 'Completed';
  engineer?: string;
}

// Initial Mock Data
const INITIAL_FLEET: Aircraft[] = [
  {
    id: "ac-1",
    registration: "A7-ALA",
    model: "Airbus A350-900",
    flightHours: 14250,
    status: "active",
    engineWear: 42,
    flightCycles: 1820,
    lastMaintenanceDate: "2026-05-10",
    nextInspectionDate: "2026-08-15"
  },
  {
    id: "ac-2",
    registration: "A7-BEB",
    model: "Boeing 777-300ER",
    flightHours: 26400,
    status: "maintenance",
    engineWear: 78, // High wear -> triggered check
    flightCycles: 3410,
    lastMaintenanceDate: "2026-06-20",
    nextInspectionDate: "2026-07-10"
  },
  {
    id: "ac-3",
    registration: "A7-BHA",
    model: "Boeing 787-9 Dreamliner",
    flightHours: 9800,
    status: "active",
    engineWear: 28,
    flightCycles: 1120,
    lastMaintenanceDate: "2026-04-05",
    nextInspectionDate: "2026-09-01"
  },
  {
    id: "ac-4",
    registration: "A7-APA",
    model: "Airbus A380-800",
    flightHours: 32100,
    status: "grounded",
    engineWear: 88,
    flightCycles: 4150,
    lastMaintenanceDate: "2026-02-14",
    nextInspectionDate: "2026-07-02"
  }
];

const INITIAL_CHECKLISTS: MaintenanceChecklist[] = [
  {
    id: "chk-1",
    aircraftId: "ac-2",
    task: "Main Engine Blade Inspection & Core Replacement",
    category: "Engine Overhaul",
    dueDate: "2026-07-10",
    status: "In Progress",
    engineer: "Lead Eng. Tariq Mansour",
    items: [
      { text: "Borescope inspection of turbine blades", done: true },
      { text: "Inspect compressor rotor assemblies for micro-fissures", done: true },
      { text: "Replace HP compressor seals", done: false },
      { text: "Recalibrate dual ECU throttle resolvers", done: false }
    ]
  },
  {
    id: "chk-2",
    aircraftId: "ac-1",
    task: "Cabin Air Pressurization & Pneumatics Test",
    category: "A-Check",
    dueDate: "2026-08-15",
    status: "Scheduled",
    items: [
      { text: "Inspect outflow valve seal gaskets", done: false },
      { text: "Test bleed air high pressure valves", done: false },
      { text: "Calibrate pilot static system gauges", done: false }
    ]
  },
  {
    id: "chk-3",
    aircraftId: "ac-4",
    task: "Heavy Structural D-Check Inspection",
    category: "C-Check",
    dueDate: "2026-07-02",
    status: "Scheduled",
    items: [
      { text: "Perform ultrasound scans on main wing spars", done: false },
      { text: "Inspect landing gear shock struts and hydraulics", done: false },
      { text: "Test anti-skid brake wear margins", done: false }
    ]
  }
];

export default function AircraftFleetDashboard() {
  const [fleet, setFleet] = useState<Aircraft[]>(INITIAL_FLEET);
  const [checklists, setChecklists] = useState<MaintenanceChecklist[]>(INITIAL_CHECKLISTS);
  const [selectedAircraftId, setSelectedAircraftId] = useState<string>("ac-1");
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const selectedAircraft = useMemo(() => {
    return fleet.find(ac => ac.id === selectedAircraftId) || fleet[0];
  }, [fleet, selectedAircraftId]);

  const activeAircraftChecklists = useMemo(() => {
    return checklists.filter(chk => chk.aircraftId === selectedAircraftId);
  }, [checklists, selectedAircraftId]);

  // Filter fleet list
  const filteredFleet = useMemo(() => {
    return fleet.filter(ac => {
      const matchesSearch = ac.registration.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
                            ac.model.toLowerCase().includes(searchQuery.toLowerCase().trim());
      const matchesStatus = statusFilter === 'all' || ac.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [fleet, searchQuery, statusFilter]);

  // Toggle checkbox in maintenance list
  const handleToggleCheckItem = (chkId: string, itemIdx: number) => {
    setChecklists(prev => prev.map(chk => {
      if (chk.id !== chkId) return chk;
      const updatedItems = chk.items.map((item, idx) => 
        idx === itemIdx ? { ...item, done: !item.done } : item
      );
      // If all items are checked, set status to completed
      const allDone = updatedItems.every(i => i.done);
      return {
        ...chk,
        items: updatedItems,
        status: allDone ? 'Completed' : 'In Progress'
      };
    }));
  };

  // Status style helper
  const getStatusBadge = (status: Aircraft['status']) => {
    switch (status) {
      case 'active':
        return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
      case 'maintenance':
        return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
      case 'grounded':
      default:
        return 'text-rose-400 bg-rose-500/10 border-rose-500/20';
    }
  };

  return (
    <div className="space-y-6">
      {/* ────────────────── Header ────────────────── */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-heading font-extrabold text-white tracking-tight flex items-center gap-3">
            Aircraft Fleet <span className="text-[#C5A871]">Dashboard</span>
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Real-time fleet airworthiness tracker, turbine wear analysis, and line maintenance schedules.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-slate-900/60 border border-white/5 px-4 py-2 rounded-xl flex items-center gap-3 text-xs">
            <Activity className="w-4 h-4 text-[#C5A871]" />
            <span className="text-slate-400">Total Fleet:</span>
            <span className="text-white font-extrabold">{fleet.length}</span>
          </div>
        </div>
      </div>

      {/* ────────────────── Main Roster Grid & Split Panel ────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Fleet List Grid */}
        <div className="lg:col-span-2 space-y-4">
          
          {/* List Search Filters */}
          <div className="glass rounded-xl p-4 border border-white/5 bg-slate-900/40 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
              <input
                type="text"
                placeholder="Search registration / model (e.g. A7-ALA)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xs pl-9 pr-3 py-2.5 bg-slate-950/60 border border-white/5 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-[#C5A871] transition-all"
              />
            </div>
            
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs px-3 py-2.5 bg-slate-950/60 border border-white/5 rounded-xl text-white focus:outline-none focus:border-[#C5A871] transition-all w-full sm:w-44"
            >
              <option value="all">All Airworthiness</option>
              <option value="active">Active (In Service)</option>
              <option value="maintenance">Maintenance</option>
              <option value="grounded">Grounded</option>
            </select>
          </div>

          {/* Fleet Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredFleet.map((ac) => {
              const isSelected = selectedAircraftId === ac.id;
              return (
                <div
                  key={ac.id}
                  onClick={() => setSelectedAircraftId(ac.id)}
                  className={`card-hover glass rounded-2xl border p-5 cursor-pointer transition-all flex flex-col justify-between space-y-4 ${
                    isSelected 
                      ? 'border-[#C5A871] bg-slate-900/55 shadow-[0_0_15px_rgba(197,168,113,0.15)]' 
                      : 'border-white/5 bg-slate-900/10'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 block">Registration</span>
                      <span className="font-heading font-extrabold text-lg text-white block mt-0.5">{ac.registration}</span>
                      <span className="text-[11px] text-slate-400 block mt-0.5">{ac.model}</span>
                    </div>
                    <span className={`px-2.5 py-0.5 rounded-full border text-[9px] uppercase font-extrabold tracking-widest ${getStatusBadge(ac.status)}`}>
                      {ac.status}
                    </span>
                  </div>

                  {/* Operational Metrics */}
                  <div className="grid grid-cols-2 gap-4 my-2 border-t border-b border-white/5 py-3">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-slate-500 shrink-0" />
                      <div>
                        <span className="text-[9px] uppercase text-slate-500 font-bold block">Flight Hours</span>
                        <span className="font-mono text-xs font-bold text-white">{ac.flightHours.toLocaleString()} hrs</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Wrench className="w-4 h-4 text-slate-500 shrink-0" />
                      <div>
                        <span className="text-[9px] uppercase text-slate-500 font-bold block">Flight Cycles</span>
                        <span className="font-mono text-xs font-bold text-white">{ac.flightCycles.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  {/* Engine Wear Progress Alert */}
                  <div>
                    <div className="flex justify-between text-[10px] mb-1.5">
                      <span className="text-slate-400 font-semibold">Accumulated Engine Wear</span>
                      <span className={`font-bold font-mono ${ac.engineWear >= 70 ? 'text-rose-400' : 'text-slate-300'}`}>
                        {ac.engineWear}%
                      </span>
                    </div>
                    <div className="h-1.5 bg-slate-950 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${
                          ac.engineWear >= 70
                            ? 'bg-gradient-to-r from-red-500 to-rose-600'
                            : 'bg-gradient-to-r from-[#8D1B3D] to-[#C5A871]'
                        }`}
                        style={{ width: `${ac.engineWear}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Side: Maintenance Logs and Circular Wear Gauges */}
        <div className="glass rounded-2xl border border-white/5 bg-slate-900/50 p-6 space-y-6">
          {/* Header */}
          <div className="border-b border-white/5 pb-4">
            <span className="text-[10px] text-[#C5A871] font-bold uppercase tracking-wider block">Inspecting Airframe</span>
            <h2 className="text-xl font-heading font-extrabold text-white">{selectedAircraft.registration}</h2>
            <p className="text-[11px] text-slate-400 mt-0.5">{selectedAircraft.model}</p>
          </div>

          {/* Wear Circular Indicators */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#C5A871]" />
              Wear Gauges & Diagnostics
            </h3>

            <div className="flex items-center justify-around py-3 bg-black/25 rounded-2xl border border-white/5">
              
              {/* Wear Circle 1: Engine Wear */}
              <div className="flex flex-col items-center space-y-2">
                <div className="relative w-20 h-20">
                  {/* SVG Circle background */}
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                    <path
                      className="text-slate-800"
                      strokeWidth="3"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <path
                      className={selectedAircraft.engineWear >= 70 ? "text-red-500" : "text-[#C5A871]"}
                      strokeWidth="3"
                      strokeDasharray={`${selectedAircraft.engineWear}, 100`}
                      strokeLinecap="round"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-mono text-sm font-extrabold text-white">{selectedAircraft.engineWear}%</span>
                  </div>
                </div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">Turbine Wear</span>
              </div>

              {/* Wear Circle 2: Flight Cycles (scaled to a cycle limit e.g. 5000 max) */}
              <div className="flex flex-col items-center space-y-2">
                <div className="relative w-20 h-20">
                  {/* SVG Circle background */}
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                    <path
                      className="text-slate-800"
                      strokeWidth="3"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <path
                      className="text-indigo-400"
                      strokeWidth="3"
                      strokeDasharray={`${Math.min((selectedAircraft.flightCycles / 5000) * 100, 100)}, 100`}
                      strokeLinecap="round"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-mono text-sm font-extrabold text-white">{selectedAircraft.flightCycles}</span>
                  </div>
                </div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">Cycles / 5k Limit</span>
              </div>
            </div>
          </div>

          {/* Maintenance checklists for active aircraft */}
          <div className="space-y-4 pt-4 border-t border-white/5">
            <div className="flex justify-between items-center">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#C5A871]" />
                Upcoming Inspections
              </h3>
            </div>

            {activeAircraftChecklists.length === 0 ? (
              <div className="bg-slate-950/40 border border-white/5 rounded-xl p-4 text-center text-xs text-slate-500">
                No inspections scheduled for this airframe registration.
              </div>
            ) : (
              <div className="space-y-4">
                {activeAircraftChecklists.map((chk) => (
                  <div key={chk.id} className="bg-slate-950/70 border border-white/5 rounded-xl p-4 space-y-3">
                    <div className="flex justify-between items-start gap-1">
                      <div>
                        <span className="text-[8px] bg-slate-900 border border-white/10 text-[#C5A871] font-bold px-2 py-0.5 rounded font-mono">
                          {chk.category}
                        </span>
                        <h4 className="text-xs font-extrabold text-white mt-1.5">{chk.task}</h4>
                      </div>
                      <span className={`text-[8px] uppercase font-bold px-2 py-0.5 rounded-full shrink-0 ${
                        chk.status === 'Completed'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                      }`}>
                        {chk.status}
                      </span>
                    </div>

                    {/* Engineer profile */}
                    {chk.engineer && (
                      <p className="text-[10px] text-slate-500 font-medium">Assigned: <strong className="text-slate-300">{chk.engineer}</strong></p>
                    )}

                    {/* Checklist items */}
                    <div className="space-y-1.5 border-t border-white/5 pt-2.5">
                      {chk.items.map((item, idx) => (
                        <label 
                          key={idx} 
                          className="flex items-start gap-2.5 text-xs text-slate-400 hover:text-white cursor-pointer select-none"
                        >
                          <input 
                            type="checkbox" 
                            checked={item.done}
                            onChange={() => handleToggleCheckItem(chk.id, idx)}
                            className="w-3.5 h-3.5 mt-0.5 border border-white/10 rounded accent-[#8D1B3D] shrink-0" 
                          />
                          <span className={item.done ? "line-through text-slate-600" : ""}>{item.text}</span>
                        </label>
                      ))}
                    </div>

                    <div className="text-[9px] text-slate-500 flex justify-between pt-1 border-t border-white/5 border-dashed">
                      <span>Inspection Due Date:</span>
                      <span className="font-semibold text-slate-300">
                        {new Date(chk.dueDate).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Historical Logs */}
          <div className="space-y-3 pt-4 border-t border-white/5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#C5A871]" />
              Historical Inspect Logs
            </h3>

            <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1">
              <div className="bg-slate-950/40 p-2.5 rounded-lg border border-white/5 text-[10px] space-y-1.5">
                <div className="flex justify-between items-center text-slate-400">
                  <span className="font-extrabold text-white flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    C-Check Routine Check
                  </span>
                  <span>2026-06-20</span>
                </div>
                <p className="text-slate-500">Completed full pressure calibration, structural wing fatigue scan (all cleared).</p>
              </div>

              <div className="bg-slate-950/40 p-2.5 rounded-lg border border-white/5 text-[10px] space-y-1.5">
                <div className="flex justify-between items-center text-slate-400">
                  <span className="font-extrabold text-white flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    APU Igniter Replacement
                  </span>
                  <span>2026-05-18</span>
                </div>
                <p className="text-slate-500">Replaced auxiliary power unit starter igniters and ran full electrical system diagnostics.</p>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
