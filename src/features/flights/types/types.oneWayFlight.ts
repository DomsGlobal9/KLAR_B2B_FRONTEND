export interface FlightData {
  // Core flight information from API
  flightKey: string;
  airline: string;
  flightNumber: string;
  cabinClass: string;
  duration: string;  // Format: "4h 40m"
  price: number;
  stops: number;
  
  // Origin airport details
  from: {
    airportCode: string;
    city: string;
    date: string;    // Format: "19-04-26"
    day: string;     // Format: "Sunday"
    time: string;    // Format: "14:15"
  };
  
  // Destination airport details
  to: {
    airportCode: string;
    city: string;
    date: string;    // Format: "19-04-26"
    day: string;     // Format: "Sunday"
    time: string;    // Format: "20:50"
  };
  
  // Optional fields for backward compatibility
  flightId?: string;
  segmentId?: string;
  aircraftType?: string;
  isInternational?: boolean;
  isOutbound?: boolean;
  isRedEye?: boolean;
  refundable?: boolean;
  
  // For backward compatibility with existing components
  departure?: {
    airportCode: string;
    airportName?: string;
    city: string;
    cityCode?: string;
    date: string;
    datetime?: string;
    time: string;
    terminal?: string;
  };
  
  arrival?: {
    airportCode: string;
    airportName?: string;
    city: string;
    cityCode?: string;
    date: string;
    datetime?: string;
    time: string;
    terminal?: string;
  };
  
  airline_obj?: {
    code: string;
    name: string;
    isLcc: boolean;
  };
  
  fareOptions?: Array<{
    id: string;
    totalFare: number;
    baseFare: number;
    netFare: number;
    taxesAndFees: number;
    fareIdentifier: string;
    cabinClass: string;
    bookingClass: string;
    fareBasis: string;
    refundable: boolean;
    isCorporateFare: boolean;
    seatAvailability: number;
    baggage: {
      checked: string;
      cabin: string;
    };
  }>;
  
  // Optional legacy fields
  id?: string;
  airlineCode?: string;
  from_legacy?: string;
  to_legacy?: string;
  departureTime?: string;
  arrivalTime?: string;
  departureDate?: string;
  arrivalDate?: string;
  class?: string;
  baggage?: string;
}

export interface SearchParams {
  tripType: string;
  from: string;
  to: string;
  departureDate: string;
  travelers: number | string;
  class: string;
  fareType: string;
  travelerDetails?: {
    adults: number;
    children: number;
    infants: number;
    total: number;
  };
}

export interface ApiResponse {
  sessionId: string;
  flights: FlightData[];
}

