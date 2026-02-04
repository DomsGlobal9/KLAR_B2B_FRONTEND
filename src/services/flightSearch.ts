/**
 * Flight Search API Service
 * 
 * Handles flight searches with filtering, sorting, and caching.
 * Supports both external API and mock data fallback.
 * 
 * To use real API:
 * 1. Set VITE_FLIGHT_API_URL in .env
 * 2. Set VITE_FLIGHT_API_KEY in .env
 * 3. Set VITE_USE_FLIGHT_API=true in .env
 */

// ============= Type Definitions =============

export interface FlightSearchParams {
    from: string;
    to: string;
    departureDate: string;
    returnDate?: string;
    passengers: number;
    class: 'economy' | 'premium-economy' | 'business' | 'first';
    sortBy?: 'price' | 'duration' | 'departure' | 'arrival';
    filters?: FlightFilters;
}

export interface FlightFilters {
    minPrice?: number;
    maxPrice?: number;
    stops?: number[];
    airlines?: string[];
    departureTime?: TimeFilter;
    arrivalTime?: TimeFilter;
    refundable?: boolean;
    nonRefundable?: boolean;
}

export interface TimeFilter {
    before6?: boolean;      // 00:00 - 06:00
    morning?: boolean;      // 06:00 - 12:00
    afternoon?: boolean;    // 12:00 - 18:00
    evening?: boolean;      // 18:00 - 24:00
}

export interface MultiCitySearchParams {
    segments: FlightSegment[];
    passengers: number;
    class: 'economy' | 'premium-economy' | 'business' | 'first';
    filters?: FlightFilters;
}

export interface FlightSegment {
    from: string;
    to: string;
    date: string;
}

export interface Flight {
    id: string;
    airline: {
        name: string;
        code: string;
        logo?: string;
    };
    flightNumber: string;
    departure: {
        airport: string;
        city: string;
        time: string;
        date: string;
        terminal?: string;
    };
    arrival: {
        airport: string;
        city: string;
        time: string;
        date: string;
        terminal?: string;
    };
    duration: string;
    stops: number;
    layovers?: Layover[];
    price: number;
    cabinClass: string;
    baggage: {
        checkin: string;
        cabin: string;
    };
    refundable: boolean;
    seatsAvailable: number;
}

export interface Layover {
    airport: string;
    city: string;
    duration: string;
}

// ============= Configuration =============

const API_CONFIG = {
    baseUrl: import.meta.env.VITE_FLIGHT_API_URL || '',
    apiKey: import.meta.env.VITE_FLIGHT_API_KEY || '',
    useApi: import.meta.env.VITE_USE_FLIGHT_API === 'true',
    cacheTTL: parseInt(import.meta.env.VITE_FLIGHT_CACHE_TTL || '300000'), // 5 minutes
};

// ============= Cache Management =============

interface CacheEntry<T> {
    data: T;
    timestamp: number;
}

const cache = new Map<string, CacheEntry<Flight[]>>();

function getCacheKey(params: any): string {
    return JSON.stringify(params);
}

function getFromCache(key: string): Flight[] | null {
    const entry = cache.get(key);
    if (!entry) return null;

    const age = Date.now() - entry.timestamp;
    if (age > API_CONFIG.cacheTTL) {
        cache.delete(key);
        return null;
    }

    return entry.data;
}

function setCache(key: string, data: Flight[]): void {
    cache.set(key, {
        data,
        timestamp: Date.now(),
    });
}

// ============= Mock Data Generation =============

const AIRLINES = [
    { name: 'IndiGo', code: '6E', logo: '🛫' },
    { name: 'Air India', code: 'AI', logo: '✈️' },
    { name: 'Vistara', code: 'UK', logo: '🛩️' },
    { name: 'SpiceJet', code: 'SG', logo: '🛫' },
    { name: 'Air India Express', code: 'IX', logo: '✈️' },
    { name: 'Go First', code: 'G8', logo: '🛫' },
];

const CITIES = [
    { code: 'BOM', name: 'Mumbai' },
    { code: 'DEL', name: 'Delhi' },
    { code: 'BLR', name: 'Bangalore' },
    { code: 'HYD', name: 'Hyderabad' },
    { code: 'MAA', name: 'Chennai' },
    { code: 'CCU', name: 'Kolkata' },
    { code: 'GOI', name: 'Goa' },
    { code: 'PNQ', name: 'Pune' },
];

