import { create } from 'zustand';

export interface AirlineTenant {
  id: string;
  name: string;
  code: string; // IATA Code (e.g. 6E, QR, EK, SQ, DL, AI, LH, EY)
  icaoCode: string; // ICAO Code (e.g. IGO, QTR, UAE, SIA, DAL, AIC, DLH, ETD)
  hub: string;
  hubName: string;
  country: string;
  timezone: string;
  timezoneOffset: string;
  coordinates: [number, number];
  primaryColor: string;
  primaryLight: string;
  secondaryColor: string;
  darkColor: string;
  logoText: string;
  flag: string;
  activeFlightsCount: number;
  passengersToday: number;
  revenueToday: string;
  csatRating: string;
  fleetCount: number;
}

export const airlineTenants: Record<string, AirlineTenant> = {
  indigo: {
    id: 'indigo',
    name: 'IndiGo Airlines',
    code: '6E',
    icaoCode: 'IGO',
    hub: 'DEL',
    hubName: 'Indira Gandhi Intl (Delhi)',
    country: 'India',
    timezone: 'Asia/Kolkata',
    timezoneOffset: 'UTC+5:30',
    coordinates: [28.5562, 77.1000],
    primaryColor: '#001b69',
    primaryLight: '#1a3ca6',
    secondaryColor: '#ff9900',
    darkColor: '#050c26',
    logoText: 'AeroIntel | IndiGo Operations Desk',
    flag: '🇮🇳',
    activeFlightsCount: 220,
    passengersToday: 54000,
    revenueToday: '$18.4M',
    csatRating: '4.8/5',
    fleetCount: 74,
  },
  etihad: {
    id: 'etihad',
    name: 'Etihad Airways',
    code: 'EY',
    icaoCode: 'ETD',
    hub: 'AUH',
    hubName: 'Abu Dhabi Zayed Intl',
    country: 'UAE',
    timezone: 'Asia/Dubai',
    timezoneOffset: 'UTC+4',
    coordinates: [24.4330, 54.6511],
    primaryColor: '#bd9b60',
    primaryLight: '#d4b47a',
    secondaryColor: '#534737',
    darkColor: '#14100b',
    logoText: 'AeroIntel | Etihad Operations',
    flag: '🇦🇪',
    activeFlightsCount: 94,
    passengersToday: 23500,
    revenueToday: '$9.8M',
    csatRating: '4.8/5',
    fleetCount: 32,
  },
  emirates: {
    id: 'emirates',
    name: 'Emirates',
    code: 'EK',
    icaoCode: 'UAE',
    hub: 'DXB',
    hubName: 'Dubai International',
    country: 'UAE',
    timezone: 'Asia/Dubai',
    timezoneOffset: 'UTC+4',
    coordinates: [25.2532, 55.3657],
    primaryColor: '#D71920',
    primaryLight: '#f23c43',
    secondaryColor: '#D4AF37',
    darkColor: '#121212',
    logoText: 'AeroIntel | Emirates Operations',
    flag: '🇦🇪',
    activeFlightsCount: 198,
    passengersToday: 48900,
    revenueToday: '$21.8M',
    csatRating: '4.9/5',
    fleetCount: 64,
  },
  qatar: {
    id: 'qatar',
    name: 'Qatar Airways',
    code: 'QR',
    icaoCode: 'QTR',
    hub: 'DOH',
    hubName: 'Hamad International',
    country: 'Qatar',
    timezone: 'Asia/Qatar',
    timezoneOffset: 'UTC+3',
    coordinates: [25.2606, 51.6138],
    primaryColor: '#8D1B3D',
    primaryLight: '#a82550',
    secondaryColor: '#C5A871',
    darkColor: '#0C1B33',
    logoText: 'AeroIntel | Qatar Airways Workspace',
    flag: '🇶🇦',
    activeFlightsCount: 142,
    passengersToday: 34200,
    revenueToday: '$14.2M',
    csatRating: '4.8/5',
    fleetCount: 48,
  },
  airindia: {
    id: 'airindia',
    name: 'Air India',
    code: 'AI',
    icaoCode: 'AIC',
    hub: 'BOM',
    hubName: 'Chhatrapati Shivaji Maharaj (Mumbai)',
    country: 'India',
    timezone: 'Asia/Kolkata',
    timezoneOffset: 'UTC+5:30',
    coordinates: [19.0896, 72.8656],
    primaryColor: '#e31837',
    primaryLight: '#f53853',
    secondaryColor: '#ff9933',
    darkColor: '#1a080c',
    logoText: 'AeroIntel | Air India Control',
    flag: '🇮🇳',
    activeFlightsCount: 156,
    passengersToday: 36800,
    revenueToday: '$15.8M',
    csatRating: '4.7/5',
    fleetCount: 52,
  },
  singapore: {
    id: 'singapore',
    name: 'Singapore Airlines',
    code: 'SQ',
    icaoCode: 'SIA',
    hub: 'SIN',
    hubName: 'Changi Airport',
    country: 'Singapore',
    timezone: 'Asia/Singapore',
    timezoneOffset: 'UTC+8',
    coordinates: [1.3521, 103.9940],
    primaryColor: '#00266b',
    primaryLight: '#0d42a6',
    secondaryColor: '#d6a033',
    darkColor: '#081121',
    logoText: 'AeroIntel | SIA Command',
    flag: '🇸🇬',
    activeFlightsCount: 110,
    passengersToday: 29400,
    revenueToday: '$11.6M',
    csatRating: '4.9/5',
    fleetCount: 38,
  },
  delta: {
    id: 'delta',
    name: 'Delta Air Lines',
    code: 'DL',
    icaoCode: 'DAL',
    hub: 'ATL',
    hubName: 'Hartsfield-Jackson',
    country: 'USA',
    timezone: 'America/New_York',
    timezoneOffset: 'UTC-4',
    coordinates: [33.6407, -84.4277],
    primaryColor: '#e01933',
    primaryLight: '#ff4059',
    secondaryColor: '#003366',
    darkColor: '#0c1626',
    logoText: 'AeroIntel | Delta Hub',
    flag: '🇺🇸',
    activeFlightsCount: 310,
    passengersToday: 81000,
    revenueToday: '$34.1M',
    csatRating: '4.6/5',
    fleetCount: 92,
  },
  lufthansa: {
    id: 'lufthansa',
    name: 'Lufthansa',
    code: 'LH',
    icaoCode: 'DLH',
    hub: 'FRA',
    hubName: 'Frankfurt Airport',
    country: 'Germany',
    timezone: 'Europe/Berlin',
    timezoneOffset: 'UTC+2',
    coordinates: [50.0379, 8.5622],
    primaryColor: '#05164d',
    primaryLight: '#112b7a',
    secondaryColor: '#f8ac00',
    darkColor: '#040b21',
    logoText: 'AeroIntel | Lufthansa Operations',
    flag: '🇩🇪',
    activeFlightsCount: 124,
    passengersToday: 31200,
    revenueToday: '$12.4M',
    csatRating: '4.7/5',
    fleetCount: 44,
  },
  british_airways: {
    id: 'british_airways',
    name: 'British Airways',
    code: 'BA',
    icaoCode: 'BAW',
    hub: 'LHR',
    hubName: 'London Heathrow',
    country: 'UK',
    timezone: 'Europe/London',
    timezoneOffset: 'UTC+1',
    coordinates: [51.4700, -0.4543],
    primaryColor: '#eb2226',
    primaryLight: '#f54549',
    secondaryColor: '#075aaa',
    darkColor: '#07162b',
    logoText: 'AeroIntel | British Airways Workspace',
    flag: '🇬🇧',
    activeFlightsCount: 164,
    passengersToday: 41000,
    revenueToday: '$18.4M',
    csatRating: '4.7/5',
    fleetCount: 56,
  },
};

