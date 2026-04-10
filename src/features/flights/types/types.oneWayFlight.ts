export interface FlightData {
  flightId: string;
  segmentId: string;
  flightNumber: string;
  aircraftType: string;
  isInternational: boolean;
  isOutbound: boolean;
  isRedEye: boolean;
  stops: number;
  airline: {
    code: string;
    name: string;
    isLcc: boolean;
  };
  departure: {
    airportCode: string;
    airportName: string;
    city: string;
    cityCode: string;
    date: string;
    datetime: string;
    time: string;
    terminal?: string;
  };
  arrival: {
    airportCode: string;
    airportName: string;
    city: string;
    cityCode: string;
    date: string;
    datetime: string;
    time: string;
    terminal?: string;
  };
  duration: number;
  fareOptions: Array<{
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
    holdAvailable?: boolean;
  }>;

  id?: string;
  airlineCode?: string;
  from?: string;
  to?: string;
  departureTime?: string;
  arrivalTime?: string;
  departureDate?: string;
  arrivalDate?: string;
  price?: number;
  class?: string;
  refundable?: boolean;
  baggage?: string;
  holdAvailable?: boolean;
}

export interface SearchParams {
  tripType: string;
  from: string;
  to: string;
  departureDate: string;
  travelers: string;
  class: string;
  fareType: string;
  travelerDetails?: {
    adults: number;
    children: number;
    infants: number;
    total: number;
  };
}

export interface DateWithPrice {
  dayName: string;
  monthName: string;
  day: number;
  price: number;
  dateStr: string;
  isSelected: boolean;
}
