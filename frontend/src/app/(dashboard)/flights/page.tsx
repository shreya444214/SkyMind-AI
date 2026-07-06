'use client';

import React, { useState, useEffect, useRef } from 'react';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import {
  Plane,
  Plus,
  Edit2,
  Trash2,
  Search,
  SlidersHorizontal,
  Calendar,
  MapPin,
  Clock,
  X,
  AlertTriangle,
  User,
  Users,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Clock3,
  Shield,
  Activity,
  CheckCircle,
  TrendingUp,
  AlertOctagon,
  FileText
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Types
interface AirportPoint {
  airport_code: string;
  airport_name: string;
  gate?: string | null;
  terminal?: string | null;
  scheduled: string;
  actual?: string | null;
}

interface Flight {
  id: string;
  flight_number: string;
  airline: string;
  aircraft_id?: string | null;
  departure: AirportPoint;
  arrival: AirportPoint;
  status: 'scheduled' | 'boarding' | 'departed' | 'in_flight' | 'landed' | 'cancelled' | 'delayed';
  delay_minutes: number;
  delay_reason?: string | null;
  passengers_count: number;
  capacity: number;
}

// Initial offline data for a robust demo mode
const INITIAL_DEMO_FLIGHTS: Flight[] = [
  {
    id: "demo-1",
    flight_number: "QR101",
    airline: "Qatar Airways",
    aircraft_id: "A350-900",
    departure: {
      airport_code: "DOH",
      airport_name: "Hamad International Airport",
      gate: "B4",
      terminal: "1",
      scheduled: new Date(Date.now() - 2 * 3600000).toISOString(),
      actual: new Date(Date.now() - 1.8 * 3600000).toISOString()
    },
    arrival: {
      airport_code: "LHR",
      airport_name: "London Heathrow Airport",
      gate: "T4-12",
      terminal: "4",
      scheduled: new Date(Date.now() + 4 * 3600000).toISOString(),
      actual: null
    },
    status: "in_flight",
    delay_minutes: 0,
    delay_reason: null,
    passengers_count: 245,
    capacity: 283
  },
  {
    id: "demo-2",
    flight_number: "QR702",
    airline: "Qatar Airways",
    aircraft_id: "A380-800",
    departure: {
      airport_code: "JFK",
      airport_name: "John F. Kennedy International Airport",
      gate: "B22",
      terminal: "4",
      scheduled: new Date(Date.now() - 5 * 3600000).toISOString(),
      actual: new Date(Date.now() - 4.2 * 3600000).toISOString()
    },
    arrival: {
      airport_code: "DOH",
      airport_name: "Hamad International Airport",
      gate: "A9",
      terminal: "1",
      scheduled: new Date(Date.now() + 7 * 3600000).toISOString(),
      actual: null
    },
    status: "delayed",
    delay_minutes: 48,
    delay_reason: "Late incoming aircraft turnaround",
    passengers_count: 488,
    capacity: 517
  },
  {
    id: "demo-3",
    flight_number: "QR039",
    airline: "Qatar Airways",
    aircraft_id: "B777-300ER",
    departure: {
      airport_code: "DOH",
      airport_name: "Hamad International Airport",
      gate: "C12",
      terminal: "1",
      scheduled: new Date(Date.now() + 20 * 60000).toISOString(),
      actual: null
    },
    arrival: {
      airport_code: "CDG",
      airport_name: "Charles de Gaulle Airport",
      gate: "2E-41",
      terminal: "2E",
      scheduled: new Date(Date.now() + 6 * 3600000).toISOString(),
      actual: null
    },
    status: "boarding",
    delay_minutes: 0,
    delay_reason: null,
    passengers_count: 312,
    capacity: 358
  },
  {
    id: "demo-4",
    flight_number: "QR944",
    airline: "Qatar Airways",
    aircraft_id: "B787-9",
    departure: {
      airport_code: "DOH",
      airport_name: "Hamad International Airport",
      gate: "E3",
      terminal: "1",
      scheduled: new Date(Date.now() + 4 * 3600000).toISOString(),
      actual: null
    },
    arrival: {
      airport_code: "SIN",
      airport_name: "Singapore Changi Airport",
      gate: "T3-B2",
      terminal: "3",
      scheduled: new Date(Date.now() + 11 * 3600000).toISOString(),
      actual: null
    },
    status: "scheduled",
    delay_minutes: 0,
    delay_reason: null,
    passengers_count: 210,
    capacity: 254
  },
  {
    id: "demo-5",
    flight_number: "QR836",
    airline: "Qatar Airways",
    aircraft_id: "B777-300ER",
    departure: {
      airport_code: "DOH",
      airport_name: "Hamad International Airport",
      gate: "C2",
      terminal: "1",
      scheduled: new Date(Date.now() - 10 * 3600000).toISOString(),
      actual: new Date(Date.now() - 10 * 3600000).toISOString()
    },
    arrival: {
      airport_code: "BKK",
      airport_name: "Suvarnabhumi Airport",
      gate: "G11",
      terminal: "1",
      scheduled: new Date(Date.now() - 3 * 3600000).toISOString(),
      actual: new Date(Date.now() - 3.2 * 3600000).toISOString()
    },
    status: "landed",
    delay_minutes: 0,
    delay_reason: null,
    passengers_count: 334,
    capacity: 358
  },
  {
    id: "demo-6",
    flight_number: "QR147",
    airline: "Qatar Airways",
    aircraft_id: "A350-900",
    departure: {
      airport_code: "DOH",
      airport_name: "Hamad International Airport",
      gate: "B1",
      terminal: "1",
      scheduled: new Date(Date.now() + 8 * 3600000).toISOString(),
      actual: null
    },
    arrival: {
      airport_code: "MAD",
      airport_name: "Madrid Barajas Airport",
      gate: "T4-S1",
      terminal: "4",
      scheduled: new Date(Date.now() + 15 * 3600000).toISOString(),
      actual: null
    },
    status: "cancelled",
    delay_minutes: 0,
    delay_reason: "Severe convective weather storm across flight path airspace",
    passengers_count: 0,
    capacity: 283
  }
];

// Helper for crew list generation based on flight number
const getFlightDetails = (flightNumber: string) => {
  const hash = flightNumber.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const captains = ["Capt. Khalid Al-Jaber", "Capt. Tariq Al-Mahmoud", "Capt. Sarah Jenkins", "Capt. Jean-Luc Picard", "Capt. Yuki Tanaka"];
  const firstOfficers = ["F/O Amine Hani", "F/O Fatima Al-Sayed", "F/O Liam O'Connor", "F/O John Miller", "F/O Rajesh Kumar"];
  const cabinCrew = [
    ["Mariam Al-Khalf", "Sophia Dubois", "Min-Ji Kim", "Carlos Santana", "Elena Petrova"],
    ["Yasmin El-Amin", "Alexander Wright", "Chloe Lefebvre", "Kenji Sato", "Amina Bello"],
    ["Layla Mansour", "Oliver Hansen", "Emma Smith", "David Villa", "Mei-Ling Chen"]
  ];
  return {
    captain: captains[hash % captains.length],
    firstOfficer: firstOfficers[(hash + 2) % firstOfficers.length],
    cabinCrew: cabinCrew[hash % cabinCrew.length],
  };
};

import { useTenantStore } from '@/store/tenantStore';

export default function FlightManagementPage() {
  const { user } = useAuthStore();
  const { currentTenant } = useTenantStore();
  const localMockFlights = useRef<Flight[]>([]);

  // Generate flights dynamically matched to current active tenant and global carriers
  const getTenantFlights = (tenantCode: string, airlineName: string, hub: string): Flight[] => {
    const globalAirlines = [
      { name: airlineName, code: tenantCode, hub: hub },
      { name: 'IndiGo Airlines', code: '6E', hub: 'DEL' },
      { name: 'Etihad Airways', code: 'EY', hub: 'AUH' },
      { name: 'Emirates', code: 'EK', hub: 'DXB' },
      { name: 'Qatar Airways', code: 'QR', hub: 'DOH' },
      { name: 'Air India', code: 'AI', hub: 'BOM' },
      { name: 'Singapore Airlines', code: 'SQ', hub: 'SIN' },
      { name: 'Delta Air Lines', code: 'DL', hub: 'ATL' },
      { name: 'Lufthansa', code: 'LH', hub: 'FRA' },
      { name: 'British Airways', code: 'BA', hub: 'LHR' },
      { name: 'Air France', code: 'AF', hub: 'CDG' },
      { name: 'Japan Airlines', code: 'JL', hub: 'HND' },
      { name: 'Qantas', code: 'QF', hub: 'SYD' },
    ];

    const dests = ["LHR", "JFK", "SIN", "CDG", "HND", "DEL", "BOM", "DXB", "SYD", "FRA", "CCU", "BLR", "ORD", "MIA", "ATL", "AUH"];
    const statuses: Flight['status'][] = ["in_flight", "boarding", "delayed", "scheduled", "landed", "in_flight", "delayed"];
    
    return Array.from({ length: 36 }).map((_, idx) => {
      const carrier = globalAirlines[idx % globalAirlines.length];
      const isOutbound = idx % 2 === 0;
      const originCode = isOutbound ? carrier.hub : dests[idx % dests.length];
      const destCode = isOutbound ? dests[(idx + 3) % dests.length] : carrier.hub;
      const status = statuses[idx % statuses.length];

      return {
        id: `global-flight-${idx + 1}`,
        flight_number: `${carrier.code}${101 + idx * 7}`,
        airline: carrier.name,
        aircraft_id: idx % 3 === 0 ? "A350-900" : (idx % 2 === 0 ? "B787-9" : "A320neo"),
        departure: {
          airport_code: originCode,
          airport_name: `${originCode} International Airport`,
          gate: `B${(idx % 12) + 1}`,
          terminal: `${(idx % 3) + 1}`,
          scheduled: new Date(Date.now() - (idx % 5) * 3600000).toISOString()
        },
        arrival: {
          airport_code: destCode,
          airport_name: `${destCode} International Airport`,
          gate: `A${(idx % 15) + 1}`,
          terminal: `${(idx % 2) + 1}`,
          scheduled: new Date(Date.now() + (5 + idx % 6) * 3600000).toISOString()
        },
        status: status,
        delay_minutes: status === 'delayed' ? 45 : 0,
        delay_reason: status === 'delayed' ? 'Late inbound aircraft arrival & slot restriction' : null,
        passengers_count: 180 + (idx * 9) % 110,
        capacity: 300
      };
    });
  };

  // States
  const [flights, setFlights] = useState<Flight[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isApiOffline, setIsApiOffline] = useState(false);

  // Pagination & Filtering
  const [page, setPage] = useState(1);
  const [limit] = useState(8);
  const [totalPages, setTotalPages] = useState(1);
  const [totalFlights, setTotalFlights] = useState(0);

  const [statusFilter, setStatusFilter] = useState('all');
  const [originFilter, setOriginFilter] = useState('');
  const [destFilter, setDestFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Selected details drawer
  const [selectedFlight, setSelectedFlight] = useState<Flight | null>(null);

  // Modals
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [flightToEdit, setFlightToEdit] = useState<Flight | null>(null);
  const [flightToDelete, setFlightToDelete] = useState<Flight | null>(null);

  // Form Fields
  const [formData, setFormData] = useState({
    flight_number: '',
    airline: 'Qatar Airways',
    aircraft_id: 'A350-900',
    departure_code: '',
    departure_name: '',
    departure_gate: '',
    departure_terminal: '',
    departure_scheduled: '',
    departure_actual: '',
    arrival_code: '',
    arrival_name: '',
    arrival_gate: '',
    arrival_terminal: '',
    arrival_scheduled: '',
    arrival_actual: '',
    status: 'scheduled',
    delay_minutes: '0',
    delay_reason: '',
    passengers_count: '0',
    capacity: '300'
  });

  const [formError, setFormError] = useState('');

  // Access control check
  const isAdminOrOps = () => {
    if (!user?.role) return false;
    const role = user.role.toLowerCase().trim();
    return ['admin', 'ops_manager', 'ops', 'operations_manager', 'operations manager'].includes(role);
  };

  // Fetch flights
  const fetchFlights = async () => {
    setRefreshing(true);
    try {
      let list: Flight[] = [];

      // 1. Try Live ADS-B endpoint first for real live aircraft data
      try {
        const liveRes = await api.get('/flights/live');
        if (liveRes.data && liveRes.data.data && liveRes.data.data.length > 0) {
          list = liveRes.data.data.map((f: any, idx: number) => ({
            id: `live-${idx + 1}`,
            flight_number: f.flight_number || `FL${101 + idx}`,
            airline: f.airline || 'Global Airways',
            aircraft_id: 'A350-900',
            departure: {
              airport_code: f.origin || 'DEL',
              airport_name: f.origin_name || `${f.origin || 'DEL'} Airport`,
              gate: `B${(idx % 12) + 1}`,
              terminal: '1',
              scheduled: new Date(Date.now() - (idx % 4) * 3600000).toISOString()
            },
            arrival: {
              airport_code: f.destination || 'LHR',
              airport_name: f.destination_name || `${f.destination || 'LHR'} Airport`,
              gate: `A${(idx % 15) + 1}`,
              terminal: '2',
              scheduled: new Date(Date.now() + (5 + idx % 6) * 3600000).toISOString()
            },
            status: f.status || 'in_flight',
            delay_minutes: f.status === 'delayed' ? 35 : 0,
            delay_reason: f.status === 'delayed' ? 'Air traffic slot control' : null,
            passengers_count: 220,
            capacity: 300
          }));
        }
      } catch (e) {
        console.log("Live ADS-B fetch note, trying db endpoint...");
      }

      // 2. If live list is empty, try DB endpoint
      if (list.length === 0) {
        const res = await api.get('/flights');
        if (res.data && res.data.success && res.data.data && res.data.data.length > 0) {
          list = res.data.data;
        }
      }

      // 3. Fallback to 36+ global flights dataset if both endpoints are empty
      if (list.length === 0) {
        list = [...localMockFlights.current];
      }

      // Client-side filtering
      if (statusFilter !== 'all') {
        list = list.filter(f => f.status === statusFilter);
      }
      if (originFilter.trim()) {
        const org = originFilter.toUpperCase().trim();
        list = list.filter(f => f.departure.airport_code.toUpperCase().includes(org) || f.departure.airport_name.toUpperCase().includes(org));
      }
      if (destFilter.trim()) {
        const dst = destFilter.toUpperCase().trim();
        list = list.filter(f => f.arrival.airport_code.toUpperCase().includes(dst) || f.arrival.airport_name.toUpperCase().includes(dst));
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        list = list.filter(f => 
          f.flight_number.toLowerCase().includes(q) ||
          f.airline.toLowerCase().includes(q)
        );
      }

      const startIndex = (page - 1) * limit;
      const paginatedList = list.slice(startIndex, startIndex + limit);

      setFlights(paginatedList);
      setTotalPages(Math.ceil(list.length / limit) || 1);
      setTotalFlights(list.length);
      setIsApiOffline(false);
    } catch (err) {
      console.log("Using local global flight generator.");
      setIsApiOffline(true);

      let mockList = [...localMockFlights.current];

      if (statusFilter !== 'all') {
        mockList = mockList.filter(f => f.status === statusFilter);
      }
      if (originFilter.trim()) {
        const org = originFilter.toUpperCase().trim();
        mockList = mockList.filter(f => f.departure.airport_code.toUpperCase().includes(org) || f.departure.airport_name.toUpperCase().includes(org));
      }
      if (destFilter.trim()) {
        const dst = destFilter.toUpperCase().trim();
        mockList = mockList.filter(f => f.arrival.airport_code.toUpperCase().includes(dst) || f.arrival.airport_name.toUpperCase().includes(dst));
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        mockList = mockList.filter(f => 
          f.flight_number.toLowerCase().includes(q) ||
          f.airline.toLowerCase().includes(q)
        );
      }

      const startIndex = (page - 1) * limit;
      const paginatedList = mockList.slice(startIndex, startIndex + limit);

      setFlights(paginatedList);
      setTotalPages(Math.ceil(mockList.length / limit) || 1);
      setTotalFlights(mockList.length);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    localMockFlights.current = getTenantFlights(currentTenant.code, currentTenant.name, currentTenant.hub);
    fetchFlights();
  }, [currentTenant, page, statusFilter, originFilter, destFilter, dateFilter, searchQuery]);

  // Handle open Create Modal
  const handleOpenCreate = () => {
    if (!isAdminOrOps()) return;
    setFormData({
      flight_number: 'QR',
      airline: 'Qatar Airways',
      aircraft_id: 'A350-900',
      departure_code: 'DOH',
      departure_name: 'Hamad International Airport',
      departure_gate: '',
      departure_terminal: '1',
      departure_scheduled: new Date().toISOString().substring(0, 16),
      departure_actual: '',
      arrival_code: '',
      arrival_name: '',
      arrival_gate: '',
      arrival_terminal: '',
      arrival_scheduled: new Date(Date.now() + 6 * 3600000).toISOString().substring(0, 16),
      arrival_actual: '',
      status: 'scheduled',
      delay_minutes: '0',
      delay_reason: '',
      passengers_count: '0',
      capacity: '300'
    });
    setFormError('');
    setIsCreateOpen(true);
  };

  // Handle open Edit Modal
  const handleOpenEdit = (flight: Flight, e: React.MouseEvent) => {
    e.stopPropagation(); // prevent drawer opening
    if (!isAdminOrOps()) return;
    setFlightToEdit(flight);
    setFormData({
      flight_number: flight.flight_number,
      airline: flight.airline,
      aircraft_id: flight.aircraft_id || '',
      departure_code: flight.departure.airport_code,
      departure_name: flight.departure.airport_name,
      departure_gate: flight.departure.gate || '',
      departure_terminal: flight.departure.terminal || '',
      departure_scheduled: flight.departure.scheduled ? new Date(flight.departure.scheduled).toISOString().substring(0, 16) : '',
      departure_actual: flight.departure.actual ? new Date(flight.departure.actual).toISOString().substring(0, 16) : '',
      arrival_code: flight.arrival.airport_code,
      arrival_name: flight.arrival.airport_name,
      arrival_gate: flight.arrival.gate || '',
      arrival_terminal: flight.arrival.terminal || '',
      arrival_scheduled: flight.arrival.scheduled ? new Date(flight.arrival.scheduled).toISOString().substring(0, 16) : '',
      arrival_actual: flight.arrival.actual ? new Date(flight.arrival.actual).toISOString().substring(0, 16) : '',
      status: flight.status,
      delay_minutes: String(flight.delay_minutes),
      delay_reason: flight.delay_reason || '',
      passengers_count: String(flight.passengers_count),
      capacity: String(flight.capacity)
    });
    setFormError('');
    setIsEditOpen(true);
  };

  // Handle open Delete Modal
  const handleOpenDelete = (flight: Flight, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isAdminOrOps()) return;
    setFlightToDelete(flight);
    setIsDeleteOpen(true);
  };

  // Form Submit: Create Flight
  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    // Validations
    if (!formData.flight_number.trim() || formData.flight_number === 'QR') {
      setFormError('Flight number is required.');
      return;
    }
    if (formData.departure_code.length !== 3 || formData.arrival_code.length !== 3) {
      setFormError('Airport codes must be exactly 3 letters.');
      return;
    }
    if (!formData.departure_scheduled || !formData.arrival_scheduled) {
      setFormError('Departure and arrival schedule times are required.');
      return;
    }
    if (new Date(formData.departure_scheduled) >= new Date(formData.arrival_scheduled)) {
      setFormError('Arrival time must be after departure time.');
      return;
    }

    const payload = {
      flight_number: formData.flight_number.toUpperCase().trim(),
      airline: formData.airline,
      aircraft_id: formData.aircraft_id || null,
      departure: {
        airport_code: formData.departure_code.toUpperCase().trim(),
        airport_name: formData.departure_name,
        gate: formData.departure_gate || null,
        terminal: formData.departure_terminal || null,
        scheduled: new Date(formData.departure_scheduled).toISOString(),
        actual: null
      },
      arrival: {
        airport_code: formData.arrival_code.toUpperCase().trim(),
        airport_name: formData.arrival_name,
        gate: formData.arrival_gate || null,
        terminal: formData.arrival_terminal || null,
        scheduled: new Date(formData.arrival_scheduled).toISOString(),
        actual: null
      },
      status: formData.status as any,
      delay_minutes: Number(formData.delay_minutes || 0),
      delay_reason: formData.delay_reason || null,
      passengers_count: Number(formData.passengers_count || 0),
      capacity: Number(formData.capacity || 300)
    };

    try {
      if (isApiOffline) {
        const newFlight: Flight = {
          id: `demo-${Date.now()}`,
          ...payload
        };
        localMockFlights.current = [newFlight, ...localMockFlights.current];
      } else {
        await api.post('/flights', payload);
      }
      setIsCreateOpen(false);
      fetchFlights();
    } catch (err: any) {
      setFormError(err.response?.data?.detail || 'Failed to create flight document.');
    }
  };

  // Form Submit: Edit Flight
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!flightToEdit) return;
    setFormError('');

    if (formData.departure_code.length !== 3 || formData.arrival_code.length !== 3) {
      setFormError('Airport codes must be exactly 3 letters.');
      return;
    }
    if (new Date(formData.departure_scheduled) >= new Date(formData.arrival_scheduled)) {
      setFormError('Arrival time must be after departure time.');
      return;
    }

    const payload = {
      flight_number: formData.flight_number.toUpperCase().trim(),
      airline: formData.airline,
      aircraft_id: formData.aircraft_id || null,
      departure: {
        airport_code: formData.departure_code.toUpperCase().trim(),
        airport_name: formData.departure_name,
        gate: formData.departure_gate || null,
        terminal: formData.departure_terminal || null,
        scheduled: new Date(formData.departure_scheduled).toISOString(),
        actual: formData.departure_actual ? new Date(formData.departure_actual).toISOString() : null
      },
      arrival: {
        airport_code: formData.arrival_code.toUpperCase().trim(),
        airport_name: formData.arrival_name,
        gate: formData.arrival_gate || null,
        terminal: formData.arrival_terminal || null,
        scheduled: new Date(formData.arrival_scheduled).toISOString(),
        actual: formData.arrival_actual ? new Date(formData.arrival_actual).toISOString() : null
      },
      status: formData.status as any,
      delay_minutes: Number(formData.delay_minutes || 0),
      delay_reason: formData.delay_reason || null,
      passengers_count: Number(formData.passengers_count || 0),
      capacity: Number(formData.capacity || 300)
    };

    try {
      if (isApiOffline) {
        localMockFlights.current = localMockFlights.current.map(f =>
          f.id === flightToEdit.id ? { ...f, ...payload } : f
        );
        // Sync selected flight if drawer open
        if (selectedFlight?.id === flightToEdit.id) {
          setSelectedFlight({ ...selectedFlight, ...payload });
        }
      } else {
        await api.put(`/flights/${flightToEdit.id}`, payload);
        if (selectedFlight?.id === flightToEdit.id) {
          const res = await api.get(`/flights/${flightToEdit.id}`);
          if (res.data && res.data.success) {
            setSelectedFlight(res.data.data);
          }
        }
      }
      setIsEditOpen(false);
      fetchFlights();
    } catch (err: any) {
      setFormError(err.response?.data?.detail || 'Failed to update flight document.');
    }
  };

  // Action: Delete Flight
  const handleDeleteConfirm = async () => {
    if (!flightToDelete) return;
    try {
      if (isApiOffline) {
        localMockFlights.current = localMockFlights.current.filter(f => f.id !== flightToDelete.id);
      } else {
        await api.delete(`/flights/${flightToDelete.id}`);
      }
      if (selectedFlight?.id === flightToDelete.id) {
        setSelectedFlight(null);
      }
      setIsDeleteOpen(false);
      fetchFlights();
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to delete flight document.');
    }
  };

  return (
    <div className="space-y-6">
      {/* ────────────────── Header ────────────────── */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-heading font-extrabold text-white tracking-tight flex items-center gap-3">
            Flight Management <span className="text-[#C5A871]">Desk</span>
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Dispatcher console for route assignments, delays logging, schedule adjustments, and CRUD operations.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchFlights}
            disabled={refreshing}
            className="btn-outline flex items-center gap-2 text-xs py-2.5 px-4 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            {refreshing ? 'Refreshing...' : 'Sync Logs'}
          </button>
          
          {isAdminOrOps() && (
            <button
              onClick={handleOpenCreate}
              className="btn-primary flex items-center gap-2 text-xs py-2.5 px-4 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Dispatch New Flight
            </button>
          )}
        </div>
      </div>

      {/* API offline warning banner */}
      {isApiOffline && (
        <div className="glass border border-amber-500/20 bg-amber-500/5 rounded-xl p-3.5 flex items-center gap-3 text-xs text-amber-300">
          <AlertOctagon className="w-5 h-5 text-amber-500 shrink-0" />
          <div>
            <strong className="font-bold">FastAPI Connection Offline</strong> — Running flight dispatcher desk in interactive frontend simulator. All CRUD operations will persist in memory.
          </div>
        </div>
      )}

      {/* ────────────────── Filters ────────────────── */}
      <div className="glass rounded-xl p-4 border border-white/5 bg-slate-900/40 grid grid-cols-1 md:grid-cols-5 gap-3.5 items-end">
        <div>
          <label className="text-[10px] text-slate-400 font-bold block mb-1.5 uppercase tracking-wider">Search Desk</label>
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-500" />
            <input
              type="text"
              placeholder="QR Flight / Airline"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs pl-8 pr-3 py-2 bg-slate-950 border border-white/5 rounded-lg text-white focus:outline-none focus:border-[#C5A871] transition-colors"
            />
          </div>
        </div>

        <div>
          <label className="text-[10px] text-slate-400 font-bold block mb-1.5 uppercase tracking-wider">Status</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full text-xs px-3 py-2 bg-slate-950 border border-white/5 rounded-lg text-white focus:outline-none focus:border-[#C5A871] transition-colors"
          >
            <option value="all">All Statuses</option>
            <option value="scheduled">Scheduled</option>
            <option value="boarding">Boarding</option>
            <option value="departed">Departed</option>
            <option value="in_flight">In Flight</option>
            <option value="landed">Landed</option>
            <option value="delayed">Delayed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        <div>
          <label className="text-[10px] text-slate-400 font-bold block mb-1.5 uppercase tracking-wider">Origin Code</label>
          <input
            type="text"
            placeholder="e.g. DOH"
            value={originFilter}
            onChange={(e) => setOriginFilter(e.target.value)}
            maxLength={3}
            className="w-full text-xs px-3 py-2 bg-slate-950 border border-white/5 rounded-lg text-white placeholder-slate-600 focus:outline-none focus:border-[#C5A871] transition-colors uppercase"
          />
        </div>

        <div>
          <label className="text-[10px] text-slate-400 font-bold block mb-1.5 uppercase tracking-wider">Dest Code</label>
          <input
            type="text"
            placeholder="e.g. JFK"
            value={destFilter}
            onChange={(e) => setDestFilter(e.target.value)}
            maxLength={3}
            className="w-full text-xs px-3 py-2 bg-slate-950 border border-white/5 rounded-lg text-white placeholder-slate-600 focus:outline-none focus:border-[#C5A871] transition-colors uppercase"
          />
        </div>

        <div>
          <label className="text-[10px] text-slate-400 font-bold block mb-1.5 uppercase tracking-wider">Departure Date</label>
          <div className="relative">
            <Calendar className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-500" />
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full text-xs pl-8 pr-3 py-2 bg-slate-950 border border-white/5 rounded-lg text-white focus:outline-none focus:border-[#C5A871] transition-colors"
            />
          </div>
        </div>
      </div>

      {/* ────────────────── Main Table/Detail Split ────────────────── */}
      <div className="flex flex-col lg:flex-row gap-6 relative">
        {/* Table Area */}
        <div className="flex-1 overflow-x-auto glass rounded-2xl border border-white/5 shadow-xl bg-slate-900/10">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="border-b border-white/5 text-[10px] text-slate-400 font-bold uppercase tracking-wider bg-slate-950/20">
                <th className="p-4">Flight</th>
                <th className="p-4">Route</th>
                <th className="p-4">Equipment</th>
                <th className="p-4">Scheduled Departure</th>
                <th className="p-4">Scheduled Arrival</th>
                <th className="p-4 text-center">Delay</th>
                <th className="p-4">Status</th>
                {isAdminOrOps() && <th className="p-4 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={isAdminOrOps() ? 8 : 7} className="p-12 text-center">
                    <div className="flex flex-col items-center justify-center gap-3">
                      <div className="w-8 h-8 border-2 border-[#C5A871] border-t-transparent rounded-full animate-spin" />
                      <span className="text-[10px] text-slate-500 uppercase tracking-widest">Polling Scheduler Desk...</span>
                    </div>
                  </td>
                </tr>
              ) : flights.length === 0 ? (
                <tr>
                  <td colSpan={isAdminOrOps() ? 8 : 7} className="p-12 text-center text-slate-500 text-xs">
                    No flight records found matching the active filters.
                  </td>
                </tr>
              ) : (
                flights.map((flight) => {
                  const isSelected = selectedFlight?.id === flight.id;
                  
                  // Badge styling
                  let badge = 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20';
                  if (flight.status === 'boarding') badge = 'text-amber-400 bg-amber-500/10 border-amber-500/20';
                  if (flight.status === 'departed' || flight.status === 'in_flight') badge = 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
                  if (flight.status === 'landed') badge = 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
                  if (flight.status === 'delayed') badge = 'text-red-400 bg-red-500/10 border-red-500/20';
                  if (flight.status === 'cancelled') badge = 'text-slate-400 bg-slate-500/10 border-slate-500/20';

                  const depTime = new Date(flight.departure.scheduled);
                  const arrTime = new Date(flight.arrival.scheduled);

                  return (
                    <tr
                      key={flight.id}
                      onClick={() => setSelectedFlight(flight)}
                      className={`border-b border-white/5 last:border-0 text-xs text-slate-300 cursor-pointer transition-all hover:bg-white/2 ${
                        isSelected ? 'bg-[#8D1B3D]/5 border-l-4 border-l-[#8D1B3D]' : 'border-l-4 border-l-transparent'
                      }`}
                    >
                      <td className="p-4 font-heading font-extrabold text-white text-sm">
                        <div className="flex flex-col">
                          <span>{flight.flight_number}</span>
                          <span className="text-[9px] text-slate-500 font-sans font-normal mt-0.5">{flight.airline}</span>
                        </div>
                      </td>
                      
                      <td className="p-4">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-white">{flight.departure.airport_code}</span>
                          <span className="text-slate-500 text-[10px]">➔</span>
                          <span className="font-bold text-white">{flight.arrival.airport_code}</span>
                        </div>
                      </td>
                      
                      <td className="p-4">
                        <div className="flex flex-col">
                          <span className="font-mono text-slate-300">{flight.aircraft_id || 'N/A'}</span>
                          <span className="text-[9px] text-slate-500 mt-0.5">Cap: {flight.capacity} pax</span>
                        </div>
                      </td>
                      
                      <td className="p-4">
                        <div className="flex flex-col">
                          <span>{depTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          <span className="text-[10px] text-slate-500 mt-0.5">
                            {depTime.toLocaleDateString([], { month: 'short', day: 'numeric' })}
                          </span>
                        </div>
                      </td>

                      <td className="p-4">
                        <div className="flex flex-col">
                          <span>{arrTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          <span className="text-[10px] text-slate-500 mt-0.5">
                            {arrTime.toLocaleDateString([], { month: 'short', day: 'numeric' })}
                          </span>
                        </div>
                      </td>
                      
                      <td className="p-4 text-center">
                        {flight.delay_minutes > 0 ? (
                          <span className="font-mono text-red-400 font-bold">+{flight.delay_minutes} min</span>
                        ) : (
                          <span className="text-slate-500 font-mono">—</span>
                        )}
                      </td>
                      
                      <td className="p-4">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded border capitalize ${badge}`}>
                          {flight.status.replace('_', ' ')}
                        </span>
                      </td>

                      {isAdminOrOps() && (
                        <td className="p-4 text-right" onClick={(e) => e.stopPropagation()}>
                          <div className="flex justify-end gap-1.5">
                            <button
                              onClick={(e) => handleOpenEdit(flight, e)}
                              className="p-1.5 rounded bg-white/5 border border-white/15 text-slate-300 hover:text-[#C5A871] hover:border-[#C5A871]/35 cursor-pointer transition-colors"
                              title="Edit Flight"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={(e) => handleOpenDelete(flight, e)}
                              className="p-1.5 rounded bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500 hover:text-white cursor-pointer transition-colors"
                              title="Delete Flight"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="p-4 border-t border-white/5 flex items-center justify-between text-xs bg-slate-950/10">
              <span className="text-slate-400">
                Showing page <strong className="text-white">{page}</strong> of <strong className="text-white">{totalPages}</strong> ({totalFlights} flights)
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="p-2 rounded bg-slate-900 border border-white/5 disabled:opacity-40 text-slate-300 hover:text-white cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="p-2 rounded bg-slate-900 border border-white/5 disabled:opacity-40 text-slate-300 hover:text-white cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ────────────────── Detail View Drawer ────────────────── */}
        <AnimatePresence>
          {selectedFlight && (() => {
            const crew = getFlightDetails(selectedFlight.flight_number);
            const depTime = new Date(selectedFlight.departure.scheduled);
            const arrTime = new Date(selectedFlight.arrival.scheduled);
            const loadPercent = Math.round((selectedFlight.passengers_count / selectedFlight.capacity) * 100);

            return (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="w-full lg:w-[380px] shrink-0 border border-white/10 rounded-2xl bg-[#0c1b33] p-5 shadow-2xl relative space-y-6 flex flex-col justify-between overflow-hidden"
              >
                {/* Header info */}
                <div>
                  <div className="flex justify-between items-start border-b border-white/5 pb-4 mb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-lg font-heading font-extrabold text-[#C5A871]">
                          {selectedFlight.flight_number}
                        </h3>
                        {selectedFlight.aircraft_id && (
                          <span className="text-[9px] bg-white/5 border border-white/10 text-slate-400 px-1.5 py-0.5 rounded font-mono">
                            {selectedFlight.aircraft_id}
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-slate-450 mt-1 capitalize">{selectedFlight.airline}</p>
                    </div>
                    <button
                      onClick={() => setSelectedFlight(null)}
                      className="p-1 rounded bg-slate-900 border border-white/5 text-slate-400 hover:text-white cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Route Panel */}
                  <div className="grid grid-cols-2 gap-4 p-3 bg-slate-900/40 rounded-xl border border-white/5 text-xs">
                    <div>
                      <span className="text-[9px] text-slate-500 uppercase tracking-widest block font-bold">Departure</span>
                      <strong className="text-sm font-heading font-extrabold text-white mt-1 block">{selectedFlight.departure.airport_code}</strong>
                      <span className="text-[10px] text-slate-400 mt-1 block truncate" title={selectedFlight.departure.airport_name}>
                        {selectedFlight.departure.airport_name}
                      </span>
                      {selectedFlight.departure.gate && (
                        <span className="text-[9px] font-bold text-[#C5A871] block mt-1.5">
                          Gate {selectedFlight.departure.gate} • Term {selectedFlight.departure.terminal || '1'}
                        </span>
                      )}
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-500 uppercase tracking-widest block font-bold">Arrival</span>
                      <strong className="text-sm font-heading font-extrabold text-white mt-1 block">{selectedFlight.arrival.airport_code}</strong>
                      <span className="text-[10px] text-slate-400 mt-1 block truncate" title={selectedFlight.arrival.airport_name}>
                        {selectedFlight.arrival.airport_name}
                      </span>
                      {selectedFlight.arrival.gate && (
                        <span className="text-[9px] font-bold text-[#C5A871] block mt-1.5">
                          Gate {selectedFlight.arrival.gate} • Term {selectedFlight.arrival.terminal || '1'}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Timestamps */}
                  <div className="grid grid-cols-2 gap-3 mt-4 text-xs">
                    <div className="p-2.5 bg-slate-900/20 rounded-lg border border-white/5">
                      <span className="text-slate-500 font-medium block">Departure Schedule</span>
                      <span className="font-semibold text-white mt-1 block">{depTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      <span className="text-[9px] text-slate-500 block mt-0.5">{depTime.toLocaleDateString([], { month: 'short', day: 'numeric' })}</span>
                    </div>
                    <div className="p-2.5 bg-slate-900/20 rounded-lg border border-white/5">
                      <span className="text-slate-500 font-medium block">Arrival Schedule</span>
                      <span className="font-semibold text-white mt-1 block">{arrTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      <span className="text-[9px] text-slate-500 block mt-0.5">{arrTime.toLocaleDateString([], { month: 'short', day: 'numeric' })}</span>
                    </div>
                  </div>

                  {/* Delay details */}
                  {selectedFlight.delay_minutes > 0 && (
                    <div className="mt-4 p-3 bg-red-950/20 border border-red-500/20 rounded-xl flex items-start gap-2.5 text-xs">
                      <Clock3 className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                      <div>
                        <strong className="text-red-400 block font-bold uppercase tracking-wider text-[9px]">Delay Active</strong>
                        <span className="text-white block mt-0.5">Delayed by {selectedFlight.delay_minutes} minutes</span>
                        {selectedFlight.delay_reason && (
                          <span className="text-slate-400 block text-[10px] mt-1 leading-snug">Reason: {selectedFlight.delay_reason}</span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Crew Assignment */}
                  <div className="mt-6 space-y-2">
                    <h4 className="text-[10px] text-slate-400 font-bold uppercase tracking-wider border-b border-white/5 pb-1">Assigned Flight Crew</h4>
                    <div className="space-y-1.5 text-[11px] text-slate-300">
                      <div className="flex items-center justify-between p-1.5 bg-white/3 rounded border border-white/5">
                        <span className="text-slate-500">Captain:</span>
                        <strong className="text-white font-medium">{crew.captain}</strong>
                      </div>
                      <div className="flex items-center justify-between p-1.5 bg-white/3 rounded border border-white/5">
                        <span className="text-slate-500">First Officer:</span>
                        <strong className="text-white font-medium">{crew.firstOfficer}</strong>
                      </div>
                      <div className="p-2 bg-white/3 rounded border border-white/5">
                        <span className="text-slate-500 block mb-1">Cabin Crew Roster:</span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {crew.cabinCrew.map((c, i) => (
                            <span key={i} className="bg-slate-950 text-slate-400 px-1.5 py-0.5 rounded text-[9px] border border-white/5">{c}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Milestone timeline */}
                  <div className="mt-6 space-y-3">
                    <h4 className="text-[10px] text-slate-400 font-bold uppercase tracking-wider border-b border-white/5 pb-1">Chronological Timeline</h4>
                    <div className="space-y-3 pl-3 border-l border-white/10 relative ml-1 text-xs">
                      {[
                        { event: 'Booking Open', done: true },
                        { event: 'Check-in Active', done: selectedFlight.status !== 'scheduled' },
                        { event: 'Boarding Active', done: ['boarding', 'departed', 'in_flight', 'landed'].includes(selectedFlight.status) },
                        { event: 'Airborne', done: ['departed', 'in_flight', 'landed'].includes(selectedFlight.status) },
                        { event: 'Landed', done: selectedFlight.status === 'landed' },
                        { event: 'Baggage Dispatched', done: selectedFlight.status === 'landed' }
                      ].map((step, index) => (
                        <div key={index} className="relative flex items-center justify-between">
                          <div className={`absolute -left-[16.5px] w-2 h-2 rounded-full border ${
                            step.done ? 'bg-[#C5A871] border-[#C5A871] ring-2 ring-[#C5A871]/20' : 'bg-[#0c1b33] border-slate-700'
                          }`} />
                          <span className={`${step.done ? 'text-white font-medium' : 'text-slate-500'}`}>{step.event}</span>
                          <span className={`text-[9px] ${step.done ? 'text-[#C5A871] font-mono' : 'text-slate-600'}`}>
                            {step.done ? 'COMPLETED' : 'PENDING'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Footer Manifest Stats */}
                <div className="border-t border-white/5 pt-4 mt-6 text-xs">
                  <div className="flex justify-between items-center text-[10px]">
                    <div className="flex items-center gap-1.5 text-slate-400">
                      <Users className="w-3.5 h-3.5 text-slate-500" />
                      <span>Passengers / Capacity:</span>
                    </div>
                    <strong className="text-white font-mono">{selectedFlight.passengers_count} / {selectedFlight.capacity} pax</strong>
                  </div>
                  {/* Load factor bar */}
                  <div className="w-full bg-slate-950 rounded-full h-1 mt-2 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-[#C5A871] to-[#8D1B3D] h-full"
                      style={{ width: `${loadPercent}%` }}
                    />
                  </div>
                  <div className="flex justify-between items-center text-[9px] text-slate-500 mt-1.5">
                    <span>Load Factor</span>
                    <span className="font-bold text-slate-300">{loadPercent}%</span>
                  </div>
                </div>

              </motion.div>
            );
          })()}
        </AnimatePresence>
      </div>

      {/* ────────────────── MODAL: CREATE FLIGHT ────────────────── */}
      <AnimatePresence>
        {isCreateOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-2xl bg-[#0c1b33] border border-white/10 rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
            >
              <div className="p-4 bg-[#16213e] border-b border-white/10 flex justify-between items-center">
                <h3 className="text-sm font-heading font-extrabold text-white uppercase tracking-wider flex items-center gap-2">
                  <Plane className="w-4 h-4 text-[#C5A871]" />
                  Dispatch New Flight Record
                </h3>
                <button
                  onClick={() => setIsCreateOpen(false)}
                  className="p-1 rounded bg-slate-900 border border-white/5 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleCreateSubmit} className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar text-xs">
                {formError && (
                  <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="text-[10px] text-slate-450 block mb-1 uppercase font-bold tracking-wider">Flight Number *</label>
                    <input
                      type="text"
                      value={formData.flight_number}
                      onChange={(e) => setFormData({ ...formData, flight_number: e.target.value })}
                      required
                      placeholder="e.g. QR145"
                      className="w-full bg-slate-950 border border-white/10 rounded px-2.5 py-1.5 text-white focus:outline-none focus:border-[#C5A871]"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-455 block mb-1 uppercase font-bold tracking-wider">Airline *</label>
                    <input
                      type="text"
                      value={formData.airline}
                      onChange={(e) => setFormData({ ...formData, airline: e.target.value })}
                      required
                      className="w-full bg-slate-950 border border-white/10 rounded px-2.5 py-1.5 text-white focus:outline-none focus:border-[#C5A871]"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-455 block mb-1 uppercase font-bold tracking-wider">Aircraft ID / Type</label>
                    <input
                      type="text"
                      value={formData.aircraft_id}
                      onChange={(e) => setFormData({ ...formData, aircraft_id: e.target.value })}
                      placeholder="e.g. A350-900"
                      className="w-full bg-slate-950 border border-white/10 rounded px-2.5 py-1.5 text-white focus:outline-none focus:border-[#C5A871]"
                    />
                  </div>
                </div>

                <div className="border-t border-white/5 pt-3">
                  <h4 className="text-[#C5A871] font-bold uppercase tracking-wider text-[10px] mb-2.5">Departure Airport Details</h4>
                  <div className="grid grid-cols-4 gap-4">
                    <div className="col-span-1">
                      <label className="text-[9px] text-slate-500 block mb-1 uppercase font-bold">Airport Code *</label>
                      <input
                        type="text"
                        value={formData.departure_code}
                        onChange={(e) => setFormData({ ...formData, departure_code: e.target.value.toUpperCase() })}
                        required
                        maxLength={3}
                        placeholder="e.g. DOH"
                        className="w-full bg-slate-950 border border-white/10 rounded px-2.5 py-1.5 text-white focus:outline-none focus:border-[#C5A871]"
                      />
                    </div>
                    <div className="col-span-3">
                      <label className="text-[9px] text-slate-500 block mb-1 uppercase font-bold">Airport Name *</label>
                      <input
                        type="text"
                        value={formData.departure_name}
                        onChange={(e) => setFormData({ ...formData, departure_name: e.target.value })}
                        required
                        placeholder="Airport Name"
                        className="w-full bg-slate-950 border border-white/10 rounded px-2.5 py-1.5 text-white focus:outline-none focus:border-[#C5A871]"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-4 mt-2">
                    <div>
                      <label className="text-[9px] text-slate-500 block mb-1 uppercase font-bold">Gate</label>
                      <input
                        type="text"
                        value={formData.departure_gate}
                        onChange={(e) => setFormData({ ...formData, departure_gate: e.target.value })}
                        placeholder="Gate e.g. A12"
                        className="w-full bg-slate-950 border border-white/10 rounded px-2.5 py-1.5 text-white focus:outline-none focus:border-[#C5A871]"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] text-slate-500 block mb-1 uppercase font-bold">Terminal</label>
                      <input
                        type="text"
                        value={formData.departure_terminal}
                        onChange={(e) => setFormData({ ...formData, departure_terminal: e.target.value })}
                        placeholder="Terminal e.g. 1"
                        className="w-full bg-slate-950 border border-white/10 rounded px-2.5 py-1.5 text-white focus:outline-none focus:border-[#C5A871]"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] text-slate-500 block mb-1 uppercase font-bold">Scheduled Time *</label>
                      <input
                        type="datetime-local"
                        value={formData.departure_scheduled}
                        onChange={(e) => setFormData({ ...formData, departure_scheduled: e.target.value })}
                        required
                        className="w-full bg-slate-950 border border-white/10 rounded px-2.5 py-1.5 text-white focus:outline-none focus:border-[#C5A871]"
                      />
                    </div>
                  </div>
                </div>

                <div className="border-t border-white/5 pt-3">
                  <h4 className="text-[#C5A871] font-bold uppercase tracking-wider text-[10px] mb-2.5">Arrival Airport Details</h4>
                  <div className="grid grid-cols-4 gap-4">
                    <div className="col-span-1">
                      <label className="text-[9px] text-slate-500 block mb-1 uppercase font-bold">Airport Code *</label>
                      <input
                        type="text"
                        value={formData.arrival_code}
                        onChange={(e) => setFormData({ ...formData, arrival_code: e.target.value.toUpperCase() })}
                        required
                        maxLength={3}
                        placeholder="e.g. JFK"
                        className="w-full bg-slate-950 border border-white/10 rounded px-2.5 py-1.5 text-white focus:outline-none focus:border-[#C5A871]"
                      />
                    </div>
                    <div className="col-span-3">
                      <label className="text-[9px] text-slate-500 block mb-1 uppercase font-bold">Airport Name *</label>
                      <input
                        type="text"
                        value={formData.arrival_name}
                        onChange={(e) => setFormData({ ...formData, arrival_name: e.target.value })}
                        required
                        placeholder="Airport Name"
                        className="w-full bg-slate-950 border border-white/10 rounded px-2.5 py-1.5 text-white focus:outline-none focus:border-[#C5A871]"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-4 mt-2">
                    <div>
                      <label className="text-[9px] text-slate-500 block mb-1 uppercase font-bold">Gate</label>
                      <input
                        type="text"
                        value={formData.arrival_gate}
                        onChange={(e) => setFormData({ ...formData, arrival_gate: e.target.value })}
                        placeholder="Gate e.g. B2"
                        className="w-full bg-slate-950 border border-white/10 rounded px-2.5 py-1.5 text-white focus:outline-none focus:border-[#C5A871]"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] text-slate-500 block mb-1 uppercase font-bold">Terminal</label>
                      <input
                        type="text"
                        value={formData.arrival_terminal}
                        onChange={(e) => setFormData({ ...formData, arrival_terminal: e.target.value })}
                        placeholder="Terminal e.g. T4"
                        className="w-full bg-slate-950 border border-white/10 rounded px-2.5 py-1.5 text-white focus:outline-none focus:border-[#C5A871]"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] text-slate-500 block mb-1 uppercase font-bold">Scheduled Time *</label>
                      <input
                        type="datetime-local"
                        value={formData.arrival_scheduled}
                        onChange={(e) => setFormData({ ...formData, arrival_scheduled: e.target.value })}
                        required
                        className="w-full bg-slate-950 border border-white/10 rounded px-2.5 py-1.5 text-white focus:outline-none focus:border-[#C5A871]"
                      />
                    </div>
                  </div>
                </div>

                <div className="border-t border-white/5 pt-3 grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] text-slate-455 block mb-1 uppercase font-bold tracking-wider">Passenger manifest capacity</label>
                    <input
                      type="number"
                      value={formData.capacity}
                      onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                      required
                      min={1}
                      className="w-full bg-slate-950 border border-white/10 rounded px-2.5 py-1.5 text-white focus:outline-none focus:border-[#C5A871]"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-455 block mb-1 uppercase font-bold tracking-wider">Flight status</label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      className="w-full bg-slate-950 border border-white/10 rounded px-2.5 py-1.5 text-white focus:outline-none focus:border-[#C5A871]"
                    >
                      <option value="scheduled">Scheduled</option>
                      <option value="boarding">Boarding</option>
                      <option value="departed">Departed</option>
                      <option value="in_flight">In Flight</option>
                      <option value="landed">Landed</option>
                      <option value="delayed">Delayed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>

                <div className="border-t border-white/10 pt-4 flex justify-end gap-3 bg-slate-950/20 -mx-6 -mb-6 p-4">
                  <button
                    type="button"
                    onClick={() => setIsCreateOpen(false)}
                    className="btn-outline text-xs px-4 py-2 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-primary text-xs px-5 py-2 cursor-pointer"
                  >
                    Submit Dispatch
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ────────────────── MODAL: EDIT FLIGHT ────────────────── */}
      <AnimatePresence>
        {isEditOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-2xl bg-[#0c1b33] border border-white/10 rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
            >
              <div className="p-4 bg-[#16213e] border-b border-white/10 flex justify-between items-center">
                <h3 className="text-sm font-heading font-extrabold text-white uppercase tracking-wider flex items-center gap-2">
                  <Edit2 className="w-4 h-4 text-[#C5A871]" />
                  Modify Active Flight: {flightToEdit?.flight_number}
                </h3>
                <button
                  onClick={() => setIsEditOpen(false)}
                  className="p-1 rounded bg-slate-900 border border-white/5 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleEditSubmit} className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar text-xs">
                {formError && (
                  <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="text-[10px] text-slate-455 block mb-1 uppercase font-bold tracking-wider">Flight Number *</label>
                    <input
                      type="text"
                      value={formData.flight_number}
                      onChange={(e) => setFormData({ ...formData, flight_number: e.target.value })}
                      required
                      className="w-full bg-slate-950 border border-white/10 rounded px-2.5 py-1.5 text-white focus:outline-none focus:border-[#C5A871]"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-455 block mb-1 uppercase font-bold tracking-wider">Airline *</label>
                    <input
                      type="text"
                      value={formData.airline}
                      onChange={(e) => setFormData({ ...formData, airline: e.target.value })}
                      required
                      className="w-full bg-slate-950 border border-white/10 rounded px-2.5 py-1.5 text-white focus:outline-none focus:border-[#C5A871]"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-455 block mb-1 uppercase font-bold tracking-wider">Aircraft ID</label>
                    <input
                      type="text"
                      value={formData.aircraft_id}
                      onChange={(e) => setFormData({ ...formData, aircraft_id: e.target.value })}
                      placeholder="e.g. A350-900"
                      className="w-full bg-slate-950 border border-white/10 rounded px-2.5 py-1.5 text-white focus:outline-none focus:border-[#C5A871]"
                    />
                  </div>
                </div>

                <div className="border-t border-white/5 pt-3">
                  <h4 className="text-[#C5A871] font-bold uppercase tracking-wider text-[10px] mb-2.5">Departure Details</h4>
                  <div className="grid grid-cols-4 gap-4">
                    <div className="col-span-1">
                      <label className="text-[9px] text-slate-500 block mb-1 uppercase font-bold">Code *</label>
                      <input
                        type="text"
                        value={formData.departure_code}
                        onChange={(e) => setFormData({ ...formData, departure_code: e.target.value.toUpperCase() })}
                        required
                        maxLength={3}
                        className="w-full bg-slate-950 border border-white/10 rounded px-2.5 py-1.5 text-white focus:outline-none focus:border-[#C5A871]"
                      />
                    </div>
                    <div className="col-span-3">
                      <label className="text-[9px] text-slate-500 block mb-1 uppercase font-bold">Airport Name *</label>
                      <input
                        type="text"
                        value={formData.departure_name}
                        onChange={(e) => setFormData({ ...formData, departure_name: e.target.value })}
                        required
                        className="w-full bg-slate-950 border border-white/10 rounded px-2.5 py-1.5 text-white focus:outline-none focus:border-[#C5A871]"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-4 gap-3 mt-2">
                    <div>
                      <label className="text-[9px] text-slate-500 block mb-1 uppercase font-bold">Gate</label>
                      <input
                        type="text"
                        value={formData.departure_gate}
                        onChange={(e) => setFormData({ ...formData, departure_gate: e.target.value })}
                        className="w-full bg-slate-950 border border-white/10 rounded px-2.5 py-1.5 text-white focus:outline-none focus:border-[#C5A871]"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] text-slate-500 block mb-1 uppercase font-bold">Terminal</label>
                      <input
                        type="text"
                        value={formData.departure_terminal}
                        onChange={(e) => setFormData({ ...formData, departure_terminal: e.target.value })}
                        className="w-full bg-slate-950 border border-white/10 rounded px-2.5 py-1.5 text-white focus:outline-none focus:border-[#C5A871]"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] text-slate-500 block mb-1 uppercase font-bold">Scheduled</label>
                      <input
                        type="datetime-local"
                        value={formData.departure_scheduled}
                        onChange={(e) => setFormData({ ...formData, departure_scheduled: e.target.value })}
                        required
                        className="w-full bg-slate-950 border border-white/10 rounded px-2.5 py-1.5 text-white focus:outline-none focus:border-[#C5A871]"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] text-slate-500 block mb-1 uppercase font-bold">Actual Out</label>
                      <input
                        type="datetime-local"
                        value={formData.departure_actual}
                        onChange={(e) => setFormData({ ...formData, departure_actual: e.target.value })}
                        className="w-full bg-slate-950 border border-white/10 rounded px-2.5 py-1.5 text-white focus:outline-none focus:border-[#C5A871]"
                      />
                    </div>
                  </div>
                </div>

                <div className="border-t border-white/5 pt-3">
                  <h4 className="text-[#C5A871] font-bold uppercase tracking-wider text-[10px] mb-2.5">Arrival Details</h4>
                  <div className="grid grid-cols-4 gap-4">
                    <div className="col-span-1">
                      <label className="text-[9px] text-slate-500 block mb-1 uppercase font-bold">Code *</label>
                      <input
                        type="text"
                        value={formData.arrival_code}
                        onChange={(e) => setFormData({ ...formData, arrival_code: e.target.value.toUpperCase() })}
                        required
                        maxLength={3}
                        className="w-full bg-slate-950 border border-white/10 rounded px-2.5 py-1.5 text-white focus:outline-none focus:border-[#C5A871]"
                      />
                    </div>
                    <div className="col-span-3">
                      <label className="text-[9px] text-slate-500 block mb-1 uppercase font-bold">Airport Name *</label>
                      <input
                        type="text"
                        value={formData.arrival_name}
                        onChange={(e) => setFormData({ ...formData, arrival_name: e.target.value })}
                        required
                        className="w-full bg-slate-950 border border-white/10 rounded px-2.5 py-1.5 text-white focus:outline-none focus:border-[#C5A871]"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-4 gap-3 mt-2">
                    <div>
                      <label className="text-[9px] text-slate-500 block mb-1 uppercase font-bold">Gate</label>
                      <input
                        type="text"
                        value={formData.arrival_gate}
                        onChange={(e) => setFormData({ ...formData, arrival_gate: e.target.value })}
                        className="w-full bg-slate-950 border border-white/10 rounded px-2.5 py-1.5 text-white focus:outline-none focus:border-[#C5A871]"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] text-slate-500 block mb-1 uppercase font-bold">Terminal</label>
                      <input
                        type="text"
                        value={formData.arrival_terminal}
                        onChange={(e) => setFormData({ ...formData, arrival_terminal: e.target.value })}
                        className="w-full bg-slate-950 border border-white/10 rounded px-2.5 py-1.5 text-white focus:outline-none focus:border-[#C5A871]"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] text-slate-500 block mb-1 uppercase font-bold">Scheduled</label>
                      <input
                        type="datetime-local"
                        value={formData.arrival_scheduled}
                        onChange={(e) => setFormData({ ...formData, arrival_scheduled: e.target.value })}
                        required
                        className="w-full bg-slate-950 border border-white/10 rounded px-2.5 py-1.5 text-white focus:outline-none focus:border-[#C5A871]"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] text-slate-500 block mb-1 uppercase font-bold">Actual In</label>
                      <input
                        type="datetime-local"
                        value={formData.arrival_actual}
                        onChange={(e) => setFormData({ ...formData, arrival_actual: e.target.value })}
                        className="w-full bg-slate-950 border border-white/10 rounded px-2.5 py-1.5 text-white focus:outline-none focus:border-[#C5A871]"
                      />
                    </div>
                  </div>
                </div>

                <div className="border-t border-white/5 pt-3 grid grid-cols-3 gap-4">
                  <div>
                    <label className="text-[10px] text-slate-455 block mb-1 uppercase font-bold tracking-wider">Pax Booked</label>
                    <input
                      type="number"
                      value={formData.passengers_count}
                      onChange={(e) => setFormData({ ...formData, passengers_count: e.target.value })}
                      required
                      min={0}
                      className="w-full bg-slate-950 border border-white/10 rounded px-2.5 py-1.5 text-white focus:outline-none focus:border-[#C5A871]"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-455 block mb-1 uppercase font-bold tracking-wider">Max Capacity</label>
                    <input
                      type="number"
                      value={formData.capacity}
                      onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                      required
                      min={1}
                      className="w-full bg-slate-950 border border-white/10 rounded px-2.5 py-1.5 text-white focus:outline-none focus:border-[#C5A871]"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-455 block mb-1 uppercase font-bold tracking-wider">Status</label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      className="w-full bg-slate-950 border border-white/10 rounded px-2.5 py-1.5 text-white focus:outline-none focus:border-[#C5A871]"
                    >
                      <option value="scheduled">Scheduled</option>
                      <option value="boarding">Boarding</option>
                      <option value="departed">Departed</option>
                      <option value="in_flight">In Flight</option>
                      <option value="landed">Landed</option>
                      <option value="delayed">Delayed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>

                <div className="border-t border-white/5 pt-3 grid grid-cols-3 gap-4">
                  <div className="col-span-1">
                    <label className="text-[10px] text-slate-455 block mb-1 uppercase font-bold tracking-wider">Delay Minutes</label>
                    <input
                      type="number"
                      value={formData.delay_minutes}
                      onChange={(e) => setFormData({ ...formData, delay_minutes: e.target.value })}
                      required
                      min={0}
                      className="w-full bg-slate-950 border border-white/10 rounded px-2.5 py-1.5 text-white focus:outline-none focus:border-[#C5A871]"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="text-[10px] text-slate-455 block mb-1 uppercase font-bold tracking-wider">Reason for Disruption</label>
                    <input
                      type="text"
                      value={formData.delay_reason}
                      onChange={(e) => setFormData({ ...formData, delay_reason: e.target.value })}
                      placeholder="e.g. Air space slot restriction"
                      className="w-full bg-slate-950 border border-white/10 rounded px-2.5 py-1.5 text-white focus:outline-none focus:border-[#C5A871]"
                    />
                  </div>
                </div>

                <div className="border-t border-white/10 pt-4 flex justify-end gap-3 bg-slate-950/20 -mx-6 -mb-6 p-4">
                  <button
                    type="button"
                    onClick={() => setIsEditOpen(false)}
                    className="btn-outline text-xs px-4 py-2 cursor-pointer"
                  >
                    Discard Edits
                  </button>
                  <button
                    type="submit"
                    className="btn-primary text-xs px-5 py-2 cursor-pointer"
                  >
                    Commit Dispatch Modifications
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ────────────────── MODAL: CONFIRM DELETE ────────────────── */}
      <AnimatePresence>
        {isDeleteOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-md bg-[#0c1b33] border border-white/10 rounded-2xl overflow-hidden shadow-2xl p-6 space-y-4 text-xs"
            >
              <div className="flex items-center gap-3 text-red-400">
                <AlertTriangle className="w-6 h-6 text-red-500 shrink-0" />
                <h3 className="text-sm font-heading font-extrabold uppercase tracking-wider text-white">
                  Confirm Dispatch Revocation
                </h3>
              </div>

              <p className="text-slate-300 leading-relaxed text-xs pt-1">
                You are about to completely delete flight <strong className="text-white font-bold">{flightToDelete?.flight_number}</strong> from Hamad Hub schedules.
                This operation is <span className="text-red-400 font-bold uppercase">irreversible</span> and will delete the passenger manifest, bag check records, and crew assignments.
              </p>

              <div className="flex justify-end gap-3 pt-3 border-t border-white/5">
                <button
                  type="button"
                  onClick={() => setIsDeleteOpen(false)}
                  className="btn-outline px-4 py-2 cursor-pointer"
                >
                  Abort
                </button>
                <button
                  type="button"
                  onClick={handleDeleteConfirm}
                  className="bg-red-600 hover:bg-red-700 text-white font-semibold px-4 py-2 rounded-lg cursor-pointer transition-colors"
                >
                  Revoke & Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
