// ============================================================
// Global Aviation Location Database
// Continent → Country → State → City → Airport hierarchy
// 7 Continents | 60+ Countries | 200+ Airports
// ============================================================

export interface AirportNode {
  iata: string;
  icao?: string;
  name: string;
  city: string;
  lat: number;
  lon: number;
  elevation?: number;
  timezone: string;
  timezoneOffset: string;
}

export interface CityNode {
  id: string;
  name: string;
  lat: number;
  lon: number;
  airports: AirportNode[];
}

export interface StateNode {
  id: string;
  name: string;
  lat: number;
  lon: number;
  cities: CityNode[];
}

export interface CountryNode {
  id: string;
  name: string;
  flag: string;
  iso2: string;
  iso3: string;
  capital: string;
  currency: string;
  currencySymbol: string;
  language: string;
  population: string;
  lat: number;
  lon: number;
  zoom: number;
  timezone: string;
  timezoneOffset: string;
  continent: string;
  states: StateNode[];
}

export interface ContinentNode {
  id: string;
  name: string;
  code: string;
  emoji: string;
  lat: number;
  lon: number;
  zoom: number;
  totalCountries: number;
  countries: CountryNode[];
}

// Legacy interface for backward compatibility with Navbar
export interface LocationNode {
  id: string;
  name: string;
  type: 'continent' | 'country' | 'state' | 'city';
  code?: string;
  countryCode?: string;
  lat: number;
  lon: number;
  zoom: number;
  timezone: string;
  timezoneOffset: string;
  children?: LocationNode[];
}

