import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { ArrowLeft, X } from 'lucide-react';
import { searchFlights } from '../../../api/flights.api';
import { Flight, ReturnFlightProps } from '../types/types.returnFlight';
import { parseLocation } from '../utils/utils';
import CommonSearchBar from './Common/CommonSearchBar';
import FareOptionsModal from './modals/FareOptionsModal';
import FlightDetailsModal from './modals/FlightDetailsModal';
import SingleFlightCard from './ReturnFlight/PairedFlightCard';
import { getFlightDetailsBySegmentId } from '../../../api/flights.api';
import ReturnFareDetailsCard from './ReturnFlight/returnFareDetailsCardProps';
import ReturnFilters from './FlightsFilterBar/ReturnFilters';
import { searchFlightsWithFilters } from '../../../api/filteredFlights.api';
import DateSelector from './Common/DateSelector';
import FlightLoader from './Common/FlightLoader';
import ErrorState from './Common/ErrorState';

export default function ReturnFlight({ searchParams, onBack, onBookNow }: ReturnFlightProps) {
  const [activeSearchParams, setActiveSearchParams] = useState({
    from: searchParams.from,
    to: searchParams.to,
    departure: searchParams.departureDate || searchParams.departure,
    returnDate:
      searchParams.returnDate ||
      (() => {
        const departureDateStr = searchParams.departure || searchParams.departureDate;
        if (!departureDateStr) return '';
        const date = new Date(departureDateStr);
        date.setDate(date.getDate() + 3);
        return date.toISOString().split('T')[0];
      })(),
    travelers: searchParams.travelers,
  });

  const fromLocation = useMemo(
    () => parseLocation(activeSearchParams.from),
    [activeSearchParams.from],
  );
  const toLocation = useMemo(() => parseLocation(activeSearchParams.to), [activeSearchParams.to]);

  const [selectedDepartureFlight, setSelectedDepartureFlight] = useState<Flight | null>(null);
  const [selectedReturnFlight, setSelectedReturnFlight] = useState<Flight | null>(null);
  const [showFareOptionsModal, setShowFareOptionsModal] = useState(false);
  const [selectedFareClass, setSelectedFareClass] = useState('economy');
  const [showFlightDetailsModal, setShowFlightDetailsModal] = useState(false);
  const [modalFlight, setModalFlight] = useState<Flight | null>(null);
  const [activeModalTab, setActiveModalTab] = useState('flight-details');
  const [fareModalType] = useState<'departure' | 'return'>('departure');
  const [isFetching, setIsFetching] = useState(false);
  const [fetchError, setFetchError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [departurePairedFlights, setDeparturePairedFlights] = useState<any[]>([]);
  const [returnPairedFlights, setReturnPairedFlights] = useState<any[]>([]);
  const [showReturnFareModal, setShowReturnFareModal] = useState(false);
  const [returnFareModalData, setReturnFareModalData] = useState<{
    departureDetails: any;
    returnDetails: any;
    pairData: any;
  } | null>(null);
  const [lastSearchPayload, setLastSearchPayload] = useState<any>(null);
  const [selectedDate, setSelectedDate] = useState(activeSearchParams.departure);
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [mobileActiveTab, setMobileActiveTab] = useState<'departure' | 'return'>('departure');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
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
    arrival12to6: false,
    arrivalAfter6: false,
    airIndia: false,
    indigo: false,
    indigoAlt: false,
  });
  
  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadingTriggerRef = useRef<HTMLDivElement | null>(null);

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
        dateStr: dateStr || '',
        isSelected: dateStr === selectedDate,
      });
    }

    return dates;
  };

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
      arrival12to6: false,
      arrivalAfter6: false,
      airIndia: false,
      indigo: false,
      indigoAlt: false,
    });
  };

  const priceSummaries = useMemo(() => {
    const summaries: Record<string, number> = {};
    
    // Efficiently calculate min prices for various filter categories
    const allFlights = [...departurePairedFlights, ...returnPairedFlights];
    
    allFlights.forEach(item => {
      const f = item.flight;
      const price = item.totalFare || f.price;

      // Airline Summaries
      const airlineKey = f.airlineCode === 'AI' ? 'airIndia' : f.airlineCode === '6E' ? 'indigo' : null;
      if (airlineKey) {
        if (!summaries[airlineKey] || price < summaries[airlineKey]) summaries[airlineKey] = price;
      }

      // Stop Summaries
      const stopKey = f.stops === 0 ? 'nonStop' : f.stops === 1 ? 'oneStop' : 'twoPlus';
      if (!summaries[stopKey] || price < summaries[stopKey]) summaries[stopKey] = price;
      
      // Arrival Summaries
      if (f.arrival?.time) {
        const hour = parseInt(f.arrival.time.split(':')[0]);
        let arrivalKey = '';
        if (hour < 6) arrivalKey = 'arrivalBefore6';
        else if (hour < 12) arrivalKey = 'arrival6to12';
        else if (hour < 18) arrivalKey = 'arrival12to6';
        else arrivalKey = 'arrivalAfter6';
        
        if (!summaries[arrivalKey] || price < summaries[arrivalKey]) summaries[arrivalKey] = price;
      }
      
      // Refundable Summaries
      const refundKey = f.isRefundable ? 'refundable' : 'nonRefundable';
      if (!summaries[refundKey] || price < summaries[refundKey]) summaries[refundKey] = price;
    });

    return summaries;
  }, [departurePairedFlights, returnPairedFlights]);

  const handleDateSelect = (dateStr: string) => {
    setSelectedDate(dateStr);
    setCurrentPage(1);
    setDeparturePairedFlights([]);
    setReturnPairedFlights([]);
    setHasMore(true);

    if (lastSearchPayload) {
      const updatedPayload = {
        ...lastSearchPayload,
        searchQuery: {
          ...lastSearchPayload.searchQuery,
          routeInfos: [
            {
              ...lastSearchPayload.searchQuery.routeInfos[0],
              travelDate: dateStr
            },
            lastSearchPayload.searchQuery.routeInfos[1]
          ]
        },
        page: 1
      };

      setActiveSearchParams(prev => ({
        ...prev,
        departure: dateStr
      }));

      fetchFlights(updatedPayload, true);
    }
  };

  const fetchFlights = useCallback(async (payload: any, resetData = false, activeFilters?: any) => {
    if (resetData) {
      setIsFetching(true);
      setFetchError('');
    } else {
      setIsLoadingMore(true);
    }
    
    try {
      console.log("The return payload", payload);
      
      let response;
      const isFiltering = activeFilters && Object.values(activeFilters).some(v => 
        v === true || (typeof v === 'number' && v !== 0 && v !== 100000)
      );

      if (isFiltering) {
        const apiResponse = await searchFlightsWithFilters(payload, { 
          ...activeFilters, 
          page: payload.page, 
          limit: payload.limit 
        });
        response = apiResponse.data;
      } else {
        response = await searchFlights(payload);
      }
      
      console.log("The return flight data we are getting", response);

      if (response.success && response.data && Array.isArray(response.data.flights)) {
        const departureList: any[] = [];
        const returnList: any[] = [];

        response.data.flights.forEach((combinedFlight: any) => {
          const departureFlight = {
            id: combinedFlight.onward.flightId,
            airline: combinedFlight.onward.airline.name,
            airlineCode: combinedFlight.onward.airline.code,
            flightNumber: combinedFlight.onward.flightNumber,
            departure: {
              airport: combinedFlight.onward.departure.airportCode,
              time: combinedFlight.onward.departure.time,
              date: combinedFlight.onward.departure.date,
              terminal: combinedFlight.onward.departure.terminal,
            },
            arrival: {
              airport: combinedFlight.onward.arrival.airportCode,
              time: combinedFlight.onward.arrival.time,
              date: combinedFlight.onward.arrival.date,
              terminal: combinedFlight.onward.arrival.terminal,
            },
            duration: combinedFlight.onward.duration,
            stops: combinedFlight.onward.stops,
            price: combinedFlight.onward.lowestFare || combinedFlight.totalFare / 2,
            currency: combinedFlight.currency,
            class: combinedFlight.onward.bestFare?.cabinClass || 'ECONOMY',
            searchId: combinedFlight.onward.segmentId,
            combinationId: combinedFlight.combinationId,
            isRefundable: combinedFlight.isRefundable,
            baggage: combinedFlight.baggage?.onward,
            fareOptions: combinedFlight.onward.fareOptions,
          };

          const returnFlight = {
            id: combinedFlight.return.flightId,
            airline: combinedFlight.return.airline.name,
            airlineCode: combinedFlight.return.airline.code,
            flightNumber: combinedFlight.return.flightNumber,
            departure: {
              airport: combinedFlight.return.departure.airportCode,
              time: combinedFlight.return.departure.time,
              date: combinedFlight.return.departure.date,
              terminal: combinedFlight.return.departure.terminal,
            },
            arrival: {
              airport: combinedFlight.return.arrival.airportCode,
              time: combinedFlight.return.arrival.time,
              date: combinedFlight.return.arrival.date,
              terminal: combinedFlight.return.arrival.terminal,
            },
            duration: combinedFlight.return.duration,
            stops: combinedFlight.return.stops,
            price: combinedFlight.return.lowestFare || combinedFlight.totalFare / 2,
            currency: combinedFlight.currency,
            class: combinedFlight.return.bestFare?.cabinClass || 'ECONOMY',
            searchId: combinedFlight.return.segmentId,
            combinationId: combinedFlight.combinationId,
            isRefundable: combinedFlight.isRefundable,
            baggage: combinedFlight.baggage?.return,
            fareOptions: combinedFlight.return.fareOptions,
          };

          departureList.push({
            combinationId: combinedFlight.combinationId,
            totalFare: combinedFlight.onward.lowestFare || combinedFlight.totalFare / 2,
            currency: combinedFlight.currency,
            flight: departureFlight,
          });

          returnList.push({
            combinationId: combinedFlight.combinationId,
            totalFare: combinedFlight.return.lowestFare || combinedFlight.totalFare / 2,
            currency: combinedFlight.currency,
            flight: returnFlight,
          });
        });

        if (resetData) {
          setDeparturePairedFlights(departureList);
          setReturnPairedFlights(returnList);
        } else {
          setDeparturePairedFlights(prev => [...prev, ...departureList]);
          setReturnPairedFlights(prev => [...prev, ...returnList]);
        }
        
        const total = response.data.totalFlights || 0;
        
        const currentTotal = resetData ? departureList.length : (departurePairedFlights.length + departureList.length);
        setHasMore(currentTotal < total);
      } else {
        setFetchError('No flights found for the selected route');
        setHasMore(false);
      }
    } catch (err) {
      console.error('Error fetching flights:', err);
      setFetchError('An error occurred while searching for flights');
      setHasMore(false);
    } finally {
      if (resetData) {
        setIsFetching(false);
      } else {
        setIsLoadingMore(false);
      }
    }
  }, [departurePairedFlights.length]);

  useEffect(() => {
    if (observerRef.current) {
      observerRef.current.disconnect();
    }

    observerRef.current = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isFetching && !isLoadingMore && !fetchError) {
          const nextPage = currentPage + 1;
          setCurrentPage(nextPage);
          
          if (lastSearchPayload) {
            const updatedPayload = {
              ...lastSearchPayload,
              page: nextPage,
              limit: itemsPerPage
            };
            fetchFlights(updatedPayload, false);
          }
        }
      },
      { threshold: 0.1 }
    );

    if (loadingTriggerRef.current) {
      observerRef.current.observe(loadingTriggerRef.current);
    }

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [hasMore, isFetching, isLoadingMore, fetchError, currentPage, lastSearchPayload, itemsPerPage, fetchFlights]);

  useEffect(() => {
    const paramsString = sessionStorage.getItem('flightSearchParams');
    if (paramsString) {
      const parsedParams = JSON.parse(paramsString);
      const departureDate = parsedParams.departureDate || parsedParams.departure;

      const initialReturnDate =
        parsedParams.returnDate ||
        (departureDate
          ? (() => {
              const date = new Date(departureDate);
              date.setDate(date.getDate() + 3);
              return date.toISOString().split('T')[0];
            })()
          : '');

      const travelerDetails = parsedParams.travelerDetails || {
        adults: 1,
        children: 0,
        infants: 0
      };

      const payload = {
        searchQuery: {
          cabinClass: parsedParams.class?.toUpperCase() || 'ECONOMY',
          paxInfo: {
            ADULT: travelerDetails.adults || 1,
            CHILD: travelerDetails.children || 0,
            INFANT: travelerDetails.infants || 0
          },
          routeInfos: [
            {
              fromCityOrAirport: { code: parseLocation(parsedParams.from).code },
              toCityOrAirport: { code: parseLocation(parsedParams.to).code },
              travelDate: departureDate,
            },
            {
              fromCityOrAirport: { code: parseLocation(parsedParams.to).code },
              toCityOrAirport: { code: parseLocation(parsedParams.from).code },
              travelDate: initialReturnDate,
            },
          ],
          searchModifiers: { isDirectFlight: false, isConnectingFlight: true },
        },
        page: currentPage,
        limit: itemsPerPage,
      };
      
      setLastSearchPayload(payload);
      fetchFlights(payload, true, filters);
    }
  }, []);

  useEffect(() => {
    if (lastSearchPayload) {
      setCurrentPage(1);
      setDeparturePairedFlights([]);
      setReturnPairedFlights([]);
      setHasMore(true);
      fetchFlights({ ...lastSearchPayload, page: 1 }, true, filters);
    }
  }, [filters]);

  const handleSearch = async (payload: any) => {
    const sq = payload.searchQuery;
    const firstRoute = sq.routeInfos[0];
    const secondRoute = sq.routeInfos[1];

    setActiveSearchParams({
      from: firstRoute.fromCityOrAirport.code,
      to: firstRoute.toCityOrAirport.code,
      departure: firstRoute.travelDate,
      returnDate: secondRoute?.travelDate || '',
      travelers: `${sq.paxInfo.ADULT} Adult, ${sq.cabinClass}`,
    });

    setSelectedDepartureFlight(null);
    setSelectedReturnFlight(null);
    setCurrentPage(1);
    setDeparturePairedFlights([]);
    setReturnPairedFlights([]);
    setHasMore(true);
    setLastSearchPayload(payload);
    resetFilters();
    fetchFlights({ ...payload, page: 1, limit: itemsPerPage }, true);
  };

  const handleBookNow = () => {
    if (selectedDepartureFlight && selectedReturnFlight) {
      sessionStorage.setItem(
        'selectedFlight',
        JSON.stringify({
          tripType: 'return',
          combinationId: selectedDepartureFlight.combinationId,
          totalFare: (selectedDepartureFlight.price || 0) + (selectedReturnFlight.price || 0),
          currency: selectedDepartureFlight.currency,
          airline: selectedDepartureFlight?.airline,
          flightNumber: selectedDepartureFlight?.flightNumber,
          from: fromLocation.code,
          to: toLocation.code,
          departureDate: activeSearchParams.departure,
          departureTime: selectedDepartureFlight?.departure.time,
          returnDate: activeSearchParams.returnDate,
          returnTime: selectedReturnFlight?.arrival.time,
          duration: selectedDepartureFlight?.duration,
          stops: selectedDepartureFlight?.stops,
          basefare: (selectedDepartureFlight.price || 0) + (selectedReturnFlight.price || 0),
          taxes: Math.floor(((selectedDepartureFlight.price || 0) + (selectedReturnFlight.price || 0)) * 0.25),
          insurance: 0,
          departureFlight: selectedDepartureFlight,
          returnFlight: selectedReturnFlight,
        }),
      );
    }
    onBookNow?.();
  };

  const handleFareConfirm = (departureFareId: string, returnFareId: string) => {
    console.log('Selected fares:', { departureFareId, returnFareId });

    if (returnFareModalData) {
      setSelectedDepartureFlight({
        ...returnFareModalData.pairData.departure,
        selectedFareId: departureFareId
      });
      setSelectedReturnFlight({
        ...returnFareModalData.pairData.return,
        selectedFareId: returnFareId
      });
    }

    setShowReturnFareModal(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-16 md:pt-20">
      {/* Header Section */}
      <div className="sticky top-0 z-40 bg-white shadow-sm md:shadow-none">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 md:gap-4 py-3 md:py-4">
            <button
              onClick={onBack}
              className="p-1.5 md:p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <ArrowLeft className="w-5 h-5 md:w-6 md:h-6 text-blue-700" />
            </button>
            <h1 className="text-xl md:text-2xl font-bold text-blue-700">Search Results</h1>
          </div>
          
          <div className="pb-3 md:pb-4">
            <CommonSearchBar
              onSearch={handleSearch}
              isLoading={isFetching}
              initialParams={{
                tripType: 'return',
                from: activeSearchParams.from,
                to: activeSearchParams.to,
                departureDate: activeSearchParams.departure,
                returnDate: activeSearchParams.returnDate,
                cabinClass: 'ECONOMY',
              }}
            />
          </div>
        </div>
      </div>

      {/* Date Selector */}
      <div className="sticky top-[72px] md:top-[88px] z-30 bg-gray-50 py-3 md:py-4 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <DateSelector
            dates={getDatesWithPrices()}
            selectedDate={selectedDate}
            onSelectDate={handleDateSelect}
          />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 md:py-6">
        {activeSearchParams.returnDate && (
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Desktop Filters Sidebar */}
            <aside className="hidden lg:block w-72 shrink-0">
              <ReturnFilters
                filters={filters}
                setFilters={setFilters}
                onReset={resetFilters}
                priceSummaries={priceSummaries}
              />
            </aside>

            {/* Flight Results Content */}
            <div className="flex-1 min-w-0">
              {/* Mobile Tab Navigation (within flex-1 to align with content) */}
              <div className="md:hidden mb-4">
                <div className="flex gap-2 bg-white rounded-lg p-1 shadow-sm">
                  <button
                    onClick={() => setMobileActiveTab('departure')}
                    className={`flex-1 py-2.5 px-4 rounded-md font-medium transition-all ${
                      mobileActiveTab === 'departure'
                        ? 'bg-blue-600 text-white shadow-md'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    Departure
                    <span className="ml-1 text-xs">
                      ({departurePairedFlights.length})
                    </span>
                  </button>
                  <button
                    onClick={() => setMobileActiveTab('return')}
                    className={`flex-1 py-2.5 px-4 rounded-md font-medium transition-all ${
                      mobileActiveTab === 'return'
                        ? 'bg-green-600 text-white shadow-md'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    Return
                    <span className="ml-1 text-xs">
                      ({returnPairedFlights.length})
                    </span>
                  </button>
                </div>
              </div>

              {/* Mobile Filter Button */}
              <div className="lg:hidden mb-4 flex justify-end">
                <button
                  onClick={() => setMobileFiltersOpen(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg shadow-sm text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                  </svg>
                  Filters
                  {Object.values(filters).filter(v => v === true).length > 0 && (
                    <span className="bg-blue-600 text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full">
                      {Object.values(filters).filter(v => v === true).length}
                    </span>
                  )}
                </button>
              </div>

              {/* Two Column Layout for Desktop, Tab Layout for Mobile */}
              <div className="flex flex-col md:flex-row gap-4 md:gap-6">
                {/* Departure Flights Section */}
                <div className={`${mobileActiveTab === 'departure' ? 'block' : 'hidden md:block'} flex-1 min-w-0`}>
                  <div className="md:sticky md:top-28">
                    {/* Desktop Header */}
                    <div className="hidden md:flex items-center gap-3 mb-4">
                      <div className="w-1 h-8 bg-blue-600 rounded-full"></div>
                      <h2 className="text-xl font-bold text-gray-900">Departure Flights</h2>
                      <span className="text-sm text-gray-500">
                        ({departurePairedFlights.length} flights)
                      </span>
                    </div>
                    
                    {/* Mobile Header */}
                    <div className="md:hidden flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-1 h-6 bg-blue-600 rounded-full"></div>
                        <h2 className="text-lg font-bold text-gray-900">Departure Flights</h2>
                      </div>
                      <span className="text-xs text-gray-500">
                        {departurePairedFlights.length} flights
                      </span>
                    </div>

                    <div className="space-y-3 md:space-y-4 max-h-[calc(100vh-250px)] md:max-h-[calc(100vh-200px)] overflow-y-auto scrollbar-hide">
                      {departurePairedFlights.map((flightData, index) => (
                        <SingleFlightCard
                          key={`departure-${flightData.combinationId}-${index}`}
                          flight={flightData.flight}
                          totalFare={flightData.totalFare}
                          currency={flightData.currency}
                          isSelected={selectedDepartureFlight?.id === flightData.flight.id}
                          onSelect={async () => {
                            try {
                              const segmentId = flightData.flight.searchId?.toString().split(',')[0];
                              if (!segmentId) {
                                console.error("Segment ID not found");
                                return;
                              }

                              setIsFetching(true);
                              const departureDetails = await getFlightDetailsBySegmentId(segmentId);
                              
                              const correspondingReturnFlight = returnPairedFlights.find(
                                r => r.combinationId === flightData.combinationId
                              );

                              if (!correspondingReturnFlight) {
                                console.error("No matching return flight found");
                                return;
                              }

                              const returnSegmentId = correspondingReturnFlight.flight.searchId?.toString().split(',')[0];
                              const returnDetails = await getFlightDetailsBySegmentId(returnSegmentId);

                              setReturnFareModalData({
                                departureDetails,
                                returnDetails,
                                pairData: {
                                  departure: flightData.flight,
                                  return: correspondingReturnFlight.flight,
                                  totalFare: flightData.totalFare + correspondingReturnFlight.totalFare,
                                  currency: flightData.currency
                                }
                              });
                              setShowReturnFareModal(true);
                            } catch (error) {
                              console.error('Failed to fetch flight details:', error);
                            } finally {
                              setIsFetching(false);
                            }
                          }}
                          onDeselect={() => {
                            setSelectedDepartureFlight(null);
                          }}
                          onViewDetails={async (flight: Flight) => {
                            try {
                              const segmentId = flight.searchId?.toString().split(',')[0];
                              if (!segmentId) {
                                console.error("Segment ID not found");
                                return;
                              }
                              const response = await getFlightDetailsBySegmentId(segmentId);
                              setModalFlight(response);
                              setShowFlightDetailsModal(true);
                              setActiveModalTab('flight-details');
                            } catch (error) {
                              console.error('Error fetching flight details:', error);
                            }
                          }}
                          fromLocation={fromLocation}
                          toLocation={toLocation}
                          activeSearchParams={activeSearchParams}
                          flightType="departure"
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Return Flights Section */}
                <div className={`${mobileActiveTab === 'return' ? 'block' : 'hidden md:block'} flex-1 min-w-0`}>
                  <div className="md:sticky md:top-28">
                    {/* Desktop Header */}
                    <div className="hidden md:flex items-center gap-3 mb-4">
                      <div className="w-1 h-8 bg-green-600 rounded-full"></div>
                      <h2 className="text-xl font-bold text-gray-900">Return Flights</h2>
                      <span className="text-sm text-gray-500">
                        ({returnPairedFlights.length} flights)
                      </span>
                    </div>
                    
                    {/* Mobile Header */}
                    <div className="md:hidden flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-1 h-6 bg-green-600 rounded-full"></div>
                        <h2 className="text-lg font-bold text-gray-900">Return Flights</h2>
                      </div>
                      <span className="text-xs text-gray-500">
                        {returnPairedFlights.length} flights
                      </span>
                    </div>

                    <div className="space-y-3 md:space-y-4 max-h-[calc(100vh-250px)] md:max-h-[calc(100vh-200px)] overflow-y-auto scrollbar-hide">
                      {returnPairedFlights.map((flightData, index) => (
                        <SingleFlightCard
                          key={`return-${flightData.combinationId}-${index}`}
                          flight={flightData.flight}
                          totalFare={flightData.totalFare}
                          currency={flightData.currency}
                          isSelected={selectedReturnFlight?.id === flightData.flight.id}
                          onSelect={async () => {
                            try {
                              const segmentId = flightData.flight.searchId?.toString().split(',')[0];
                              if (!segmentId) {
                                console.error("Segment ID not found");
                                return;
                              }

                              setIsFetching(true);
                              const returnDetails = await getFlightDetailsBySegmentId(segmentId);
                              
                              const correspondingDepartureFlight = departurePairedFlights.find(
                                d => d.combinationId === flightData.combinationId
                              );

                              if (!correspondingDepartureFlight) {
                                console.error("No matching departure flight found");
                                return;
                              }

                              const departureSegmentId = correspondingDepartureFlight.flight.searchId?.toString().split(',')[0];
                              const departureDetails = await getFlightDetailsBySegmentId(departureSegmentId);

                              setReturnFareModalData({
                                departureDetails,
                                returnDetails,
                                pairData: {
                                  departure: correspondingDepartureFlight.flight,
                                  return: flightData.flight,
                                  totalFare: correspondingDepartureFlight.totalFare + flightData.totalFare,
                                  currency: flightData.currency
                                }
                              });
                              setShowReturnFareModal(true);
                            } catch (error) {
                              console.error('Failed to fetch flight details:', error);
                            } finally {
                              setIsFetching(false);
                            }
                          }}
                          onDeselect={() => {
                            setSelectedReturnFlight(null);
                          }}
                          onViewDetails={async (flight: Flight) => {
                            try {
                              const segmentId = flight.searchId?.toString().split(',')[0];
                              if (!segmentId) {
                                console.error("Segment ID not found");
                                return;
                              }
                              const response = await getFlightDetailsBySegmentId(segmentId);
                              setModalFlight(response);
                              setShowFlightDetailsModal(true);
                              setActiveModalTab('flight-details');
                            } catch (error) {
                              console.error('Error fetching flight details:', error);
                            }
                          }}
                          fromLocation={fromLocation}
                          toLocation={toLocation}
                          activeSearchParams={activeSearchParams}
                          flightType="return"
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Loading Trigger for Infinite Scroll */}
              <div ref={loadingTriggerRef} className="h-20 flex items-center justify-center mt-4">
                {isLoadingMore && (
                  <div className="flex flex-col items-center gap-2 text-blue-600 animate-pulse">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                      <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                      <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"></div>
                    </div>
                    <span className="text-xs font-semibold tracking-wider uppercase">Fetching more flights</span>
                  </div>
                )}
                {!hasMore && departurePairedFlights.length > 0 && (
                  <div className="flex flex-col items-center gap-2 text-gray-400 py-6">
                    <div className="h-[1px] w-24 bg-gray-200"></div>
                    <span className="text-xs font-medium uppercase tracking-widest">End of results</span>
                    <div className="h-[1px] w-24 bg-gray-200"></div>
                  </div>
                )}
              </div>

              {/* Book Now Button - Responsive Bottom Bar */}
              {selectedDepartureFlight && selectedReturnFlight && (
                <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg p-3 md:p-4 z-50 animate-slide-up">
                  <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div className="text-center sm:text-left">
                      <div className="text-xs md:text-sm text-gray-600">Total Price</div>
                      <div className="text-xl md:text-2xl font-bold text-gray-900">
                        {selectedDepartureFlight.currency || '₹'} {(selectedDepartureFlight.price + selectedReturnFlight.price).toLocaleString()}
                      </div>
                      <div className="text-[10px] md:text-xs text-gray-500">for round trip</div>
                    </div>
                    <button
                      onClick={handleBookNow}
                      className="w-full sm:w-auto px-8 py-2 md:py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-sm transition-colors text-sm md:text-base"
                    >
                      Book Now
                    </button>
                  </div>
                </div>
              )}

              {/* Add padding bottom when book now button is visible */}
              {selectedDepartureFlight && selectedReturnFlight && (
                <div className="h-24 md:h-28"></div>
              )}

              {/* Initial Loading State */}
              {isFetching && departurePairedFlights.length === 0 && (
                <FlightLoader />
              )}

              {/* Error State */}
              {fetchError && (
                <div className="mt-6">
                  <ErrorState 
                    message={fetchError} 
                    onRetry={() => {
                      if (lastSearchPayload) {
                        fetchFlights({ ...lastSearchPayload, page: 1 }, true, filters);
                      }
                    }}
                    onModifySearch={() => {
                      const searchModalBtn = document.querySelector('[data-testid="modify-search-btn"]') as HTMLButtonElement;
                      if (searchModalBtn) searchModalBtn.click();
                      // Fallback: refresh page
                      else window.location.reload();
                    }}
                  />
                </div>
              )}

              {/* No Results State */}
              {!isFetching && !fetchError && departurePairedFlights.length === 0 && returnPairedFlights.length === 0 && (
                <div className="mt-6">
                  <ErrorState 
                    type="no-results"
                    message="We couldn't find any flights for the selected dates and route. Try searching for different dates or nearby airports."
                    onModifySearch={() => {
                      const searchModalBtn = document.querySelector('[data-testid="modify-search-btn"]') as HTMLButtonElement;
                      if (searchModalBtn) searchModalBtn.click();
                    }}
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {/* Modals */}
        {showFareOptionsModal && modalFlight && (
          <FareOptionsModal
            modalFlight={modalFlight}
            title={fareModalType === 'departure' ? 'Select Departure Fare' : 'Select Return Fare'}
            selectedFareClass={selectedFareClass}
            setSelectedFareClass={setSelectedFareClass}
            onFareSelected={(updatedFlight) => {
              if (fareModalType === 'departure') {
                setSelectedDepartureFlight(updatedFlight);
              } else {
                setSelectedReturnFlight(updatedFlight);
              }
            }}
            setShowFareOptionsModal={setShowFareOptionsModal}
            onBookNow={handleBookNow}
          />
        )}

        {showFlightDetailsModal && modalFlight && (
          <FlightDetailsModal
            isOpen={showFlightDetailsModal}
            onClose={() => setShowFlightDetailsModal(false)}
            flightDetails={modalFlight}
            flightType={activeModalTab === 'departure' ? 'departure' : 'return'}
          />
        )}

        {showReturnFareModal && returnFareModalData && (
          <ReturnFareDetailsCard
            isOpen={showReturnFareModal}
            onClose={() => setShowReturnFareModal(false)}
            departureFlight={returnFareModalData.departureDetails}
            returnFlight={returnFareModalData.returnDetails}
            totalFare={returnFareModalData.pairData.totalFare}
            currency={returnFareModalData.pairData.currency}
            onConfirm={handleFareConfirm}
            fromLocation={fromLocation}
            toLocation={toLocation}
            travelDates={{
              departure: activeSearchParams.departure,
              return: activeSearchParams.returnDate
            }}
            departureFareId={returnFareModalData.pairData.departure.fareId || returnFareModalData.pairData.departure.id}
            returnFareId={returnFareModalData.pairData.return.fareId || returnFareModalData.pairData.return.id}
          />
        )}

        {/* Mobile Filters Drawer/Modal */}
        {mobileFiltersOpen && (
          <div className="fixed inset-0 z-[100] lg:hidden">
            <div 
              className="absolute inset-0 bg-black/50 backdrop-blur-sm"
              onClick={() => setMobileFiltersOpen(false)}
            ></div>
            <div className="absolute right-0 top-0 bottom-0 w-[300px] bg-white shadow-xl flex flex-col animate-slide-left">
              <div className="p-4 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white z-10">
                <h3 className="font-bold text-lg text-gray-900">Filters</h3>
                <button 
                  onClick={() => setMobileFiltersOpen(false)}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <X className="w-6 h-6 text-gray-500" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-4">
                <ReturnFilters
                  filters={filters}
                  setFilters={(newFilters) => {
                    setFilters(newFilters);
                    setMobileFiltersOpen(false);
                  }}
                  onReset={() => {
                    resetFilters();
                    setMobileFiltersOpen(false);
                  }}
                  priceSummaries={priceSummaries}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Hide Scrollbar Styles */}
      <style jsx global>{`
        /* Hide scrollbar for Chrome, Safari and Opera */
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        
        /* Hide scrollbar for IE, Edge and Firefox */
        .scrollbar-hide {
          -ms-overflow-style: none;  /* IE and Edge */
          scrollbar-width: none;  /* Firefox */
        }
        
        @keyframes slide-up {
          from {
            transform: translateY(100%);
          }
          to {
            transform: translateY(0);
          }
        }
        
        .animate-slide-up {
          animation: slide-up 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}
