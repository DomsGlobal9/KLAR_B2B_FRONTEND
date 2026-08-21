export interface FlightFilterSidebarProps {
  searchQuery: any;
  onFilterChange: (filteredFlights: any) => void;
  onLoadingChange?: (isLoading: boolean) => void;
  onError?: (error: string) => void;
  flightType?: 'oneway' | 'return' | 'multicity';
  availableAirlines?: { airline: string; airlineCode: string; flights: number }[];
  currentSortBy?: string;
  currentSortOrder?: 'asc' | 'desc';
}

export interface FilterState {
  primarySort: string;
  secondarySort: string;
  selectedStops: string[];
  minPrice: number;
  maxPrice: number;
  selectedArrivalTimes: string[];
  selectedAirlines: string[];
}
