'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { useUiStore } from '@/store/uiStore';
import {
  Menu,
  Search,
  Bell,
  User as UserIcon,
  ChevronDown,
  CloudSun,
  LogOut,
  Settings,
  Shield,
  AlertTriangle,
  Info,
  CheckCircle2,
  MapPin,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { useTenantStore, airlineTenants } from '@/store/tenantStore';

// Sample notifications matching operational metrics
const operationalNotifications = [
  {
    id: 1,
    type: 'warning',
    message: 'QR101 Delay Probability > 80%',
    time: '5 mins ago',
    icon: AlertTriangle,
    color: 'text-amber-500 bg-amber-500/10',
  },
  {
    id: 2,
    type: 'info',
    message: 'DOH Hub Congestion Alert: Wind shear warnings active',
    time: '12 mins ago',
    icon: Info,
    color: 'text-blue-400 bg-blue-400/10',
  },
  {
    id: 3,
    type: 'success',
    message: 'QR204 Maintenance Hold cleared',
    time: '45 mins ago',
    icon: CheckCircle2,
    color: 'text-emerald-500 bg-emerald-500/10',
  },
];

import { GlobalLocationHierarchy, LocationNode } from '@/lib/globalLocations';

export default function Navbar() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const { toggleSidebar } = useUiStore();
  const { currentTenant, switchTenant } = useTenantStore();
  
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showTenantMenu, setShowTenantMenu] = useState(false);
  const [showLocationMenu, setShowLocationMenu] = useState(false);
  const [tenantSearchQuery, setTenantSearchQuery] = useState('');
  const [locationSearchQuery, setLocationSearchQuery] = useState('');
  const [activeNavbarLocation, setActiveNavbarLocation] = useState<LocationNode>({
    id: 'doha',
    name: 'Doha (Hamad Intl DOH)',
    type: 'city',
    code: 'DOH',
    lat: 25.2731,
    lon: 51.6081,
    zoom: 11,
    timezone: 'Asia/Qatar',
    timezoneOffset: 'UTC+3',
  });
  
  const notificationsRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const tenantRef = useRef<HTMLDivElement>(null);
  const locationRef = useRef<HTMLDivElement>(null);

  // Synchronize Navbar location badge when active tenant changes
  useEffect(() => {
    setActiveNavbarLocation({
      id: currentTenant.hub.toLowerCase(),
      name: `${currentTenant.hubName} (${currentTenant.hub})`,
      type: 'city',
      code: currentTenant.hub,
      lat: currentTenant.coordinates[0],
      lon: currentTenant.coordinates[1],
      zoom: 11,
      timezone: currentTenant.timezone,
      timezoneOffset: currentTenant.timezoneOffset,
    });
  }, [currentTenant]);

  // Close menus when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setShowProfileMenu(false);
      }
      if (tenantRef.current && !tenantRef.current.contains(event.target as Node)) {
        setShowTenantMenu(false);
      }
      if (locationRef.current && !locationRef.current.contains(event.target as Node)) {
        setShowLocationMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectLocation = (loc: LocationNode) => {
    setActiveNavbarLocation(loc);
    setShowLocationMenu(false);
    // Dispatch custom event to notify Leaflet map and components
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('locationChanged', { detail: loc }));
    }
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <header className="sticky top-0 z-30 h-16 w-full bg-[#0C1B33]/85 backdrop-blur-md border-b border-white/5 px-4 flex items-center justify-between">
      {/* Left: Toggle & Search */}
      <div className="flex items-center gap-4 flex-1">
        <button
          onClick={toggleSidebar}
          className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
          title="Toggle Sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Global Search Bar */}
        <div className="relative max-w-md w-full hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search flights, routes, crew or alerts..."
            className="w-full bg-white/5 border border-white/10 rounded-xl py-2 pl-10 pr-4 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-[#8D1B3D]/50 focus:ring-2 focus:ring-[#8D1B3D]/10 transition-all font-sans"
          />
        </div>
      </div>

      {/* Right: Tenant Selector, Weather, Notifications & Profile */}
      <div className="flex items-center gap-4">
        {/* Airline Multi-Tenant Switcher */}
        <div className="relative" ref={tenantRef}>
          <button
            onClick={() => setShowTenantMenu(!showTenantMenu)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 hover:border-gold/40 text-xs font-semibold text-white transition-all cursor-pointer"
          >
            <span>{currentTenant.flag}</span>
            <span className="hidden sm:inline">{currentTenant.name}</span>
            <span className="sm:hidden">{currentTenant.code}</span>
            <ChevronDown className="w-3.5 h-3.5 text-gold" />
          </button>

          <AnimatePresence>
            {showTenantMenu && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute right-0 mt-2 w-72 glass rounded-2xl p-3 bg-midnight/95 border border-white/10 shadow-2xl z-50 space-y-2"
              >
                <div className="flex items-center justify-between px-1 text-[10px] uppercase font-bold text-gold tracking-wider border-b border-white/5 pb-1">
                  <span>Switch Airline Tenant</span>
                  <span className="text-[9px] text-slate-400 font-mono">5,000+ ICAO Registered</span>
                </div>

                {/* ICAO / IATA Airline Search Box */}
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Search ICAO (QTR, UAE, DAL), IATA or Name..."
                    value={tenantSearchQuery}
                    onChange={(e) => setTenantSearchQuery(e.target.value)}
                    className="w-full bg-slate-900 border border-white/10 rounded-xl py-1.5 pl-8 pr-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-gold transition-colors"
                    autoFocus
                  />
                </div>

                {/* Filtered Airlines List */}
                <div className="max-h-64 overflow-y-auto space-y-1 pr-1">
                  {Object.values(airlineTenants)
                    .filter((t) => {
                      if (!tenantSearchQuery.trim()) return true;
                      const q = tenantSearchQuery.toLowerCase().trim();
                      return (
                        t.name.toLowerCase().includes(q) ||
                        t.code.toLowerCase().includes(q) ||
                        (t.icaoCode && t.icaoCode.toLowerCase().includes(q)) ||
                        t.country.toLowerCase().includes(q) ||
                        t.hub.toLowerCase().includes(q)
                      );
                    })
                    .map((t) => (
                      <button
                        key={t.id}
                        onClick={() => {
                          switchTenant(t.id);
                          setShowTenantMenu(false);
                        }}
                        className={`w-full flex items-center justify-between p-2 rounded-xl text-xs font-medium transition-colors ${
                          currentTenant.id === t.id
                            ? 'bg-gold/15 text-gold font-bold border border-gold/30'
                            : 'text-white/80 hover:bg-white/5'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-base">{t.flag}</span>
                          <div className="flex flex-col text-left">
                            <span className="font-semibold text-white leading-tight">{t.name}</span>
                            <span className="text-[9px] text-slate-400">{t.country} • {t.hub}</span>
                          </div>
                        </div>
                        <span className="text-[10px] text-gold font-mono px-1.5 py-0.5 rounded bg-black/40 border border-gold/20">
                          {t.icaoCode || t.code} / {t.code}
                        </span>
                      </button>
                    ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        {/* Dynamic Global Navbar Location & Timezone Picker */}
        <div className="relative" ref={locationRef}>
          <button
            onClick={() => setShowLocationMenu(!showLocationMenu)}
            className="hidden sm:flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 hover:border-gold/40 text-slate-300 text-xs transition-all cursor-pointer"
            title="Click to change global airspace location & timezone"
          >
            <CloudSun className="w-4 h-4 text-gold animate-pulse" />
            <div className="flex flex-col text-left">
              <span className="font-semibold text-white flex items-center gap-1">
                📍 {activeNavbarLocation.code || 'DOH'} Hub ({activeNavbarLocation.timezoneOffset})
                <ChevronDown className="w-3 h-3 text-gold" />
              </span>
              <span className="text-[10px] text-muted">31°C • Wind 10kt • Clear</span>
            </div>
          </button>

          <AnimatePresence>
            {showLocationMenu && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute right-0 mt-2 w-80 glass rounded-2xl p-3 bg-midnight/95 border border-white/10 shadow-2xl z-50 space-y-2.5"
              >
                <div className="flex items-center justify-between border-b border-white/5 pb-1.5 text-xs font-heading font-bold text-white">
                  <span className="flex items-center gap-1.5 text-gold">
                    <MapPin className="w-4 h-4" /> Global Airspace Location
                  </span>
                  <span className="text-[9px] font-mono text-slate-400">195 Countries & Hubs</span>
                </div>

                {/* Location Search Bar */}
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Search Kolkata, Delhi, London, Tokyo, NYC..."
                    value={locationSearchQuery}
                    onChange={(e) => setLocationSearchQuery(e.target.value)}
                    className="w-full bg-slate-900 border border-white/10 rounded-xl py-1.5 pl-8 pr-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-gold"
                  />
                </div>

                {/* Quick Airport Shortcuts */}
                <div className="flex flex-wrap gap-1 text-[9px]">
                  {[
                    { code: 'CCU', name: 'Kolkata', lat: 22.6547, lon: 88.4467, zoom: 11, tz: 'UTC+5:30' },
                    { code: 'DEL', name: 'Delhi', lat: 28.5562, lon: 77.1000, zoom: 11, tz: 'UTC+5:30' },
                    { code: 'BOM', name: 'Mumbai', lat: 19.0896, lon: 72.8656, zoom: 11, tz: 'UTC+5:30' },
                    { code: 'DOH', name: 'Doha', lat: 25.2731, lon: 51.6081, zoom: 11, tz: 'UTC+3' },
                    { code: 'DXB', name: 'Dubai', lat: 25.2532, lon: 55.3657, zoom: 11, tz: 'UTC+4' },
                    { code: 'LHR', name: 'London', lat: 51.4700, lon: -0.4543, zoom: 11, tz: 'UTC+1' },
                    { code: 'JFK', name: 'New York', lat: 40.6413, lon: -73.7781, zoom: 11, tz: 'UTC-4' },
                    { code: 'HND', name: 'Tokyo', lat: 35.5494, lon: 139.7798, zoom: 11, tz: 'UTC+9' },
                  ].map((quick) => (
                    <button
                      key={quick.code}
                      onClick={() =>
                        handleSelectLocation({
                          id: quick.code.toLowerCase(),
                          name: `${quick.name} (${quick.code})`,
                          type: 'city',
                          code: quick.code,
                          lat: quick.lat,
                          lon: quick.lon,
                          zoom: quick.zoom,
                          timezone: 'Asia/Kolkata',
                          timezoneOffset: quick.tz,
                        })
                      }
                      className="px-2 py-1 rounded bg-white/5 border border-white/10 hover:border-gold hover:text-gold text-slate-300 font-bold transition-all"
                    >
                      {quick.code} ({quick.tz})
                    </button>
                  ))}
                </div>

                {/* Continents & Airports Tree List */}
                <div className="max-h-60 overflow-y-auto space-y-2 pr-1 text-xs">
                  {GlobalLocationHierarchy.continents.map((cont) => (
                    <div key={cont.id} className="space-y-1">
                      <div className="text-[10px] font-bold text-gold uppercase tracking-wider bg-white/5 px-2 py-0.5 rounded">
                        {cont.name}
                      </div>

                      {cont.children?.map((country) => (
                        <div key={country.id} className="pl-2 space-y-0.5">
                          <span className="text-[10px] text-slate-400 font-semibold">{country.name}</span>
                          <div className="pl-2 space-y-0.5">
                            {country.children?.map((city) => (
                              <button
                                key={city.id}
                                onClick={() => handleSelectLocation(city)}
                                className={`w-full flex items-center justify-between p-1.5 rounded-lg text-xs transition-colors ${
                                  activeNavbarLocation.id === city.id
                                    ? 'bg-gold/20 text-gold font-bold border border-gold/40'
                                    : 'text-white/80 hover:bg-white/10'
                                }`}
                              >
                                <span className="truncate">{city.name}</span>
                                <span className="text-[9px] font-mono text-gold px-1 rounded bg-black/40">
                                  {city.timezoneOffset}
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Notifications Dropdown */}
        <div className="relative" ref={notificationsRef}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2.5 rounded-xl bg-white/5 border border-white/5 text-slate-400 hover:text-white hover:bg-white/10 transition-colors relative cursor-pointer"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#8D1B3D] rounded-full ring-2 ring-[#0C1B33]" />
          </button>

          <AnimatePresence>
            {showNotifications && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 mt-2 w-80 glass-dark border border-white/10 rounded-2xl p-2 shadow-2xl z-50 overflow-hidden"
              >
                <div className="px-3 py-2 border-b border-white/5 flex items-center justify-between">
                  <span className="text-xs font-semibold text-white">Active Operational Warnings</span>
                  <span className="text-[10px] text-amber-400 font-medium">Real-time</span>
                </div>
                <div className="py-1 space-y-1">
                  {operationalNotifications.map((notif) => {
                    const Icon = notif.icon;
                    return (
                      <div
                        key={notif.id}
                        className="flex gap-3 px-3 py-2.5 rounded-xl hover:bg-white/5 transition-colors cursor-pointer"
                      >
                        <div className={`w-8 h-8 rounded-lg ${notif.color} flex items-center justify-center shrink-0`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-white truncate leading-relaxed">{notif.message}</p>
                          <span className="text-[10px] text-slate-450 mt-1 block">{notif.time}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="border-t border-white/5 p-1.5 text-center">
                  <button className="text-[10px] text-[#C5A871] hover:text-[#d4be93] font-semibold w-full py-1 hover:underline cursor-pointer">
                    View All Operations Logs
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* User Profile Dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center gap-2 p-1.5 pr-3 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors text-slate-300 text-sm cursor-pointer"
          >
            <div className="w-7 h-7 rounded-full bg-slate-800 border border-white/10 flex items-center justify-center overflow-hidden shrink-0">
              {user?.avatar_url ? (
                <img src={user.avatar_url} alt={user.full_name} className="w-full h-full object-cover" />
              ) : (
                <UserIcon className="w-4 h-4 text-slate-400" />
              )}
            </div>
            <span className="hidden sm:block text-xs font-medium text-white max-w-[80px] truncate">
              {user?.full_name?.split(' ')[0] || 'User'}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-450" />
          </button>

          <AnimatePresence>
            {showProfileMenu && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 mt-2 w-52 glass-dark border border-white/10 rounded-2xl p-1.5 shadow-2xl z-50"
              >
                <div className="px-3 py-2 border-b border-white/5">
                  <p className="text-xs font-semibold text-white truncate">{user?.full_name || 'SkyMind Member'}</p>
                  <p className="text-[10px] text-slate-400 truncate mt-0.5">{user?.email || 'user@skymind.ai'}</p>
                </div>

                <div className="py-1">
                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      router.push('/settings');
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-slate-350 hover:text-white hover:bg-white/5 transition-colors text-left cursor-pointer"
                  >
                    <Settings className="w-3.5 h-3.5" />
                    Account Settings
                  </button>
                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      router.push('/crew');
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-slate-350 hover:text-white hover:bg-white/5 transition-colors text-left cursor-pointer"
                  >
                    <Shield className="w-3.5 h-3.5" />
                    Security Center
                  </button>
                </div>

                <div className="border-t border-white/5 pt-1.5">
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors text-left cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign Out
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
