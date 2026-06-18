// OneWayFlight.tsx - Updated version

import { useState, useEffect, useRef } from 'react';
import { Home, ChevronRight, Plane } from 'lucide-react';

import CommonSearchBar from './Common/CommonSearchBar';
import OneWayFlightList from './OneWayFlights/OnewayFlightlist';
import OneWayFlightDetailsModal from './OneWayFlights/OneWayFlightDetailsModal';
import FareOptionsModal from './modals/FareOptionsModal';
import { FlightData, SearchParams } from '../types/types.oneWayFlight';
import { useToast } from '../components/useToast';
import ToastContainer from '../components/ToastContainer';
import FlightFilterSidebar from './Common/filterSidebar';
import { buildFlightSearchPayload } from '../utils/flightPayloadBuilder';
import { searchOneWayFlights } from '@/api/flightService.api';
import SessionStorageService from '../utils/sessionStorage.service';

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "../../../../@/components/ui/breadcrumb";
import FareRulesPage from '../../flights/components/OneWayFlights/FareRuleDetails';

interface OneWayFlightProps {
  onBack?: () => void;
  onBookNow?: () => void;
}

export default function OneWayFlight({ onBack, onBookNow }: OneWayFlightProps) {
  const [searchParams, setSearchParams] = useState<SearchParams | null>(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [sortBy, setSortBy] = useState('cheapest');
  const [searchMetadata, setSearchMetadata] = useState({
    searchParams: null,
    searchType: '',
    totalFlights: 0,
    routeCount: 0,
    airlineStats: []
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

  const [showFareRulesPopup, setShowFareRulesPopup] = useState(false);
  const [fareRulesData, setFareRulesData] = useState<any>(null);


  const [isFilterLoading, setIsFilterLoading] = useState(false);
  const [isFilterApplied, setIsFilterApplied] = useState(false);

  // Ref for the main content container to handle scrolling
  const mainContentRef = useRef<HTMLDivElement>(null);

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
          airlineStats: response.data.airlineStats || []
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

    // Scroll to top of results when searching
    if (mainContentRef.current) {
      mainContentRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    await fetchFlights(transformedPayload, false, null);
  };

  const handleFilteredFlights = (filteredFlightsData: any) => {
    console.log('Filtered flights data received:', filteredFlightsData);

    let flightsData = [];

    if (filteredFlightsData?.data?.flights && Array.isArray(filteredFlightsData.data.flights)) {
      flightsData = filteredFlightsData.data.flights;
    } else if (filteredFlightsData?.flights && Array.isArray(filteredFlightsData.flights)) {
      flightsData = filteredFlightsData.flights;
    } else if (Array.isArray(filteredFlightsData)) {
      flightsData = filteredFlightsData;
    } else if (filteredFlightsData?.onwardFlights) {
      flightsData = filteredFlightsData.onwardFlights;
    } else if (filteredFlightsData?.data?.flights?.onward) {
      flightsData = filteredFlightsData.data.flights.onward;
    } else if (filteredFlightsData?.flights?.onward) {
      flightsData = filteredFlightsData.flights.onward;
    }

    setFlights(flightsData);
    setFilteredFlights(flightsData);
    setCurrentPage(1);
    setNextCursor(null);
    setHasMore(false);
    setIsFilterApplied(true);

    // Scroll to top when filters are applied
    if (mainContentRef.current) {
      mainContentRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    if (flightsData.length === 0) {
      warning('No flights match your selected filters. Please try different criteria.', 'No Results');
    }
  };

  const handleViewFareRules = (flight: FlightData, fare: any) => {
    // Prepare data for FareRulesPage
    const fareData = {
      fareRuleData: fare?.fareRuleData || flight?.fareRuleData || {
        fareRule: {
          'ROUTE1': {
            tfr: {
              CANCELLATION: [{ st: '0', et: '24', amount: 500, additionalFee: 0, policyInfo: 'Cancel up to 24 hours before departure' }],
              DATECHANGE: [{ st: '0', et: '48', amount: 300, additionalFee: 0, policyInfo: 'Change date up to 48 hours before departure' }],
              NO_SHOW: [{ policyInfo: 'No show penalty applies - 100% of fare' }],
              SEAT_CHARGEABLE: [{ policyInfo: 'Seat selection available for a fee' }]
            }
          }
        }
      },
      flightDetails: {
        flightNumber: flight?.flightNumber || 'N/A',
        airline: flight?.airline || 'N/A',
        origin: flight?.origin || searchParams?.from || 'N/A',
        destination: flight?.destination || searchParams?.to || 'N/A',
        departureTime: flight?.departureTime || 'N/A',
        arrivalTime: flight?.arrivalTime || 'N/A'
      },
      selectedFare: fare || {
        FareIdentifierType: 'Economy',
        FareDetails: {
          AdultFare: {
            RefundableType: 1,
            CabinClass: 'Economy',
            BaggageInfo: {
              ClassCode: '15 KG',
              CheckInBaggage: '25 KG'
            }
          }
        },
        priceSummary: {
          AdultFare: {
            total: flight?.price || 5000,
            baseFare: flight?.basePrice || 4500,
            tax: flight?.tax || 500
          }
        }
      },
      fareId: fare?.id || flight?.id || 'FARE-123'
    };

    setFareRulesData(fareData);
    setShowFareRulesPopup(true);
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
    <div className="min-h-screen bg-gray-50 pt-5">
      {/* Header & Common Search Bar */}
      <div className="mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <CommonSearchBar
            onSearch={handleSearch}
            isLoading={isFetching}
            initialParams={{
              tripType: 'oneway',
              from: searchParams?.from || '',
              to: searchParams?.to || '',
              departureDate: searchParams?.departureDate || '',
              cabinClass: searchParams?.class || '',
              paxInfo: {
                ADULT: searchParams?.travelerDetails?.adults ||
                  JSON.parse(sessionStorage.getItem('flightSearchParams') || '{}')?.travelerDetails?.adults || 1,
                CHILD: searchParams?.travelerDetails?.children ||
                  JSON.parse(sessionStorage.getItem('flightSearchParams') || '{}')?.travelerDetails?.children || 0,
                INFANT: searchParams?.travelerDetails?.infants ||
                  JSON.parse(sessionStorage.getItem('flightSearchParams') || '{}')?.travelerDetails?.infants || 0,
              },
            }}
          />

          {/* Breadcrumbs under search box */}
          <div className="mt-3">
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink href="/">
                    <Home className="h-4 w-4" />
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator>
                  <ChevronRight className="h-4 w-4" />
                </BreadcrumbSeparator>
                <BreadcrumbItem>
                  <BreadcrumbPage className="flex items-center gap-1">
                    <Plane className="h-4 w-4" />
                    Oneway Flight
                  </BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
        </div>
      </div>

      {/* Main Content - Side by Side Layout */}
      <div
        ref={mainContentRef}
        className="max-w-7xl mx-auto px-4 py-6"
      >
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar - Fixed width on large screens */}
          <div className="w-full lg:w-72 xl:w-80 flex-shrink-0">
            {lastSearchPayload && (
              // Changed from sticky to relative positioning to work with page scroll
              <div className="lg:sticky lg:top-24 max-h-[calc(100vh-120px)] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent hover:scrollbar-thumb-gray-400">
                <FlightFilterSidebar
                  searchQuery={lastSearchPayload}
                  onFilterChange={handleFilteredFlights}
                  onLoadingChange={setIsFilterLoading}
                  onError={(errorMsg) => error(errorMsg, 'Filter Error')}
                  flightType="oneway"
                  availableAirlines={searchMetadata.airlineStats || []}
                />
              </div>
            )}
          </div>

          {/* Flight Results - Takes remaining width */}
          <div className="flex-1 min-w-0">
            {(isFetching || isFilterLoading) ? (
              <div className="flex justify-center items-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              </div>
            ) : (
              <div className="w-full flex flex-col">
                <OneWayFlightList
                  flights={filteredFlights}
                  onViewFareRules={handleViewFareRules}
                />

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
              </div>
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

      {showFareRulesPopup && fareRulesData && (
        <FareRulesPage
          isOpen={showFareRulesPopup}
          onClose={() => setShowFareRulesPopup(false)}
        />
      )}

      {/* Toast Container */}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
}