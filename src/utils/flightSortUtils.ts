/**
 * Utility functions for extracting flight departure times, arrival times, and prices,
 * and sorting flights chronologically or by price.
 */

export const parseTimeToMinutes = (timeInput: string | number): number => {
  if (!timeInput) return 0;
  if (typeof timeInput === 'number') return timeInput;

  let timeStr = String(timeInput).trim();

  // Handle ISO string format "2026-08-21T16:40:00"
  if (timeStr.includes('T')) {
    const timePart = timeStr.split('T')[1];
    if (timePart) timeStr = timePart;
  }

  // Detect AM / PM
  const isPM = /PM/i.test(timeStr);
  const isAM = /AM/i.test(timeStr);

  const match = timeStr.match(/(\d{1,2}):(\d{2})/);
  if (!match) return 0;

  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);

  if (isPM && hours < 12) {
    hours += 12;
  } else if (isAM && hours === 12) {
    hours = 0;
  }

  return hours * 60 + minutes;
};

export const getDepartureMinutes = (flight: any): number => {
  if (!flight) return 0;

  let timeStr =
    flight?.departureTime ||
    flight?.departure?.time ||
    flight?.from?.time ||
    flight?.departure?.datetime ||
    flight?.departure?.dateTime ||
    flight?.segments?.[0]?.dt ||
    flight?.segments?.[0]?.DepartureTime ||
    flight?.segments?.[0]?.departureTime ||
    flight?.firstSegment?.DepartureTime ||
    '';

  if (!timeStr && typeof flight === 'object') {
    try {
      const jsonStr = JSON.stringify(flight);
      const timeMatch = jsonStr.match(/"(?:time|dt|departureTime|DepartureTime)"\s*:\s*"([^"]+)"/i);
      if (timeMatch && timeMatch[1]) {
        timeStr = timeMatch[1];
      }
    } catch {
      // Ignore stringify errors
    }
  }

  return parseTimeToMinutes(timeStr);
};

export const getArrivalMinutes = (flight: any): number => {
  if (!flight) return 0;

  let timeStr =
    flight?.arrivalTime ||
    flight?.arrival?.time ||
    flight?.to?.time ||
    flight?.arrival?.datetime ||
    flight?.arrival?.dateTime ||
    (flight?.segments && flight.segments.length > 0
      ? flight.segments[flight.segments.length - 1]?.at ||
        flight.segments[flight.segments.length - 1]?.ArrivalTime ||
        flight.segments[flight.segments.length - 1]?.arrivalTime
      : '') ||
    flight?.lastSegment?.ArrivalTime ||
    '';

  if (!timeStr && typeof flight === 'object') {
    try {
      const jsonStr = JSON.stringify(flight);
      const timeMatch = jsonStr.match(/"(?:arrivalTime|ArrivalTime|at)"\s*:\s*"([^"]+)"/i);
      if (timeMatch && timeMatch[1]) {
        timeStr = timeMatch[1];
      }
    } catch {
      // Ignore stringify errors
    }
  }

  return parseTimeToMinutes(timeStr);
};

export const getLowestPrice = (flight: any): number => {
  if (!flight) return 0;

  const parseNum = (val: any): number => {
    if (typeof val === 'number') return isNaN(val) ? 0 : val;
    if (typeof val === 'string') {
      const cleaned = val.replace(/[^0-9.]/g, '');
      const num = parseFloat(cleaned);
      return isNaN(num) ? 0 : num;
    }
    return 0;
  };

  if (flight.price !== undefined && flight.price !== null) {
    const p = parseNum(flight.price);
    if (p > 0) return p;
  }

  if (flight.totalPrice !== undefined && flight.totalPrice !== null) {
    const p = parseNum(flight.totalPrice);
    if (p > 0) return p;
  }

  if (flight.totalFare !== undefined && flight.totalFare !== null) {
    const p = parseNum(flight.totalFare);
    if (p > 0) return p;
  }

  if (flight.fare !== undefined && flight.fare !== null) {
    const p = parseNum(flight.fare);
    if (p > 0) return p;
  }

  const adultTotal =
    flight?.priceSummary?.AdultFare?.total ||
    flight?.priceSummary?.total ||
    flight?.priceDetails?.totalFare ||
    flight?.basePrice ||
    flight?.cheapestPrice ||
    flight?.fareOptions?.[0]?.price ||
    flight?.options?.[0]?.price ||
    flight?.options?.[0]?.totalFare;

  if (adultTotal !== undefined && adultTotal !== null) {
    const p = parseNum(adultTotal);
    if (p > 0) return p;
  }

  if (flight.onward && flight.return) {
    return (getLowestPrice(flight.onward) || 0) + (getLowestPrice(flight.return) || 0);
  }

  return 0;
};

export const sortFlightsByDepartureTime = <T = any>(
  flights: T[],
  order: 'asc' | 'desc' = 'asc',
): T[] => {
  if (!Array.isArray(flights) || flights.length <= 1) return flights;
  return [...flights].sort((a, b) => {
    const timeA = getDepartureMinutes(a);
    const timeB = getDepartureMinutes(b);
    return order === 'asc' ? timeA - timeB : timeB - timeA;
  });
};

export const sortFlightsByArrivalTime = <T = any>(
  flights: T[],
  order: 'asc' | 'desc' = 'asc',
): T[] => {
  if (!Array.isArray(flights) || flights.length <= 1) return flights;
  return [...flights].sort((a, b) => {
    const timeA = getArrivalMinutes(a);
    const timeB = getArrivalMinutes(b);
    return order === 'asc' ? timeA - timeB : timeB - timeA;
  });
};

export const sortFlightsByPrice = <T = any>(
  flights: T[],
  order: 'asc' | 'desc' = 'asc',
): T[] => {
  if (!Array.isArray(flights) || flights.length <= 1) return flights;
  return [...flights].sort((a, b) => {
    const priceA = getLowestPrice(a);
    const priceB = getLowestPrice(b);
    return order === 'asc' ? priceA - priceB : priceB - priceA;
  });
};

export const autoSortFlights = <T = any>(
  flights: T[],
  sortCriteria?: {
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
    hasDepartureFilter?: boolean;
    hasArrivalFilter?: boolean;
    hasPriceFilter?: boolean;
  },
): T[] => {
  if (!Array.isArray(flights) || flights.length <= 1) return flights;

  const sortBy = sortCriteria?.sortBy;
  const order = sortCriteria?.sortOrder || 'asc';

  if (sortBy === 'price') {
    return sortFlightsByPrice(flights, order);
  }

  if (sortBy === 'arrivalTime') {
    return sortFlightsByArrivalTime(flights, order);
  }

  if (sortBy === 'departureTime') {
    return sortFlightsByDepartureTime(flights, order);
  }

  if (sortCriteria?.hasPriceFilter) {
    return sortFlightsByPrice(flights, order);
  }

  if (sortCriteria?.hasArrivalFilter) {
    return sortFlightsByArrivalTime(flights, order);
  }

  return sortFlightsByDepartureTime(flights, order);
};