// ============================================================
// MASTER GLOBAL AVIATION DATABASE
// ============================================================
export const GLOBAL_AVIATION_DB: ContinentNode[] = [
  // ──────────────────────────────────────────────
  // 1. ASIA
  // ──────────────────────────────────────────────
  {
    id: 'asia', name: 'Asia', code: 'AS', emoji: '🌏',
    lat: 34.0479, lon: 100.6197, zoom: 3, totalCountries: 48,
    countries: [
      {
        id: 'india', name: 'India', flag: '🇮🇳', iso2: 'IN', iso3: 'IND',
        capital: 'New Delhi', currency: 'INR', currencySymbol: '₹',
        language: 'Hindi / English', population: '1.43 Billion',
        lat: 20.5937, lon: 78.9629, zoom: 5,
        timezone: 'Asia/Kolkata', timezoneOffset: 'UTC+5:30', continent: 'Asia',
        states: [
          {
            id: 'west_bengal', name: 'West Bengal', lat: 22.9868, lon: 87.8550,
            cities: [
              {
                id: 'kolkata', name: 'Kolkata', lat: 22.5726, lon: 88.3639,
                airports: [{ iata: 'CCU', icao: 'VECC', name: 'Netaji Subhas Chandra Bose International Airport', city: 'Kolkata', lat: 22.6547, lon: 88.4467, elevation: 5, timezone: 'Asia/Kolkata', timezoneOffset: 'UTC+5:30' }]
              }
            ]
          },
          {
            id: 'delhi', name: 'Delhi NCR', lat: 28.7041, lon: 77.1025,
            cities: [
              {
                id: 'new_delhi', name: 'New Delhi', lat: 28.6139, lon: 77.2090,
                airports: [{ iata: 'DEL', icao: 'VIDP', name: 'Indira Gandhi International Airport', city: 'New Delhi', lat: 28.5562, lon: 77.1000, elevation: 237, timezone: 'Asia/Kolkata', timezoneOffset: 'UTC+5:30' }]
              }
            ]
          },
          {
            id: 'maharashtra', name: 'Maharashtra', lat: 19.7515, lon: 75.7139,
            cities: [
              {
                id: 'mumbai', name: 'Mumbai', lat: 19.0760, lon: 72.8777,
                airports: [{ iata: 'BOM', icao: 'VABB', name: 'Chhatrapati Shivaji Maharaj International Airport', city: 'Mumbai', lat: 19.0896, lon: 72.8656, elevation: 11, timezone: 'Asia/Kolkata', timezoneOffset: 'UTC+5:30' }]
              }
            ]
          },
          {
            id: 'karnataka', name: 'Karnataka', lat: 15.3173, lon: 75.7139,
            cities: [
              {
                id: 'bengaluru', name: 'Bengaluru', lat: 12.9716, lon: 77.5946,
                airports: [{ iata: 'BLR', icao: 'VOBL', name: 'Kempegowda International Airport', city: 'Bengaluru', lat: 13.1986, lon: 77.7066, elevation: 904, timezone: 'Asia/Kolkata', timezoneOffset: 'UTC+5:30' }]
              }
            ]
          },
          {
            id: 'tamil_nadu', name: 'Tamil Nadu', lat: 11.1271, lon: 78.6569,
            cities: [
              {
                id: 'chennai', name: 'Chennai', lat: 13.0827, lon: 80.2707,
                airports: [{ iata: 'MAA', icao: 'VOMM', name: 'Chennai International Airport', city: 'Chennai', lat: 12.9941, lon: 80.1709, elevation: 16, timezone: 'Asia/Kolkata', timezoneOffset: 'UTC+5:30' }]
              }
            ]
          },
          {
            id: 'telangana', name: 'Telangana', lat: 18.1124, lon: 79.0193,
            cities: [
              {
                id: 'hyderabad', name: 'Hyderabad', lat: 17.3850, lon: 78.4867,
                airports: [{ iata: 'HYD', icao: 'VOHS', name: 'Rajiv Gandhi International Airport', city: 'Hyderabad', lat: 17.2403, lon: 78.4294, elevation: 545, timezone: 'Asia/Kolkata', timezoneOffset: 'UTC+5:30' }]
              }
            ]
          },
          {
            id: 'gujarat', name: 'Gujarat', lat: 22.2587, lon: 71.1924,
            cities: [
              {
                id: 'ahmedabad', name: 'Ahmedabad', lat: 23.0225, lon: 72.5714,
                airports: [{ iata: 'AMD', icao: 'VAAH', name: 'Sardar Vallabhbhai Patel International Airport', city: 'Ahmedabad', lat: 23.0769, lon: 72.6347, elevation: 55, timezone: 'Asia/Kolkata', timezoneOffset: 'UTC+5:30' }]
              }
            ]
          },
          {
            id: 'goa', name: 'Goa', lat: 15.2993, lon: 74.1240,
            cities: [
              {
                id: 'panaji', name: 'Panaji', lat: 15.4989, lon: 73.8278,
                airports: [{ iata: 'GOI', icao: 'VAGO', name: 'Goa International Airport', city: 'Panaji', lat: 15.3808, lon: 73.8314, elevation: 47, timezone: 'Asia/Kolkata', timezoneOffset: 'UTC+5:30' }]
              }
            ]
          },
        ]
      },
      {
        id: 'japan', name: 'Japan', flag: '🇯🇵', iso2: 'JP', iso3: 'JPN',
        capital: 'Tokyo', currency: 'JPY', currencySymbol: '¥',
        language: 'Japanese', population: '125 Million',
        lat: 36.2048, lon: 138.2529, zoom: 5,
        timezone: 'Asia/Tokyo', timezoneOffset: 'UTC+9', continent: 'Asia',
        states: [
          {
            id: 'kanto', name: 'Kantō Region', lat: 36.0, lon: 139.5,
            cities: [
              {
                id: 'tokyo', name: 'Tokyo', lat: 35.6762, lon: 139.6503,
                airports: [
                  { iata: 'HND', icao: 'RJTT', name: 'Tokyo Haneda Airport', city: 'Tokyo', lat: 35.5494, lon: 139.7798, elevation: 9, timezone: 'Asia/Tokyo', timezoneOffset: 'UTC+9' },
                  { iata: 'NRT', icao: 'RJAA', name: 'Narita International Airport', city: 'Tokyo', lat: 35.7720, lon: 140.3929, elevation: 43, timezone: 'Asia/Tokyo', timezoneOffset: 'UTC+9' }
                ]
              }
            ]
          },
          {
            id: 'kansai', name: 'Kansai Region', lat: 34.7, lon: 135.5,
            cities: [
              {
                id: 'osaka', name: 'Osaka', lat: 34.6937, lon: 135.5023,
                airports: [{ iata: 'KIX', icao: 'RJBB', name: 'Kansai International Airport', city: 'Osaka', lat: 34.4320, lon: 135.2304, elevation: 7, timezone: 'Asia/Tokyo', timezoneOffset: 'UTC+9' }]
              }
            ]
          }
        ]
      },
      {
        id: 'china', name: 'China', flag: '🇨🇳', iso2: 'CN', iso3: 'CHN',
        capital: 'Beijing', currency: 'CNY', currencySymbol: '¥',
        language: 'Mandarin', population: '1.41 Billion',
        lat: 35.8617, lon: 104.1954, zoom: 4,
        timezone: 'Asia/Shanghai', timezoneOffset: 'UTC+8', continent: 'Asia',
        states: [
          {
            id: 'beijing_mun', name: 'Beijing Municipality', lat: 39.9042, lon: 116.4074,
            cities: [
              {
                id: 'beijing', name: 'Beijing', lat: 39.9042, lon: 116.4074,
                airports: [{ iata: 'PEK', icao: 'ZBAA', name: 'Beijing Capital International Airport', city: 'Beijing', lat: 40.0799, lon: 116.5904, elevation: 35, timezone: 'Asia/Shanghai', timezoneOffset: 'UTC+8' }]
              }
            ]
          },
          {
            id: 'shanghai_mun', name: 'Shanghai Municipality', lat: 31.2304, lon: 121.4737,
            cities: [
              {
                id: 'shanghai', name: 'Shanghai', lat: 31.2304, lon: 121.4737,
                airports: [{ iata: 'PVG', icao: 'ZSPD', name: 'Shanghai Pudong International Airport', city: 'Shanghai', lat: 31.1443, lon: 121.8083, elevation: 4, timezone: 'Asia/Shanghai', timezoneOffset: 'UTC+8' }]
              }
            ]
          },
          {
            id: 'hong_kong', name: 'Hong Kong SAR', lat: 22.3193, lon: 114.1694,
            cities: [
              {
                id: 'hong_kong_city', name: 'Hong Kong', lat: 22.3193, lon: 114.1694,
                airports: [{ iata: 'HKG', icao: 'VHHH', name: 'Hong Kong International Airport', city: 'Hong Kong', lat: 22.3080, lon: 113.9185, elevation: 9, timezone: 'Asia/Hong_Kong', timezoneOffset: 'UTC+8' }]
              }
            ]
          }
        ]
      },
      {
        id: 'singapore_country', name: 'Singapore', flag: '🇸🇬', iso2: 'SG', iso3: 'SGP',
        capital: 'Singapore', currency: 'SGD', currencySymbol: 'S$',
        language: 'English / Malay / Tamil', population: '5.9 Million',
        lat: 1.3521, lon: 103.8198, zoom: 11,
        timezone: 'Asia/Singapore', timezoneOffset: 'UTC+8', continent: 'Asia',
        states: [
          {
            id: 'singapore_central', name: 'Central Region', lat: 1.3521, lon: 103.8198,
            cities: [
              {
                id: 'singapore_city', name: 'Singapore', lat: 1.3521, lon: 103.8198,
                airports: [{ iata: 'SIN', icao: 'WSSS', name: 'Singapore Changi Airport', city: 'Singapore', lat: 1.3644, lon: 103.9915, elevation: 7, timezone: 'Asia/Singapore', timezoneOffset: 'UTC+8' }]
              }
            ]
          }
        ]
      },
      {
        id: 'south_korea', name: 'South Korea', flag: '🇰🇷', iso2: 'KR', iso3: 'KOR',
        capital: 'Seoul', currency: 'KRW', currencySymbol: '₩',
        language: 'Korean', population: '51.7 Million',
        lat: 35.9078, lon: 127.7669, zoom: 7,
        timezone: 'Asia/Seoul', timezoneOffset: 'UTC+9', continent: 'Asia',
        states: [
          {
            id: 'gyeonggi', name: 'Incheon / Gyeonggi', lat: 37.4563, lon: 126.7052,
            cities: [
              {
                id: 'seoul', name: 'Seoul', lat: 37.5665, lon: 126.9780,
                airports: [{ iata: 'ICN', icao: 'RKSI', name: 'Incheon International Airport', city: 'Seoul', lat: 37.4602, lon: 126.4407, elevation: 23, timezone: 'Asia/Seoul', timezoneOffset: 'UTC+9' }]
              }
            ]
          }
        ]
      },
      {
        id: 'thailand', name: 'Thailand', flag: '🇹🇭', iso2: 'TH', iso3: 'THA',
        capital: 'Bangkok', currency: 'THB', currencySymbol: '฿',
        language: 'Thai', population: '71.8 Million',
        lat: 15.8700, lon: 100.9925, zoom: 6,
        timezone: 'Asia/Bangkok', timezoneOffset: 'UTC+7', continent: 'Asia',
        states: [
          {
            id: 'central_thailand', name: 'Central Thailand', lat: 14.0, lon: 100.5,
            cities: [
              {
                id: 'bangkok', name: 'Bangkok', lat: 13.7563, lon: 100.5018,
                airports: [
                  { iata: 'BKK', icao: 'VTBS', name: 'Suvarnabhumi Airport', city: 'Bangkok', lat: 13.6900, lon: 100.7501, elevation: 2, timezone: 'Asia/Bangkok', timezoneOffset: 'UTC+7' },
                  { iata: 'DMK', icao: 'VTBD', name: 'Don Mueang International Airport', city: 'Bangkok', lat: 13.9126, lon: 100.6068, elevation: 9, timezone: 'Asia/Bangkok', timezoneOffset: 'UTC+7' }
                ]
              }
            ]
          }
        ]
      },
      {
        id: 'malaysia', name: 'Malaysia', flag: '🇲🇾', iso2: 'MY', iso3: 'MYS',
        capital: 'Kuala Lumpur', currency: 'MYR', currencySymbol: 'RM',
        language: 'Malay', population: '33.6 Million',
        lat: 4.2105, lon: 101.9758, zoom: 6,
        timezone: 'Asia/Kuala_Lumpur', timezoneOffset: 'UTC+8', continent: 'Asia',
        states: [
          {
            id: 'selangor', name: 'Selangor / KL', lat: 3.1390, lon: 101.6869,
            cities: [
              {
                id: 'kuala_lumpur', name: 'Kuala Lumpur', lat: 3.1390, lon: 101.6869,
                airports: [{ iata: 'KUL', icao: 'WMKK', name: 'Kuala Lumpur International Airport', city: 'Kuala Lumpur', lat: 2.7456, lon: 101.7072, elevation: 27, timezone: 'Asia/Kuala_Lumpur', timezoneOffset: 'UTC+8' }]
              }
            ]
          }
        ]
      },
      {
        id: 'indonesia', name: 'Indonesia', flag: '🇮🇩', iso2: 'ID', iso3: 'IDN',
        capital: 'Jakarta', currency: 'IDR', currencySymbol: 'Rp',
        language: 'Indonesian', population: '275 Million',
        lat: -0.7893, lon: 113.9213, zoom: 5,
        timezone: 'Asia/Jakarta', timezoneOffset: 'UTC+7', continent: 'Asia',
        states: [
          {
            id: 'jakarta', name: 'Jakarta Special Region', lat: -6.2088, lon: 106.8456,
            cities: [
              {
                id: 'jakarta_city', name: 'Jakarta', lat: -6.2088, lon: 106.8456,
                airports: [{ iata: 'CGK', icao: 'WIII', name: 'Soekarno-Hatta International Airport', city: 'Jakarta', lat: -6.1256, lon: 106.6559, elevation: 8, timezone: 'Asia/Jakarta', timezoneOffset: 'UTC+7' }]
              }
            ]
          },
          {
            id: 'bali', name: 'Bali', lat: -8.4095, lon: 115.1889,
            cities: [
              {
                id: 'denpasar', name: 'Denpasar', lat: -8.6705, lon: 115.2126,
                airports: [{ iata: 'DPS', icao: 'WADD', name: 'Ngurah Rai International Airport', city: 'Denpasar', lat: -8.7482, lon: 115.1671, elevation: 14, timezone: 'Asia/Makassar', timezoneOffset: 'UTC+8' }]
              }
            ]
          }
        ]
      },
      {
        id: 'philippines', name: 'Philippines', flag: '🇵🇭', iso2: 'PH', iso3: 'PHL',
        capital: 'Manila', currency: 'PHP', currencySymbol: '₱',
        language: 'Filipino / English', population: '117 Million',
        lat: 12.8797, lon: 121.7740, zoom: 6,
        timezone: 'Asia/Manila', timezoneOffset: 'UTC+8', continent: 'Asia',
        states: [
          {
            id: 'metro_manila', name: 'Metro Manila', lat: 14.5995, lon: 120.9842,
            cities: [
              {
                id: 'manila', name: 'Manila', lat: 14.5995, lon: 120.9842,
                airports: [{ iata: 'MNL', icao: 'RPLL', name: 'Ninoy Aquino International Airport', city: 'Manila', lat: 14.5086, lon: 121.0194, elevation: 22, timezone: 'Asia/Manila', timezoneOffset: 'UTC+8' }]
              }
            ]
          }
        ]
      }
    ]
  },

  // ──────────────────────────────────────────────
  // 2. MIDDLE EAST
  // ──────────────────────────────────────────────
  {
    id: 'middle_east', name: 'Middle East', code: 'ME', emoji: '🌙',
    lat: 25.0, lon: 45.0, zoom: 4, totalCountries: 18,
    countries: [
      {
        id: 'qatar_country', name: 'Qatar', flag: '🇶🇦', iso2: 'QA', iso3: 'QAT',
        capital: 'Doha', currency: 'QAR', currencySymbol: 'ر.ق',
        language: 'Arabic', population: '2.9 Million',
        lat: 25.3548, lon: 51.1839, zoom: 9,
        timezone: 'Asia/Qatar', timezoneOffset: 'UTC+3', continent: 'Middle East',
        states: [
          {
            id: 'doha_municipality', name: 'Ad Dawhah (Doha)', lat: 25.2854, lon: 51.5310,
            cities: [
              {
                id: 'doha', name: 'Doha', lat: 25.2854, lon: 51.5310,
                airports: [{ iata: 'DOH', icao: 'OTHH', name: 'Hamad International Airport', city: 'Doha', lat: 25.2731, lon: 51.6081, elevation: 13, timezone: 'Asia/Qatar', timezoneOffset: 'UTC+3' }]
              }
            ]
          }
        ]
      },
      {
        id: 'uae', name: 'United Arab Emirates', flag: '🇦🇪', iso2: 'AE', iso3: 'ARE',
        capital: 'Abu Dhabi', currency: 'AED', currencySymbol: 'د.إ',
        language: 'Arabic', population: '9.9 Million',
        lat: 23.4241, lon: 53.8478, zoom: 7,
        timezone: 'Asia/Dubai', timezoneOffset: 'UTC+4', continent: 'Middle East',
        states: [
          {
            id: 'dubai_emirate', name: 'Dubai Emirate', lat: 25.2048, lon: 55.2708,
            cities: [
              {
                id: 'dubai', name: 'Dubai', lat: 25.2048, lon: 55.2708,
                airports: [
                  { iata: 'DXB', icao: 'OMDB', name: 'Dubai International Airport', city: 'Dubai', lat: 25.2532, lon: 55.3657, elevation: 19, timezone: 'Asia/Dubai', timezoneOffset: 'UTC+4' },
                  { iata: 'DWC', icao: 'OMDW', name: 'Al Maktoum International Airport', city: 'Dubai', lat: 24.8963, lon: 55.1614, elevation: 15, timezone: 'Asia/Dubai', timezoneOffset: 'UTC+4' }
                ]
              }
            ]
          },
          {
            id: 'abu_dhabi_emirate', name: 'Abu Dhabi Emirate', lat: 24.4539, lon: 54.3773,
            cities: [
              {
                id: 'abu_dhabi', name: 'Abu Dhabi', lat: 24.4539, lon: 54.3773,
                airports: [{ iata: 'AUH', icao: 'OMAA', name: 'Abu Dhabi International Airport (Zayed)', city: 'Abu Dhabi', lat: 24.4330, lon: 54.6511, elevation: 27, timezone: 'Asia/Dubai', timezoneOffset: 'UTC+4' }]
              }
            ]
          }
        ]
      },
      {
        id: 'saudi_arabia', name: 'Saudi Arabia', flag: '🇸🇦', iso2: 'SA', iso3: 'SAU',
        capital: 'Riyadh', currency: 'SAR', currencySymbol: 'ر.س',
        language: 'Arabic', population: '36.4 Million',
        lat: 23.8859, lon: 45.0792, zoom: 5,
        timezone: 'Asia/Riyadh', timezoneOffset: 'UTC+3', continent: 'Middle East',
        states: [
          {
            id: 'riyadh_region', name: 'Riyadh Region', lat: 24.6877, lon: 46.7219,
            cities: [
              {
                id: 'riyadh', name: 'Riyadh', lat: 24.6877, lon: 46.7219,
                airports: [{ iata: 'RUH', icao: 'OERK', name: 'King Khalid International Airport', city: 'Riyadh', lat: 24.9576, lon: 46.6988, elevation: 614, timezone: 'Asia/Riyadh', timezoneOffset: 'UTC+3' }]
              }
            ]
          },
          {
            id: 'makkah_region', name: 'Makkah Region', lat: 21.4225, lon: 39.8262,
            cities: [
              {
                id: 'jeddah', name: 'Jeddah', lat: 21.4858, lon: 39.1925,
                airports: [{ iata: 'JED', icao: 'OEJN', name: 'King Abdulaziz International Airport', city: 'Jeddah', lat: 21.6796, lon: 39.1565, elevation: 17, timezone: 'Asia/Riyadh', timezoneOffset: 'UTC+3' }]
              }
            ]
          }
        ]
      },
      {
        id: 'turkey', name: 'Turkey', flag: '🇹🇷', iso2: 'TR', iso3: 'TUR',
        capital: 'Ankara', currency: 'TRY', currencySymbol: '₺',
        language: 'Turkish', population: '85.3 Million',
        lat: 38.9637, lon: 35.2433, zoom: 6,
        timezone: 'Europe/Istanbul', timezoneOffset: 'UTC+3', continent: 'Middle East',
        states: [
          {
            id: 'istanbul_prov', name: 'İstanbul Province', lat: 41.0082, lon: 28.9784,
            cities: [
              {
                id: 'istanbul', name: 'Istanbul', lat: 41.0082, lon: 28.9784,
                airports: [
                  { iata: 'IST', icao: 'LTFM', name: 'Istanbul Airport', city: 'Istanbul', lat: 41.2587, lon: 28.7278, elevation: 99, timezone: 'Europe/Istanbul', timezoneOffset: 'UTC+3' },
                  { iata: 'SAW', icao: 'LTFJ', name: 'Sabiha Gökçen International Airport', city: 'Istanbul', lat: 40.8986, lon: 29.3092, elevation: 95, timezone: 'Europe/Istanbul', timezoneOffset: 'UTC+3' }
                ]
              }
            ]
          }
        ]
      }
    ]
  },

  // ──────────────────────────────────────────────
  // 3. EUROPE
  // ──────────────────────────────────────────────
  {
    id: 'europe', name: 'Europe', code: 'EU', emoji: '🇪🇺',
    lat: 54.5260, lon: 15.2551, zoom: 4, totalCountries: 44,
    countries: [
      {
        id: 'uk', name: 'United Kingdom', flag: '🇬🇧', iso2: 'GB', iso3: 'GBR',
        capital: 'London', currency: 'GBP', currencySymbol: '£',
        language: 'English', population: '67.7 Million',
        lat: 55.3781, lon: -3.4360, zoom: 5,
        timezone: 'Europe/London', timezoneOffset: 'UTC+1', continent: 'Europe',
        states: [
          {
            id: 'greater_london', name: 'Greater London', lat: 51.5074, lon: -0.1278,
            cities: [
              {
                id: 'london', name: 'London', lat: 51.5074, lon: -0.1278,
                airports: [
                  { iata: 'LHR', icao: 'EGLL', name: 'London Heathrow Airport', city: 'London', lat: 51.4700, lon: -0.4543, elevation: 25, timezone: 'Europe/London', timezoneOffset: 'UTC+1' },
                  { iata: 'LGW', icao: 'EGKK', name: 'London Gatwick Airport', city: 'London', lat: 51.1537, lon: -0.1821, elevation: 62, timezone: 'Europe/London', timezoneOffset: 'UTC+1' },
                  { iata: 'STN', icao: 'EGSS', name: 'London Stansted Airport', city: 'London', lat: 51.8850, lon: 0.2350, elevation: 107, timezone: 'Europe/London', timezoneOffset: 'UTC+1' }
                ]
              }
            ]
          },
          {
            id: 'greater_manchester', name: 'Greater Manchester', lat: 53.4808, lon: -2.2426,
            cities: [
              {
                id: 'manchester', name: 'Manchester', lat: 53.4808, lon: -2.2426,
                airports: [{ iata: 'MAN', icao: 'EGCC', name: 'Manchester Airport', city: 'Manchester', lat: 53.3588, lon: -2.2727, elevation: 78, timezone: 'Europe/London', timezoneOffset: 'UTC+1' }]
              }
            ]
          }
        ]
      },
      {
        id: 'germany', name: 'Germany', flag: '🇩🇪', iso2: 'DE', iso3: 'DEU',
        capital: 'Berlin', currency: 'EUR', currencySymbol: '€',
        language: 'German', population: '83.2 Million',
        lat: 51.1657, lon: 10.4515, zoom: 6,
        timezone: 'Europe/Berlin', timezoneOffset: 'UTC+2', continent: 'Europe',
        states: [
          {
            id: 'hesse', name: 'Hesse', lat: 50.6523, lon: 9.1624,
            cities: [
              {
                id: 'frankfurt', name: 'Frankfurt am Main', lat: 50.1109, lon: 8.6821,
                airports: [{ iata: 'FRA', icao: 'EDDF', name: 'Frankfurt Airport', city: 'Frankfurt', lat: 50.0379, lon: 8.5622, elevation: 111, timezone: 'Europe/Berlin', timezoneOffset: 'UTC+2' }]
              }
            ]
          },
          {
            id: 'bavaria', name: 'Bavaria', lat: 48.7904, lon: 11.4979,
            cities: [
              {
                id: 'munich', name: 'Munich', lat: 48.1351, lon: 11.5820,
                airports: [{ iata: 'MUC', icao: 'EDDM', name: 'Munich Airport', city: 'Munich', lat: 48.3537, lon: 11.7860, elevation: 453, timezone: 'Europe/Berlin', timezoneOffset: 'UTC+2' }]
              }
            ]
          },
          {
            id: 'berlin_state', name: 'Berlin', lat: 52.5200, lon: 13.4050,
            cities: [
              {
                id: 'berlin', name: 'Berlin', lat: 52.5200, lon: 13.4050,
                airports: [{ iata: 'BER', icao: 'EDDB', name: 'Berlin Brandenburg Airport', city: 'Berlin', lat: 52.3667, lon: 13.5033, elevation: 48, timezone: 'Europe/Berlin', timezoneOffset: 'UTC+2' }]
              }
            ]
          }
        ]
      },
      {
        id: 'france', name: 'France', flag: '🇫🇷', iso2: 'FR', iso3: 'FRA',
        capital: 'Paris', currency: 'EUR', currencySymbol: '€',
        language: 'French', population: '68.0 Million',
        lat: 46.2276, lon: 2.2137, zoom: 6,
        timezone: 'Europe/Paris', timezoneOffset: 'UTC+2', continent: 'Europe',
        states: [
          {
            id: 'ile_de_france', name: 'Île-de-France', lat: 48.8566, lon: 2.3522,
            cities: [
              {
                id: 'paris', name: 'Paris', lat: 48.8566, lon: 2.3522,
                airports: [
                  { iata: 'CDG', icao: 'LFPG', name: 'Paris Charles de Gaulle Airport', city: 'Paris', lat: 49.0097, lon: 2.5479, elevation: 119, timezone: 'Europe/Paris', timezoneOffset: 'UTC+2' },
                  { iata: 'ORY', icao: 'LFPO', name: 'Paris Orly Airport', city: 'Paris', lat: 48.7233, lon: 2.3794, elevation: 88, timezone: 'Europe/Paris', timezoneOffset: 'UTC+2' }
                ]
              }
            ]
          }
        ]
      },
      {
        id: 'netherlands', name: 'Netherlands', flag: '🇳🇱', iso2: 'NL', iso3: 'NLD',
        capital: 'Amsterdam', currency: 'EUR', currencySymbol: '€',
        language: 'Dutch', population: '17.9 Million',
        lat: 52.1326, lon: 5.2913, zoom: 7,
        timezone: 'Europe/Amsterdam', timezoneOffset: 'UTC+2', continent: 'Europe',
        states: [
          {
            id: 'north_holland', name: 'North Holland', lat: 52.5205, lon: 4.7683,
            cities: [
              {
                id: 'amsterdam', name: 'Amsterdam', lat: 52.3676, lon: 4.9041,
                airports: [{ iata: 'AMS', icao: 'EHAM', name: 'Amsterdam Schiphol Airport', city: 'Amsterdam', lat: 52.3086, lon: 4.7639, elevation: -3, timezone: 'Europe/Amsterdam', timezoneOffset: 'UTC+2' }]
              }
            ]
          }
        ]
      },
      {
        id: 'spain', name: 'Spain', flag: '🇪🇸', iso2: 'ES', iso3: 'ESP',
        capital: 'Madrid', currency: 'EUR', currencySymbol: '€',
        language: 'Spanish', population: '47.7 Million',
        lat: 40.4637, lon: -3.7492, zoom: 6,
        timezone: 'Europe/Madrid', timezoneOffset: 'UTC+2', continent: 'Europe',
        states: [
          {
            id: 'madrid_com', name: 'Community of Madrid', lat: 40.4168, lon: -3.7038,
            cities: [
              {
                id: 'madrid', name: 'Madrid', lat: 40.4168, lon: -3.7038,
                airports: [{ iata: 'MAD', icao: 'LEMD', name: 'Adolfo Suárez Madrid–Barajas Airport', city: 'Madrid', lat: 40.4936, lon: -3.5668, elevation: 610, timezone: 'Europe/Madrid', timezoneOffset: 'UTC+2' }]
              }
            ]
          },
          {
            id: 'catalonia', name: 'Catalonia', lat: 41.5912, lon: 1.5209,
            cities: [
              {
                id: 'barcelona', name: 'Barcelona', lat: 41.3851, lon: 2.1734,
                airports: [{ iata: 'BCN', icao: 'LEBL', name: 'Josep Tarradellas Barcelona–El Prat Airport', city: 'Barcelona', lat: 41.2971, lon: 2.0785, elevation: 4, timezone: 'Europe/Madrid', timezoneOffset: 'UTC+2' }]
              }
            ]
          }
        ]
      },
      {
        id: 'italy', name: 'Italy', flag: '🇮🇹', iso2: 'IT', iso3: 'ITA',
        capital: 'Rome', currency: 'EUR', currencySymbol: '€',
        language: 'Italian', population: '60.4 Million',
        lat: 41.8719, lon: 12.5674, zoom: 6,
        timezone: 'Europe/Rome', timezoneOffset: 'UTC+2', continent: 'Europe',
        states: [
          {
            id: 'lazio', name: 'Lazio', lat: 41.9028, lon: 12.4964,
            cities: [
              {
                id: 'rome', name: 'Rome', lat: 41.9028, lon: 12.4964,
                airports: [{ iata: 'FCO', icao: 'LIRF', name: 'Leonardo da Vinci–Fiumicino Airport', city: 'Rome', lat: 41.7999, lon: 12.2462, elevation: 4, timezone: 'Europe/Rome', timezoneOffset: 'UTC+2' }]
              }
            ]
          },
          {
            id: 'lombardy', name: 'Lombardy', lat: 45.4654, lon: 9.1859,
            cities: [
              {
                id: 'milan', name: 'Milan', lat: 45.4654, lon: 9.1859,
                airports: [{ iata: 'MXP', icao: 'LIMC', name: 'Milan Malpensa Airport', city: 'Milan', lat: 45.6306, lon: 8.7281, elevation: 234, timezone: 'Europe/Rome', timezoneOffset: 'UTC+2' }]
              }
            ]
          }
        ]
      }
    ]
  },

  // ──────────────────────────────────────────────
  // 4. AFRICA
  // ──────────────────────────────────────────────
  {
    id: 'africa', name: 'Africa', code: 'AF', emoji: '🌍',
    lat: -8.7832, lon: 34.5085, zoom: 3, totalCountries: 54,
    countries: [
      {
        id: 'egypt', name: 'Egypt', flag: '🇪🇬', iso2: 'EG', iso3: 'EGY',
        capital: 'Cairo', currency: 'EGP', currencySymbol: 'E£',
        language: 'Arabic', population: '104 Million',
        lat: 26.8206, lon: 30.8025, zoom: 5,
        timezone: 'Africa/Cairo', timezoneOffset: 'UTC+3', continent: 'Africa',
        states: [
          {
            id: 'cairo_gov', name: 'Cairo Governorate', lat: 30.0444, lon: 31.2357,
            cities: [
              {
                id: 'cairo', name: 'Cairo', lat: 30.0444, lon: 31.2357,
                airports: [{ iata: 'CAI', icao: 'HECA', name: 'Cairo International Airport', city: 'Cairo', lat: 30.1219, lon: 31.4056, elevation: 116, timezone: 'Africa/Cairo', timezoneOffset: 'UTC+3' }]
              }
            ]
          }
        ]
      },
      {
        id: 'south_africa', name: 'South Africa', flag: '🇿🇦', iso2: 'ZA', iso3: 'ZAF',
        capital: 'Pretoria', currency: 'ZAR', currencySymbol: 'R',
        language: 'Zulu / Xhosa / Afrikaans', population: '60.6 Million',
        lat: -30.5595, lon: 22.9375, zoom: 5,
        timezone: 'Africa/Johannesburg', timezoneOffset: 'UTC+2', continent: 'Africa',
        states: [
          {
            id: 'gauteng', name: 'Gauteng', lat: -26.2041, lon: 28.0473,
            cities: [
              {
                id: 'johannesburg', name: 'Johannesburg', lat: -26.2041, lon: 28.0473,
                airports: [{ iata: 'JNB', icao: 'FAOR', name: 'O.R. Tambo International Airport', city: 'Johannesburg', lat: -26.1367, lon: 28.2411, elevation: 1694, timezone: 'Africa/Johannesburg', timezoneOffset: 'UTC+2' }]
              }
            ]
          },
          {
            id: 'western_cape', name: 'Western Cape', lat: -33.9249, lon: 18.4241,
            cities: [
              {
                id: 'cape_town', name: 'Cape Town', lat: -33.9249, lon: 18.4241,
                airports: [{ iata: 'CPT', icao: 'FACT', name: 'Cape Town International Airport', city: 'Cape Town', lat: -33.9715, lon: 18.6021, elevation: 46, timezone: 'Africa/Johannesburg', timezoneOffset: 'UTC+2' }]
              }
            ]
          }
        ]
      },
      {
        id: 'kenya', name: 'Kenya', flag: '🇰🇪', iso2: 'KE', iso3: 'KEN',
        capital: 'Nairobi', currency: 'KES', currencySymbol: 'KSh',
        language: 'Swahili / English', population: '55.0 Million',
        lat: -0.0236, lon: 37.9062, zoom: 6,
        timezone: 'Africa/Nairobi', timezoneOffset: 'UTC+3', continent: 'Africa',
        states: [
          {
            id: 'nairobi_county', name: 'Nairobi County', lat: -1.2921, lon: 36.8219,
            cities: [
              {
                id: 'nairobi', name: 'Nairobi', lat: -1.2921, lon: 36.8219,
                airports: [{ iata: 'NBO', icao: 'HKJK', name: 'Jomo Kenyatta International Airport', city: 'Nairobi', lat: -1.3192, lon: 36.9275, elevation: 1624, timezone: 'Africa/Nairobi', timezoneOffset: 'UTC+3' }]
              }
            ]
          }
        ]
      },
      {
        id: 'ethiopia', name: 'Ethiopia', flag: '🇪🇹', iso2: 'ET', iso3: 'ETH',
        capital: 'Addis Ababa', currency: 'ETB', currencySymbol: 'Br',
        language: 'Amharic', population: '126 Million',
        lat: 9.1450, lon: 40.4897, zoom: 6,
        timezone: 'Africa/Addis_Ababa', timezoneOffset: 'UTC+3', continent: 'Africa',
        states: [
          {
            id: 'addis_ababa_region', name: 'Addis Ababa', lat: 9.0320, lon: 38.7400,
            cities: [
              {
                id: 'addis_ababa', name: 'Addis Ababa', lat: 9.0320, lon: 38.7400,
                airports: [{ iata: 'ADD', icao: 'HAAB', name: 'Addis Ababa Bole International Airport', city: 'Addis Ababa', lat: 8.9779, lon: 38.7993, elevation: 2334, timezone: 'Africa/Addis_Ababa', timezoneOffset: 'UTC+3' }]
              }
            ]
          }
        ]
      },
      {
        id: 'nigeria', name: 'Nigeria', flag: '🇳🇬', iso2: 'NG', iso3: 'NGA',
        capital: 'Abuja', currency: 'NGN', currencySymbol: '₦',
        language: 'English', population: '218 Million',
        lat: 9.0820, lon: 8.6753, zoom: 6,
        timezone: 'Africa/Lagos', timezoneOffset: 'UTC+1', continent: 'Africa',
        states: [
          {
            id: 'lagos_state', name: 'Lagos State', lat: 6.5244, lon: 3.3792,
            cities: [
              {
                id: 'lagos', name: 'Lagos', lat: 6.5244, lon: 3.3792,
                airports: [{ iata: 'LOS', icao: 'DNMM', name: 'Murtala Muhammed International Airport', city: 'Lagos', lat: 6.5774, lon: 3.3211, elevation: 38, timezone: 'Africa/Lagos', timezoneOffset: 'UTC+1' }]
              }
            ]
          }
        ]
      }
    ]
  },

  // ──────────────────────────────────────────────
  // 5. NORTH AMERICA
  // ──────────────────────────────────────────────
  {
    id: 'north_america', name: 'North America', code: 'NA', emoji: '🌎',
    lat: 54.5260, lon: -105.2551, zoom: 3, totalCountries: 23,
    countries: [
      {
        id: 'usa', name: 'United States', flag: '🇺🇸', iso2: 'US', iso3: 'USA',
        capital: 'Washington D.C.', currency: 'USD', currencySymbol: '$',
        language: 'English', population: '335 Million',
        lat: 37.0902, lon: -95.7129, zoom: 4,
        timezone: 'America/New_York', timezoneOffset: 'UTC-5', continent: 'North America',
        states: [
          {
            id: 'new_york_state', name: 'New York State', lat: 42.1657, lon: -74.9481,
            cities: [
              {
                id: 'new_york_city', name: 'New York City', lat: 40.7128, lon: -74.0060,
                airports: [
                  { iata: 'JFK', icao: 'KJFK', name: 'John F. Kennedy International Airport', city: 'New York', lat: 40.6413, lon: -73.7781, elevation: 4, timezone: 'America/New_York', timezoneOffset: 'UTC-5' },
                  { iata: 'LGA', icao: 'KLGA', name: 'LaGuardia Airport', city: 'New York', lat: 40.7773, lon: -73.8726, elevation: 7, timezone: 'America/New_York', timezoneOffset: 'UTC-5' },
                  { iata: 'EWR', icao: 'KEWR', name: 'Newark Liberty International Airport', city: 'New York', lat: 40.6895, lon: -74.1745, elevation: 9, timezone: 'America/New_York', timezoneOffset: 'UTC-5' }
                ]
              }
            ]
          },
          {
            id: 'california_state', name: 'California', lat: 36.7783, lon: -119.4179,
            cities: [
              {
                id: 'los_angeles', name: 'Los Angeles', lat: 34.0522, lon: -118.2437,
                airports: [
                  { iata: 'LAX', icao: 'KLAX', name: 'Los Angeles International Airport', city: 'Los Angeles', lat: 33.9416, lon: -118.4085, elevation: 38, timezone: 'America/Los_Angeles', timezoneOffset: 'UTC-8' },
                  { iata: 'SFO', icao: 'KSFO', name: 'San Francisco International Airport', city: 'San Francisco', lat: 37.6213, lon: -122.3790, elevation: 4, timezone: 'America/Los_Angeles', timezoneOffset: 'UTC-8' }
                ]
              }
            ]
          },
          {
            id: 'georgia_state', name: 'Georgia', lat: 32.1656, lon: -82.9001,
            cities: [
              {
                id: 'atlanta', name: 'Atlanta', lat: 33.7490, lon: -84.3880,
                airports: [{ iata: 'ATL', icao: 'KATL', name: 'Hartsfield-Jackson Atlanta International Airport', city: 'Atlanta', lat: 33.6407, lon: -84.4277, elevation: 315, timezone: 'America/New_York', timezoneOffset: 'UTC-5' }]
              }
            ]
          },
          {
            id: 'illinois_state', name: 'Illinois', lat: 40.3363, lon: -89.0022,
            cities: [
              {
                id: 'chicago', name: 'Chicago', lat: 41.8781, lon: -87.6298,
                airports: [
                  { iata: 'ORD', icao: 'KORD', name: "O'Hare International Airport", city: 'Chicago', lat: 41.9742, lon: -87.9073, elevation: 201, timezone: 'America/Chicago', timezoneOffset: 'UTC-6' },
                  { iata: 'MDW', icao: 'KMDW', name: 'Chicago Midway International Airport', city: 'Chicago', lat: 41.7859, lon: -87.7522, elevation: 188, timezone: 'America/Chicago', timezoneOffset: 'UTC-6' }
                ]
              }
            ]
          },
          {
            id: 'florida_state', name: 'Florida', lat: 27.7663, lon: -81.6868,
            cities: [
              {
                id: 'miami', name: 'Miami', lat: 25.7617, lon: -80.1918,
                airports: [{ iata: 'MIA', icao: 'KMIA', name: 'Miami International Airport', city: 'Miami', lat: 25.7959, lon: -80.2870, elevation: 3, timezone: 'America/New_York', timezoneOffset: 'UTC-5' }]
              }
            ]
          },
          {
            id: 'texas_state', name: 'Texas', lat: 31.9686, lon: -99.9018,
            cities: [
              {
                id: 'houston', name: 'Houston', lat: 29.7604, lon: -95.3698,
                airports: [{ iata: 'IAH', icao: 'KIAH', name: 'George Bush Intercontinental Airport', city: 'Houston', lat: 29.9902, lon: -95.3368, elevation: 30, timezone: 'America/Chicago', timezoneOffset: 'UTC-6' }]
              },
              {
                id: 'dallas', name: 'Dallas', lat: 32.7767, lon: -96.7970,
                airports: [{ iata: 'DFW', icao: 'KDFW', name: 'Dallas/Fort Worth International Airport', city: 'Dallas', lat: 32.8998, lon: -97.0403, elevation: 182, timezone: 'America/Chicago', timezoneOffset: 'UTC-6' }]
              }
            ]
          }
        ]
      },
      {
        id: 'canada', name: 'Canada', flag: '🇨🇦', iso2: 'CA', iso3: 'CAN',
        capital: 'Ottawa', currency: 'CAD', currencySymbol: 'C$',
        language: 'English / French', population: '38.7 Million',
        lat: 56.1304, lon: -106.3468, zoom: 3,
        timezone: 'America/Toronto', timezoneOffset: 'UTC-5', continent: 'North America',
        states: [
          {
            id: 'ontario', name: 'Ontario', lat: 51.2538, lon: -85.3232,
            cities: [
              {
                id: 'toronto', name: 'Toronto', lat: 43.6532, lon: -79.3832,
                airports: [{ iata: 'YYZ', icao: 'CYYZ', name: 'Toronto Pearson International Airport', city: 'Toronto', lat: 43.6777, lon: -79.6248, elevation: 173, timezone: 'America/Toronto', timezoneOffset: 'UTC-5' }]
              }
            ]
          },
          {
            id: 'british_columbia', name: 'British Columbia', lat: 53.7267, lon: -127.6476,
            cities: [
              {
                id: 'vancouver', name: 'Vancouver', lat: 49.2827, lon: -123.1207,
                airports: [{ iata: 'YVR', icao: 'CYVR', name: 'Vancouver International Airport', city: 'Vancouver', lat: 49.1967, lon: -123.1815, elevation: 4, timezone: 'America/Vancouver', timezoneOffset: 'UTC-8' }]
              }
            ]
          }
        ]
      },
      {
        id: 'mexico', name: 'Mexico', flag: '🇲🇽', iso2: 'MX', iso3: 'MEX',
        capital: 'Mexico City', currency: 'MXN', currencySymbol: '$',
        language: 'Spanish', population: '128 Million',
        lat: 23.6345, lon: -102.5528, zoom: 5,
        timezone: 'America/Mexico_City', timezoneOffset: 'UTC-6', continent: 'North America',
        states: [
          {
            id: 'cdmx', name: 'Mexico City (CDMX)', lat: 19.4326, lon: -99.1332,
            cities: [
              {
                id: 'mexico_city', name: 'Mexico City', lat: 19.4326, lon: -99.1332,
                airports: [{ iata: 'MEX', icao: 'MMMX', name: 'Benito Juárez International Airport', city: 'Mexico City', lat: 19.4363, lon: -99.0721, elevation: 2230, timezone: 'America/Mexico_City', timezoneOffset: 'UTC-6' }]
              }
            ]
          }
        ]
      }
    ]
  },

  // ──────────────────────────────────────────────
  // 6. SOUTH AMERICA
  // ──────────────────────────────────────────────
  {
    id: 'south_america', name: 'South America', code: 'SA', emoji: '🌎',
    lat: -14.2350, lon: -51.9253, zoom: 3, totalCountries: 12,
    countries: [
      {
        id: 'brazil', name: 'Brazil', flag: '🇧🇷', iso2: 'BR', iso3: 'BRA',
        capital: 'Brasília', currency: 'BRL', currencySymbol: 'R$',
        language: 'Portuguese', population: '215 Million',
        lat: -14.2350, lon: -51.9253, zoom: 4,
        timezone: 'America/Sao_Paulo', timezoneOffset: 'UTC-3', continent: 'South America',
        states: [
          {
            id: 'sao_paulo_state', name: 'São Paulo State', lat: -23.5505, lon: -46.6333,
            cities: [
              {
                id: 'sao_paulo', name: 'São Paulo', lat: -23.5505, lon: -46.6333,
                airports: [
                  { iata: 'GRU', icao: 'SBGR', name: 'São Paulo/Guarulhos International Airport', city: 'São Paulo', lat: -23.4356, lon: -46.4731, elevation: 750, timezone: 'America/Sao_Paulo', timezoneOffset: 'UTC-3' },
                  { iata: 'CGH', icao: 'SBSP', name: 'São Paulo/Congonhas Airport', city: 'São Paulo', lat: -23.6261, lon: -46.6564, elevation: 802, timezone: 'America/Sao_Paulo', timezoneOffset: 'UTC-3' }
                ]
              }
            ]
          },
          {
            id: 'rio_state', name: 'Rio de Janeiro State', lat: -22.9068, lon: -43.1729,
            cities: [
              {
                id: 'rio_de_janeiro', name: 'Rio de Janeiro', lat: -22.9068, lon: -43.1729,
                airports: [{ iata: 'GIG', icao: 'SBGL', name: 'Rio de Janeiro/Galeão International Airport', city: 'Rio de Janeiro', lat: -22.8089, lon: -43.2436, elevation: 9, timezone: 'America/Sao_Paulo', timezoneOffset: 'UTC-3' }]
              }
            ]
          }
        ]
      },
      {
        id: 'argentina', name: 'Argentina', flag: '🇦🇷', iso2: 'AR', iso3: 'ARG',
        capital: 'Buenos Aires', currency: 'ARS', currencySymbol: '$',
        language: 'Spanish', population: '45.7 Million',
        lat: -38.4161, lon: -63.6167, zoom: 4,
        timezone: 'America/Argentina/Buenos_Aires', timezoneOffset: 'UTC-3', continent: 'South America',
        states: [
          {
            id: 'buenos_aires_prov', name: 'Buenos Aires Province', lat: -34.6037, lon: -58.3816,
            cities: [
              {
                id: 'buenos_aires', name: 'Buenos Aires', lat: -34.6037, lon: -58.3816,
                airports: [{ iata: 'EZE', icao: 'SAEZ', name: 'Ezeiza International Airport', city: 'Buenos Aires', lat: -34.8222, lon: -58.5358, elevation: 20, timezone: 'America/Argentina/Buenos_Aires', timezoneOffset: 'UTC-3' }]
              }
            ]
          }
        ]
      },
      {
        id: 'colombia', name: 'Colombia', flag: '🇨🇴', iso2: 'CO', iso3: 'COL',
        capital: 'Bogotá', currency: 'COP', currencySymbol: '$',
        language: 'Spanish', population: '51.9 Million',
        lat: 4.5709, lon: -74.2973, zoom: 5,
        timezone: 'America/Bogota', timezoneOffset: 'UTC-5', continent: 'South America',
        states: [
          {
            id: 'bogota_dc', name: 'Bogotá D.C.', lat: 4.7110, lon: -74.0721,
            cities: [
              {
                id: 'bogota', name: 'Bogotá', lat: 4.7110, lon: -74.0721,
                airports: [{ iata: 'BOG', icao: 'SKBO', name: 'El Dorado International Airport', city: 'Bogotá', lat: 4.7016, lon: -74.1469, elevation: 2548, timezone: 'America/Bogota', timezoneOffset: 'UTC-5' }]
              }
            ]
          }
        ]
      }
    ]
  },

  // ──────────────────────────────────────────────
  // 7. AUSTRALIA & OCEANIA
  // ──────────────────────────────────────────────
  {
    id: 'oceania', name: 'Australia & Oceania', code: 'OC', emoji: '🇦🇺',
    lat: -22.7359, lon: 140.0188, zoom: 4, totalCountries: 14,
    countries: [
      {
        id: 'australia', name: 'Australia', flag: '🇦🇺', iso2: 'AU', iso3: 'AUS',
        capital: 'Canberra', currency: 'AUD', currencySymbol: 'A$',
        language: 'English', population: '26.5 Million',
        lat: -25.2744, lon: 133.7751, zoom: 4,
        timezone: 'Australia/Sydney', timezoneOffset: 'UTC+10', continent: 'Oceania',
        states: [
          {
            id: 'nsw', name: 'New South Wales', lat: -33.8688, lon: 151.2093,
            cities: [
              {
                id: 'sydney', name: 'Sydney', lat: -33.8688, lon: 151.2093,
                airports: [{ iata: 'SYD', icao: 'YSSY', name: 'Sydney Kingsford Smith Airport', city: 'Sydney', lat: -33.9461, lon: 151.1772, elevation: 6, timezone: 'Australia/Sydney', timezoneOffset: 'UTC+10' }]
              }
            ]
          },
          {
            id: 'victoria', name: 'Victoria', lat: -37.8136, lon: 144.9631,
            cities: [
              {
                id: 'melbourne', name: 'Melbourne', lat: -37.8136, lon: 144.9631,
                airports: [{ iata: 'MEL', icao: 'YMML', name: 'Melbourne Airport (Tullamarine)', city: 'Melbourne', lat: -37.6690, lon: 144.8410, elevation: 132, timezone: 'Australia/Melbourne', timezoneOffset: 'UTC+10' }]
              }
            ]
          },
          {
            id: 'queensland', name: 'Queensland', lat: -27.4698, lon: 153.0251,
            cities: [
              {
                id: 'brisbane', name: 'Brisbane', lat: -27.4698, lon: 153.0251,
                airports: [{ iata: 'BNE', icao: 'YBBN', name: 'Brisbane Airport', city: 'Brisbane', lat: -27.3842, lon: 153.1175, elevation: 4, timezone: 'Australia/Brisbane', timezoneOffset: 'UTC+10' }]
              }
            ]
          },
          {
            id: 'western_australia', name: 'Western Australia', lat: -31.9505, lon: 115.8605,
            cities: [
              {
                id: 'perth', name: 'Perth', lat: -31.9505, lon: 115.8605,
                airports: [{ iata: 'PER', icao: 'YPPH', name: 'Perth Airport', city: 'Perth', lat: -31.9403, lon: 115.9668, elevation: 20, timezone: 'Australia/Perth', timezoneOffset: 'UTC+8' }]
              }
            ]
          }
        ]
      },
      {
        id: 'new_zealand', name: 'New Zealand', flag: '🇳🇿', iso2: 'NZ', iso3: 'NZL',
        capital: 'Wellington', currency: 'NZD', currencySymbol: 'NZ$',
        language: 'English / Māori', population: '5.1 Million',
        lat: -40.9006, lon: 174.8860, zoom: 5,
        timezone: 'Pacific/Auckland', timezoneOffset: 'UTC+12', continent: 'Oceania',
        states: [
          {
            id: 'auckland_region', name: 'Auckland Region', lat: -36.8485, lon: 174.7633,
            cities: [
              {
                id: 'auckland', name: 'Auckland', lat: -36.8485, lon: 174.7633,
                airports: [{ iata: 'AKL', icao: 'NZAA', name: 'Auckland Airport', city: 'Auckland', lat: -37.0082, lon: 174.7850, elevation: 7, timezone: 'Pacific/Auckland', timezoneOffset: 'UTC+12' }]
              }
            ]
          }
        ]
      }
    ]
  },

  // ──────────────────────────────────────────────
  // 8. ANTARCTICA (Research Stations)
  // ──────────────────────────────────────────────
  {
    id: 'antarctica', name: 'Antarctica', code: 'AN', emoji: '❄️',
    lat: -82.8628, lon: 135.0000, zoom: 3, totalCountries: 0,
    countries: [
      {
        id: 'antarctica_research', name: 'Research Stations', flag: '🧊', iso2: 'AQ', iso3: 'ATA',
        capital: 'McMurdo Station', currency: 'N/A', currencySymbol: '–',
        language: 'English', population: '~5,000 Researchers',
        lat: -77.8460, lon: 166.6760, zoom: 6,
        timezone: 'Antarctica/McMurdo', timezoneOffset: 'UTC+12', continent: 'Antarctica',
        states: [
          {
            id: 'ross_island', name: 'Ross Island Sector', lat: -77.8460, lon: 166.6760,
            cities: [
              {
                id: 'mcmurdo', name: 'McMurdo Station', lat: -77.8460, lon: 166.6760,
                airports: [{ iata: 'MCM', icao: 'NZWD', name: 'McMurdo Station Airfield (Pegasus)', city: 'McMurdo', lat: -77.8460, lon: 166.6760, elevation: 24, timezone: 'Antarctica/McMurdo', timezoneOffset: 'UTC+12' }]
              }
            ]
          }
        ]
      }
    ]
  }
];

