import React from 'react';
import { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { ArrowLeft, ArrowUpCircle, Plane, Loader2 } from 'lucide-react';
import { searchFlights } from '../../../api/flights.api';
import { Flight, ReturnFlightProps } from '../types/types.returnFlight';
import { parseLocation } from '../utils/utils';
import CommonSearchBar from './Common/CommonSearchBar';
import FareOptionsModal from './modals/FareOptionsModal';
import FlightDetailsModal from './modals/FlightDetailsModal';
import SingleFlightCard from './ReturnFlight/PairedFlightCard';
import { getFlightDetailsBySegmentId } from '../../../api/flights.api';
import ReturnFareDetailsCard from './ReturnFlight/returnFareDetailsCardProps';
import DateSelector from './OneWayFlights/DateSelector';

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

  const [departureFlights, setDepartureFlights] = useState<Flight[]>([]);
  const [returnFlights, setReturnFlights] = useState<Flight[]>([]);
  const [selectedDepartureFlight, setSelectedDepartureFlight] = useState<Flight | null>(null);
  const [selectedReturnFlight, setSelectedReturnFlight] = useState<Flight | null>(null);
  const [showFareOptionsModal, setShowFareOptionsModal] = useState(false);
  const [selectedFareClass, setSelectedFareClass] = useState('economy');
  const [showFlightDetailsModal, setShowFlightDetailsModal] = useState(false);
  const [modalFlight, setModalFlight] = useState<Flight | null>(null);
  const [activeModalTab, setActiveModalTab] = useState('flight-details');
  const [fareModalType, setFareModalType] = useState<'departure' | 'return'>('departure');
  const [isFetching, setIsFetching] = useState(false);
  const [fetchError, setFetchError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [totalFlights, setTotalFlights] = useState(0);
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

  const fetchFlights = useCallback(async (payload: any, resetData = false) => {
    if (resetData) {
      setIsFetching(true);
      setFetchError('');
    } else {
      setIsLoadingMore(true);
    }
    
    try {
      console.log("The return payload", payload);
      const response = await searchFlights(payload);
      console.log("The return flight data we are getting", response);

      if (response.success && response.data && Array.isArray(response.data.flights)) {
        const departureList: any[] = [];
        const returnList: any[] = [];

        response.data.flights.forEach((combinedFlight: any) => {
          // Create departure flight object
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

          // Create return flight object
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
        setTotalFlights(total);
        
        // Check if there are more flights to load
        const currentTotal = resetData ? departureList.length : departurePairedFlights.length + departureList.length;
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

  // Setup intersection observer for infinite scrolling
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

      fetchFlights(payload, true);
    }
  }, []);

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
    <div className="min-h-screen bg-gray-50 pt-20">
      <div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 text-white mb-4">
            <button
              onClick={onBack}
              className="p-2 hover:bg-white/10 rounded-full transition-colors"
            >
              <ArrowLeft className="w-6 h-6 text-blue-700" />
            </button>
            <h1 className="text-2xl font-bold text-blue-700">Search Results</h1>
          </div>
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

      <DateSelector
        dates={getDatesWithPrices()}
        selectedDate={selectedDate}
        onSelectDate={handleDateSelect}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeSearchParams.returnDate && (
          <>
            {/* Two Column Layout for Departure and Return Flights */}
            <div className="flex gap-6">
              {/* Departure Flights Section - Left Side */}
              <div className="flex-1 min-w-0">
                <div className="sticky top-24">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-1 h-8 bg-blue-600 rounded-full"></div>
                    <h2 className="text-xl font-bold text-gray-900">Departure Flights</h2>
                    <span className="text-sm text-gray-500">
                      ({departurePairedFlights.length} flights)
                    </span>
                  </div>
                  <div className="space-y-4 max-h-[calc(100vh-200px)] overflow-y-auto pr-2" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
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
                            
                            // Find corresponding return flight with same combinationId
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

              {/* Return Flights Section - Right Side */}
              <div className="flex-1 min-w-0">
                <div className="sticky top-24">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-1 h-8 bg-green-600 rounded-full"></div>
                    <h2 className="text-xl font-bold text-gray-900">Return Flights</h2>
                    <span className="text-sm text-gray-500">
                      ({returnPairedFlights.length} flights)
                    </span>
                  </div>
                  <div className="space-y-4 max-h-[calc(100vh-200px)] overflow-y-auto pr-2" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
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
                            
                            // Find corresponding departure flight with same combinationId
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
            <div ref={loadingTriggerRef} className="h-10 flex items-center justify-center mt-4">
              {isLoadingMore && (
                <div className="flex items-center gap-2 text-gray-500">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Loading more flights...</span>
                </div>
              )}
              {!hasMore && departurePairedFlights.length > 0 && (
                <div className="text-center text-gray-400 text-sm py-4">
                  You've reached the end of the results
                </div>
              )}
            </div>

            {/* Book Now Button - Only show when both flights are selected */}
            {selectedDepartureFlight && selectedReturnFlight && (
              <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg p-4 z-50">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                  <div>
                    <div className="text-sm text-gray-600">Total Price</div>
                    <div className="text-2xl font-bold text-gray-900">
                      {selectedDepartureFlight.currency || '₹'} {(selectedDepartureFlight.price + selectedReturnFlight.price).toLocaleString()}
                    </div>
                    <div className="text-xs text-gray-500">for round trip</div>
                  </div>
                  <button
                    onClick={handleBookNow}
                    className="px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors shadow-lg"
                  >
                    Book Now
                  </button>
                </div>
              </div>
            )}

            {/* Initial Loading State */}
            {isFetching && departurePairedFlights.length === 0 && (
              <div className="flex flex-col items-center justify-center py-20 bg-white rounded-xl shadow-sm border border-gray-100 mt-6">
                <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
                <h3 className="text-xl font-bold text-gray-900 mb-2">Searching for the best fares</h3>
                <p className="text-gray-500">Comparing hundreds of flights to find you the best deals...</p>
              </div>
            )}

            {/* Error State */}
            {fetchError && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 flex items-center gap-3">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <span>{fetchError}</span>
              </div>
            )}

            {/* No Results State */}
            {!isFetching && !fetchError && departurePairedFlights.length === 0 && returnPairedFlights.length === 0 && (
              <div className="p-12 text-center bg-white rounded-lg border border-gray-200 mt-6">
                <Plane className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600 font-medium text-lg">No flights found</p>
                <p className="text-gray-400 text-sm mt-1">Try adjusting your search criteria</p>
              </div>
            )}
          </>
        )}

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

        {/* Return Fare Selection Modal */}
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
      </div>
    </div>
  );
}