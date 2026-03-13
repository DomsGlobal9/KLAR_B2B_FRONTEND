export interface Airport {
  city: string;
  code: string;
  country: string;
  name: string;
  airport_name?: string;
  iata_code?: string;
  city_name?: string;
}

export interface FlightSearchParams {
  from: string;
  to: string;
  date: string;
  passengers?: number;
  cabin_class?: string;
}

export interface Flight {
  airline: string;
  flightNumber: string;
  departureAirport: string;
  arrivalAirport: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  stops: number;
  price: number;
  currency: string;
}

// Local airport data as fallback
const localAirports: Airport[] = [
  {
    city: 'Mumbai',
    code: 'BOM',
    country: 'India',
    name: 'Chhatrapati Shivaji Maharaj International Airport',
  },
  { city: 'Delhi', code: 'DEL', country: 'India', name: 'Indira Gandhi International Airport' },
  { city: 'Bangalore', code: 'BLR', country: 'India', name: 'Kempegowda International Airport' },
  { city: 'Hyderabad', code: 'HYD', country: 'India', name: 'Rajiv Gandhi International Airport' },
  { city: 'Chennai', code: 'MAA', country: 'India', name: 'Chennai International Airport' },
  {
    city: 'Kolkata',
    code: 'CCU',
    country: 'India',
    name: 'Netaji Subhas Chandra Bose International Airport',
  },
  { city: 'Pune', code: 'PNQ', country: 'India', name: 'Pune Airport' },
  {
    city: 'Ahmedabad',
    code: 'AMD',
    country: 'India',
    name: 'Sardar Vallabhbhai Patel International Airport',
  },
  { city: 'Goa', code: 'GOI', country: 'India', name: 'Goa International Airport' },
  { city: 'Jaipur', code: 'JAI', country: 'India', name: 'Jaipur International Airport' },
  { city: 'Chandigarh', code: 'IXC', country: 'India', name: 'Chandigarh International Airport' },
  {
    city: 'Lucknow',
    code: 'LKO',
    country: 'India',
    name: 'Chaudhary Charan Singh International Airport',
  },
  { city: 'Kochi', code: 'COK', country: 'India', name: 'Cochin International Airport' },
  {
    city: 'Guwahati',
    code: 'GAU',
    country: 'India',
    name: 'Lokpriya Gopinath Bordoloi International Airport',
  },
  { city: 'Varanasi', code: 'VNS', country: 'India', name: 'Lal Bahadur Shastri Airport' },
  { city: 'Srinagar', code: 'SXR', country: 'India', name: 'Sheikh ul-Alam International Airport' },
  {
    city: 'Amritsar',
    code: 'ATQ',
    country: 'India',
    name: 'Sri Guru Ram Dass Jee International Airport',
  },
  {
    city: 'Bhubaneswar',
    code: 'BBI',
    country: 'India',
    name: 'Biju Patnaik International Airport',
  },
  { city: 'Indore', code: 'IDR', country: 'India', name: 'Devi Ahilyabai Holkar Airport' },
  { city: 'Coimbatore', code: 'CJB', country: 'India', name: 'Coimbatore International Airport' },
  { city: 'Trivandrum', code: 'TRV', country: 'India', name: 'Trivandrum International Airport' },
  {
    city: 'Nagpur',
    code: 'NAG',
    country: 'India',
    name: 'Dr. Babasaheb Ambedkar International Airport',
  },
  { city: 'Visakhapatnam', code: 'VTZ', country: 'India', name: 'Visakhapatnam Airport' },
  {
    city: 'Patna',
    code: 'PAT',
    country: 'India',
    name: 'Jay Prakash Narayan International Airport',
  },
  { city: 'Ranchi', code: 'IXR', country: 'India', name: 'Birsa Munda Airport' },
  // International airports
  { city: 'Dubai', code: 'DXB', country: 'UAE', name: 'Dubai International Airport' },
  { city: 'Abu Dhabi', code: 'AUH', country: 'UAE', name: 'Abu Dhabi International Airport' },
  { city: 'Singapore', code: 'SIN', country: 'Singapore', name: 'Singapore Changi Airport' },
  { city: 'Bangkok', code: 'BKK', country: 'Thailand', name: 'Suvarnabhumi Airport' },
  {
    city: 'Kuala Lumpur',
    code: 'KUL',
    country: 'Malaysia',
    name: 'Kuala Lumpur International Airport',
  },
  { city: 'London', code: 'LHR', country: 'UK', name: 'London Heathrow Airport' },
  { city: 'New York', code: 'JFK', country: 'USA', name: 'John F. Kennedy International Airport' },
  { city: 'Paris', code: 'CDG', country: 'France', name: 'Charles de Gaulle Airport' },
  { city: 'Sydney', code: 'SYD', country: 'Australia', name: 'Sydney Kingsford Smith Airport' },
  { city: 'Tokyo', code: 'NRT', country: 'Japan', name: 'Narita International Airport' },
  { city: 'Hong Kong', code: 'HKG', country: 'Hong Kong', name: 'Hong Kong International Airport' },
  { city: 'Doha', code: 'DOH', country: 'Qatar', name: 'Hamad International Airport' },
];

