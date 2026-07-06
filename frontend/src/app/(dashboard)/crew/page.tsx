'use client';

import React, { useState, useMemo } from 'react';
import { 
  Users, 
  Search, 
  Shield, 
  Languages, 
  Clock, 
  CheckCircle, 
  AlertTriangle, 
  Moon, 
  User, 
  Filter,
  Check,
  ChevronDown
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';

// Interfaces
interface CrewMember {
  id: string;
  name: string;
  avatarSeed: string; // Used for customized initial avatar lookups
  role: 'Pilot' | 'Cabin Crew';
  position: 'Captain' | 'First Officer' | 'Senior Purser' | 'Flight Attendant';
  languages: string[];
  status: 'available' | 'on duty' | 'leave' | 'off-duty';
  dutyHoursThisMonth: number;
}

// Initial Mock Crew
const INITIAL_CREW: CrewMember[] = [
  {
    id: "crew-1",
    name: "Capt. Khalid Al-Jaber",
    avatarSeed: "pilot1",
    role: "Pilot",
    position: "Captain",
    languages: ["Arabic", "English", "French"],
    status: "available",
    dutyHoursThisMonth: 82
  },
  {
    id: "crew-2",
    name: "F/O Fatima Al-Sayed",
    avatarSeed: "pilot2",
    role: "Pilot",
    position: "First Officer",
    languages: ["Arabic", "English"],
    status: "on duty",
    dutyHoursThisMonth: 94
  },
  {
    id: "crew-3",
    name: "Senior Purser Mariam Al-Khalf",
    avatarSeed: "purser1",
    role: "Cabin Crew",
    position: "Senior Purser",
    languages: ["Arabic", "English", "German"],
    status: "available",
    dutyHoursThisMonth: 108
  },
  {
    id: "crew-4",
    name: "Flight Attendant Sophia Dubois",
    avatarSeed: "attendant1",
    role: "Cabin Crew",
    position: "Flight Attendant",
    languages: ["English", "French", "Spanish"],
    status: "leave",
    dutyHoursThisMonth: 40
  },
  {
    id: "crew-5",
    name: "Capt. Sarah Jenkins",
    avatarSeed: "pilot3",
    role: "Pilot",
    position: "Captain",
    languages: ["English", "Spanish"],
    status: "available",
    dutyHoursThisMonth: 98 // Near regulatory limit of 100!
  },
  {
    id: "crew-6",
    name: "F/O Amine Hani",
    avatarSeed: "pilot4",
    role: "Pilot",
    position: "First Officer",
    languages: ["Arabic", "English", "Italian"],
    status: "off-duty",
    dutyHoursThisMonth: 65
  },
  {
    id: "crew-7",
    name: "Flight Attendant Min-Ji Kim",
    avatarSeed: "attendant2",
    role: "Cabin Crew",
    position: "Flight Attendant",
    languages: ["Korean", "English", "Japanese"],
    status: "on duty",
    dutyHoursThisMonth: 118 // Near regulatory limit of 120!
  },
  {
    id: "crew-8",
    name: "Flight Attendant Alexander Wright",
    avatarSeed: "attendant3",
    role: "Cabin Crew",
    position: "Flight Attendant",
    languages: ["English", "Russian"],
    status: "available",
    dutyHoursThisMonth: 74
  }
];

export default function CrewRegistryPage() {
  const { user } = useAuthStore();
  const [crewList, setCrewList] = useState<CrewMember[]>(INITIAL_CREW);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'All' | 'Pilot' | 'Cabin Crew'>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | 'available' | 'on duty' | 'leave' | 'off-duty'>('All');
  
  // Active editing state for status switcher dropdown
  const [activeSwitcherId, setActiveSwitcherId] = useState<string | null>(null);

  // Check if active user is OPS Manager or Admin to allow updates
  const isOpsOrAdmin = useMemo(() => {
    if (!user?.role) return false;
    const role = user.role.toLowerCase().trim();
    return ['admin', 'ops_manager', 'ops', 'operations_manager', 'operations manager'].includes(role);
  }, [user]);

  // Filter roster
  const filteredCrew = useMemo(() => {
    return crewList.filter((c) => {
      const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase().trim());
      const matchesRole = roleFilter === 'All' || c.role === roleFilter;
      const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [crewList, searchQuery, roleFilter, statusFilter]);

  // Update crew status function (only for authorized roles)
  const handleUpdateStatus = (crewId: string, newStatus: CrewMember['status']) => {
    setCrewList((prev) =>
      prev.map((c) => (c.id === crewId ? { ...c, status: newStatus } : c))
    );
    setActiveSwitcherId(null);
  };

  // Color helper for statuses
  const getStatusBadge = (status: CrewMember['status']) => {
    switch (status) {
      case 'available':
        return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
      case 'on duty':
        return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
      case 'leave':
        return 'text-rose-400 bg-rose-500/10 border-rose-500/20';
      case 'off-duty':
      default:
        return 'text-slate-400 bg-slate-500/10 border-slate-500/20';
    }
  };

  return (
    <div className="space-y-6">
      {/* ────────────────── Header ────────────────── */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-heading font-extrabold text-white tracking-tight flex items-center gap-3">
            Crew Registry & <span className="text-[#C5A871]">Compliance</span>
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Real-time flight deck and cabin crew roster, duty compliance monitors, and operational registry updates.
          </p>
        </div>
        <div className="bg-slate-900/60 border border-white/5 px-4 py-2 rounded-xl flex items-center gap-3 text-xs">
          <Shield className="w-4 h-4 text-[#C5A871]" />
          <span className="text-slate-400">OPS Manager Permissions:</span>
          {isOpsOrAdmin ? (
            <span className="text-emerald-400 font-extrabold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Enabled
            </span>
          ) : (
            <span className="text-amber-400 font-extrabold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" /> Read-Only
            </span>
          )}
        </div>
      </div>

      {/* ────────────────── Filters ────────────────── */}
      <div className="glass rounded-xl p-4 border border-white/5 bg-slate-900/40 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
        {/* Search */}
        <div className="md:col-span-2 space-y-1.5">
          <label className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Search Crew Member</label>
          <div className="relative">
            <Search className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search by crew name, initials..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs pl-9 pr-3 py-2.5 bg-slate-950/60 border border-white/5 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-[#C5A871] transition-all"
            />
          </div>
        </div>

        {/* Role Filter */}
        <div className="space-y-1.5">
          <label className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Department</label>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as any)}
            className="w-full text-xs px-3 py-2.5 bg-slate-950/60 border border-white/5 rounded-xl text-white focus:outline-none focus:border-[#C5A871] transition-all"
          >
            <option value="All">All Roles</option>
            <option value="Pilot">Pilots (Flight Deck)</option>
            <option value="Cabin Crew">Cabin Crew</option>
          </select>
        </div>

        {/* Status Filter */}
        <div className="space-y-1.5">
          <label className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Operational Status</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="w-full text-xs px-3 py-2.5 bg-slate-950/60 border border-white/5 rounded-xl text-white focus:outline-none focus:border-[#C5A871] transition-all"
          >
            <option value="All">All Statuses</option>
            <option value="available">Available</option>
            <option value="on duty">On Duty</option>
            <option value="leave">On Leave</option>
            <option value="off-duty">Off Duty</option>
          </select>
        </div>
      </div>

      {/* ────────────────── Crew Grid ────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {filteredCrew.map((crew) => {
          // Calculations for regulatory limits
          const limit = crew.role === 'Pilot' ? 100 : 120;
          const ratio = (crew.dutyHoursThisMonth / limit) * 100;
          const isWarning = ratio >= 90; // Warn if at 90% or above

          return (
            <div 
              key={crew.id}
              className="glass rounded-2xl border border-white/5 p-5 bg-slate-900/25 flex flex-col justify-between space-y-4 hover:border-white/10 transition-all card-hover"
            >
              {/* Top Details & Avatar */}
              <div className="flex items-start gap-3">
                {/* Photo Placeholder */}
                <div className="w-12 h-12 rounded-xl bg-slate-800 border border-white/10 flex items-center justify-center text-slate-400 font-bold text-lg overflow-hidden shrink-0">
                  {crew.name.split(' ').pop()?.charAt(0) || <User className="w-5 h-5 text-slate-400" />}
                </div>

                <div className="space-y-0.5 min-w-0">
                  <h3 className="text-sm font-extrabold text-white font-heading truncate">{crew.name}</h3>
                  <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                    <span className="font-semibold text-slate-300">{crew.role}</span>
                    <span>•</span>
                    <span className="truncate">{crew.position}</span>
                  </div>
                </div>
              </div>

              {/* Status Section */}
              <div className="relative pt-2 border-t border-white/5">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wide">Status</span>
                  
                  {isOpsOrAdmin ? (
                    <div className="relative">
                      <button
                        onClick={() => setActiveSwitcherId(activeSwitcherId === crew.id ? null : crew.id)}
                        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-bold uppercase transition-all cursor-pointer ${getStatusBadge(
                          crew.status
                        )}`}
                      >
                        {crew.status}
                        <ChevronDown className="w-3 h-3 text-current" />
                      </button>

                      {/* Dropdown Menu */}
                      {activeSwitcherId === crew.id && (
                        <>
                          <div 
                            className="fixed inset-0 z-10" 
                            onClick={() => setActiveSwitcherId(null)}
                          />
                          <div className="absolute right-0 mt-1 w-32 bg-slate-950 border border-white/10 rounded-xl shadow-2xl p-1 z-20 space-y-0.5">
                            {(['available', 'on duty', 'leave', 'off-duty'] as const).map((st) => (
                              <button
                                key={st}
                                onClick={() => handleUpdateStatus(crew.id, st)}
                                className={`w-full text-left px-2 py-1.5 rounded-lg text-[10px] font-bold uppercase flex items-center justify-between cursor-pointer transition-all ${
                                  crew.status === st
                                    ? 'bg-[#8D1B3D]/30 text-white'
                                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                                }`}
                              >
                                {st}
                                {crew.status === st && <Check className="w-3 h-3 text-[#C5A871]" />}
                              </button>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  ) : (
                    <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold uppercase ${getStatusBadge(crew.status)}`}>
                      {crew.status}
                    </span>
                  )}
                </div>
              </div>

              {/* Languages Spoken */}
              <div className="flex items-center gap-2">
                <Languages className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                <div className="flex flex-wrap gap-1">
                  {crew.languages.map((lang, idx) => (
                    <span key={idx} className="bg-slate-950/60 border border-white/5 text-[9px] font-medium text-slate-400 px-2 py-0.5 rounded">
                      {lang}
                    </span>
                  ))}
                </div>
              </div>

              {/* Duty hours compliance indicator */}
              <div className="space-y-1.5 pt-2 border-t border-white/5">
                <div className="flex justify-between text-[10px]">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-500" />
                    Duty Time (Month)
                  </span>
                  <span className={`font-mono font-bold ${isWarning ? 'text-rose-400' : 'text-slate-200'}`}>
                    {crew.dutyHoursThisMonth} / {limit} hrs
                  </span>
                </div>

                {/* Progress bar */}
                <div className="h-1.5 bg-slate-950 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-500 ${
                      isWarning 
                        ? 'bg-gradient-to-r from-red-500 to-rose-600' 
                        : 'bg-gradient-to-r from-[#8D1B3D] to-[#C5A871]'
                    }`}
                    style={{ width: `${ratio}%` }}
                  />
                </div>

                {/* Compliance Alert */}
                {isWarning && (
                  <div className="flex items-center gap-1 text-[9px] text-rose-400 bg-rose-500/5 border border-rose-500/10 p-1.5 rounded mt-1">
                    <AlertTriangle className="w-3 h-3 text-rose-500 shrink-0" />
                    <span>Nearing regulatory safety limit ({limit} hrs max)</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {filteredCrew.length === 0 && (
          <div className="col-span-full glass border border-white/5 rounded-2xl p-16 text-center text-slate-500 text-sm">
            <Users className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            No crew members match the active filtering constraints.
          </div>
        )}
      </div>
    </div>
  );
}
