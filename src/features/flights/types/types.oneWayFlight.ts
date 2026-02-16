export interface FlightData {
    id: string;
    airline: string;
    airlineCode?: string;
    flightNumber: string;
    from: string;
    to: string;
    departureTime: string;
    arrivalTime: string;
    departureDate: string;
    arrivalDate: string;
    duration: string;
    durationMinutes?: number;
    stops: number;
    stopsDisplay?: string;
    viaCity?: string;
    price: number;
    class: string;
    refundable: boolean;
    baggage: string;
    searchId?: string;
    flightId?: string;
    totalPriceList?: any[];
    displayDate?: string;
    departureDisplayDate?: string;
    arrivalDisplayDate?: string;
    fareOptionsCount?: number;
    fareOptions?: {
        id: string;
        totalFare: number;
        fareIdentifier?: string;
        cabinClass?: string;
        refundable?: boolean;
        baggage?: any;
        [key: string]: any; // Allow other properties
    }[];
    departure?: {
        airport: string;
        time: string;
        date: string;
        terminal?: string;
        city?: string;
    };
    arrival?: {
        airport: string;
        time: string;
        date: string;
        terminal?: string;
        city?: string;
    };
}

export interface SearchParams {
    tripType: string;
    from: string;
    to: string;
    departureDate: string;
    travelers: number;
    class: string;
    fareType: string;
}
