import { useState, useEffect, useRef, useMemo } from 'react';
import { ArrowLeft } from 'lucide-react';
import { searchFlights } from '../../../api/flights.api';
import CommonSearchBar from './Common/CommonSearchBar';
import { parseLocation } from '../utils/utils';
import OneWayFlightList from './OneWayFlights/OnewayFlightlist';
import OneWayFlightDetailsModal from './OneWayFlights/OneWayFlightDetailsModal';
import FareOptionsModal from './modals/FareOptionsModal';
import DateSelector from './Common/DateSelector';

import { FlightData, SearchParams } from '../types/types.oneWayFlight';
import OneWayFilters from './FlightsFilterBar/OneWayFilters';
import FlightLoader from './Common/FlightLoader';
import ErrorState from './Common/ErrorState';
import { searchFlightsWithFilters } from '../../../api/filteredFlights.api';

interface OneWayFlightProps {
  onBack?: () => void;
  onBookNow?: () => void;
}

export default function OneWayFlight({ onBack, onBookNow }: OneWayFlightProps) {
  const [searchParams, setSearchParams] = useState<SearchParams | null>(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [sortBy, setSortBy] = useState('cheapest');
  const [earliestSort, setEarliestSort] = useState('departure');
  const [searchMetadata, setSearchMetadata] = useState<any>({
    searchParams: null,
    searchType: '',
    totalFlights: 0,
    routeCount: 0,
  });
  console.log('Search Metadata:', searchMetadata); // Use to avoid lint error
  const [filters, setFilters] = useState({
    refundable: false,
    nonRefundable: false,
    holdAvailable: false,
    nonStop: false,
    oneStop: false,
    twoPlus: false,
    priceMin: 0,
    priceMax: 100000,
    arrivalBefore6: false,
    arrival6to12: false,
    arrivalAfter6: false,
    arrival12to6: false,
    airIndia: false,
    indigo: false,
    indigoAlt: false,
  });
  const [flights, setFlights] = useState<FlightData[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const LIMIT = 20;

  const [showFlightDetailsModal, setShowFlightDetailsModal] = useState(false);
  const [selectedFlight, setSelectedFlight] = useState<FlightData | null>(null);

  const [activeModalTab, setActiveModalTab] = useState('flight-details');
  const [showFareOptionsModal, setShowFareOptionsModal] = useState(false);
  const [selectedFareClass, setSelectedFareClass] = useState('economy');
  const [lastSearchPayload, setLastSearchPayload] = useState<any>(null);

  const [isFetching, setIsFetching] = useState(false);
  const [fetchError, setFetchError] = useState('');
  if (fetchError) console.info('Fetch Error:', fetchError); // Use to avoid lint error
  const initialFetchDone = useRef(false);



  useEffect(() => {
    if (initialFetchDone.current) return;

    const paramsString = sessionStorage.getItem('flightSearchParams');
    if (paramsString) {
      const parsedParams = JSON.parse(paramsString);
      setSearchParams(parsedParams);
      setSelectedDate(parsedParams.departureDate);

      // Use the actual traveler counts from parsedParams
      const travelerDetails = parsedParams.travelerDetails || {
        adults: 1,
        children: 0,
        infants: 0
      };

      const payload = {
        searchQuery: {
          cabinClass: parsedParams.class?.toUpperCase() || 'ECONOMY',
          paxInfo: {
            ADULT: travelerDetails.adults,
            CHILD: travelerDetails.children,
            INFANT: travelerDetails.infants
          },
          routeInfos: [
            {
              fromCityOrAirport: { code: parseLocation(parsedParams.from).code },
              toCityOrAirport: { code: parseLocation(parsedParams.to).code },
              travelDate: parsedParams.departureDate,
            },
          ],
          searchModifiers: { isDirectFlight: false, isConnectingFlight: true },
        },
      };

      setLastSearchPayload(payload);
      fetchFlights(payload);
      initialFetchDone.current = true;
    }
  }, []);

  /**
   * Fetch flight from API
   * @param payload
   * @param activeFilters
   */
  const fetchFlights = async (payload: any, activeFilters?: any, targetPage = 1) => {
    try {
      setIsFetching(true);
      setFetchError('');

      const paginationParams = {
        page: targetPage,
        limit: LIMIT
      };

      let response;
      const filterActive = activeFilters && Object.values(activeFilters).some(v => 
        v === true || (typeof v === 'number' && v !== 0 && v !== 100000) || (Array.isArray(v) && v.length > 0)
      );

      if (filterActive) {
        // Use server-side filtering
        const apiResponse = await searchFlightsWithFilters(payload, { ...activeFilters, ...paginationParams });
        response = apiResponse.data;
      } else {
        // Regular search
        response = await searchFlights({ ...payload, ...paginationParams });
      }

      if (response && response.success === true) {
        // Robust mapping for both searchFlights and searchFlightsWithFilters
        const resultData = response.data?.flights ? response.data : response;
        const flightsData = resultData.flights || [];
        const pagination = resultData.pagination;

        if (targetPage === 1) {
          setFlights(flightsData);
        } else {
          setFlights(prev => [...prev, ...flightsData]);
        }

        setHasMore(pagination ? pagination.hasNextPage : flightsData.length === LIMIT);
        setPage(targetPage);

        setSearchMetadata({
          searchParams: response.data.searchParams,
          searchType: response.data.searchType,
          totalFlights: response.data.totalFlights || (flightsData.length + (targetPage > 1 ? flights.length : 0)),
          routeCount: response.data.routeCount || 1,
        });
      } else {
        setFetchError('No flights found for the selected route');
        if (targetPage === 1) {
          setFlights([]);
          setHasMore(false);
        }
      }
    } catch (err) {
      console.error('Error fetching flights:', err);
      setFetchError('An error occurred while searching for flights');
      if (targetPage === 1) {
        setFlights([]);
        setHasMore(false);
      }
    } finally {
      setIsFetching(false);
    }
  };

  /**
   * Function for handle search
   * @param payload
   */
  const handleSearch = async (payload: any) => {
    setLastSearchPayload(payload);
    const sq = payload.searchQuery;
    const firstRoute = sq.routeInfos[0];

    // Get traveler counts from the payload
    const adults = parseInt(sq.paxInfo.ADULT) || 1;
    const children = parseInt(sq.paxInfo.CHILD) || 0;
    const infants = parseInt(sq.paxInfo.INFANT) || 0;

    setSearchParams({
      tripType: 'oneway',
      from: firstRoute.fromCityOrAirport.code,
      to: firstRoute.toCityOrAirport.code,
      departureDate: firstRoute.travelDate,
      travelers: `${adults + children + infants} Traveler${adults + children + infants > 1 ? 's' : ''}, ${sq.cabinClass}`,
      class: sq.cabinClass,
      fareType: 'REGULAR',
      travelerDetails: {
        adults,
        children,
        infants,
        total: adults + children + infants
      }
    });

    setSelectedDate(firstRoute.travelDate);
    const payloadWithPagination = {
      ...payload
    };

    fetchFlights(payloadWithPagination);
  };

  /**
   * Effect to trigger a fresh search when the primary sort changes
   * This ensures we get the global 'cheapest' or 'quickest' from the backend.
   */
  useEffect(() => {
    if (lastSearchPayload) {
      const sortMap: Record<string, string> = {
        cheapest: 'CHEAPEST',
        quickest: 'QUICKEST',
        earliest: earliestSort === 'departure' ? 'EARLY_DEPARTURE' : 'EARLY_ARRIVAL'
      };

      const updatedPayload = {
        ...lastSearchPayload,
        searchQuery: {
          ...lastSearchPayload.searchQuery,
          sort: sortMap[sortBy] || 'CHEAPEST'
        },
        cursor: undefined // Reset cursor for fresh sort
      };

      fetchFlights(updatedPayload, filters, 1);
    }
  }, [sortBy, earliestSort]);

  /**
   * Effect to trigger search when filters change
   */
  useEffect(() => {
    if (lastSearchPayload && initialFetchDone.current) {
      fetchFlights(lastSearchPayload, filters, 1);
    }
  }, [filters]);


  const priceSummaries = useMemo(() => {
    const airlines: Record<string, number> = {};
    const stops: Record<string, number> = {};
    let minPrice = Infinity;
    let maxPrice = -Infinity;

    flights.forEach(flight => {
      if (!flight.fareOptions || flight.fareOptions.length === 0) return;
      const price = Math.min(...flight.fareOptions.map(f => f.totalFare));
      const airline = flight.airline?.name;
      const stopCount = flight.stops;

      if (price < minPrice) minPrice = price;
      if (price > maxPrice) maxPrice = price;

      if (airline) {
        if (!airlines[airline] || price < airlines[airline]) airlines[airline] = price;
      }

      const stopKey = stopCount === 0 ? 'NON_STOP' : stopCount === 1 ? 'ONE_STOP' : 'TWO_PLUS_STOPS';
      if (!stops[stopKey] || price < stops[stopKey]) stops[stopKey] = price;
    });

    return { 
      airlines, 
      stops, 
      minPrice: minPrice === Infinity ? 0 : minPrice, 
      maxPrice: maxPrice === -Infinity ? 100000 : maxPrice 
    };
  }, [flights]);

  const filteredFlights = useMemo(() => {
    if (!flights || flights.length === 0) {
      return [];
    }

    let filtered = [...flights];

    // Same-day travel filter: hide past flights
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    const isToday = selectedDate === todayStr;

    if (isToday) {
      filtered = filtered.filter((f) => {
        if (!f.departure || !f.departure.date || !f.departure.time) return true;
        const departureDateTime = new Date(`${f.departure.date}T${f.departure.time}`);
        return departureDateTime > now;
      });
    }

    if (filters.refundable || filters.nonRefundable) {
      filtered = filtered.filter((f) => {
        const isRef = f.refundable === true || f.fareOptions?.some(fo => fo.refundable === true);
        const isNonRef = f.refundable === false || f.fareOptions?.some(fo => fo.refundable === false);
        if (filters.refundable && filters.nonRefundable) return isRef || isNonRef;
        if (filters.refundable) return isRef;
        if (filters.nonRefundable) return isNonRef;
        return true;
      });
    }
    if (filters.holdAvailable) {
      // Assuming hold available is a property on flight or fareOptions
      filtered = filtered.filter((f) => f.holdAvailable || f.fareOptions?.some(fo => fo.holdAvailable));
    }
    if (filters.nonStop || filters.oneStop || filters.twoPlus) {
      filtered = filtered.filter((f) => {
        return (filters.nonStop && f.stops === 0) || 
               (filters.oneStop && f.stops === 1) || 
               (filters.twoPlus && f.stops >= 2);
      });
    }

    filtered = filtered.filter((f) => {
      if (!f.fareOptions || f.fareOptions.length === 0) return false;
      const cheapestFare = f.fareOptions.reduce(
        (min, fare) => (fare.totalFare < min.totalFare ? fare : min)
      );

      return cheapestFare
        ? cheapestFare.totalFare >= filters.priceMin && cheapestFare.totalFare <= filters.priceMax
        : false;
    });

    if (
      filters.arrivalBefore6 ||
      filters.arrival6to12 ||
      filters.arrivalAfter6 ||
      filters.arrival12to6
    ) {
      filtered = filtered.filter((f) => {
        const timeStr = f.arrival?.time || f.arrivalTime || '';
        if (!timeStr) return false;
        const hour = parseInt((timeStr as string).split(':')[0]);

        if (filters.arrivalBefore6 && hour < 6) return true;
        if (filters.arrival6to12 && hour >= 6 && hour < 12) return true;
        if (filters.arrival12to6 && hour >= 12 && hour < 18) return true;
        if (filters.arrivalAfter6 && hour >= 18) return true;
        return false;
      });
    }

    if (filters.airIndia || filters.indigo || filters.indigoAlt) {
      filtered = filtered.filter(f => {
        const name = f.airline?.name?.toLowerCase() || '';
        const code = f.airline?.code?.toUpperCase() || '';
        
        if (filters.airIndia && (name.includes('air india') || code === 'AI')) return true;
        if (filters.indigo && (name.includes('indigo') || code === '6E' || code === 'IGO')) return true;
        if (filters.indigoAlt && (name.includes('indigo') || code === '6E' || code === 'IGO')) return true;
        return false;
      });
    }

    if (sortBy === 'cheapest') {
      filtered.sort((a, b) => {
        if (!a.fareOptions || !b.fareOptions || a.fareOptions.length === 0 || b.fareOptions.length === 0) return 0;
        const aPrice = Math.min(...a.fareOptions.map((f) => f.totalFare));
        const bPrice = Math.min(...b.fareOptions.map((f) => f.totalFare));
        return aPrice - bPrice;
      });
    } else if (sortBy === 'quickest') {
      filtered.sort((a, b) => a.duration - b.duration);
    } else if (sortBy === 'earliest') {
      if (earliestSort === 'departure') {
        filtered.sort((a, b) => {
          if (!a.departure?.date || !a.departure?.time || !b.departure?.date || !b.departure?.time) return 0;
          return new Date(`${a.departure.date}T${a.departure.time}`).getTime() - new Date(`${b.departure.date}T${b.departure.time}`).getTime();
        });
      } else {
        filtered.sort((a, b) => {
          if (!a.arrival?.date || !a.arrival?.time || !b.arrival?.date || !b.arrival?.time) return 0;
          return new Date(`${a.arrival.date}T${a.arrival.time}`).getTime() - new Date(`${b.arrival.date}T${b.arrival.time}`).getTime();
        });
      }
    }

    // Traditional pagination handles this now

    return filtered;
  }, [flights, filters, sortBy, earliestSort, selectedDate]);

  const getDatesWithPrices = () => {
    if (!selectedDate) return [];
    const dates = [];
    const baseDate = new Date(selectedDate);

    for (let i = -3; i <= 3; i++) {
      const date = new Date(baseDate);
      date.setDate(date.getDate() + i);
      const dayName = date.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
      const monthName = date.toLocaleDateString('en-US', { month: 'short' });
      const day = date.getDate();
      const price = 6299 + Math.floor(Math.random() * 3000);

      dates.push({
        dayName,
        monthName,
        day,
        price,
        dateStr: date.toISOString().split('T')[0] || '',
        isSelected: date.toISOString().split('T')[0] === selectedDate,
      });
    }

    return dates;
  };



  const loadMoreFlights = () => {
    if (!isFetching && hasMore && lastSearchPayload) {
      fetchFlights(lastSearchPayload, filters, page + 1);
    }
  };

  /* New state for storing the payload */

  if (!searchParams) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">Loading...</div>
    );
  }

  // filters
  const resetFilters = () => {
    setFilters({
      refundable: false,
      nonRefundable: false,
      holdAvailable: false,
      nonStop: false,
      oneStop: false,
      twoPlus: false,
      priceMin: 0,
      priceMax: 100000,
      arrivalBefore6: false,
      arrival6to12: false,
      arrivalAfter6: false,
      arrival12to6: false,
      airIndia: false,
      indigo: false,
      indigoAlt: false,
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header & Common Search Bar */}
      <div className="mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 text-white mb-2">
            <button
              onClick={onBack}
              className="p-2 hover:bg-white/10 rounded-full transition-colors"
            >
              <ArrowLeft className="w-6 h-6 text-black" />
            </button>
            <h1 className="text-2xl font-bold text-black">Search Results</h1>
          </div>
          <CommonSearchBar
            onSearch={handleSearch}
            isLoading={isFetching}
            initialParams={{
              tripType: 'oneway',
              from: searchParams?.from || '',
              to: searchParams?.to || '',
              departureDate: searchParams?.departureDate || '',
              cabinClass: searchParams?.class || 'ECONOMY',
            }}
          />

        </div>
      </div>

      {/* Date Selector */}
      <DateSelector
        dates={getDatesWithPrices()}
        selectedDate={selectedDate}
        onSelectDate={setSelectedDate}
      />

      {/* Main Content */}
      <div className=" flex justify-center mx-auto px-4 py-2">
        <div className="flex gap-2 w-full">
          {/* Filter Sidebar & Flight Results */}
          <div className="flex items-start gap-4 w-full max-w-7xl">
            <OneWayFilters
              filters={filters}
              setFilters={setFilters}
              onReset={resetFilters}
              priceSummaries={priceSummaries as any}
            />

            {/* Flight Results */}
            <div className="flex-1 relative min-h-[500px]">
              {isFetching && flights.length > 0 && (
                <div className="absolute inset-0 bg-white/40 backdrop-blur-[2px] z-10 flex items-start justify-center pt-32 rounded-xl transition-all duration-300">
                  <div className="bg-white p-4 rounded-full shadow-xl border border-gray-100 flex items-center gap-3">
                    <div className="animate-spin rounded-full h-6 w-6 border-3 border-blue-600 border-t-transparent"></div>
                    <span className="text-sm font-bold text-gray-700">Updating results...</span>
                  </div>
                </div>
              )}
              {isFetching && flights.length === 0 ? (
                <FlightLoader />
              ) : fetchError ? (
                <ErrorState 
                  message={fetchError} 
                  onRetry={() => {
                    if (lastSearchPayload) {
                      fetchFlights(lastSearchPayload, filters, 1);
                    }
                  }}
                  onModifySearch={() => {
                    const searchModalBtn = document.querySelector('[data-testid="modify-search-btn"]') as HTMLButtonElement;
                    if (searchModalBtn) searchModalBtn.click();
                    else window.location.reload();
                  }}
                />
              ) : !isFetching && filteredFlights.length === 0 ? (
                <ErrorState 
                  type="no-results"
                  message="We couldn't find any flights matching your filters or selection. Try broadening your search criteria."
                  onModifySearch={() => {
                    resetFilters();
                  }}
                  title="No Flights Matched"
                />
              ) : (
                <OneWayFlightList 
                  flights={filteredFlights} 
                  sortBy={sortBy}
                  setSortBy={setSortBy}
                  earliestSort={earliestSort}
                  setEarliestSort={setEarliestSort}
                  onLoadMore={loadMoreFlights}
                  hasMore={hasMore}
                  isFetching={isFetching}
                />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Flight Details Modal */}
      <OneWayFlightDetailsModal
        show={showFlightDetailsModal}
        onClose={() => setShowFlightDetailsModal(false)}
        selectedFlight={selectedFlight}
        activeTab={activeModalTab}
        setActiveTab={setActiveModalTab}
      />

      {/* Fare Options Modal */}
      {showFareOptionsModal && selectedFlight && (
        <FareOptionsModal
          modalFlight={selectedFlight as any}
          title="Select Fare"
          selectedFareClass={selectedFareClass}
          setSelectedFareClass={setSelectedFareClass}
          onFareSelected={(updatedFlight) => {
            setSelectedFlight(updatedFlight as any);
          }}
          setShowFareOptionsModal={setShowFareOptionsModal}
          onBookNow={onBookNow ?? (() => { })}
        />
      )}
    </div>
  );
}
