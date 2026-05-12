import { useState, useEffect, useRef } from 'react';
import { ArrowLeft } from 'lucide-react';

import CommonSearchBar from './Common/CommonSearchBar';
import OneWayFlightList from './OneWayFlights/OnewayFlightlist';
import OneWayFlightDetailsModal from './OneWayFlights/OneWayFlightDetailsModal';
import FareOptionsModal from './modals/FareOptionsModal';
import DateSelector from './Common/DateSelector';
import { FlightData, SearchParams } from '../types/types.oneWayFlight';
import { useToast } from '../components/useToast';
import ToastContainer from '../components/ToastContainer';
import FlightFilterSidebar from './Common/filterSidebar';
import { buildFlightSearchPayload } from '../utils/flightPayloadBuilder';
import { searchOneWayFlights } from '@/api/flightService.api';
import SessionStorageService from '../utils/sessionStorage.service';

interface OneWayFlightProps {
  onBack?: () => void;
  onBookNow?: () => void;
}

export default function OneWayFlight({ onBack, onBookNow }: OneWayFlightProps) {
  const [searchParams, setSearchParams] = useState<SearchParams | null>(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [sortBy, setSortBy] = useState('cheapest');
  const [earliestSort, setEarliestSort] = useState('departure');
  const [searchMetadata, setSearchMetadata] = useState({
    searchParams: null,
    searchType: '',
    totalFlights: 0,
    routeCount: 0,
  });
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
  const [filteredFlights, setFilteredFlights] = useState<FlightData[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const [showFlightDetailsModal, setShowFlightDetailsModal] = useState(false);
  const [selectedFlight, setSelectedFlight] = useState<FlightData | null>(null);

  const [activeModalTab, setActiveModalTab] = useState('flight-details');
  const [showFareOptionsModal, setShowFareOptionsModal] = useState(false);
  const [selectedFareClass, setSelectedFareClass] = useState('economy');
  const [lastSearchPayload, setLastSearchPayload] = useState<any>(null);

  const [isFetching, setIsFetching] = useState(false);
  const [fetchError, setFetchError] = useState('');
  const initialFetchDone = useRef(false);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [totalCount, setTotalCount] = useState(0);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const { toasts, removeToast, error, warning } = useToast();

  // State for filter sidebar
  const [isFilterLoading, setIsFilterLoading] = useState(false);
  const [isFilterApplied, setIsFilterApplied] = useState(false);

  useEffect(() => {
    if (initialFetchDone.current) return;

    const paramsString = sessionStorage.getItem('flightSearchParams');
    if (paramsString) {
      const parsedParams = JSON.parse(paramsString);
      setSearchParams(parsedParams);
      setSelectedDate(parsedParams.departureDate);

      const payload = buildFlightSearchPayload(parsedParams);


      setLastSearchPayload(payload);
      fetchFlights(payload, false, null);
      initialFetchDone.current = true;
    }
  }, []);

  // Commented out filter toast notification
  // useEffect(() => {
  //   if (flights.length > 0 && filteredFlights.length === 0 && !isFetching && !isFilterLoading) {
  //     warning(
  //       'No flights match your current filters. Try adjusting your search criteria.',
  //       'No Matching Flights'
  //     );
  //   }
  // }, [filteredFlights.length, flights.length, isFetching, isFilterLoading]);

  /**
   * Fetch flight from API
   * @param payload
   */
  const fetchFlights = async (payload: any, isLoadMore = false, cursor?: string | null) => {
    try {
      if (isLoadMore) {
        setIsLoadingMore(true);
      } else {
        setIsFetching(true);
        setFlights([]);
        setFilteredFlights([]);
        setNextCursor(null);
        setHasMore(true);
        setIsFilterApplied(false);
      }

      setFetchError('');

      // Prepare request payload with cursor-based pagination
      let requestPayload: any = { ...payload };

      if (cursor) {
        requestPayload.cursor = cursor;
      }

      if (!isLoadMore && itemsPerPage) {
        requestPayload.limit = itemsPerPage;
      }

      if (sortBy) {
        const getSortByField = (sort: string): string => {
          switch (sort) {
            case 'cheapest':
              return 'price';
            case 'quickest':
              return 'duration';
            case 'earliest':
              return 'departureTime';
            default:
              return 'price';
          }
        };
        requestPayload.sortBy = getSortByField(sortBy);
        requestPayload.sortOrder = sortOrder;
      }

      SessionStorageService.set('onewaysearchpayload', requestPayload);

      const response = await searchOneWayFlights(requestPayload);

      // Store sessionId correctly
      if (response.data?.sessionId) {
        sessionStorage.setItem('onewayFlightSessionId', response.data.sessionId);
        console.log('Stored sessionId from response.data:', response.data.sessionId);
      } else if (response.sessionId) {
        sessionStorage.setItem('onewayFlightSessionId', response.sessionId);
        console.log('Stored sessionId from response:', response.sessionId);
      } else {
        console.warn('No sessionId found in response:', response);
      }

      // Also store the sessionId from the API response if it's in a different location
      if (response.data?.sessionId) {
        sessionStorage.setItem('onewayFlightSessionId', response.data.sessionId);
      }

      if (response.success === true) {
        const flightsData = response.data.flights || [];
        const newCursor = response.data.nextCursor || null;
        const hasMoreData = response.data.hasMore || false;

        if (flightsData.length === 0) {
          // No flights found
          error(
            'No flights available for this route. Please try different dates or destinations or class.',
            'Flights Not Available'
          );
        }

        if (isLoadMore) {
          // Append new flights to existing list
          setFlights(prev => [...prev, ...flightsData]);
          setFilteredFlights(prev => [...prev, ...flightsData]);
        } else {
          // Replace flights for new search
          setFlights(flightsData);
          setFilteredFlights(flightsData);
        }

        setNextCursor(newCursor);
        setHasMore(hasMoreData);
        setTotalCount(response.data.totalCount || flightsData.length);

        setSearchMetadata({
          searchParams: response.data.searchParams,
          searchType: response.data.searchType,
          totalFlights: response.data.totalCount || flightsData.length,
          routeCount: response.data.routeCount || 1,
        });
      } else {
        // API returned success = false
        const errorMessage = response.message || 'No flights found for the selected route. Please try different search criteria.';
        error(
          errorMessage,
          'Flight Search Failed'
        );
        setFetchError(errorMessage);
        setFlights([]);
        setFilteredFlights([]);
        setHasMore(false);
      }
    } catch (err: any) {
      console.error('Error fetching flights:', err);

      // Handle different types of errors
      if (err.code === 'NETWORK_ERROR') {
        error(
          'Network error occurred. Please check your internet connection and try again.',
          'Connection Error'
        );
      } else if (err.response?.status === 404) {
        error(
          'Flight service is temporarily unavailable. Please try again later.',
          'Service Unavailable'
        );
      } else if (err.response?.status === 500) {
        error(
          'Server error occurred. Our team has been notified. Please try again later.',
          'Server Error'
        );
      } else if (err.response?.status === 429) {
        error(
          'Too many requests. Please wait a moment before trying again.',
          'Rate Limit Exceeded'
        );
      } else {
        error(
          err.message || 'An error occurred while searching for flights. Please try again.',
          'Error'
        );
      }

      setFetchError('An error occurred while searching for flights');
      setFlights([]);
      setFilteredFlights([]);
      setHasMore(false);
    } finally {
      setIsFetching(false);
      setIsLoadingMore(false);
    }
  };

  /**
   * Function for handle search
   * @param payload
   */
  const handleSearch = async (payload: any) => {
    // Validate search parameters
    if (!payload.searchQuery.routeInfos[0].fromCityOrAirport.code) {
      error('Please select a departure city', 'Validation Error');
      return;
    }

    if (!payload.searchQuery.routeInfos[0].toCityOrAirport.code) {
      error('Please select an arrival city', 'Validation Error');
      return;
    }

    if (!payload.searchQuery.routeInfos[0].travelDate) {
      error('Please select a travel date', 'Validation Error');
      return;
    }

    // Transform the incoming payload to match new API format
    const transformedPayload = {
      cabinClass: payload.searchQuery.cabinClass || 'ECONOMY',
      paxInfo: {
        ADULT: parseInt(payload.searchQuery.paxInfo.ADULT),
        CHILD: parseInt(payload.searchQuery.paxInfo.CHILD),
        INFANT: parseInt(payload.searchQuery.paxInfo.INFANT)
      },
      routeInfos: payload.searchQuery.routeInfos,
      searchModifiers: {
        isDirectFlight: payload.searchQuery.searchModifiers.isDirectFlight,
        isConnectingFlight: payload.searchQuery.searchModifiers.isConnectingFlight,
        pft: ''
      }
    };

    setLastSearchPayload(transformedPayload);
    const sq = transformedPayload;
    const firstRoute = sq.routeInfos[0];

    // Reset pagination for new search
    setCurrentPage(1);
    setNextCursor(null);
    setHasMore(true);
    setIsFilterApplied(false);

    // Get traveler counts from the payload
    const adults = sq.paxInfo.ADULT || 1;
    const children = sq.paxInfo.CHILD || 0;
    const infants = sq.paxInfo.INFANT || 0;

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
    await fetchFlights(transformedPayload, false, null);
  };

  // Commented out filter and sort logic
  // useEffect(() => {
  //   if (flights.length > 0 && !isFilterApplied) {
  //     applyFiltersAndSort();
  //   }
  // }, [sortBy, earliestSort, filters, flights, isFilterApplied]);

  // Commented out the entire applyFiltersAndSort function
  // const applyFiltersAndSort = () => {
  //   if (!flights || flights.length === 0) {
  //     setFilteredFlights([]);
  //     return;
  //   }
  //
  //   let filtered = [...flights];
  //
  //   if (filters.refundable) {
  //     filtered = filtered.filter((f) => f.refundable);
  //   }
  //   if (filters.nonRefundable) {
  //     filtered = filtered.filter((f) => !f.refundable);
  //   }
  //   if (filters.nonStop) {
  //     filtered = filtered.filter((f) => f.stops === 0);
  //   }
  //   if (filters.oneStop) {
  //     filtered = filtered.filter((f) => f.stops === 1);
  //   }
  //   if (filters.twoPlus) {
  //     filtered = filtered.filter((f) => f.stops >= 2);
  //   }
  //
  //   filtered = filtered.filter((f) => {
  //     const cheapestFare = f.fareOptions?.reduce(
  //       (min, fare) => (fare.totalFare < min.totalFare ? fare : min),
  //       f.fareOptions[0],
  //     );
  //
  //     return cheapestFare
  //       ? cheapestFare.totalFare >= filters.priceMin && cheapestFare.totalFare <= filters.priceMax
  //       : false;
  //   });
  //
  //   if (
  //     filters.arrivalBefore6 ||
  //     filters.arrival6to12 ||
  //     filters.arrivalAfter6 ||
  //     filters.arrival12to6
  //   ) {
  //     filtered = filtered.filter((f) => {
  //       if (!f.arrival?.date || !f.arrival?.time) return false;
  //
  //       const arrivalDateTime = `${f.arrival.date}T${f.arrival.time}`;
  //       const arrivalHour = new Date(arrivalDateTime).getHours();
  //
  //       if (filters.arrivalBefore6 && arrivalHour < 6) return true;
  //       if (filters.arrival6to12 && arrivalHour >= 6 && arrivalHour < 12) return true;
  //       if (filters.arrival12to6 && arrivalHour >= 12 && arrivalHour < 18) return true;
  //       if (filters.arrivalAfter6 && arrivalHour >= 18) return true;
  //       return false;
  //     });
  //   }
  //
  //   if (sortBy === 'cheapest') {
  //     filtered.sort((a, b) => {
  //       if (
  //         !a.fareOptions ||
  //         !b.fareOptions ||
  //         a.fareOptions.length === 0 ||
  //         b.fareOptions.length === 0
  //       ) {
  //         return 0;
  //       }
  //       const aPrice = Math.min(...a.fareOptions.map((f) => f.totalFare));
  //       const bPrice = Math.min(...b.fareOptions.map((f) => f.totalFare));
  //       return aPrice - bPrice;
  //     });
  //   } else if (sortBy === 'quickest') {
  //     filtered.sort((a, b) => {
  //       const parseDuration = (duration: string): number => {
  //         if (!duration) return 0;
  //
  //         const hours = duration.match(/(\d+)h/);
  //         const minutes = duration.match(/(\d+)m/);
  //
  //         let totalMinutes = 0;
  //         if (hours) totalMinutes += parseInt(hours[1]) * 60;
  //         if (minutes) totalMinutes += parseInt(minutes[1]);
  //
  //         if (totalMinutes === 0 && !isNaN(parseInt(duration))) {
  //           totalMinutes = parseInt(duration);
  //         }
  //
  //         return totalMinutes;
  //       };
  //
  //       const aDuration = parseDuration(a.duration);
  //       const bDuration = parseDuration(b.duration);
  //       return aDuration - bDuration;
  //     });
  //   } else if (sortBy === 'earliest') {
  //     if (earliestSort === 'departure') {
  //       filtered.sort((a, b) => {
  //         if (
  //           !a.departure?.date ||
  //           !a.departure?.time ||
  //           !b.departure?.date ||
  //           !b.departure?.time
  //         ) {
  //           return 0;
  //         }
  //         const aDateTime = `${a.departure.date}T${a.departure.time}`;
  //         const bDateTime = `${b.departure.date}T${b.departure.time}`;
  //         return new Date(aDateTime).getTime() - new Date(bDateTime).getTime();
  //       });
  //     } else {
  //       filtered.sort((a, b) => {
  //         if (!a.arrival?.date || !a.arrival?.time || !b.arrival?.date || !b.arrival?.time) {
  //           return 0;
  //         }
  //         const aDateTime = `${a.arrival.date}T${a.arrival.time}`;
  //         const bDateTime = `${b.arrival.date}T${b.arrival.time}`;
  //         return new Date(aDateTime).getTime() - new Date(bDateTime).getTime();
  //       });
  //     }
  //   }
  //
  //   setFilteredFlights(filtered);
  //   setCurrentPage(1);
  // };

  // Handler for filter sidebar - simplified to just show flights without filtering
  const handleFilteredFlights = (filteredFlightsData: FlightData[]) => {
    // Just display the flights without any filtering logic
    setFlights(filteredFlightsData);
    setFilteredFlights(filteredFlightsData);
    setCurrentPage(1);
    setNextCursor(null);
    setHasMore(false);
    setIsFilterApplied(true);

    // Removed the toast notifications
  };

  const loadMoreFlights = async () => {
    if (!hasMore || isLoadingMore || !nextCursor) {
      if (!hasMore) {
        warning('No more flights to load', 'End of Results');
      }
      return;
    }

    if (lastSearchPayload && !isFilterApplied) {
      try {
        const loadMorePayload = {
          ...lastSearchPayload,
          cursor: nextCursor,
          limit: itemsPerPage,
          sortBy: getSortByFieldForLoadMore(sortBy),
          sortOrder: sortOrder
        };
        await fetchFlights(loadMorePayload, true, nextCursor);
        setCurrentPage(prev => prev + 1);
      } catch (err) {
        error('Failed to load more flights. Please try again.', 'Loading Failed');
      }
    }
  };

  const getSortByFieldForLoadMore = (sort: string): string => {
    switch (sort) {
      case 'cheapest':
        return 'price';
      case 'quickest':
        return 'duration';
      case 'earliest':
        return 'departureTime';
      default:
        return 'price';
    }
  };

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
      const dateStr = date.toISOString().split('T')[0];

      dates.push({
        dayName,
        monthName,
        day,
        price,
        dateStr,
        isSelected: dateStr === selectedDate,
      });
    }

    return dates;
  };

  // Calculate total pages based on metadata from API
  const totalPages = Math.ceil((searchMetadata.totalFlights || 0) / itemsPerPage);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);

      if (searchParams && lastSearchPayload) {
        const payload = {
          ...lastSearchPayload,
          page: newPage,
          limit: itemsPerPage,
        };
        scrollToTop();
      }
    }
  };

  if (!searchParams) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">Loading...</div>
    );
  }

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
              cabinClass: searchParams?.class || '',
              paxInfo: {  // Add this
                ADULT: searchParams?.travelerDetails?.adults ||
                  JSON.parse(sessionStorage.getItem('flightSearchParams') || '{}')?.travelerDetails?.adults || 1,
                CHILD: searchParams?.travelerDetails?.children ||
                  JSON.parse(sessionStorage.getItem('flightSearchParams') || '{}')?.travelerDetails?.children || 0,
                INFANT: searchParams?.travelerDetails?.infants ||
                  JSON.parse(sessionStorage.getItem('flightSearchParams') || '{}')?.travelerDetails?.infants || 0,
              },
            }}
          />
        </div>
      </div>

      {/* Date Selector */}
      {/* <DateSelector
        dates={getDatesWithPrices()}
        selectedDate={selectedDate}
        onSelectDate={setSelectedDate}
      /> */}

      {/* Main Content - Fixed scrolling issue */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex gap-6 items-start">

          {/* Left Sidebar - Filters - Sticky and independent scroll */}
          {/* Only show filter sidebar when search has been performed */}
          {lastSearchPayload && (
            <div className="w-80 flex-shrink-0 sticky top-24 max-h-[calc(100vh-6rem)] overflow-y-auto scrollbar-hide">
              <FlightFilterSidebar
                searchQuery={lastSearchPayload}
                onFilterChange={handleFilteredFlights}
                onLoadingChange={setIsFilterLoading}
                onError={(errorMsg) => error(errorMsg, 'Filter Error')}
                flightType="oneway"
              />
            </div>
          )}

          {/* Flight Results - Independent scroll area */}
          <div className={`${lastSearchPayload ? 'flex-1' : 'w-full'} min-w-0`}>
            {(isFetching || isFilterLoading) ? (
              <div className="flex justify-center items-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              </div>
            ) : (
              <>
                <OneWayFlightList flights={filteredFlights} />

                {/* Load More Button for Cursor-based Pagination */}
                {!isFetching && !isFilterApplied && filteredFlights.length > 0 && (
                  <div className="flex flex-col items-center gap-4 mt-8">
                    {hasMore && (
                      <button
                        onClick={loadMoreFlights}
                        disabled={isLoadingMore}
                        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isLoadingMore ? (
                          <div className="flex items-center gap-2">
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                            <span>Loading more...</span>
                          </div>
                        ) : (
                          'Load More'
                        )}
                      </button>
                    )}

                    {!hasMore && filteredFlights.length > 0 && (
                      <p className="text-gray-500 text-sm">No more flights to load</p>
                    )}
                  </div>
                )}
              </>
            )}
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

      {/* Toast Container */}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
}