// export interface Flight {
//   id: string;
//   searchId: string;
//   flightId?: string;
//   selectedFareId?: string;
//   airline: string;
//   airlineCode: string;
//   flightNumber: string;
//   totalPriceList?: any[];
//   isLcc: boolean;
//   departure: {
//     airport: string; // e.g. "DEL"
//     airportName?: string;
//     city?: string;
//     terminal?: string;
//     time: string; // "04:15 PM" (pre-formatted)
//     date: string; // "10/19/2026"
//   };
//   arrival: {
//     airport: string;
//     airportName?: string;
//     city?: string;
//     terminal?: string;
//     time: string;
//     date: string;
//   };
//   duration: string; // e.g. "4h 5m" (format in component)
//   totalDurationMinutes?: number;
//   stops: number; // totalStops
//   stopInfo?: string; // "1 stop via Pune" or detailed
//   price: number; // adult total fare (or total trip price)
//   pricePerAdult: number;
//   pricePerChild?: number;
//   baggage: {
//     checkIn: string; // "15 Kg"
//     cabin: string; // "7 Kg"
//     // optional: perPaxType if differs
//   };
//   class: string; // "ECONOMY"
//   fareBasis?: string; // "UOWSAVER"
//   refundable: boolean; // derive from rT === 0 → usually non-refundable
//   segments?: Array<{
//     flightNumber: string;
//     airline: string;
//     departureAirport: string;
//     departureTime: string;
//     arrivalAirport: string;
//     arrivalTime: string;
//     durationMinutes: number;
//     layoverMinutes?: number;
//     aircraft?: string; // "737"
//   }>;
//   fareOptions?: Array<{
//     id: string;
//     totalFare: number;
//     fareIdentifier?: string;
//     cabinClass?: string;
//     refundable?: boolean;
//     baggage?: any;
//     [key: string]: any;
//   }>;
// }

export interface Flight {
  id: string;
  airline: string;
  airlineCode?: string;
  flightNumber: string;
  departure: {
    day: any;
    airport: string;
    time: string;
    date: string;
    terminal?: string;
  };
  arrival: {
    city: any;
    airportCode: any;
    airport: string;
    time: string;
    date: string;
    terminal?: string;
  };
  duration: number;
  stops: number;
  price: number;
  currency?: string;
  class?: string;
  searchId?: string;
  combinationId?: string;
  isRefundable?: boolean;
  baggage?: {
    cabin?: string;
    checkin?: string;
  };
  fareOptions?: Array<{
    id: string;
    fareIdentifier: string;
    cabinClass: string;
    price: number;
    bookingClass?: string;
    fareBasis?: string;
  }>;
}

export interface ReturnFlightProps {
  searchParams: {
    from: string;
    to: string;
    departure: string;
    departureDate?: string;
    returnDate?: string;
    travelers: string;
    cabinClass?: string;
    travelerDetails?: { 
      adults?: number;
      children?: number;
      infants?: number;
    };
    paxInfo?: { 
      ADULT?: number;
      CHILD?: number;
      INFANT?: number;
    };
  };
  onBack: () => void;
  onBookNow?: () => void;
}

export interface LocationInfo {
  city: string;
  code: string;
  country: string;
}

export interface SearchParams {
  from: string;
  to: string;
  departure: string;
  returnDate: string;
  travelers: string;
}

export interface PairedFlight {
  combinationId: string;
  totalFare: number;
  currency: string;
  departure: Flight;
  return: Flight;
  isRefundable: boolean;
}