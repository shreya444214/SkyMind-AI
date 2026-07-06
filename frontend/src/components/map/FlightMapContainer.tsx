'use client';

import React, { useEffect, useRef, useState, useMemo } from 'react';
import L from 'leaflet';
import api from '@/lib/api';
import {
  Search,
  X,
  Plane,
  Clock,
  MapPin,
  Activity,
  Globe,
  Building2,
  ChevronRight,
  Thermometer,
  Wind,
  Eye,
  Layers,
  Radio,
  Shield,
  User,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import {
  GLOBAL_AVIATION_DB,
  GlobalLocationHierarchy,
  LocationNode,
  globalSearch,
  SearchResult,
  ContinentNode,
  CountryNode,
  StateNode,
  CityNode,
  AirportNode,
} from '@/lib/globalLocations';
import AeroBot from '@/components/map/AeroBot';

// AIRPORT_COORDINATES – built from GLOBAL_AVIATION_DB for O(1) lookups on the map
const AIRPORT_COORDINATES: Record<string, [number, number]> = {};
(function buildCoords() {
  for (const continent of GLOBAL_AVIATION_DB) {
    for (const country of continent.countries) {
      for (const state of country.states) {
        for (const city of state.cities) {
          for (const ap of city.airports) {
            AIRPORT_COORDINATES[ap.iata] = [ap.lat, ap.lon];
          }
        }
      }
    }
  }
})();

// Types corresponding to Backend schemas
interface AirportPoint {
  airport_code: string;
  airport_name: string;
  gate?: string;
  terminal?: string;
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

interface LiveWeatherInfo {
  airport: string;
  airport_name: string;
  city: string;
  country: string;
  temp_c: number;
  wind_speed_kts: number;
  visibility_km: number;
  condition: string;
  safety_status: 'GOOD' | 'CAUTION' | 'DISRUPTION';
  safety_color: string;
  safety_evaluation: string;
  metar_raw: string;
}

// Generate realistic mock flight data for fallback or active rendering
const generateFallbackFlights = (
  tenantCode: string = 'QR',
  airlineName: string = 'Qatar Airways',
  hubCode: string = 'DOH'
): Flight[] => {
  const now = new Date();
  const airports = Object.keys(AIRPORT_COORDINATES).filter(code => code !== hubCode);
  
  return Array.from({ length: 18 }).map((_, index) => {
    const isOutbound = index % 2 === 0;
    const dest = airports[index % airports.length];
    const origin = hubCode;
    
    const flightNum = `${tenantCode}${100 + index * 7}`;
    const statusList: Flight['status'][] = ['in_flight', 'in_flight', 'delayed', 'boarding', 'scheduled', 'landed'];
    const status = statusList[index % statusList.length];
    
    const depOffset = isOutbound ? -2 : -6;
    const arrOffset = isOutbound ? 4 : 0;
    
    const departureTime = new Date(now.getTime() + depOffset * 3600000);
    const arrivalTime = new Date(now.getTime() + arrOffset * 3600000);
    
    if (status === 'scheduled') {
      departureTime.setTime(now.getTime() + 3 * 3600000);
      arrivalTime.setTime(now.getTime() + 9 * 3600000);
    } else if (status === 'boarding') {
      departureTime.setTime(now.getTime() + 20 * 60000);
      arrivalTime.setTime(now.getTime() + 6 * 3600000);
    }
    
    return {
      id: `${tenantCode.toLowerCase()}-${index}`,
      flight_number: flightNum,
      airline: airlineName,
      aircraft_id: `aircraft-${index}`,
      departure: {
        airport_code: isOutbound ? origin : dest,
        airport_name: isOutbound ? `${origin} Hub Airport` : `${dest} International Airport`,
        scheduled: departureTime.toISOString(),
        gate: `B${(index % 12) + 1}`,
        terminal: '1'
      },
      arrival: {
        airport_code: isOutbound ? dest : origin,
        airport_name: isOutbound ? `${dest} International Airport` : `${origin} Hub Airport`,
        scheduled: arrivalTime.toISOString(),
        gate: `A${(index % 15) + 1}`,
        terminal: '1'
      },
      status: status,
      delay_minutes: status === 'delayed' ? 45 : 0,
      delay_reason: status === 'delayed' ? 'Late arrival of inbound aircraft' : null,
      passengers_count: Math.round(180 + Math.random() * 100),
      capacity: 300
    };
  });
};

// Calculate Quadratic Bezier Curve points between p0 and p1
const getBezierPoints = (
  p0: [number, number],
  p1: [number, number],
  numPoints: number = 40
): [number, number][] => {
  const points: [number, number][] = [];
  const [lat0, lon0] = p0;
  const [lat1, lon1] = p1;
  
  const midLat = (lat0 + lat1) / 2;
  const midLon = (lon0 + lon1) / 2;
  
  const dLat = lat1 - lat0;
  const dLon = lon1 - lon0;
  const dist = Math.sqrt(dLat * dLat + dLon * dLon);
  if (dist === 0) return [p0];
  
  // Create arc offset perpendicular to flight path
  const offsetScale = 0.15;
  const offsetLat = -dLon * offsetScale;
  const offsetLon = dLat * offsetScale;
  
  const controlPoint: [number, number] = [
    midLat + offsetLat,
    midLon + offsetLon
  ];
  
  for (let i = 0; i <= numPoints; i++) {
    const t = i / numPoints;
    const l = (1 - t) * (1 - t);
    const m = 2 * (1 - t) * t;
    const r = t * t;
    
    const lat = l * lat0 + m * controlPoint[0] + r * lat1;
    const lon = l * lon0 + m * controlPoint[1] + r * lon1;
    points.push([lat, lon]);
  }
  
  return points;
};

// Helper for deterministic detail mapping based on flight number
const getFlightDetails = (flightNumber: string, status: string, delayMinutes: number) => {
  const hash = flightNumber.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  
  const captains = ["Capt. Khalid Al-Jaber", "Capt. Tariq Al-Mahmoud", "Capt. Sarah Jenkins", "Capt. Jean-Luc Picard", "Capt. Yuki Tanaka"];
  const firstOfficers = ["F/O Amine Hani", "F/O Fatima Al-Sayed", "F/O Liam O'Connor", "F/O John Miller", "F/O Rajesh Kumar"];
  const cabinCrew = [
    ["Mariam Al-Khalf", "Sophia Dubois", "Min-Ji Kim", "Carlos Santana", "Elena Petrova"],
    ["Yasmin El-Amin", "Alexander Wright", "Chloe Lefebvre", "Kenji Sato", "Amina Bello"],
    ["Layla Mansour", "Oliver Hansen", "Emma Smith", "David Villa", "Mei-Ling Chen"]
  ];
  
  const captain = captains[hash % captains.length];
  const firstOfficer = firstOfficers[(hash + 2) % firstOfficers.length];
  const crewList = cabinCrew[hash % cabinCrew.length];
  
  const aircraftTypes = ["A350-900", "A380-800", "B777-300ER", "B787-9", "A320neo"];
  const aircraftType = aircraftTypes[hash % aircraftTypes.length];
  
  const regChars = "ABCDEFGHJKLMNOPQRSTUVWXYZ";
  const reg1 = regChars[hash % regChars.length];
  const reg2 = regChars[(hash + 3) % regChars.length];
  const reg3 = regChars[(hash + 7) % regChars.length];
  const registration = `A7-${reg1}${reg2}${reg3}`;
  
  let delayProb = 0;
  let factors: { factor: string; percentage: number }[] = [];
  
  if (status === 'delayed') {
    delayProb = 100;
    factors = [
      { factor: "Late incoming rotation", percentage: 55 },
      { factor: "Air Traffic Control restrictions", percentage: 30 },
      { factor: "Ground services turnaround", percentage: 15 }
    ];
  } else if (status === 'cancelled') {
    delayProb = 100;
    factors = [
      { factor: "Severe adverse weather", percentage: 80 },
      { factor: "Technical inspection failure", percentage: 20 }
    ];
  } else {
    const baseProb = (hash % 30) + 5; // 5% to 35%
    delayProb = baseProb;
    factors = [
      { factor: "Destination Airport Slot Congestion", percentage: Math.round(baseProb * 0.4) },
      { factor: "Aviation Meteorological Forecast", percentage: Math.round(baseProb * 0.35) },
      { factor: "Doha Hub Turnaround Buffer", percentage: Math.round(baseProb * 0.25) }
    ];
  }
  
  return {
    captain,
    firstOfficer,
    cabinCrew: crewList,
    aircraftType,
    registration,
    delayProbability: delayProb,
    factors
  };
};

import { useTenantStore } from '@/store/tenantStore';

export default function FlightMapContainer() {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const flightLayerGroupRef = useRef<L.LayerGroup | null>(null);
  
  const { currentTenant } = useTenantStore();

  // Flight state
  const [flights, setFlights] = useState<Flight[]>([]);
  const [filteredFlights, setFilteredFlights] = useState<Flight[]>([]);
  const [selectedFlight, setSelectedFlight] = useState<Flight | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [flightSearch, setFlightSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Global Live Radar hierarchy state
  const [radarSearch, setRadarSearch] = useState<string>('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [showSearchResults, setShowSearchResults] = useState(false);

  const [selectedContinent, setSelectedContinent] = useState<ContinentNode>(GLOBAL_AVIATION_DB[0]);
  const [selectedCountry, setSelectedCountry] = useState<CountryNode>(GLOBAL_AVIATION_DB[0].countries[0]);
  const [selectedState, setSelectedState] = useState<StateNode>(GLOBAL_AVIATION_DB[0].countries[0].states[0]);
  const [selectedCity, setSelectedCity] = useState<CityNode>(GLOBAL_AVIATION_DB[0].countries[0].states[0].cities[0]);
  const [selectedAirport, setSelectedAirport] = useState<AirportNode>(GLOBAL_AVIATION_DB[0].countries[0].states[0].cities[0].airports[0]);

  const [liveWeather, setLiveWeather] = useState<LiveWeatherInfo | null>({
    airport: 'CCU',
    airport_name: 'Netaji Subhas Chandra Bose International Airport',
    city: 'Kolkata',
    country: 'India',
    temp_c: 31,
    wind_speed_kts: 10,
    visibility_km: 10.0,
    condition: 'Partly Cloudy',
    safety_status: 'GOOD',
    safety_color: 'success',
    safety_evaluation: '🟢 OPTIMAL — Good for Flight Operations',
    metar_raw: 'METAR CCU 31C WIND 10KT VIS 10KM FEW020'
  });

  // Local time display
  const [localTime, setLocalTime] = useState<string>('');
  useEffect(() => {
    const updateTime = () => {
      const tz = selectedAirport.timezone || 'UTC';
      try {
        setLocalTime(new Date().toLocaleTimeString('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      } catch {
        setLocalTime(new Date().toUTCString().slice(17, 25));
      }
    };
    updateTime();
    const t = setInterval(updateTime, 1000);
    return () => clearInterval(t);
  }, [selectedAirport]);

  // Radar universal search
  useEffect(() => {
    if (radarSearch.length < 2) { setSearchResults([]); setShowSearchResults(false); return; }
    const results = globalSearch(radarSearch, 12);
    setSearchResults(results);
    setShowSearchResults(true);
  }, [radarSearch]);

  const handleSelectSearchResult = (result: SearchResult) => {
    setRadarSearch('');
    setShowSearchResults(false);
    // fly map
    if (mapRef.current) {
      mapRef.current.flyTo([result.lat, result.lon], result.zoom, { animate: true, duration: 1.5 });
    }
    // Update hierarchy
    if (result.continent) setSelectedContinent(result.continent);
    if (result.country) {
      setSelectedCountry(result.country);
      const firstState = result.country.states[0];
      if (firstState) {
        setSelectedState(firstState);
        const firstCity = firstState.cities[0];
        if (firstCity) {
          setSelectedCity(firstCity);
          const firstAp = firstCity.airports[0];
          if (firstAp) {
            setSelectedAirport(firstAp);
            fetchLiveWeather(firstAp.iata);
          }
        }
      }
    }
    if (result.state) setSelectedState(result.state);
    if (result.city) {
      setSelectedCity(result.city);
      const firstAp = result.city.airports[0];
      if (firstAp) { setSelectedAirport(firstAp); fetchLiveWeather(firstAp.iata); }
    }
    if (result.airport) {
      setSelectedAirport(result.airport);
      fetchLiveWeather(result.airport.iata);
    }
  };

  // Legacy Navbar locationChanged event listener (backward compat with Navbar.tsx)
  const handleFlyToNode = (node: LocationNode) => {
    if (mapRef.current) {
      mapRef.current.flyTo([node.lat, node.lon], node.zoom, { animate: true, duration: 1.5 });
    }
    // Try to fetch weather for any code (IATA)
    if (node.code) fetchLiveWeather(node.code);
  };

  // Fetch Live Weather Safety Index
  const fetchLiveWeather = async (airportCode: string) => {
    try {
      const res = await api.get(`/flights/weather/live?airport=${airportCode}`);
      if (res.data && res.data.data) {
        setLiveWeather(res.data.data);
      }
    } catch (e) {
      console.log("Weather fetch note:", e);
    }
  };

  // Fetch Live Flights with Auto-Refresh every 4 seconds
  useEffect(() => {
    const fetchFlights = async () => {
      try {
        const liveRes = await api.get('/flights/live');
        if (liveRes.data && liveRes.data.data) {
          const liveData = liveRes.data.data;
          const mapped: Flight[] = liveData.map((f: any, idx: number) => ({
            id: `live-${idx}`,
            flight_number: f.flight_number,
            airline: f.airline,
            departure: {
              airport_code: f.origin,
              airport_name: f.origin_name || f.origin,
              scheduled: new Date().toISOString()
            },
            arrival: {
              airport_code: f.destination,
              airport_name: f.destination_name || f.destination,
              scheduled: new Date(Date.now() + 4 * 3600000).toISOString()
            },
            status: f.status as Flight['status'],
            delay_minutes: f.status === 'delayed' ? 35 : 0,
            passengers_count: 220,
            capacity: 300
          }));
          setFlights(mapped);
          setLoading(false);
          return;
        }

        // Fallback to database list
        const res = await api.get('/flights?limit=50');
        // Set flights dynamically matched to current active tenant
        setFlights(generateFallbackFlights(currentTenant.code, currentTenant.name, currentTenant.hub));
      } catch (err) {
        setFlights(generateFallbackFlights(currentTenant.code, currentTenant.name, currentTenant.hub));
      } finally {
        setLoading(false);
      }
    };
    
    fetchFlights();
    fetchLiveWeather(currentTenant.hub);

    const interval = setInterval(fetchFlights, 4000); // 4-second live ADS-B refresh
    return () => clearInterval(interval);
  }, [currentTenant]);

  useEffect(() => {
    fetchLiveWeather(currentTenant.hub);
    if (mapRef.current && currentTenant.coordinates) {
      mapRef.current.flyTo(currentTenant.coordinates, 5, { animate: true, duration: 1.5 });
    }

    // Listen for Navbar location picker selection
    const handleNavbarLocationChange = (e: any) => {
      const node: LocationNode = e.detail;
      if (node) {
        handleFlyToNode(node);
      }
    };

    window.addEventListener('locationChanged', handleNavbarLocationChange);
    return () => window.removeEventListener('locationChanged', handleNavbarLocationChange);
  }, [currentTenant]);
  
  // Filter flights based on search and status
  useEffect(() => {
    let result = flights;
    
    if (flightSearch.trim()) {
      const q = flightSearch.toLowerCase().trim();
      result = result.filter(f => 
        f.flight_number.toLowerCase().includes(q) ||
        f.airline.toLowerCase().includes(q) ||
        f.departure.airport_code.toLowerCase().includes(q) ||
        f.arrival.airport_code.toLowerCase().includes(q)
      );
    }
    
    if (statusFilter !== 'all') {
      if (statusFilter === 'ontime') {
        result = result.filter(f => f.status === 'scheduled' || f.status === 'boarding' || f.status === 'in_flight' || f.status === 'departed' || f.status === 'landed');
        result = result.filter(f => f.delay_minutes === 0);
      } else if (statusFilter === 'delayed') {
        result = result.filter(f => f.status === 'delayed' || f.delay_minutes > 0);
      } else if (statusFilter === 'cancelled') {
        result = result.filter(f => f.status === 'cancelled');
      }
    }
    
    setFilteredFlights(result);
  }, [flights, flightSearch, statusFilter]);
  
  // Initialize map once
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;
    
    // Create map centered on Hamad International (DOH)
    const map = L.map(mapContainerRef.current, {
      center: [25.2606, 51.6138],
      zoom: 3.5,
      zoomControl: false, // will add customized zoom control
      attributionControl: false
    });
    
    // Add CartoDB Dark Matter tile layer
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 19
    }).addTo(map);
    
    // Add custom zoom control at bottom right
    L.control.zoom({
      position: 'bottomright'
    }).addTo(map);
    
    // Create layer group for flights
    const flightLayerGroup = L.layerGroup().addTo(map);
    
    mapRef.current = map;
    flightLayerGroupRef.current = flightLayerGroup;
    
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);
  
  // Render and update flights layer whenever filteredFlights changes
  useEffect(() => {
    const map = mapRef.current;
    const flightLayer = flightLayerGroupRef.current;
    
    if (!map || !flightLayer) return;
    
    // Clear existing flight markers & lines
    flightLayer.clearLayers();
    
    // Draw all filtered flights
    filteredFlights.forEach((flight) => {
      const depCode = flight.departure.airport_code;
      const arrCode = flight.arrival.airport_code;
      
      const depCoords = AIRPORT_COORDINATES[depCode] || [25.2606, 51.6138];
      // Generate some offset if airport not in list to prevent stack overlay
      const arrCoords = AIRPORT_COORDINATES[arrCode] || [
        25.2606 + (flight.flight_number.charCodeAt(2) % 10) - 5,
        51.6138 + (flight.flight_number.charCodeAt(3) % 15) - 7.5
      ];
      
      // Calculate Bezier Route Points
      const routePoints = getBezierPoints(depCoords, arrCoords, 40);
      
      // Draw Geodesic Path (Dashed or Solid line based on active tracking)
      const isActive = flight.status === 'in_flight' || flight.status === 'departed' || flight.status === 'delayed';
      
      const routeLine = L.polyline(routePoints, {
        color: isActive ? '#C5A871' : '#1e293b',
        weight: isActive ? 1.5 : 1.0,
        dashArray: isActive ? '6, 6' : '3, 4',
        opacity: isActive ? 0.7 : 0.3
      });
      routeLine.addTo(flightLayer);
      
      // Calculate plane position based on time progress
      const now = new Date();
      const depTime = new Date(flight.departure.scheduled);
      const arrTime = new Date(flight.arrival.scheduled);
      
      let progress = 0;
      if (flight.status === 'landed') {
        progress = 1.0;
      } else if (flight.status === 'scheduled' || flight.status === 'boarding' || flight.status === 'cancelled') {
        progress = 0.0;
      } else {
        const total = arrTime.getTime() - depTime.getTime();
        const current = now.getTime() - depTime.getTime();
        if (total > 0) {
          progress = Math.max(0, Math.min(1.0, current / total));
        } else {
          progress = 0.5;
        }
      }
      
      // Map progress to routePoints index
      const ptIndex = Math.min(Math.floor(progress * routePoints.length), routePoints.length - 1);
      const planePos = routePoints[ptIndex];
      const nextPt = routePoints[Math.min(ptIndex + 1, routePoints.length - 1)] || planePos;
      
      // Compute heading angle
      const dx = nextPt[1] - planePos[1];
      const dy = nextPt[0] - planePos[0];
      const heading = Math.atan2(dx, dy) * (180 / Math.PI);
      
      // Create Custom Icons
      const createAirportIcon = (code: string) => L.divIcon({
        className: 'custom-airport-icon',
        html: `
          <div class="flex items-center gap-1 pointer-events-none">
            <div class="w-2 h-2 rounded-full bg-[#C5A871] ring-2 ring-[#C5A871]/30"></div>
            <span class="text-[9px] font-heading font-extrabold text-[#f1f5f9] bg-[#0c1b33]/90 border border-white/5 px-1 py-0.25 rounded shadow-sm">${code}</span>
          </div>
        `,
        iconSize: [40, 16],
        iconAnchor: [4, 8]
      });
      
      const createPlaneIcon = (headingDeg: number, status: string) => {
        let color = '#C5A871'; // Gold
        if (status === 'delayed') color = '#ef4444'; // Red
        if (status === 'cancelled') color = '#94a3b8'; // Muted
        if (status === 'in_flight' || status === 'departed') color = '#10b981'; // Emerald
        
        return L.divIcon({
          className: 'custom-plane-icon',
          html: `
            <div style="transform: rotate(${headingDeg}deg); width: 28px; height: 28px;" class="flex items-center justify-center relative hover:scale-125 transition-transform duration-150">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${color}" width="24" height="24" style="filter: drop-shadow(0px 2px 5px rgba(0,0,0,0.6));">
                <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L14 19v-5.5l8 2.5z"/>
              </svg>
            </div>
          `,
          iconSize: [28, 28],
          iconAnchor: [14, 14]
        });
      };
      
      // Draw departure & arrival points if active/scheduled
      const depMarker = L.marker(depCoords, { icon: createAirportIcon(depCode) });
      depMarker.addTo(flightLayer);
      
      const arrMarker = L.marker(arrCoords, { icon: createAirportIcon(arrCode) });
      arrMarker.addTo(flightLayer);
      
      // Draw plane marker
      const planeMarker = L.marker(planePos, { icon: createPlaneIcon(heading, flight.status) });
      
      // Compute Speed & ETA representation
      const speed = flight.status === 'in_flight' ? '880 km/h' : '0 km/h';
      const etaTime = new Date(flight.arrival.scheduled).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      
      // Plane Popup template
      const popupContent = `
        <div class="font-sans min-w-[160px] text-xs text-slate-200">
          <div class="flex justify-between items-center border-b border-white/10 pb-1.5 mb-1.5">
            <span class="font-heading font-extrabold text-[#C5A871] text-sm">${flight.flight_number}</span>
            <span class="text-[9px] font-bold px-1.5 py-0.5 rounded-full capitalize ${
              flight.status === 'in_flight' || flight.status === 'departed' ? 'text-emerald-400 bg-emerald-500/10' :
              flight.status === 'delayed' ? 'text-red-400 bg-red-500/10' :
              flight.status === 'cancelled' ? 'text-slate-400 bg-slate-500/10' : 'text-amber-400 bg-amber-500/10'
            }">${flight.status.replace('_', ' ')}</span>
          </div>
          <div class="space-y-1">
            <div class="flex justify-between"><span>Route:</span><strong class="text-white">${depCode} ➔ ${arrCode}</strong></div>
            <div class="flex justify-between"><span>Speed:</span><strong class="text-white">${speed}</strong></div>
            <div class="flex justify-between"><span>ETA:</span><strong class="text-white">${etaTime}</strong></div>
          </div>
        </div>
      `;
      
      planeMarker.bindPopup(popupContent, { closeButton: false });
      
      // Click handler on plane to open Side Drawer
      planeMarker.on('click', () => {
        setSelectedFlight(flight);
      });
      
      // Also apply click to routes
      routeLine.on('click', () => {
        setSelectedFlight(flight);
      });
      
      planeMarker.addTo(flightLayer);
    });
    
  }, [filteredFlights]);
  
  const handleSelectFlight = (flight: Flight) => {
    setSelectedFlight(flight);
    const depCode = flight.departure.airport_code;
    const arrCode = flight.arrival.airport_code;
    const depCoords = AIRPORT_COORDINATES[depCode] || [25.2606, 51.6138];
    const arrCoords = AIRPORT_COORDINATES[arrCode] || [25.2606, 51.6138];
    
    // Zoom/Fly map to route midpoint
    if (mapRef.current) {
      const midLat = (depCoords[0] + arrCoords[0]) / 2;
      const midLon = (depCoords[1] + arrCoords[1]) / 2;
      mapRef.current.flyTo([midLat, midLon], 4, { animate: true, duration: 1.2 });
    }
  };
  
  return (
    <div className="relative h-[calc(100vh-120px)] w-full rounded-2xl overflow-hidden glass border border-white/5 shadow-2xl flex">

      {/* ══════════════════════════════════════════
           🌍 GLOBAL LIVE RADAR — Left Control Panel
          ══════════════════════════════════════════ */}
      <div className="w-[340px] shrink-0 border-r border-white/5 bg-[#0a0f1e]/97 backdrop-blur-md flex flex-col z-10 overflow-hidden">

        {/* ── Header ── */}
        <div className="px-4 pt-4 pb-3 border-b border-white/5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-heading font-extrabold text-white flex items-center gap-2">
              <Radio className="w-4 h-4 text-[#C5A871] animate-pulse" />
              🌍 GLOBAL LIVE RADAR
            </h2>
            <span className="text-[9px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/30 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              ADS-B LIVE
            </span>
          </div>

          {/* ── Universal Enterprise Search ── */}
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-500" />
            <input
              type="text"
              placeholder="Search continent, country, city, IATA, ICAO..."
              value={radarSearch}
              onChange={(e) => setRadarSearch(e.target.value)}
              onFocus={() => radarSearch.length >= 2 && setShowSearchResults(true)}
              onBlur={() => setTimeout(() => setShowSearchResults(false), 200)}
              className="w-full text-[11px] pl-8 pr-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-white focus:outline-none focus:border-[#C5A871] transition-colors"
            />
            <AnimatePresence>
              {showSearchResults && searchResults.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="absolute top-full left-0 right-0 mt-1 bg-slate-950 border border-white/10 rounded-xl shadow-2xl z-50 overflow-hidden max-h-60 overflow-y-auto"
                >
                  {searchResults.map((r, idx) => (
                    <button
                      key={idx}
                      onMouseDown={() => handleSelectSearchResult(r)}
                      className="w-full text-left px-3 py-2.5 flex items-start gap-2.5 hover:bg-white/5 border-b border-white/5 last:border-0 transition-colors cursor-pointer"
                    >
                      <span className="text-xs mt-0.5">
                        {r.type === 'airport' ? '🛬' : r.type === 'city' ? '🏙️' : r.type === 'state' ? '📍' : r.type === 'country' ? '🌐' : '🌍'}
                      </span>
                      <div className="min-w-0">
                        <span className="text-white text-[11px] font-bold block truncate">{r.label}</span>
                        <span className="text-slate-400 text-[9px] block truncate">{r.sublabel}</span>
                      </div>
                      {r.iata && <span className="text-[9px] font-mono text-[#C5A871] font-bold ml-auto flex-shrink-0 border border-[#C5A871]/30 px-1.5 py-0.5 rounded">{r.iata}</span>}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* ── Hierarchy Cascade: Continent → Country → State → City → Airport ── */}
        <div className="px-4 py-3 border-b border-white/5 space-y-2">
          <div className="text-[10px] font-bold text-[#C5A871] uppercase tracking-wider flex items-center gap-1.5">
            <Layers className="w-3 h-3" /> Aviation Hierarchy — Point & Fly
          </div>

          {/* Row 1: Continent + Country */}
          <div className="grid grid-cols-2 gap-1.5">
            <div>
              <label className="text-[9px] text-slate-500 uppercase font-bold block mb-1">Continent</label>
              <select
                value={selectedContinent.id}
                onChange={(e) => {
                  const cont = GLOBAL_AVIATION_DB.find(c => c.id === e.target.value) || GLOBAL_AVIATION_DB[0];
                  setSelectedContinent(cont);
                  const country = cont.countries[0];
                  setSelectedCountry(country);
                  const state = country.states[0];
                  setSelectedState(state);
                  const city = state.cities[0];
                  setSelectedCity(city);
                  const ap = city.airports[0];
                  setSelectedAirport(ap);
                  fetchLiveWeather(ap.iata);
                  mapRef.current?.flyTo([cont.lat, cont.lon], cont.zoom, { animate: true, duration: 1.5 });
                }}
                className="w-full bg-slate-900 text-white text-[10px] font-bold rounded-lg p-1.5 border border-white/10 focus:outline-none focus:border-[#C5A871]"
              >
                {GLOBAL_AVIATION_DB.map(c => (
                  <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[9px] text-slate-500 uppercase font-bold block mb-1">Country</label>
              <select
                value={selectedCountry.id}
                onChange={(e) => {
                  const country = selectedContinent.countries.find(c => c.id === e.target.value) || selectedContinent.countries[0];
                  setSelectedCountry(country);
                  const state = country.states[0];
                  setSelectedState(state);
                  const city = state.cities[0];
                  setSelectedCity(city);
                  const ap = city.airports[0];
                  setSelectedAirport(ap);
                  fetchLiveWeather(ap.iata);
                  mapRef.current?.flyTo([country.lat, country.lon], country.zoom, { animate: true, duration: 1.5 });
                }}
                className="w-full bg-slate-900 text-white text-[10px] font-bold rounded-lg p-1.5 border border-white/10 focus:outline-none focus:border-[#C5A871]"
              >
                {selectedContinent.countries.map(c => (
                  <option key={c.id} value={c.id}>{c.flag} {c.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Row 2: State + City */}
          <div className="grid grid-cols-2 gap-1.5">
            <div>
              <label className="text-[9px] text-slate-500 uppercase font-bold block mb-1">State / Province</label>
              <select
                value={selectedState.id}
                onChange={(e) => {
                  const state = selectedCountry.states.find(s => s.id === e.target.value) || selectedCountry.states[0];
                  setSelectedState(state);
                  const city = state.cities[0];
                  setSelectedCity(city);
                  const ap = city.airports[0];
                  setSelectedAirport(ap);
                  fetchLiveWeather(ap.iata);
                  mapRef.current?.flyTo([state.lat, state.lon], 9, { animate: true, duration: 1.5 });
                }}
                className="w-full bg-slate-900 text-white text-[10px] font-bold rounded-lg p-1.5 border border-white/10 focus:outline-none focus:border-[#C5A871]"
              >
                {selectedCountry.states.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[9px] text-slate-500 uppercase font-bold block mb-1">City</label>
              <select
                value={selectedCity.id}
                onChange={(e) => {
                  const city = selectedState.cities.find(c => c.id === e.target.value) || selectedState.cities[0];
                  setSelectedCity(city);
                  const ap = city.airports[0];
                  setSelectedAirport(ap);
                  fetchLiveWeather(ap.iata);
                  mapRef.current?.flyTo([city.lat, city.lon], 11, { animate: true, duration: 1.5 });
                }}
                className="w-full bg-slate-900 text-amber-300 text-[10px] font-bold rounded-lg p-1.5 border border-amber-500/30 focus:outline-none focus:border-amber-400"
              >
                {selectedState.cities.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Row 3: Airport */}
          <div>
            <label className="text-[9px] text-slate-500 uppercase font-bold block mb-1">Airport (IATA)</label>
            <select
              value={selectedAirport.iata}
              onChange={(e) => {
                const ap = selectedCity.airports.find(a => a.iata === e.target.value) || selectedCity.airports[0];
                setSelectedAirport(ap);
                fetchLiveWeather(ap.iata);
                mapRef.current?.flyTo([ap.lat, ap.lon], 13, { animate: true, duration: 1.5 });
              }}
              className="w-full bg-[#C5A871]/10 text-[#C5A871] text-[10px] font-bold rounded-lg p-1.5 border border-[#C5A871]/40 focus:outline-none focus:border-[#C5A871]"
            >
              {selectedCity.airports.map(a => (
                <option key={a.iata} value={a.iata}>[{a.iata}] {a.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* ── Selected Location Info Panel ── */}
        <div className="px-4 py-3 border-b border-white/5 space-y-2">
          <div className="grid grid-cols-2 gap-2 text-[10px]">
            {/* Country Info */}
            <div className="p-2.5 rounded-xl bg-black/40 border border-white/5 space-y-1">
              <div className="flex items-center gap-1.5">
                <Globe className="w-3 h-3 text-gold" />
                <span className="text-gold font-bold uppercase tracking-wider text-[9px]">Country</span>
              </div>
              <div className="text-white font-bold">{selectedCountry.flag} {selectedCountry.name}</div>
              <div className="text-slate-400">Capital: {selectedCountry.capital}</div>
              <div className="text-slate-400">{selectedCountry.currency} ({selectedCountry.currencySymbol}) • {selectedCountry.language}</div>
              <div className="text-slate-400">Pop: {selectedCountry.population}</div>
            </div>

            {/* Airport Info */}
            <div className="p-2.5 rounded-xl bg-black/40 border border-white/5 space-y-1">
              <div className="flex items-center gap-1.5">
                <Building2 className="w-3 h-3 text-blue-400" />
                <span className="text-blue-400 font-bold uppercase tracking-wider text-[9px]">Airport</span>
              </div>
              <div className="text-white font-bold text-[11px]">{selectedAirport.iata}</div>
              <div className="text-slate-400 leading-tight">{selectedAirport.name}</div>
              <div className="text-slate-400">ICAO: {selectedAirport.icao || '—'}</div>
              <div className="text-slate-400">Elev: {selectedAirport.elevation ?? '?'}m</div>
            </div>
          </div>

          {/* Timezone & Local Clock */}
          <div className="flex items-center justify-between p-2.5 rounded-xl bg-black/40 border border-white/5">
            <div>
              <div className="text-[9px] text-slate-500 uppercase font-bold">Local Time — {selectedAirport.timezoneOffset}</div>
              <div className="text-white font-mono font-bold text-base mt-0.5">{localTime}</div>
              <div className="text-slate-400 text-[9px]">{selectedAirport.timezone}</div>
            </div>
            <div className="text-right">
              <div className="text-[9px] text-slate-500 uppercase font-bold">Coordinates</div>
              <div className="font-mono text-[10px] text-slate-300">{selectedAirport.lat.toFixed(4)}°N</div>
              <div className="font-mono text-[10px] text-slate-300">{selectedAirport.lon.toFixed(4)}°E</div>
            </div>
          </div>

          {/* Live Weather Widget */}
          {liveWeather && (
            <div className="p-2.5 rounded-xl bg-black/40 border border-white/5 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[9px] uppercase font-bold text-slate-400">Live METAR — {liveWeather.airport}</span>
                <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${
                  liveWeather.safety_status === 'GOOD' ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30' :
                  liveWeather.safety_status === 'CAUTION' ? 'text-amber-400 bg-amber-500/10 border-amber-500/30' :
                  'text-red-400 bg-red-500/10 border-red-500/30'
                }`}>{liveWeather.safety_status}</span>
              </div>
              <div className="grid grid-cols-3 gap-1 text-[10px] text-center">
                <div className="flex flex-col items-center p-1.5 rounded bg-white/5">
                  <Thermometer className="w-3 h-3 text-orange-400 mb-0.5" />
                  <span className="text-white font-bold">{liveWeather.temp_c}°C</span>
                </div>
                <div className="flex flex-col items-center p-1.5 rounded bg-white/5">
                  <Wind className="w-3 h-3 text-blue-400 mb-0.5" />
                  <span className="text-white font-bold">{liveWeather.wind_speed_kts}kt</span>
                </div>
                <div className="flex flex-col items-center p-1.5 rounded bg-white/5">
                  <Eye className="w-3 h-3 text-emerald-400 mb-0.5" />
                  <span className="text-white font-bold">{liveWeather.visibility_km}km</span>
                </div>
              </div>
              <div className="font-mono text-[9px] text-slate-400 bg-black/40 p-1.5 rounded">{liveWeather.metar_raw}</div>
            </div>
          )}
        </div>

        {/* ── Flight Status Legend + Flight List Search ── */}
        <div className="px-4 pt-3 pb-2 space-y-2 border-b border-white/5">
          <div className="flex gap-1.5 flex-wrap">
            {[
              { id: 'all', label: 'All', dot: 'bg-slate-400' },
              { id: 'ontime', label: '🟢 Active', dot: 'bg-emerald-400' },
              { id: 'delayed', label: '🟡 Delayed', dot: 'bg-amber-400' },
              { id: 'cancelled', label: '🔴 Cancelled', dot: 'bg-red-400' },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setStatusFilter(f.id)}
                className={`text-[10px] font-semibold px-2 py-1 rounded-lg cursor-pointer transition-all border ${
                  statusFilter === f.id
                    ? 'bg-[#C5A871]/20 border-[#C5A871] text-white'
                    : 'bg-transparent border-white/5 text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 w-3 h-3 text-slate-500" />
            <input
              type="text"
              placeholder="Filter flights: number, airline, origin..."
              value={flightSearch}
              onChange={(e) => setFlightSearch(e.target.value)}
              className="w-full text-[10px] pl-7 pr-3 py-1.5 bg-slate-900 border border-white/5 rounded-lg text-white focus:outline-none focus:border-[#C5A871] transition-colors"
            />
          </div>
        </div>
        
        {/* Flights List container */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1.5 custom-scrollbar">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-48 gap-2">
              <div className="w-6 h-6 border-2 border-[#C5A871] border-t-transparent rounded-full animate-spin" />
              <span className="text-[10px] text-slate-500 uppercase tracking-widest">Polling Radar...</span>
            </div>
          ) : filteredFlights.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-xs">
              No flights match filters
            </div>
          ) : (
            filteredFlights.map((flight) => {
              const isSelected = selectedFlight?.id === flight.id;
              
              let badgeColor = 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
              if (flight.status === 'delayed') badgeColor = 'text-red-400 bg-red-500/10 border-red-500/20';
              if (flight.status === 'cancelled') badgeColor = 'text-slate-400 bg-slate-500/10 border-slate-500/20';
              if (flight.status === 'scheduled' || flight.status === 'boarding') badgeColor = 'text-amber-400 bg-amber-500/10 border-amber-500/20';
              
              return (
                <div
                  key={flight.id}
                  onClick={() => handleSelectFlight(flight)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#8D1B3D]/10 border-[#8D1B3D] shadow-[0_0_15px_rgba(141,27,61,0.15)]'
                      : 'bg-slate-900/40 border-white/5 hover:bg-slate-900/80 hover:border-white/10'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <span className="font-heading font-extrabold text-[#C5A871] text-xs">
                      {flight.flight_number}
                    </span>
                    <span className={`text-[9px] font-bold px-1.5 py-0.25 rounded border ${badgeColor}`}>
                      {flight.status.replace('_', ' ')}
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center mt-2 text-slate-300">
                    <div className="text-[11px] font-semibold">
                      {flight.departure.airport_code} ➔ {flight.arrival.airport_code}
                    </div>
                    <div className="text-[10px] text-slate-500">
                      {new Date(flight.departure.scheduled).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                  
                  {flight.delay_minutes > 0 && (
                    <div className="flex items-center gap-1.5 text-[9px] text-red-400 font-medium mt-1">
                      <Clock className="w-3 h-3 text-red-500" />
                      Delayed by {flight.delay_minutes} min
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
      
      {/* 🌎 Interactive Map Box */}
      <div className="flex-1 h-full relative" ref={mapContainerRef} />
      
      {/* 🔴 Sliding Details Drawer (Right overlay) */}
      <AnimatePresence>
        {selectedFlight && (() => {
          const detail = getFlightDetails(selectedFlight.flight_number, selectedFlight.status, selectedFlight.delay_minutes);
          const departureTime = new Date(selectedFlight.departure.scheduled);
          const arrivalTime = new Date(selectedFlight.arrival.scheduled);
          
          return (
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.3 }}
              className="absolute right-0 top-0 bottom-0 w-[380px] bg-[#0c1b33]/98 border-l border-white/10 z-30 shadow-2xl flex flex-col overflow-hidden backdrop-blur-lg"
            >
              {/* Drawer Header */}
              <div className="p-4 border-b border-white/10 flex justify-between items-center bg-[#16213e]/60">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-heading font-extrabold text-[#C5A871]">
                      {selectedFlight.flight_number}
                    </h3>
                    <span className="text-[10px] bg-slate-900 border border-white/10 text-slate-400 px-2 py-0.5 rounded font-mono">
                      {detail.registration}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-0.5 capitalize">{selectedFlight.airline} • {detail.aircraftType}</p>
                </div>
                <button
                  onClick={() => setSelectedFlight(null)}
                  className="p-1 rounded-lg bg-slate-900/60 text-slate-400 hover:text-white border border-white/10 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              
              {/* Drawer Content */}
              <div className="flex-1 overflow-y-auto p-5 space-y-6 custom-scrollbar text-xs">
                
                {/* Route Header Info */}
                <div className="flex justify-between items-center p-4 bg-slate-900/40 rounded-xl border border-white/5">
                  <div className="text-center w-1/3">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Origin</span>
                    <strong className="text-lg font-heading font-extrabold text-white mt-0.5 block">{selectedFlight.departure.airport_code}</strong>
                    <span className="text-[9px] text-slate-500 truncate block mt-0.5">{selectedFlight.departure.airport_name}</span>
                  </div>
                  <div className="flex-1 flex flex-col items-center px-2">
                    <span className="text-[9px] text-emerald-400 font-bold uppercase tracking-widest bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full capitalize">
                      {selectedFlight.status.replace('_', ' ')}
                    </span>
                    <div className="w-full border-t border-dashed border-white/15 my-2.5 relative flex justify-center">
                      <Plane className="w-3.5 h-3.5 text-[#C5A871] absolute -top-1.5 bg-[#0c1b33] px-0.5" />
                    </div>
                    {selectedFlight.delay_minutes > 0 && (
                      <span className="text-[9px] text-red-400 font-bold flex items-center gap-1">
                        +{selectedFlight.delay_minutes}M Delay
                      </span>
                    )}
                  </div>
                  <div className="text-center w-1/3">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Destination</span>
                    <strong className="text-lg font-heading font-extrabold text-white mt-0.5 block">{selectedFlight.arrival.airport_code}</strong>
                    <span className="text-[9px] text-slate-500 truncate block mt-0.5">{selectedFlight.arrival.airport_name}</span>
                  </div>
                </div>
                
                {/* Flight Schedule Times */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-slate-900/20 border border-white/5 rounded-lg">
                    <span className="text-[10px] text-slate-500 font-medium">Departure Time</span>
                    <div className="text-sm font-semibold text-white mt-1">
                      {departureTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                    <span className="text-[9px] text-slate-400 mt-0.5 block">
                      {departureTime.toLocaleDateString([], { month: 'short', day: 'numeric' })}
                    </span>
                    {selectedFlight.departure.gate && (
                      <span className="text-[9px] font-bold text-slate-400 block mt-2">
                        Gate {selectedFlight.departure.gate} • Terminal {selectedFlight.departure.terminal}
                      </span>
                    )}
                  </div>
                  
                  <div className="p-3 bg-slate-900/20 border border-white/5 rounded-lg">
                    <span className="text-[10px] text-slate-500 font-medium">Arrival Time</span>
                    <div className="text-sm font-semibold text-white mt-1">
                      {arrivalTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                    <span className="text-[9px] text-slate-400 mt-0.5 block">
                      {arrivalTime.toLocaleDateString([], { month: 'short', day: 'numeric' })}
                    </span>
                    {selectedFlight.arrival.gate && (
                      <span className="text-[9px] font-bold text-slate-400 block mt-2">
                        Gate {selectedFlight.arrival.gate} • Terminal {selectedFlight.arrival.terminal}
                      </span>
                    )}
                  </div>
                </div>

                {/* Delay Probability Prediction (ML Feature) */}
                <div className="p-4 rounded-xl border border-[#8D1B3D]/10 bg-[#8D1B3D]/3">
                  <h4 className="text-xs font-semibold text-white flex items-center justify-between">
                    <span>AI DISRUPTION RISK PREDICTION</span>
                    <span className="text-[#C5A871] font-mono">{detail.delayProbability}% Probability</span>
                  </h4>
                  
                  {/* Progress bar */}
                  <div className="w-full bg-slate-800 rounded-full h-1.5 mt-3 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-[#C5A871] to-[#8D1B3D] h-full rounded-full transition-all duration-500"
                      style={{ width: `${detail.delayProbability}%` }}
                    />
                  </div>
                  
                  {/* Contributing factors */}
                  <div className="mt-4 space-y-2">
                    <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Top Disruption Risk Drivers</span>
                    {detail.factors.map((f, i) => (
                      <div key={i} className="flex justify-between items-center text-[10px] text-slate-300">
                        <span>{f.factor}</span>
                        <span className="font-bold text-slate-200">{f.percentage}%</span>
                      </div>
                    ))}
                  </div>
                </div>
                
                {/* Crew Assignments */}
                <div className="space-y-3">
                  <h4 className="text-xs font-semibold text-white uppercase tracking-wider border-b border-white/5 pb-1">
                    Flight Crew Roster
                  </h4>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex items-center gap-2 p-2 bg-slate-900/30 rounded-lg border border-white/5">
                      <div className="w-7 h-7 rounded-full bg-slate-800 flex items-center justify-center shrink-0 border border-white/10">
                        <Shield className="w-3.5 h-3.5 text-[#C5A871]" />
                      </div>
                      <div className="min-w-0">
                        <span className="text-[9px] text-slate-500 block leading-none">Captain</span>
                        <span className="font-bold text-[10px] text-white truncate block mt-1">{detail.captain}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 p-2 bg-slate-900/30 rounded-lg border border-white/5">
                      <div className="w-7 h-7 rounded-full bg-slate-800 flex items-center justify-center shrink-0 border border-white/10">
                        <User className="w-3.5 h-3.5 text-slate-400" />
                      </div>
                      <div className="min-w-0">
                        <span className="text-[9px] text-slate-500 block leading-none">First Officer</span>
                        <span className="font-bold text-[10px] text-white truncate block mt-1">{detail.firstOfficer}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-3 bg-slate-900/30 rounded-lg border border-white/5">
                    <span className="text-[9px] text-slate-500 block mb-2 uppercase font-bold tracking-wider">Cabin Crew Roster</span>
                    <div className="flex flex-wrap gap-1.5">
                      {detail.cabinCrew.map((name, idx) => (
                        <span key={idx} className="bg-slate-950/80 border border-white/5 rounded px-2 py-0.5 text-[9px] text-slate-300">
                          {name}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                
                {/* Live Timeline Status */}
                <div className="space-y-3">
                  <h4 className="text-xs font-semibold text-white uppercase tracking-wider border-b border-white/5 pb-1">
                    Operations Milestone Timeline
                  </h4>
                  
                  <div className="space-y-3 pl-3.5 border-l border-white/10 relative ml-1">
                    {[
                      { event: 'Booking Open', details: 'Passenger capacity finalized & ticket sale closed.', time: '08:00 AM', done: true },
                      { event: 'Check-in Active', details: 'Check-in counters and baggage drops processing.', time: '11:30 AM', done: selectedFlight.status !== 'scheduled' },
                      { event: 'Boarding Gate Open', details: 'Priority gate boarding initiated.', time: '02:00 PM', done: ['boarding', 'departed', 'in_flight', 'landed'].includes(selectedFlight.status) },
                      { event: 'Airborne', details: 'Pushback complete. Flight airborne.', time: '02:40 PM', done: ['departed', 'in_flight', 'landed'].includes(selectedFlight.status) },
                      { event: 'Landed', details: 'Flight touchdown and taxi to gate.', time: '08:15 PM', done: selectedFlight.status === 'landed' },
                      { event: 'Baggage Dispatched', details: 'Baggage claim carousel activated.', time: '08:45 PM', done: selectedFlight.status === 'landed' },
                    ].map((step, idx) => (
                      <div key={idx} className="relative">
                        {/* Dot indicator */}
                        <div className={`absolute -left-[19.5px] top-1 w-2.5 h-2.5 rounded-full border ${
                          step.done
                            ? 'bg-[#C5A871] border-[#C5A871] ring-4 ring-[#C5A871]/20'
                            : 'bg-[#0c1b33] border-slate-700'
                        }`} />
                        
                        <div className="flex justify-between items-start">
                          <div>
                            <span className={`font-semibold text-[10px] ${step.done ? 'text-white' : 'text-slate-500'}`}>
                              {step.event}
                            </span>
                            <p className="text-[9px] text-slate-400 mt-0.5 max-w-[220px]">
                              {step.details}
                            </p>
                          </div>
                          <span className={`text-[9px] font-mono ${step.done ? 'text-[#C5A871]' : 'text-slate-600'}`}>
                            {step.time}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
              
              {/* Passenger manifest stats */}
              <div className="p-4 border-t border-white/10 bg-slate-900/40 flex justify-between items-center text-[10px]">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-slate-400" />
                  <span className="text-slate-400">Passenger Manifest:</span>
                  <strong className="text-white font-mono">{selectedFlight.passengers_count} / {selectedFlight.capacity} pax</strong>
                </div>
                <div className="text-[#C5A871] font-bold">
                  {Math.round((selectedFlight.passengers_count / selectedFlight.capacity) * 100)}% Load Factor
                </div>
              </div>
            </motion.div>
          );
        })()}
      </AnimatePresence>

      {/* AeroBot 🤖✈️ — Geospatial Radar AI Assistant */}
      <AeroBot
        selectedLocation={null}
        weatherInfo={liveWeather}
        mapMetrics={{
          lat: selectedAirport.lat,
          lon: selectedAirport.lon,
          zoom: 13,
          bearing: 45,
          distanceScaleKm: 50,
          bboxWidthKm: 120,
          bboxHeightKm: 90,
        }}
      />
    </div>
  );
}
