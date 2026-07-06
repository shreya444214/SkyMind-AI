'use client';

import React, { useState, useMemo } from 'react';
import { 
  Users, 
  Search, 
  Mail, 
  Phone, 
  Award, 
  Plane,
  X,
  Compass,
  Accessibility,
  Utensils,
  Baby,
  Calendar,
  DollarSign,
  ChevronLeft,
  ChevronRight,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Interfaces
interface FlightHistory {
  date: string;
  flightNumber: string;
  seat: string;
  class: 'First' | 'Business' | 'Economy';
  price: number;
  origin: string;
  destination: string;
  status: 'Completed' | 'Upcoming' | 'Cancelled';
}

interface SpecialRequirements {
  wheelchair: boolean;
  meals: string | null; // e.g., "Halal", "Vegan", "Kosher"
  infantBassinet: boolean;
  other?: string;
}

interface Passenger {
  id: string;
  name: string;
  email: string;
  phone: string;
  passport: string;
  loyaltyLevel: 'Bronze' | 'Silver' | 'Gold' | 'Platinum';
  miles: number;
  joinedDate: string;
  flightHistory: FlightHistory[];
  specialRequirements: SpecialRequirements;
}

// Extensive Premium Mock Data
const MOCK_PASSENGERS: Passenger[] = [
  {
    id: "pax-1",
    name: "Aisha Al-Thani",
    email: "aisha.althani@qatar.net.qa",
    phone: "+974 5554 3210",
    passport: "QA987211",
    loyaltyLevel: "Platinum",
    miles: 342150,
    joinedDate: "2021-04-12",
    flightHistory: [
      { date: "2026-05-10", flightNumber: "QR101", seat: "2A", class: "First", price: 6200, origin: "DOH", destination: "LHR", status: "Completed" },
      { date: "2026-06-01", flightNumber: "QR702", seat: "1K", class: "First", price: 8500, origin: "JFK", destination: "DOH", status: "Completed" },
      { date: "2026-07-15", flightNumber: "QR039", seat: "1E", class: "First", price: 5900, origin: "DOH", destination: "CDG", status: "Upcoming" }
    ],
    specialRequirements: {
      wheelchair: false,
      meals: "Halal (AVML)",
      infantBassinet: false,
      other: "Prefers cold towel on boarding"
    }
  },
  {
    id: "pax-2",
    name: "Marcus Aurelius Vance",
    email: "marcus.vance@vancetech.com",
    phone: "+1 212 555 0199",
    passport: "US4481029",
    loyaltyLevel: "Gold",
    miles: 185400,
    joinedDate: "2022-08-24",
    flightHistory: [
      { date: "2026-04-15", flightNumber: "QR701", seat: "6A", class: "Business", price: 4200, origin: "DOH", destination: "JFK", status: "Completed" },
      { date: "2026-05-20", flightNumber: "QR836", seat: "8E", class: "Business", price: 3100, origin: "DOH", destination: "BKK", status: "Completed" },
      { date: "2026-06-25", flightNumber: "QR944", seat: "7F", class: "Business", price: 3400, origin: "DOH", destination: "SIN", status: "Completed" }
    ],
    specialRequirements: {
      wheelchair: false,
      meals: "Gluten-Free (GFML)",
      infantBassinet: false,
    }
  },
  {
    id: "pax-3",
    name: "Fatima Al-Sayed",
    email: "f.alsayed@edu.qa",
    phone: "+974 6601 9922",
    passport: "QA112283",
    loyaltyLevel: "Silver",
    miles: 62300,
    joinedDate: "2024-01-15",
    flightHistory: [
      { date: "2026-03-10", flightNumber: "QR147", seat: "14B", class: "Economy", price: 820, origin: "DOH", destination: "MAD", status: "Completed" },
      { date: "2026-06-12", flightNumber: "QR101", seat: "18C", class: "Economy", price: 950, origin: "DOH", destination: "LHR", status: "Completed" }
    ],
    specialRequirements: {
      wheelchair: true,
      meals: "Halal (MOML)",
      infantBassinet: false,
      other: "Needs ramp assistance during boarding"
    }
  },
  {
    id: "pax-4",
    name: "Yuki Tanaka",
    email: "yuki.tanaka@tokyocorp.jp",
    phone: "+81 90 1234 5678",
    passport: "JP8802914",
    loyaltyLevel: "Platinum",
    miles: 452900,
    joinedDate: "2020-11-03",
    flightHistory: [
      { date: "2026-05-02", flightNumber: "QR806", seat: "3K", class: "First", price: 7100, origin: "NRT", destination: "DOH", status: "Completed" },
      { date: "2026-05-08", flightNumber: "QR101", seat: "2F", class: "First", price: 6100, origin: "DOH", destination: "LHR", status: "Completed" },
      { date: "2026-06-20", flightNumber: "QR102", seat: "1A", class: "First", price: 6200, origin: "LHR", destination: "DOH", status: "Completed" }
    ],
    specialRequirements: {
      wheelchair: false,
      meals: "Seafood Meal (SFML)",
      infantBassinet: false
    }
  },
  {
    id: "pax-5",
    name: "Amara Okeke",
    email: "amara.okeke@lagoslaw.ng",
    phone: "+234 803 555 1212",
    passport: "NG481920",
    loyaltyLevel: "Bronze",
    miles: 18200,
    joinedDate: "2025-05-18",
    flightHistory: [
      { date: "2026-02-14", flightNumber: "QR1403", seat: "28D", class: "Economy", price: 750, origin: "LOS", destination: "DOH", status: "Completed" }
    ],
    specialRequirements: {
      wheelchair: false,
      meals: null,
      infantBassinet: true,
      other: "Travelling with infant, bassinet requested"
    }
  },
  {
    id: "pax-6",
    name: "Jean-Pierre Dupont",
    email: "jp.dupont@paris.fr",
    phone: "+33 6 1234 5678",
    passport: "FR220198",
    loyaltyLevel: "Gold",
    miles: 198300,
    joinedDate: "2022-02-22",
    flightHistory: [
      { date: "2026-01-20", flightNumber: "QR039", seat: "7B", class: "Business", price: 3100, origin: "DOH", destination: "CDG", status: "Completed" },
      { date: "2026-03-12", flightNumber: "QR040", seat: "9K", class: "Business", price: 3400, origin: "CDG", destination: "DOH", status: "Completed" },
      { date: "2026-08-01", flightNumber: "QR702", seat: "5A", class: "Business", price: 5400, origin: "DOH", destination: "JFK", status: "Upcoming" }
    ],
    specialRequirements: {
      wheelchair: false,
      meals: "Low Sodium (LSML)",
      infantBassinet: false
    }
  },
  {
    id: "pax-7",
    name: "Emma Watson",
    email: "emma.watson@unwomen.org",
    phone: "+44 7700 900077",
    passport: "GB77192A",
    loyaltyLevel: "Platinum",
    miles: 289400,
    joinedDate: "2023-06-15",
    flightHistory: [
      { date: "2026-04-10", flightNumber: "QR101", seat: "4E", class: "Business", price: 4200, origin: "DOH", destination: "LHR", status: "Completed" },
      { date: "2026-05-12", flightNumber: "QR102", seat: "3A", class: "Business", price: 4200, origin: "LHR", destination: "DOH", status: "Completed" }
    ],
    specialRequirements: {
      wheelchair: false,
      meals: "Vegetarian Vegan (VGML)",
      infantBassinet: false
    }
  },
  {
    id: "pax-8",
    name: "Rajesh Koothrappali",
    email: "rajesh.k@caltech.edu",
    phone: "+1 626 555 8312",
    passport: "IN9812042",
    loyaltyLevel: "Bronze",
    miles: 24500,
    joinedDate: "2025-01-09",
    flightHistory: [
      { date: "2026-02-15", flightNumber: "QR542", seat: "32K", class: "Economy", price: 650, origin: "BOM", destination: "DOH", status: "Completed" }
    ],
    specialRequirements: {
      wheelchair: false,
      meals: "Hindu Non-Vegetarian (HNML)",
      infantBassinet: false
    }
  }
];

export default function PassengersPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [loyaltyFilter, setLoyaltyFilter] = useState<string>('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedPassenger, setSelectedPassenger] = useState<Passenger | null>(null);
  
  const itemsPerPage = 6;

  // Filter passengers based on search box and loyalty selector
  const filteredPassengers = useMemo(() => {
    return MOCK_PASSENGERS.filter(pax => {
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch = 
        pax.name.toLowerCase().includes(query) ||
        pax.email.toLowerCase().includes(query) ||
        pax.passport.toLowerCase().includes(query);
      
      const matchesLoyalty = loyaltyFilter === 'All' || pax.loyaltyLevel === loyaltyFilter;
      
      return matchesSearch && matchesLoyalty;
    });
  }, [searchQuery, loyaltyFilter]);

  // Paginated chunk
  const paginatedPassengers = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredPassengers.slice(start, start + itemsPerPage);
  }, [filteredPassengers, currentPage, itemsPerPage]);

  const totalPages = Math.ceil(filteredPassengers.length / itemsPerPage) || 1;

  // Style helper for Loyalty Levels
  const getLoyaltyBadgeStyles = (level: Passenger['loyaltyLevel']) => {
    switch (level) {
      case 'Platinum':
        return {
          card: 'bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950/45 border-indigo-500/30 text-indigo-200 shadow-[0_0_15px_rgba(99,102,241,0.25)] hover:border-indigo-400/50',
          badge: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
          glow: 'shadow-[inset_0_1px_1px_rgba(255,255,255,0.1),0_8px_20px_rgba(0,0,0,0.4)]',
          text: 'text-indigo-400'
        };
      case 'Gold':
        return {
          card: 'bg-gradient-to-br from-slate-900 via-slate-800 to-amber-950/45 border-[#C5A871]/40 text-[#d4be93] shadow-[0_0_15px_rgba(197,168,113,0.2)] hover:border-[#C5A871]/70',
          badge: 'bg-[#C5A871]/10 text-[#C5A871] border-[#C5A871]/20',
          glow: 'shadow-[inset_0_1px_1px_rgba(255,255,255,0.1),0_8px_20px_rgba(0,0,0,0.4)]',
          text: 'text-[#C5A871]'
        };
      case 'Silver':
        return {
          card: 'bg-gradient-to-br from-slate-900 via-slate-800 to-slate-700/30 border-slate-400/30 text-slate-200 shadow-[0_0_10px_rgba(148,163,184,0.15)] hover:border-slate-400/50',
          badge: 'bg-slate-400/10 text-slate-300 border-slate-400/20',
          glow: 'shadow-[inset_0_1px_1px_rgba(255,255,255,0.1),0_8px_15px_rgba(0,0,0,0.4)]',
          text: 'text-slate-300'
        };
      case 'Bronze':
      default:
        return {
          card: 'bg-gradient-to-br from-slate-900 via-slate-800 to-[#5C3E35]/20 border-[#A17A6E]/30 text-[#e2cfc9] shadow-md hover:border-[#A17A6E]/50',
          badge: 'bg-[#A17A6E]/10 text-[#A17A6E] border-[#A17A6E]/20',
          glow: 'shadow-md',
          text: 'text-[#A17A6E]'
        };
    }
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  return (
    <div className="space-y-6">
      {/* ────────────────── Header ────────────────── */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-heading font-extrabold text-white tracking-tight flex items-center gap-3">
            Passenger <span className="text-[#C5A871]">Manifest</span>
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Browse loyalty profiles, total accrued flight miles, service accommodations, and reservation history logs.
          </p>
        </div>
        <div className="bg-slate-900/60 border border-white/5 px-4 py-2 rounded-xl flex items-center gap-3 text-xs">
          <Users className="w-4 h-4 text-[#C5A871]" />
          <span className="text-slate-400">Total Registered:</span>
          <span className="text-white font-extrabold">{MOCK_PASSENGERS.length}</span>
        </div>
      </div>

      {/* ────────────────── Filters ────────────────── */}
      <div className="glass rounded-xl p-4 border border-white/5 bg-slate-900/40 flex flex-col md:flex-row gap-4 items-center">
        {/* Search */}
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search by name, email address, or passport ID..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full text-xs pl-10 pr-4 py-3 bg-slate-950/60 border border-white/5 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-[#C5A871] focus:ring-1 focus:ring-[#C5A871]/30 transition-all"
          />
        </div>

        {/* Loyalty Selector */}
        <div className="w-full md:w-64 flex flex-col gap-1.5 shrink-0">
          <div className="flex items-center justify-between text-[10px] text-slate-400 font-bold uppercase tracking-wider">
            <span>Privilege Club Class</span>
            {loyaltyFilter !== 'All' && (
              <button 
                onClick={() => setLoyaltyFilter('All')}
                className="text-[#C5A871] hover:underline normal-case text-[9px] cursor-pointer"
              >
                Clear filter
              </button>
            )}
          </div>
          <div className="flex bg-slate-950/60 p-1 border border-white/5 rounded-xl">
            {['All', 'Bronze', 'Silver', 'Gold', 'Platinum'].map((level) => (
              <button
                key={level}
                onClick={() => {
                  setLoyaltyFilter(level);
                  setCurrentPage(1);
                }}
                className={`flex-1 py-1.5 px-2 rounded-lg text-[10px] font-semibold transition-all cursor-pointer text-center ${
                  loyaltyFilter === level
                    ? 'bg-[#8D1B3D] text-white shadow-md'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ────────────────── Main Grid Layout ────────────────── */}
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Passengers Grid */}
        <div className="flex-1 w-full space-y-6">
          {paginatedPassengers.length === 0 ? (
            <div className="glass rounded-2xl border border-white/5 p-16 text-center text-slate-500 text-sm">
              <Compass className="w-12 h-12 text-slate-600 mx-auto mb-3 animate-pulse" />
              No passengers found matching your search or filters.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {paginatedPassengers.map((pax) => {
                const styles = getLoyaltyBadgeStyles(pax.loyaltyLevel);
                const isSelected = selectedPassenger?.id === pax.id;

                return (
                  <div
                    key={pax.id}
                    onClick={() => setSelectedPassenger(pax)}
                    className={`card-hover glass rounded-2xl border p-5 cursor-pointer transition-all ${styles.card} ${
                      isSelected ? 'ring-2 ring-[#C5A871] scale-[1.01]' : ''
                    }`}
                  >
                    {/* Card Header */}
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <h3 className="font-heading font-extrabold text-white text-base truncate">{pax.name}</h3>
                        <p className="text-[10px] font-mono text-slate-400 mt-0.5">{pax.passport}</p>
                      </div>
                      <span className={`text-[9px] uppercase font-bold tracking-widest px-2.5 py-1 rounded-full border ${styles.badge}`}>
                        {pax.loyaltyLevel}
                      </span>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-2 gap-4 my-5 bg-black/20 p-3 rounded-xl border border-white/5">
                      <div>
                        <span className="text-[9px] text-slate-500 block uppercase tracking-wider">Accrued Miles</span>
                        <span className="text-sm font-mono font-bold text-white mt-0.5 flex items-center gap-1.5">
                          <Award className="w-3.5 h-3.5 text-[#C5A871]" />
                          {pax.miles.toLocaleString()}
                        </span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-500 block uppercase tracking-wider">Member Since</span>
                        <span className="text-xs text-slate-300 mt-1 block">
                          {new Date(pax.joinedDate).toLocaleDateString([], { year: 'numeric', month: 'short' })}
                        </span>
                      </div>
                    </div>

                    {/* Contact Details */}
                    <div className="space-y-1.5 text-xs text-slate-400 border-t border-white/5 pt-3.5">
                      <div className="flex items-center gap-2 truncate">
                        <Mail className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                        <span className="truncate">{pax.email}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                        <span>{pax.phone}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-white/5 pt-4">
              <span className="text-xs text-slate-400">
                Showing <strong className="text-white">{(currentPage - 1) * itemsPerPage + 1}</strong> to{' '}
                <strong className="text-white">
                  {Math.min(currentPage * itemsPerPage, filteredPassengers.length)}
                </strong>{' '}
                of <strong className="text-white">{filteredPassengers.length}</strong> passengers
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="p-2 rounded-lg border border-white/5 bg-slate-900/60 text-slate-400 hover:text-white disabled:opacity-30 disabled:hover:text-slate-400 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    onClick={() => handlePageChange(p)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      currentPage === p
                        ? 'bg-[#8D1B3D] text-white border border-[#8D1B3D]'
                        : 'border border-white/5 bg-slate-900/60 text-slate-400 hover:text-white'
                    }`}
                  >
                    {p}
                  </button>
                ))}
                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="p-2 rounded-lg border border-white/5 bg-slate-900/60 text-slate-400 hover:text-white disabled:opacity-30 disabled:hover:text-slate-400 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ────────────────── Side Details Drawer/Panel ────────────────── */}
        <AnimatePresence>
          {selectedPassenger && (
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 50 }}
              transition={{ duration: 0.3 }}
              className="w-full lg:w-96 shrink-0 bg-slate-900/90 border border-white/5 rounded-2xl p-6 shadow-2xl space-y-6 relative"
            >
              {/* Close Button */}
              <button
                onClick={() => setSelectedPassenger(null)}
                className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Title Header */}
              <div className="space-y-1">
                <span className="text-[10px] text-[#C5A871] font-bold uppercase tracking-wider">Selected Passenger</span>
                <h2 className="text-xl font-heading font-extrabold text-white">{selectedPassenger.name}</h2>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[10px] text-slate-400 font-mono">ID: {selectedPassenger.id}</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span className="text-[10px] text-slate-400">Verified Profile</span>
                </div>
              </div>

              {/* Special Accommodations */}
              <div className="space-y-3.5 border-t border-white/5 pt-5">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Info className="w-4 h-4 text-[#C5A871]" />
                  Special Requirements
                </h4>
                <div className="grid grid-cols-1 gap-2.5">
                  {/* Wheelchair */}
                  <div className={`flex items-center justify-between p-3 rounded-xl border text-xs ${
                    selectedPassenger.specialRequirements.wheelchair
                      ? 'bg-amber-500/10 border-amber-500/20 text-amber-300'
                      : 'bg-slate-950/40 border-white/5 text-slate-500'
                  }`}>
                    <div className="flex items-center gap-2">
                      <Accessibility className="w-4 h-4 shrink-0" />
                      <span>Wheelchair Assistance</span>
                    </div>
                    <span className="font-extrabold text-[10px] uppercase">
                      {selectedPassenger.specialRequirements.wheelchair ? 'Yes' : 'No'}
                    </span>
                  </div>

                  {/* Meals */}
                  <div className={`flex items-center justify-between p-3 rounded-xl border text-xs ${
                    selectedPassenger.specialRequirements.meals
                      ? 'bg-indigo-500/10 border-indigo-500/20 text-indigo-300'
                      : 'bg-slate-950/40 border-white/5 text-slate-500'
                  }`}>
                    <div className="flex items-center gap-2">
                      <Utensils className="w-4 h-4 shrink-0" />
                      <span>Meal Preference</span>
                    </div>
                    <span className="font-semibold text-xs">
                      {selectedPassenger.specialRequirements.meals || 'Standard (None)'}
                    </span>
                  </div>

                  {/* Infant Bassinet */}
                  <div className={`flex items-center justify-between p-3 rounded-xl border text-xs ${
                    selectedPassenger.specialRequirements.infantBassinet
                      ? 'bg-cyan-500/10 border-cyan-500/20 text-cyan-300'
                      : 'bg-slate-950/40 border-white/5 text-slate-500'
                  }`}>
                    <div className="flex items-center gap-2">
                      <Baby className="w-4 h-4 shrink-0" />
                      <span>Infant Bassinet</span>
                    </div>
                    <span className="font-extrabold text-[10px] uppercase">
                      {selectedPassenger.specialRequirements.infantBassinet ? 'Yes' : 'No'}
                    </span>
                  </div>
                </div>

                {selectedPassenger.specialRequirements.other && (
                  <div className="bg-slate-950/50 border border-white/5 p-3 rounded-xl text-xs text-slate-400">
                    <span className="text-[10px] font-bold text-slate-500 block mb-1 uppercase tracking-wide">Support Notes</span>
                    {selectedPassenger.specialRequirements.other}
                  </div>
                )}
              </div>

              {/* Reservation Flight History */}
              <div className="space-y-3.5 border-t border-white/5 pt-5">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Plane className="w-4 h-4 text-[#C5A871]" />
                  Flight History
                </h4>
                <div className="space-y-3 max-h-[250px] overflow-y-auto pr-1">
                  {selectedPassenger.flightHistory.map((flight, idx) => {
                    const isUpcoming = flight.status === 'Upcoming';
                    const isCancelled = flight.status === 'Cancelled';
                    
                    let statusColor = 'text-emerald-400 bg-emerald-500/10';
                    if (isUpcoming) statusColor = 'text-amber-400 bg-amber-500/10';
                    if (isCancelled) statusColor = 'text-red-400 bg-red-500/10';

                    return (
                      <div key={idx} className="bg-slate-950/60 border border-white/5 p-3 rounded-xl space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="font-heading font-extrabold text-sm text-white">{flight.flightNumber}</span>
                          <span className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded-full ${statusColor}`}>
                            {flight.status}
                          </span>
                        </div>

                        <div className="flex justify-between items-center text-xs text-slate-300">
                          <div className="flex items-center gap-1">
                            <span className="font-bold text-white">{flight.origin}</span>
                            <span className="text-slate-500">➔</span>
                            <span className="font-bold text-white">{flight.destination}</span>
                          </div>
                          <span className="font-mono bg-white/5 border border-white/5 px-2 py-0.5 rounded text-[10px] text-[#C5A871]">
                            {flight.class}
                          </span>
                        </div>

                        <div className="flex justify-between items-center text-[10px] text-slate-400 border-t border-white/5 pt-2 mt-1">
                          <div className="flex items-center gap-1.5">
                            <Calendar className="w-3 h-3 text-slate-500" />
                            <span>{new Date(flight.date).toLocaleDateString([], { month: 'short', day: 'numeric', year: '2-digit' })}</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <span>Seat: <strong className="text-white">{flight.seat}</strong></span>
                            <span className="flex items-center text-slate-300 font-semibold font-mono">
                              <DollarSign className="w-3 h-3 text-emerald-500" />
                              {flight.price}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
