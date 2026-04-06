import React from 'react';
import { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { ArrowLeft, Plane } from 'lucide-react';
import { searchFlights } from '../../../api/flights.api';
import { Flight, ReturnFlightProps } from '../types/types.returnFlight';
import { parseLocation } from '../utils/utils';
import CommonSearchBar from './Common/CommonSearchBar';
import FareOptionsModal from './modals/FareOptionsModal';
import FlightDetailsModal from './modals/FlightDetailsModal';
import PairedFlightCard from './ReturnFlight/PairedFlightCard';
import { getFlightDetailsBySegmentId } from '../../../api/flights.api';
import ReturnFareDetailsCard from './ReturnFlight/returnFareDetailsCardProps';
import DateSelector from './Common/DateSelector';
import ReturnFilters from './FlightsFilterBar/ReturnFilters';
import { searchFlightsWithFilters, SearchPayload, FilterOptions } from '@/api/filteredFlights.api';
import FlightLoader from './Common/FlightLoader';

export default function ReturnFlight({ searchParams, onBack, onBookNow }: ReturnFlightProps) {
  const [activeSearchParams, setActiveSearchParams] = useState({
    from: searchParams.from,
    to: searchParams.to,
    departure: searchParams.departureDate || searchParams.departure,
    returnDate:
      searchParams.returnDate ||
      (() => {
        // Fallback only if returnDate is missing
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
  const [displayLimit, setDisplayLimit] = useState(10);
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);

  const observerRef = useRef<HTMLDivElement | null>(null);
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
  const [totalFlights, setTotalFlights] = useState(0);
  const [pairedFlights, setPairedFlights] = useState<any[]>([]);
  const [showReturnFareModal, setShowReturnFareModal] = useState(false);
  const [returnFareModalData, setReturnFareModalData] = useState<{
    departureDetails: any;
    returnDetails: any;
    pairData: any;
  } | null>(null);

  /* New state for storing the payload */
  const [lastSearchPayload, setLastSearchPayload] = useState<any>(null);
  const [selectedDate, setSelectedDate] = useState(activeSearchParams.departure);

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

    // Trigger new search with updated date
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
        cursor: null
      };

      setActiveSearchParams(prev => ({
        ...prev,
        departure: dateStr
      }));

      fetchFlights(updatedPayload);
    }
  };


const fetchFlights = useCallback(async (payload: any, filterOverrides?: FilterOptions) => {
  const activeFilters = filterOverrides || filters;
  const searchPayload: SearchPayload = { searchQuery: payload.searchQuery };

  setIsFetching(true);
  setFetchError('');
  setLastSearchPayload(payload);

  try {
    const response = await searchFlightsWithFilters(searchPayload, {
      nonStop: activeFilters.nonStop,
      oneStop: activeFilters.oneStop,
      twoPlus: activeFilters.twoPlus,
      refundable: activeFilters.refundable,
      nonRefundable: activeFilters.nonRefundable,
      holdAvailable: activeFilters.holdAvailable,
      priceMin: activeFilters.priceMin,
      priceMax: activeFilters.priceMax,
      arrivalBefore6: activeFilters.arrivalBefore6,
      arrival6to12: activeFilters.arrival6to12,
      arrival12to6: activeFilters.arrival12to6,
      arrivalAfter6: activeFilters.arrivalAfter6,
      airIndia: activeFilters.airIndia,
      indigo: activeFilters.indigo,
      indigoAlt: activeFilters.indigoAlt,
      cursor: payload.cursor,
      limit: 20,
    });

    const data = response.data;
    if (data.success && data.data && Array.isArray(data.data.flights)) {
      const nextCursor = data.data.nextCursor;
      setCursor(nextCursor);
      setHasMore(nextCursor !== null);

      const pairedFlights = data.data.flights.map((combinedFlight: any) => {
        const departureFlight: Flight = {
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

        const returnFlight: Flight = {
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

        return {
          combinationId: combinedFlight.combinationId,
          totalFare: combinedFlight.totalFare,
          currency: combinedFlight.currency,
          isRefundable: combinedFlight.isRefundable,
          departure: departureFlight,
          return: returnFlight,
        };
      });

      setPairedFlights(prev =>
        payload.cursor ? [...prev, ...pairedFlights] : pairedFlights
      );
      setTotalFlights(data.data.totalFlights || 0);
    } else {
      setFetchError('No flights found for the selected route');
    }
  } catch (error) {
    console.error('Error fetching flights:', error);
    setFetchError('An error occurred while searching for flights');
  } finally {
    setIsFetching(false);
  }
}, [filters]);

  const initialFetchDone = useRef(false);

  useEffect(() => {
    if (initialFetchDone.current) return;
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
            ADULT: travelerDetails.adults,
            CHILD: travelerDetails.children,
            INFANT: travelerDetails.infants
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
        },
      };

      fetchFlights(payload);
      initialFetchDone.current = true;
    }
  }, [fetchFlights]);

  // Effect to re-trigger search when filters change
  useEffect(() => {
    if (initialFetchDone.current && lastSearchPayload) {
      fetchFlights(lastSearchPayload);
    }
  }, [filters, lastSearchPayload, fetchFlights]);

  useEffect(() => {
    if (departureFlights.length > 0 && !selectedDepartureFlight) {
      setSelectedDepartureFlight(departureFlights[0] || null);
    }
    // Automatically select the first return flight if available
    if (returnFlights.length > 0 && !selectedReturnFlight) {
      setSelectedReturnFlight(returnFlights[0] || null);
    }
  }, [departureFlights, returnFlights]);

  useEffect(() => {
  const observer = new IntersectionObserver((entries) => {
    const isVisible = entries[0].isIntersecting;

    if (
      isVisible &&
      hasMore &&
      !isFetching &&
      cursor // only after first load
    ) {
      fetchFlights({
        ...lastSearchPayload,
        cursor: cursor
      });
    }
  }, { threshold: 0.1 });

  if (observerRef.current) {
    observer.observe(observerRef.current);
  }

  return () => observer.disconnect();
}, [cursor, hasMore, isFetching, lastSearchPayload, fetchFlights]);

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
    // Trigger fetch
    setCursor(null);
    setHasMore(true);
    setPairedFlights([]);

    fetchFlights({ ...payload, cursor: null });
  };

  // useEffect(() => {
  //   const observer = new IntersectionObserver((entries) => {
  //     if (entries[0].isIntersecting && pairedFlights.length > displayLimit) {
  //       setDisplayLimit((prev) => prev + 10);
  //     }
  //   }, { threshold: 0.1 });

  //   if (observerRef.current) {
  //     observer.observe(observerRef.current);
  //   }

  //   return () => observer.disconnect();
  // }, [pairedFlights.length, displayLimit]);

  const handleBookNow = () => {
    // Find the paired flight data
    const pairedFlightsJson = sessionStorage.getItem('pairedFlights');
    if (pairedFlightsJson && selectedDepartureFlight && selectedReturnFlight) {
      const pairedFlights = JSON.parse(pairedFlightsJson);

      // Find the pair that matches both selected flights
      const selectedPair = pairedFlights.find(
        (pair: any) =>
          pair.departure.id === selectedDepartureFlight.id &&
          pair.return.id === selectedReturnFlight.id
      );

      if (selectedPair) {
        sessionStorage.setItem(
          'selectedFlight',
          JSON.stringify({
            tripType: 'return',
            combinationId: selectedPair.combinationId,
            totalFare: selectedPair.totalFare,
            currency: selectedPair.currency,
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
            basefare: totalPrice,
            taxes: Math.floor(totalPrice * 0.25),
            insurance: 0,
            // Store flight details separately for reference
            departureFlight: selectedDepartureFlight,
            returnFlight: selectedReturnFlight,
          }),
        );
      }
    }
    onBookNow?.();
  };

  const handleFareConfirm = (departureFareId: string, returnFareId: string) => {
    console.log('Selected fares:', { departureFareId, returnFareId });

    // Now set the selected flights with the fare information
    if (returnFareModalData) {
      // You might want to update the flights with the selected fare details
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

    // Proceed to booking or next step
    // onBookNow?.();
  };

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

  const priceSummaries = useMemo(() => {
    const summaries = {
      nonStop: Infinity,
      oneStop: Infinity,
      refundable: Infinity,
      airIndia: Infinity,
      indigo: Infinity,
      arrival12to6: Infinity,
    };

    pairedFlights.forEach((pair) => {
      const price = pair.totalFare;
      // For return flights, we check if BOTH legs satisfy the stop condition for Non-Stop
      if (pair.departure.stops === 0 && pair.return.stops === 0) {
        if (price < summaries.nonStop) summaries.nonStop = price;
      }
      // If either leg has 1 stop
      if (pair.departure.stops === 1 || pair.return.stops === 1) {
        if (price < summaries.oneStop) summaries.oneStop = price;
      }
      if (pair.isRefundable) {
        if (price < summaries.refundable) summaries.refundable = price;
      }
      if (pair.departure.airlineCode === 'AI' || pair.return.airlineCode === 'AI' || pair.departure.airlineCode === 'I5' || pair.return.airlineCode === 'I5') {
        if (price < summaries.airIndia) summaries.airIndia = price;
      }
       if (pair.departure.airlineCode === '6E' || pair.return.airlineCode === '6E') {
        if (price < summaries.indigo) summaries.indigo = price;
      }
      
      const checkArrival = (flight: any) => {
        if (!flight.arrival?.time) return false;
        const hour = parseInt(flight.arrival.time.split(':')[0]);
        return hour >= 12 && hour < 18;
      };
      if (checkArrival(pair.departure) || checkArrival(pair.return)) {
        if (price < summaries.arrival12to6) summaries.arrival12to6 = price;
      }
    });

    return Object.fromEntries(
      Object.entries(summaries).map(([key, val]) => [key, val === Infinity ? 0 : val])
    ) as Record<string, number>;
  }, [pairedFlights]);

  const totalPrice = (selectedDepartureFlight?.price || 0) + (selectedReturnFlight?.price || 0);

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 text-white mb-4">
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
      {/*  main content */}
      <div className='flex justify-center' >

        <ReturnFilters
          filters={filters}
          setFilters={setFilters}
          onReset={resetFilters}
          priceSummaries={priceSummaries}
        />

        <div className="max-w-12xl w-245">



          {activeSearchParams.returnDate && (
            <div className="space-y-6">

              {/* Paired Flights Display */}
              <div className="space-y-4">
                {pairedFlights.slice(0, displayLimit).map((pair) => (
                  <PairedFlightCard
                    key={pair.combinationId}
                    departureFlight={pair.departure}
                    returnFlight={pair.return}
                    totalFare={pair.totalFare}
                    currency={pair.currency}
                    isSelected={
                      selectedDepartureFlight?.id === pair.departure.id &&
                      selectedReturnFlight?.id === pair.return.id
                    }
                    onSelect={async () => {

                      // setSelectedDepartureFlight(pair.departure);
                      // setSelectedReturnFlight(pair.return);

                      try {

                        const departureSegmentId = pair.departure.searchId?.toString().split(',')[0];
                        const returnSegmentId = pair.return.searchId?.toString().split(',')[0];

                        if (!departureSegmentId || !returnSegmentId) {
                          console.error("Segment IDs not found");
                          return;
                        }


                        setIsFetching(true);


                        const [departureDetails, returnDetails] = await Promise.all([
                          getFlightDetailsBySegmentId(departureSegmentId),
                          getFlightDetailsBySegmentId(returnSegmentId)
                        ]);

                        console.log("Departure details:", departureDetails);
                        console.log("Return details:", returnDetails);


                        setReturnFareModalData({
                          departureDetails,
                          returnDetails,
                          pairData: pair
                        });

                        setShowReturnFareModal(true);

                      } catch (error) {
                        console.error('Failed to fetch flight details for fare selection:', error);

                      } finally {
                        setIsFetching(false);
                      }
                    }}
                    onDeselect={() => {
                      setSelectedDepartureFlight(null);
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
                    activeSearchParams={{
                      ...activeSearchParams,
                      returnDate: activeSearchParams.returnDate || ''
                    }}
                  />
                ))}
              </div>

              {/* Loading State */}
              {isFetching && !cursor && (
                <div className="py-2">
                  <FlightLoader />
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
              {!isFetching && !fetchError && pairedFlights.length === 0 && (
                <div className="p-12 text-center bg-white rounded-lg border border-gray-200">
                  <Plane className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-600 font-medium text-lg">No flights found</p>
                  <p className="text-gray-400 text-sm mt-1">Try adjusting your search criteria</p>
                </div>
              )}

              {/* Observer for Infinite Scroll Loading */}
              {(isFetching && cursor) && (
                <div className="py-6 flex flex-col items-center justify-center bg-gray-50 rounded-xl border border-dashed border-gray-200">
                   <div className="flex gap-1 mb-2">
                    <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce delay-150"></div>
                    <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce delay-300"></div>
                  </div>
                  <p className="text-sm font-medium text-gray-500">Fetching more flights...</p>
                </div>
              )}
              {pairedFlights.length > displayLimit && <div ref={observerRef} className="h-10" />}
            </div>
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
        <div ref={observerRef} />

{isFetching && (
  <div style={{ textAlign: "center", padding: "10px" }}>
    Loading more flights...
  </div>
)}
      </div>

    </div>
  );
}