function generateMockFlights(params: FlightSearchParams, count: number = 50): Flight[] {
    const flights: Flight[] = [];

    for (let i = 0; i < count; i++) {
        const airline = AIRLINES[i % AIRLINES.length];
        const stops = Math.floor(Math.random() * 3);
        const refundable = Math.random() > 0.5;

        // Generate varied prices
        const basePrice = 3000 + Math.random() * 12000;
        const stopsPenalty = stops * 500;
        const price = Math.round(basePrice + stopsPenalty);

        // Generate times
        const depHour = Math.floor(Math.random() * 24);
        const depMinute = Math.floor(Math.random() * 60);
        const durationMinutes = 120 + Math.random() * 480; // 2-10 hours

        const departureTime = `${String(depHour).padStart(2, '0')}:${String(depMinute).padStart(2, '0')}`;

        const arrivalDate = new Date(params.departureDate);
        arrivalDate.setMinutes(arrivalDate.getMinutes() + durationMinutes);
        const arrHour = arrivalDate.getHours();
        const arrMinute = arrivalDate.getMinutes();
        const arrivalTime = `${String(arrHour).padStart(2, '0')}:${String(arrMinute).padStart(2, '0')}`;

        const hours = Math.floor(durationMinutes / 60);
        const minutes = Math.floor(durationMinutes % 60);
        const duration = `${hours}h ${minutes}m`;

        // Generate layovers if stops > 0
        const layovers: Layover[] = [];
        if (stops > 0) {
            for (let s = 0; s < stops; s++) {
                const layoverCity = CITIES[Math.floor(Math.random() * CITIES.length)];
                layovers.push({
                    airport: layoverCity.code,
                    city: layoverCity.name,
                    duration: `${Math.floor(Math.random() * 3) + 1}h ${Math.floor(Math.random() * 60)}m`,
                });
            }
        }

        const fromCity = CITIES.find(c => c.code === params.from) || CITIES[0];
        const toCity = CITIES.find(c => c.code === params.to) || CITIES[1];

        flights.push({
            id: `flight-${i}-${Date.now()}`,
            airline: {
                name: airline.name,
                code: airline.code,
                logo: airline.logo,
            },
            flightNumber: `${airline.code}-${1000 + i}`,
            departure: {
                airport: params.from,
                city: fromCity.name,
                time: departureTime,
                date: params.departureDate,
                terminal: Math.random() > 0.5 ? `T${Math.floor(Math.random() * 3) + 1}` : undefined,
            },
            arrival: {
                airport: params.to,
                city: toCity.name,
                time: arrivalTime,
                date: params.departureDate,
                terminal: Math.random() > 0.5 ? `T${Math.floor(Math.random() * 3) + 1}` : undefined,
            },
            duration,
            stops,
            layovers: layovers.length > 0 ? layovers : undefined,
            price,
            cabinClass: params.class,
            baggage: {
                checkin: stops === 0 ? '15 KG' : '20 KG',
                cabin: '7 KG',
            },
            refundable,
            seatsAvailable: Math.floor(Math.random() * 50) + 1,
        });
    }

    return flights;
}

// ============= Filtering Functions =============

function applyFilters(flights: Flight[], filters?: FlightFilters): Flight[] {
    if (!filters) return flights;

    return flights.filter(flight => {
        // Price filter
        if (filters.minPrice !== undefined && flight.price < filters.minPrice) {
            return false;
        }
        if (filters.maxPrice !== undefined && flight.price > filters.maxPrice) {
            return false;
        }

        // Stops filter
        if (filters.stops && filters.stops.length > 0) {
            if (!filters.stops.includes(flight.stops)) {
                return false;
            }
        }

        // Airlines filter
        if (filters.airlines && filters.airlines.length > 0) {
            if (!filters.airlines.includes(flight.airline.name)) {
                return false;
            }
        }

        // Refundable filter
        if (filters.refundable === true && !flight.refundable) {
            return false;
        }
        if (filters.nonRefundable === true && flight.refundable) {
            return false;
        }

        // Departure time filter
        if (filters.departureTime) {
            const hour = parseInt(flight.departure.time.split(':')[0]);
            const timeFilter = filters.departureTime;

            const inRange =
                (timeFilter.before6 && hour >= 0 && hour < 6) ||
                (timeFilter.morning && hour >= 6 && hour < 12) ||
                (timeFilter.afternoon && hour >= 12 && hour < 18) ||
                (timeFilter.evening && hour >= 18 && hour < 24);

            if (!inRange) {
                return false;
            }
        }

        // Arrival time filter
        if (filters.arrivalTime) {
            const hour = parseInt(flight.arrival.time.split(':')[0]);
            const timeFilter = filters.arrivalTime;

            const inRange =
                (timeFilter.before6 && hour >= 0 && hour < 6) ||
                (timeFilter.morning && hour >= 6 && hour < 12) ||
                (timeFilter.afternoon && hour >= 12 && hour < 18) ||
                (timeFilter.evening && hour >= 18 && hour < 24);

            if (!inRange) {
                return false;
            }
        }

        return true;
    });
}

