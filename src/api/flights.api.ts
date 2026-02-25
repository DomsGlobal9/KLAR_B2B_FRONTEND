import { formatFlightSearchPayload } from '@/utils/searchFlightPayload.helper';
import axios from 'axios';

const flightsAPI = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_FLIGHT_URL,
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json',
    apikey: '312879d86166f2-27d9-4b96-ae2b-292a8d0108f8',
  },
});

let latestPayload: any = null;

const transformFlight = (flight: any) => {
  const formatDuration = (mins: number) => {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return `${h > 0 ? `${h}h ` : ''}${m}m`;
  };

  const safeString = (val: any): string => {
    if (typeof val === 'string') return val;
    if (typeof val === 'number') return String(val);
    return '';
  };

  // Extract fare options from the API response
  const fareOptions = Array.isArray(flight.fareOptions) ? flight.fareOptions : [];

  // Calculate the lowest fare from fareOptions
  const lowestFare =
    fareOptions.length > 0
      ? Math.min(...fareOptions.map((fo: any) => fo.totalFare || fo.netFare || Infinity))
      : 0;

  // Get the cheapest fare option for default values
  const cheapestFare =
    fareOptions.length > 0
      ? fareOptions.reduce(
        (min: any, fo: any) =>
          (fo.totalFare || fo.netFare || Infinity) < (min.totalFare || min.netFare || Infinity)
            ? fo
            : min,
        fareOptions[0],
      )
      : null;

  // Extract departure/arrival time in HH:MM format from datetime strings
  const extractTime = (dateTimeStr: string): string => {
    if (!dateTimeStr) return '';
    // Handle "2026-02-13T18:00" format
    if (dateTimeStr.includes('T')) {
      const timePart = dateTimeStr.split('T')[1];
      return timePart || '';
    }
    return dateTimeStr;
  };

  return {
    id: flight.flightId,
    searchId: flight.segmentId,
    airline: flight.airline?.name || 'Unknown',
    airlineCode: flight.airline?.code,
    flightNumber: safeString(flight.flightNumber),
    departure: {
      airport: safeString(flight.departure?.airportCode),
      airportName: safeString(flight.departure?.airportName),
      city: safeString(flight.departure?.city),
      terminal: safeString(flight.departure?.terminal),
      time: extractTime(safeString(flight.departure?.time)),
      date: safeString(flight.departure?.date),
    },
    arrival: {
      airport: safeString(flight.arrival?.airportCode),
      airportName: safeString(flight.arrival?.airportName),
      city: safeString(flight.arrival?.city),
      terminal: safeString(flight.arrival?.terminal),
      time: extractTime(safeString(flight.arrival?.time)),
      date: safeString(flight.arrival?.date),
    },
    duration:
      typeof flight.duration === 'number'
        ? formatDuration(flight.duration)
        : safeString(flight.duration),
    durationMinutes: typeof flight.duration === 'number' ? flight.duration : 0,
    price: lowestFare,
    stops: flight.stops === 0 ? 'Non-stop' : `${flight.stops} Stop${flight.stops > 1 ? 's' : ''}`,
    stopsCount: typeof flight.stops === 'number' ? flight.stops : 0,
    refundable: cheapestFare?.refundable !== false,
    baggage: safeString(cheapestFare?.baggage?.checked || cheapestFare?.baggage?.cabin) || '15 Kg',
    cabinBaggage: safeString(cheapestFare?.baggage?.cabin) || '7 Kg',
    class: safeString(cheapestFare?.cabinClass) || 'Economy',
    fareOptionsCount: fareOptions.length,
    fareOptions: fareOptions.map((fo: any) => ({
      id: fo.id,
      fareIdentifier: fo.fareIdentifier,
      cabinClass: fo.cabinClass,
      bookingClass: fo.bookingClass,
      fareBasis: fo.fareBasis,
      baseFare: fo.baseFare,
      taxesAndFees: fo.taxesAndFees,
      totalFare: fo.totalFare,
      netFare: fo.netFare,
      refundable: fo.refundable,
      baggage: fo.baggage,
      seatAvailability: fo.seatAvailability,
      isCorporateFare: fo.isCorporateFare,
    })),
    isLcc: flight.airline?.isLcc || false,
    isInternational: flight.isInternational || false,
  };
};

export const searchFlights = async (params: any) => {

  latestPayload = params;

  const page = params.page || 1;
  const limit = params.limit || 10;

  const payload = formatFlightSearchPayload(params);

  const response = await flightsAPI.post(`/api/flights/search?page=${page}&limit=${limit}`, payload);

  

  return response.data;
};

/**
 * Flight details by segment id
 */
export async function getFlightDetailsBySegmentId(
  segmentId: string,
) {

  if (!latestPayload) {
    throw new Error('No search payload found. Please search flights first.');
  }

  const apiUrl = import.meta.env.VITE_BACKEND_FLIGHT_URL;

  const payload = formatFlightSearchPayload(latestPayload);

  try {
    const response = await fetch(
      `${apiUrl}/api/flights/segment/${segmentId}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      },
    );

    if (!response.ok) {
      throw new Error('Failed to fetch flight details');
    }

    const data = await response.json();

    return data;
  } catch (error: any) {
    console.warn('Segment API failed, returning mock details:', error);
    return error;

  }
}

/**
 * 
 * @param searchId 
 * @param priceIds 
 * @returns 
 * 
 * getting fare rules
 */

export const getFareRule = async (fareRuleId: string) => {
  if (!latestPayload) {
    throw new Error('No search payload found. Please search flights first.');
  }

  const apiUrl = import.meta.env.VITE_BACKEND_FLIGHT_URL;
  const payload = {
    ...formatFlightSearchPayload(latestPayload),
    fareRuleId
  };

  try {
    const response = await fetch(`${apiUrl}/api/flights/fare-rule`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch fare rule');
    }

    const data = await response.json();
    return data;
  } catch (error: any) {
    console.warn('Fare rule API failed:', error);
    throw error;
  }
};



export const reviewFlight = async (searchId: string, priceIds: string[]) => {
  const payload = { searchId, priceIds };
  const response = await flightsAPI.post('/flights/review', payload);
  return response.data;
};

export const revalidateFlight = async (reviewId: string) => {
  const payload = { reviewId };
  const response = await flightsAPI.post('/api/flightsreview/revalidate', payload);
  return response.data;
};

export const getFlightSegmentDetails = async (segmentId: string, payload: any) => {
  const response = await flightsAPI.post(`/flights/segment/${segmentId.split(',')[0]}`, payload);
  return response.data;
};
