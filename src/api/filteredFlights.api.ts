
import axios, { AxiosResponse } from 'axios';
import { setLatestPayload } from './flights.api';
import { formatFlightSearchPayload } from '../utils/searchFlightPayload.helper';

const flightsAPI = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_FLIGHT_URL,
  timeout: 20000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    apikey: '312879d86166f2-27d9-4b96-ae2b-292a8d0108f8',
  },
});

export interface FilterOptions {
  // Stops
  nonStop?: boolean | undefined;
  oneStop?: boolean | undefined;
  twoPlus?: boolean | undefined;
  // Refund type
  refundable?: boolean | undefined;
  nonRefundable?: boolean | undefined;
  holdAvailable?: boolean | undefined;
  // Price range
  priceMin?: number | undefined;
  priceMax?: number | undefined;
  // Arrival time
  arrivalBefore6?: boolean | undefined;
  arrival6to12?: boolean | undefined;
  arrival12to6?: boolean | undefined;
  arrivalAfter6?: boolean | undefined;
  // Airlines
  airIndia?: boolean | undefined;
  indigo?: boolean | undefined;
  indigoAlt?: boolean | undefined;
  // Pagination
  page?: number | undefined;
  limit?: number | undefined;
}

export interface SearchPayload {
  searchQuery: {
    cabinClass: string;
    paxInfo: {
      ADULT: number;
      CHILD: number;
      INFANT: number;
    };
    routeInfos: Array<{
      fromCityOrAirport: { code: string };
      toCityOrAirport: { code: string };
      travelDate: string;
    }>;
  };
}

/**
 * Builds URL query string from filter options
 */
function buildFilterQuery(filters: FilterOptions): string {
  const params = new URLSearchParams();

  // Stops
  if (filters.nonStop) params.append('stops', 'NON_STOP');
  if (filters.oneStop) params.append('stops', 'ONE_STOP');
  if (filters.twoPlus) params.append('stops', 'TWO_PLUS_STOPS');

  // Refund type
  if (filters.refundable) params.append('refundType', 'REFUNDABLE');
  if (filters.nonRefundable) params.append('refundType', 'NON_REFUNDABLE');
  if (filters.holdAvailable) params.append('refundType', 'HOLD_AVAILABLE');

  // Price range
  if (filters.priceMin && filters.priceMin > 0) params.append('minPrice', filters.priceMin.toString());
  if (filters.priceMax && filters.priceMax < 100000) params.append('maxPrice', filters.priceMax.toString());

  // Arrival time
  if (filters.arrivalBefore6) params.append('arrivalTime', 'BEFORE_6AM');
  if (filters.arrival6to12) params.append('arrivalTime', '6AM_TO_12PM');
  if (filters.arrival12to6) params.append('arrivalTime', '12PM_TO_6PM');
  if (filters.arrivalAfter6) params.append('arrivalTime', 'AFTER_6PM');

  // Airlines
  if (filters.airIndia) params.append('airline', 'AI');
  if (filters.indigo) {
    params.append('airline', '6E');
    params.append('airline', 'IGO');
  }
  if (filters.indigoAlt) params.append('airline', 'IGO');

  // Pagination
  if (filters.page) params.set('page', filters.page.toString());
  if (filters.limit) params.set('limit', filters.limit.toString());

  return params.toString();
}

/**
 * Search flights with server‑side filters.
 * @param searchPayload - The original search criteria (cabin class, pax, routes)
 * @param filters - Filter options (stops, refund, price, arrival time, airlines, pagination)
 * @returns Promise with the API response
 */
export async function searchFlightsWithFilters(
  searchPayload: SearchPayload,
  filters: FilterOptions
): Promise<AxiosResponse<any>> {
  const queryString = buildFilterQuery(filters);
  
  // Extract page/limit/sort if passed in searchPayload as well
  const payloadFormatParams: any = searchPayload;
  const primary = payloadFormatParams.searchQuery?.sort || payloadFormatParams.primary || 'CHEAPEST';
  const secondary = payloadFormatParams.secondary || 'NONE';

  const params = new URLSearchParams(queryString);
  if (!params.has('primary')) params.append('primary', primary);
  if (!params.has('secondary')) params.append('secondary', secondary);
  
  const finalQueryString = params.toString();
  const url = `/api/flights/search${finalQueryString ? `?${finalQueryString}` : ''}`;

  const formattedPayload = formatFlightSearchPayload(searchPayload);

  setLatestPayload(formattedPayload.searchQuery || formattedPayload);
  return flightsAPI.post(url, formattedPayload);
}