// Simple in-memory cache
const cache = new Map<string, { data: any; timestamp: number }>();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

function getCachedData<T>(key: string): T | null {
  const cached = cache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data as T;
  }
  return null;
}

function setCachedData(key: string, data: any): void {
  cache.set(key, { data, timestamp: Date.now() });
}

/**
 * Search airports by query string
 * Falls back to local data if API fails or is not configured
 */
export async function searchAirports(query: string): Promise<Airport[]> {
  if (!query || query.trim().length === 0) {
    console.log('📢 Using LOCAL airport data (default top 10 - query empty)');
    return localAirports.slice(0, 10);
  }

  const cacheKey = `airports:${query.toLowerCase()}`;
  const cached = getCachedData<Airport[]>(cacheKey);
  if (cached) {
    console.log('✅ Using CACHED airport data');
    return cached;
  }

  // Try API first
  try {
    const apiKey = import.meta.env.VITE_AVIATION_API_KEY;
    const apiUrl = import.meta.env.VITE_AVIATION_API_URL;

    if (apiKey && apiUrl) {
      console.log('🌐 Attempting API call (Aviation API)...');
      const response = await fetch(
        `${apiUrl}/autocomplete?access_key=${apiKey}&search=${encodeURIComponent(query)}`,
      );

      if (response.ok) {
        const data = await response.json();

        if (data.data?.length > 0) {
          console.log(`✅ Using API data - ${data.data.length} results found for "${query}"`);
          const airports: Airport[] = data.data.map((item: any) => ({
            city: item.city_name || item.city,
            code: item.iata_code || item.code,
            country: item.country_name || item.country,
            name: item.airport_name || item.name,
          }));

          setCachedData(cacheKey, airports);
          return airports;
        } else {
          console.log(`⚠️ API call successful, but 0 results found for "${query}". Falling back to local.`);
        }
      } else {
        console.warn(`❌ API response not OK: ${response.status} ${response.statusText}`);
      }
    } else {
      console.log('ℹ️ API keys missing in .env. Skipping API call.');
    }
  } catch (error) {
    console.warn('❌ API call failed:', error);
  }

  // Fallback to local filtering
  console.log(`📁 Using LOCAL airport data (filtered for "${query}")`);
  const lowerQuery = query.toLowerCase();
  const filtered = localAirports.filter(
    (airport) =>
      airport.city.toLowerCase().includes(lowerQuery) ||
      airport.code.toLowerCase().includes(lowerQuery) ||
      airport.name.toLowerCase().includes(lowerQuery) ||
      airport.country.toLowerCase().includes(lowerQuery),
  );

  setCachedData(cacheKey, filtered);
  return filtered;
}

/**
 * Get airport details by code
 */
export function getAirportByCode(code: string): Airport | undefined {
  return localAirports.find((airport) => airport.code === code);
}

/**
 * Clear cache (useful for testing)
 */
export function clearCache(): void {
  cache.clear();
}