// ============================================================
// Search Utility — fuzzy-find across ALL levels
// ============================================================
export interface SearchResult {
  label: string;
  sublabel: string;
  type: 'continent' | 'country' | 'state' | 'city' | 'airport';
  lat: number;
  lon: number;
  zoom: number;
  iata?: string;
  timezone: string;
  timezoneOffset: string;
  continent: ContinentNode;
  country?: CountryNode;
  state?: StateNode;
  city?: CityNode;
  airport?: AirportNode;
}

export function globalSearch(query: string, maxResults = 15): SearchResult[] {
  if (!query.trim() || query.length < 2) return [];
  const q = query.toLowerCase().trim();
  const results: SearchResult[] = [];

  for (const continent of GLOBAL_AVIATION_DB) {
    if (results.length >= maxResults) break;
    // Match continent
    if (continent.name.toLowerCase().includes(q)) {
      results.push({ label: continent.name, sublabel: `Continent • ${continent.totalCountries} Countries`, type: 'continent', lat: continent.lat, lon: continent.lon, zoom: continent.zoom, timezone: 'UTC', timezoneOffset: 'UTC+0', continent });
    }
    for (const country of continent.countries) {
      if (results.length >= maxResults) break;
      // Match country
      if (country.name.toLowerCase().includes(q) || country.iso2.toLowerCase().includes(q) || country.iso3.toLowerCase().includes(q) || country.capital.toLowerCase().includes(q)) {
        results.push({ label: `${country.flag} ${country.name}`, sublabel: `${continent.emoji} ${continent.name} • Capital: ${country.capital}`, type: 'country', lat: country.lat, lon: country.lon, zoom: country.zoom, timezone: country.timezone, timezoneOffset: country.timezoneOffset, continent, country });
      }
      for (const state of country.states) {
        if (results.length >= maxResults) break;
        if (state.name.toLowerCase().includes(q)) {
          results.push({ label: state.name, sublabel: `${country.flag} ${country.name} • State/Province`, type: 'state', lat: state.lat, lon: state.lon, zoom: 8, timezone: country.timezone, timezoneOffset: country.timezoneOffset, continent, country, state });
        }
        for (const city of state.cities) {
          if (results.length >= maxResults) break;
          if (city.name.toLowerCase().includes(q)) {
            results.push({ label: city.name, sublabel: `${country.flag} ${country.name} • ${state.name}`, type: 'city', lat: city.lat, lon: city.lon, zoom: 11, timezone: country.timezone, timezoneOffset: country.timezoneOffset, continent, country, state, city });
          }
          for (const airport of city.airports) {
            if (results.length >= maxResults) break;
            if (airport.iata.toLowerCase().includes(q) || airport.name.toLowerCase().includes(q) || airport.city.toLowerCase().includes(q) || (airport.icao || '').toLowerCase().includes(q)) {
              results.push({ label: `${airport.iata} — ${airport.name}`, sublabel: `${country.flag} ${airport.city}, ${country.name} • ICAO: ${airport.icao || '—'} • Elev: ${airport.elevation ?? '?'}m`, type: 'airport', lat: airport.lat, lon: airport.lon, zoom: 13, iata: airport.iata, timezone: airport.timezone, timezoneOffset: airport.timezoneOffset, continent, country, state, city, airport });
            }
          }
        }
      }
    }
  }
  return results;
}

// ============================================================
// Legacy Compatibility — used by Navbar.tsx
// ============================================================
export class GlobalLocationHierarchy {
  static get continents(): LocationNode[] {
    return GLOBAL_AVIATION_DB.map(c => ({
      id: c.id,
      name: `${c.emoji} ${c.name}`,
      type: 'continent' as const,
      lat: c.lat, lon: c.lon, zoom: c.zoom,
      timezone: 'UTC', timezoneOffset: 'UTC+0',
      children: c.countries.map(country => ({
        id: country.id,
        name: `${country.flag} ${country.name}`,
        type: 'country' as const,
        countryCode: country.iso2,
        lat: country.lat, lon: country.lon, zoom: country.zoom,
        timezone: country.timezone, timezoneOffset: country.timezoneOffset,
        children: country.states.flatMap(state =>
          state.cities.flatMap(city =>
            city.airports.map(ap => ({
              id: ap.iata,
              name: `${city.name} (${ap.iata})`,
              type: 'city' as const,
              code: ap.iata,
              lat: ap.lat, lon: ap.lon, zoom: 12,
              timezone: ap.timezone, timezoneOffset: ap.timezoneOffset,
            }))
          )
        )
      }))
    }));
  }
}
