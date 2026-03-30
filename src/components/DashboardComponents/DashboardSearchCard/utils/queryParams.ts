// utils/queryParams.ts

export interface FlightQueryParams {
  tripType: 'R' | 'O' | 'M';
  from?: string;
  to?: string;
  departureDate?: string;
  returnDate?: string;
  paxType: string;
  cabinClass: string;
  segments?: string; // JSON string
}

export function buildFlightQueryString(params: Partial<FlightQueryParams>): string {
  const queryParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value && value !== '') {
      queryParams.set(key, String(value));
    }
  });
  
  return queryParams.toString();
}

export function parseFlightQueryParams(search: string): Partial<FlightQueryParams> {
  const params = new URLSearchParams(search);
  const result: Partial<FlightQueryParams> = {};
  
  const tripType = params.get('tripType');
  if (tripType && ['R', 'O', 'M'].includes(tripType)) {
    result.tripType = tripType as 'R' | 'O' | 'M';
  }
  
  const from = params.get('from');
  if (from) result.from = from;
  
  const to = params.get('to');
  if (to) result.to = to;
  
  const departureDate = params.get('departureDate');
  if (departureDate) result.departureDate = departureDate;
  
  const returnDate = params.get('returnDate');
  if (returnDate) result.returnDate = returnDate;
  
  const paxType = params.get('paxType');
  if (paxType) result.paxType = paxType;
  
  const cabinClass = params.get('cabinClass');
  if (cabinClass) result.cabinClass = cabinClass;
  
  const segments = params.get('segments');
  if (segments) result.segments = segments;
  
  return result;
}