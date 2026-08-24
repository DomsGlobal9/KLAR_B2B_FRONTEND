import airportData from 'airport-codes/airports.json';
import { searchAirportsCsv } from '../api/flightService.api';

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
  // stopDetails?: {
  //   count: number;
  //   stopNames?: string[];
  //   stopCodes?: string[];
  //   stopCities?: string[];
  //   stopoverDurations?: string[];
  //   details?: any[];
  //   displayString?: string;
  // };
}

function searchGlobalAirports(query: string): Airport[] {
  const lowerQuery = query.toLowerCase();

  return (airportData as any[])
    .filter(
      (a) =>
        a.iata?.toLowerCase().includes(lowerQuery) ||
        a.city?.toLowerCase().includes(lowerQuery) ||
        a.name?.toLowerCase().includes(lowerQuery) ||
        a.country?.toLowerCase().includes(lowerQuery),
    )
    .slice(0, 20)
    .map((a) => ({
      city: a.city || '',
      code: a.iata || '',
      country: a.country || '',
      name: a.name || '',
    }));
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
    return localAirports.slice(0, 10);
  }

  const cacheKey = `airports:${query.toLowerCase()}`;
  const cached = getCachedData<Airport[]>(cacheKey);
  if (cached) return cached;

  // 1. Try Backend Airport-CSV API first
  try {
    const apiRes = await searchAirportsCsv(query);
    if (apiRes && apiRes.success && Array.isArray(apiRes.data) && apiRes.data.length > 0) {
      const csvAirports: Airport[] = apiRes.data
        .filter((a: any) => a.iata && a.iata !== '\\N')
        .map((a: any) => ({
          city: a.city || '',
          code: a.iata || a.code || '',
          country: a.country || '',
          name: a.name || '',
        }));

      if (csvAirports.length > 0) {
        setCachedData(cacheKey, csvAirports);
        return csvAirports;
      }
    }
  } catch (error) {
    console.warn('[searchAirports] Backend CSV API unavailable, using local fallback:', error);
  }

  let results: Airport[] = [];

  // 🌍 2. Global dataset (from npm)
  const globalResults = searchGlobalAirports(query);

  // 📁 3. Local fallback
  const lowerQuery = query.toLowerCase();
  const localResults = localAirports.filter(
    (airport) =>
      airport.city.toLowerCase().includes(lowerQuery) ||
      airport.code.toLowerCase().includes(lowerQuery) ||
      airport.name.toLowerCase().includes(lowerQuery) ||
      airport.country.toLowerCase().includes(lowerQuery),
  );

  // 🔀 4. Merge + remove duplicates
  const map = new Map<string, Airport>();

  [...globalResults, ...localResults].forEach((a) => {
    if (a.code) {
      map.set(a.code, a);
    }
  });

  results = Array.from(map.values()).slice(0, 20);

  setCachedData(cacheKey, results);
  return results;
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
