// API Service for Flight and Airport Data
// Supports multiple API providers with fallback to local data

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
    return localAirports.slice(0, 10); // Return top 10 by default
  }

  const cacheKey = `airports:${query.toLowerCase()}`;
  const cached = getCachedData<Airport[]>(cacheKey);
  if (cached) {
    return cached;
  }

  // Try API first
  try {
    const apiKey = import.meta.env.VITE_AVIATION_API_KEY;
    const apiUrl = import.meta.env.VITE_AVIATION_API_URL;

    if (apiKey && apiUrl) {
      const response = await fetch(
        `${apiUrl}/autocomplete?access_key=${apiKey}&search=${encodeURIComponent(query)}`,
      );

      if (response.ok) {
        const data = await response.json();

        // Transform API response to our format
        const airports: Airport[] =
          data.data?.map((item: any) => ({
            city: item.city_name || item.city,
            code: item.iata_code || item.code,
            country: item.country_name || item.country,
            name: item.airport_name || item.name,
          })) || [];

        if (airports.length > 0) {
          setCachedData(cacheKey, airports);
          return airports;
        }
      }
    }
  } catch (error) {
    console.warn('API call failed, falling back to local data:', error);
  }

  // Fallback to local filtering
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
 * Search for flights
 * Currently returns mock data, can be enhanced with real API
 */
export async function searchFlights(params: FlightSearchParams): Promise<Flight[]> {
  const cacheKey = `flights:${params.from}:${params.to}:${params.date}`;
  const cached = getCachedData<Flight[]>(cacheKey);
  if (cached) {
    return cached;
  }

  // Try API first (if configured)
  try {
    const apiKey = import.meta.env.VITE_FLIGHT_SEARCH_API_KEY;
    const apiUrl = import.meta.env.VITE_FLIGHT_SEARCH_API_URL;

    if (apiKey && apiUrl) {
      // Add your flight search API integration here
      // For now, we'll fall through to mock data
    }
  } catch (error) {
    console.warn('Flight API call failed, using mock data:', error);
  }

  // Generate mock flights
  const mockFlights = generateMockFlights(params);
  setCachedData(cacheKey, mockFlights);
  return mockFlights;
}

/**
 * Generate mock flight data for testing
 */
function generateMockFlights(params: FlightSearchParams): Flight[] {
  const airlines = [
    { name: 'IndiGo', code: '6E' },
    { name: 'Air India', code: 'AI' },
    { name: 'Vistara', code: 'UK' },
    { name: 'SpiceJet', code: 'SG' },
    { name: 'Air India Express', code: 'IX' },
  ];

  const flights: Flight[] = [];
  const count = 8 + Math.floor(Math.random() * 12); // 8-20 flights

  for (let i = 0; i < count; i++) {
    const airline = airlines[Math.floor(Math.random() * airlines.length)];
    const stops = Math.random() > 0.6 ? 0 : Math.random() > 0.5 ? 1 : 2;
    const basePrice = 3000 + Math.floor(Math.random() * 12000);
    const departureHour = 6 + Math.floor(Math.random() * 16); // 6 AM to 10 PM
    const durationHours = 2 + Math.floor(Math.random() * 8);
    const durationMinutes = Math.floor(Math.random() * 60);
    const arrivalHour = (departureHour + durationHours) % 24;

    flights.push({
      airline: airline.name,
      flightNumber: `${airline.code}-${6000 + i}`,
      departureAirport: params.from,
      arrivalAirport: params.to,
      departureTime: `${departureHour.toString().padStart(2, '0')}:${Math.floor(Math.random() * 60)
        .toString()
        .padStart(2, '0')}`,
      arrivalTime: `${arrivalHour.toString().padStart(2, '0')}:${Math.floor(Math.random() * 60)
        .toString()
        .padStart(2, '0')}`,
      duration: `${durationHours}h ${durationMinutes}m`,
      stops: stops,
      price: basePrice + stops * 500,
      currency: 'INR',
    });
  }

  // Sort by price
  return flights.sort((a, b) => a.price - b.price);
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