interface TenantState {
  currentTenant: AirlineTenant;
  switchTenant: (id: string) => void;
}

export const useTenantStore = create<TenantState>((set) => {
  const getInitialTenant = (): AirlineTenant => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('aerointel_tenant_id');
      if (saved && airlineTenants[saved]) {
        const t = airlineTenants[saved];
        applyTheme(t);
        return t;
      }
    }
    const defaultTenant = airlineTenants.qatar;
    applyTheme(defaultTenant);
    return defaultTenant;
  };

  return {
    currentTenant: getInitialTenant(),
    switchTenant: (id: string) => {
      const tenant = airlineTenants[id];
      if (tenant) {
        if (typeof window !== 'undefined') {
          localStorage.setItem('aerointel_tenant_id', id);
          applyTheme(tenant);
          // Dispatch custom event so reactive components update immediately
          window.dispatchEvent(new CustomEvent('tenantChanged', { detail: tenant }));
        }
        set({ currentTenant: tenant });
      }
    },
  };
});

function applyTheme(tenant: AirlineTenant) {
  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    root.style.setProperty('--color-burgundy', tenant.primaryColor);
    root.style.setProperty('--color-burgundy-light', tenant.primaryLight);
    root.style.setProperty('--color-gold', tenant.secondaryColor);
    root.style.setProperty('--color-midnight', tenant.darkColor);
  }
}
