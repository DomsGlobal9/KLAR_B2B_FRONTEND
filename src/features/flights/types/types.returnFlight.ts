export interface Flight {
  id: string;
  searchId: string;
  airline: string;
  flightNumber: string;
  totalPriceList?: any[];
  departure: {
    airport: string;
    time: string;
    date: string;
  };
  arrival: {
    airport: string;
    time: string;
    date: string;
  };
  duration: string;
  price: number;
  class: string;
  refundable: boolean;
  baggage: string;
  stops: string;
}

export interface ReturnFlightProps {
  searchParams: {
    from: string;
    to: string;
    departure: string;
    departureDate?: string;
    returnDate?: string;
    travelers: string;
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