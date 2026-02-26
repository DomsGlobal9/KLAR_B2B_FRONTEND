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

  const apiUrl = import.meta.env.VITE_BACKEND_FLIGHT_URL;
  const flowType = 'SEARCH';
  // const numericId = Number(fareRuleId);

  // if (isNaN(numericId)) {
  //   throw new Error(`Invalid fareRuleId: ${numericId}`);
  // }
  const payload = { flowType, id: fareRuleId }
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



/**
 * Check price availability for selected flights
 * @param priceIds - Array of price IDs to check availability
 * @returns Price availability status
 */
export const checkPriceAvailability = async (priceIds: string[]) => {
  try {
    const response = await flightsAPI.post('/api/flights/review', { priceIds });
    console.log("review api response we got",response);
    return response.data;
  } catch (error: any) {
    console.warn('Price availability check failed:', error);
    throw error;
  }
};

/**
 * Get seat map for a booking
 * @param bookingId - The booking ID to get seat map for
 * @returns Seat map data
 */
export const getSeatMap = async (bookingId: string) => {
  try {
    const response = await flightsAPI.post('/api/flights/seat', { bookingId });
    console.log("seat map api response we got", response);
    return response.data;
  } catch (error: any) {
    console.warn('Failed to fetch seat map:', error);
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