// ============= Sorting Functions =============

function sortFlights(flights: Flight[], sortBy: string = 'price'): Flight[] {
    const sorted = [...flights];

    switch (sortBy) {
        case 'price':
            sorted.sort((a, b) => a.price - b.price);
            break;

        case 'duration':
            sorted.sort((a, b) => {
                const aDuration = parseDuration(a.duration);
                const bDuration = parseDuration(b.duration);
                return aDuration - bDuration;
            });
            break;

        case 'departure':
            sorted.sort((a, b) => {
                return a.departure.time.localeCompare(b.departure.time);
            });
            break;

        case 'arrival':
            sorted.sort((a, b) => {
                return a.arrival.time.localeCompare(b.arrival.time);
            });
            break;

        default:
            // No sorting
            break;
    }

    return sorted;
}

function parseDuration(duration: string): number {
    const parts = duration.match(/(\d+)h\s*(\d+)m/);
    if (!parts) return 0;
    return parseInt(parts[1]) * 60 + parseInt(parts[2]);
}

// ============= API Call Functions =============

async function callFlightAPI(endpoint: string, params: any): Promise<Flight[]> {
    const url = `${API_CONFIG.baseUrl}${endpoint}`;

    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${API_CONFIG.apiKey}`,
        },
        body: JSON.stringify(params),
    });

    if (!response.ok) {
        throw new Error(`API request failed: ${response.statusText}`);
    }

    const data = await response.json();
    return data.flights || [];
}

// ============= Public API =============

export async function searchOneWayFlights(
    params: FlightSearchParams
): Promise<Flight[]> {
    const cacheKey = getCacheKey(params);

    // Check cache first
    const cached = getFromCache(cacheKey);
    if (cached) {
        console.log('Using cached flight data');
        return cached;
    }

    let flights: Flight[] = [];

    // Try API if enabled
    if (API_CONFIG.useApi && API_CONFIG.baseUrl && API_CONFIG.apiKey) {
        try {
            console.log('Fetching from flight API...');
            flights = await callFlightAPI('/api/flights/oneway', params);
        } catch (error) {
            console.warn('Flight API call failed, using mock data:', error);
            flights = generateMockFlights(params);
        }
    } else {
        console.log('Using mock flight data');
        flights = generateMockFlights(params);
    }

    // Apply filters and sorting
    flights = applyFilters(flights, params.filters);
    flights = sortFlights(flights, params.sortBy);

    // Cache results
    setCache(cacheKey, flights);

    return flights;
}

export async function searchReturnFlights(
    params: FlightSearchParams
): Promise<{ departure: Flight[]; return: Flight[] }> {
    // For return flights, we need to search both directions
    const departureParams = { ...params };
    const returnParams = {
        ...params,
        from: params.to,
        to: params.from,
        departureDate: params.returnDate || params.departureDate,
    };

    const [departureFlights, returnFlights] = await Promise.all([
        searchOneWayFlights(departureParams),
        searchOneWayFlights(returnParams),
    ]);

    return {
        departure: departureFlights,
        return: returnFlights,
    };
}

export async function searchMultiCityFlights(
    params: MultiCitySearchParams
): Promise<Flight[][]> {
    const results: Flight[][] = [];

    for (const segment of params.segments) {
        const searchParams: FlightSearchParams = {
            from: segment.from,
            to: segment.to,
            departureDate: segment.date,
            passengers: params.passengers,
            class: params.class,
            filters: params.filters,
        };

        const flights = await searchOneWayFlights(searchParams);
        results.push(flights);
    }

    return results;
}

export function clearFlightCache(): void {
    cache.clear();
    console.log('Flight cache cleared');
}
