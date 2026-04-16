import { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { searchFlights } from '../../../api/flights.api';
import { Flight, ReturnFlightProps } from '../types/types.returnFlight';
import { parseLocation } from '../utils/utils';
import CommonSearchBar from './Common/CommonSearchBar';
import FlightDetailsModal from './modals/FlightDetailsModal';
import { getFlightDetailsBySegmentId, checkPriceAvailability } from '../../../api/flights.api';
import DateSelector from './Common/DateSelector';
import FlightFilterSidebar from './Common/filterSidebar';
import { useToast } from '../components/useToast';
import ToastContainer from '../components/ToastContainer';
import FlightList from './ReturnFlight/FlightList';

export default function ReturnFlight({ searchParams, onBack, onBookNow }: ReturnFlightProps) {
  const { success, error } = useToast();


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

  const [onwardFlights, setOnwardFlights] = useState<Flight[]>([]);
  const [returnFlights, setReturnFlights] = useState<Flight[]>([]);
  const [selectedOnwardFlight, setSelectedOnwardFlight] = useState<Flight | null>(null);
  const [selectedReturnFlight, setSelectedReturnFlight] = useState<Flight | null>(null);
  const [showFareOptionsModal, setShowFareOptionsModal] = useState(false);
  const [selectedFareClass, setSelectedFareClass] = useState('');
  const [showFlightDetailsModal, setShowFlightDetailsModal] = useState(false);
  const [modalFlight, setModalFlight] = useState<Flight | null>(null);
  const [isFetching, setIsFetching] = useState(false);
  const [fetchError, setFetchError] = useState('');
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalOnwardFlights, setTotalOnwardFlights] = useState(0);
  const [totalReturnFlights, setTotalReturnFlights] = useState(0);

  const [selectedDate, setSelectedDate] = useState(activeSearchParams.departure);

  // State for filter sidebar
  const [lastSearchPayload, setLastSearchPayload] = useState<any>(null);
  const [isFilterLoading, setIsFilterLoading] = useState(false);
  const [isFilterApplied, setIsFilterApplied] = useState(false);

  // Cursor-based pagination states
  const [onwardNextCursor, setOnwardNextCursor] = useState<string | null>(null);
  const [returnNextCursor, setReturnNextCursor] = useState<string | null>(null);
  const [onwardHasMore, setOnwardHasMore] = useState(true);
  const [returnHasMore, setReturnHasMore] = useState(true);
  const [isLoadingMoreOnward, setIsLoadingMoreOnward] = useState(false);
  const [isLoadingMoreReturn, setIsLoadingMoreReturn] = useState(false);
  const [departureFareRuleData, setDepartureFareRuleData] = useState<any>(null);
  const [returnFareRuleData, setReturnFareRuleData] = useState<any>(null);

  const handleFareRuleLoaded = (fareRuleData: any, flightType: string, fareId: string) => {
    if (flightType === 'departure') {
      setDepartureFareRuleData(fareRuleData);
    } else {
      setReturnFareRuleData(fareRuleData);
    }
    success('Fare details loaded successfully', 'Success');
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
        dateStr: dateStr || '',
        isSelected: dateStr === selectedDate,
      });
    }

    return dates;
  };

  const handleDateSelect = (dateStr: string) => {
    setSelectedDate(dateStr);
    setActiveSearchParams(prev => ({
      ...prev,
      departure: dateStr
    }));
  };

  const fetchFlights = useCallback(async (payload: any, isLoadMore = false, onwardCursor?: string | null, returnCursor?: string | null) => {
    try {
      if (isLoadMore) {
        if (onwardCursor) setIsLoadingMoreOnward(true);
        if (returnCursor) setIsLoadingMoreReturn(true);
      } else {
        setIsFetching(true);
        setOnwardFlights([]);
        setReturnFlights([]);
        setOnwardNextCursor(null);
        setReturnNextCursor(null);
        setOnwardHasMore(true);
        setReturnHasMore(true);
        setIsFilterApplied(false);
      }

      setFetchError('');

      const requestPayload: any = {
        searchQuery: payload.searchQuery,
        limit: itemsPerPage,
      };

      if (onwardCursor) {
        requestPayload.onwardCursor = onwardCursor;
      }
      if (returnCursor) {
        requestPayload.returnCursor = returnCursor;
      }

      const response = await searchFlights(requestPayload);

      if (response.success && response.data) {
        const onwardFlightsList: Flight[] = response.data.onwardFlights?.map((flight: any) => ({
          flightId: flight.flightId,
          id: flight.flightId,
          airline: flight.airline,
          airlineCode: flight.airline?.code,
          flightNumber: flight.flightNumber,
          departure: {
            airportCode: flight.departure?.airportCode,
            airport: flight.departure?.airportName,
            time: flight.departure?.time,
            date: flight.departure?.date,
            datetime: flight.departure?.datetime,
            terminal: flight.departure?.terminal,
          },
          arrival: {
            airportCode: flight.arrival?.airportCode,
            airport: flight.arrival?.airportName,
            time: flight.arrival?.time,
            date: flight.arrival?.date,
            datetime: flight.arrival?.datetime,
            terminal: flight.arrival?.terminal,
          },
          duration: flight.duration,
          stops: flight.stops,
          price: flight.fareOptions?.[0]?.totalFare || 0,
          currency: '₹',
          class: flight.fareOptions?.[0]?.cabinClass || '',
          searchId: flight.segmentId,
          segmentId: flight.segmentId,
          isRefundable: flight.fareOptions?.[0]?.refundable || false,
          baggage: flight.fareOptions?.[0]?.baggage,
          fareOptions: flight.fareOptions,
        })) || [];

        const returnFlightsList: Flight[] = response.data.returnFlights?.map((flight: any) => ({
          flightId: flight.flightId,
          id: flight.flightId,
          airline: flight.airline,
          airlineCode: flight.airline?.code,
          flightNumber: flight.flightNumber,
          departure: {
            airportCode: flight.departure?.airportCode,
            airport: flight.departure?.airportName,
            time: flight.departure?.time,
            date: flight.departure?.date,
            datetime: flight.departure?.datetime,
            terminal: flight.departure?.terminal,
          },
          arrival: {
            airportCode: flight.arrival?.airportCode,
            airport: flight.arrival?.airportName,
            time: flight.arrival?.time,
            date: flight.arrival?.date,
            datetime: flight.arrival?.datetime,
            terminal: flight.arrival?.terminal,
          },
          duration: flight.duration,
          stops: flight.stops,
          price: flight.fareOptions?.[0]?.totalFare || 0,
          currency: '₹',
          class: flight.fareOptions?.[0]?.cabinClass || '',
          searchId: flight.segmentId,
          segmentId: flight.segmentId,
          isRefundable: flight.fareOptions?.[0]?.refundable || false,
          baggage: flight.fareOptions?.[0]?.baggage,
          fareOptions: flight.fareOptions,
        })) || [];

        if (isLoadMore) {
          setOnwardFlights(prev => [...prev, ...onwardFlightsList]);
          setReturnFlights(prev => [...prev, ...returnFlightsList]);
          success(`Loaded ${onwardFlightsList.length} onward and ${returnFlightsList.length} return flights`, 'Success');
        } else {
          setOnwardFlights(onwardFlightsList);
          setReturnFlights(returnFlightsList);
        }

        setOnwardNextCursor(response.data.onwardNextCursor || null);
        setReturnNextCursor(response.data.returnNextCursor || null);
        setOnwardHasMore(response.data.onwardHasMore || false);
        setReturnHasMore(response.data.returnHasMore || false);
        setTotalOnwardFlights(response.data.totalOnwardFlights || 0);
        setTotalReturnFlights(response.data.totalReturnFlights || 0);

        if (!isLoadMore) {
          setSelectedOnwardFlight(null);
          setSelectedReturnFlight(null);
        }
      } else {
        setFetchError('No flights found for the selected route');
        error('No flights found for the selected route', 'Search Failed');
      }
    } catch (err) {
      console.error('Error fetching flights:', err);
      setFetchError('An error occurred while searching for flights');
      error('An error occurred while searching for flights', 'Error');
    } finally {
      setIsFetching(false);
      setIsLoadingMoreOnward(false);
      setIsLoadingMoreReturn(false);
    }
  }, [error, itemsPerPage]);

  const handleFilteredFlights = (filteredFlightsData: any) => {
    if (filteredFlightsData.onwardFlights) {
      setOnwardFlights(filteredFlightsData.onwardFlights);
      setReturnFlights(filteredFlightsData.returnFlights || []);
      setIsFilterApplied(true);
      setOnwardHasMore(false);
      setReturnHasMore(false);
      success('Filters applied successfully', 'Success');
    }
  };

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

      // ✅ Store traveler counts for later use
      sessionStorage.setItem('travelerCounts', JSON.stringify(travelerDetails));

      const payload = {
        searchQuery: {
          cabinClass: parsedParams.class?.toUpperCase() || '',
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
      };

      setLastSearchPayload(payload);
      fetchFlights(payload);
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

    setSelectedOnwardFlight(null);
    setSelectedReturnFlight(null);
    setIsFilterApplied(false);
    setLastSearchPayload(payload);

    fetchFlights(payload);
  };

  const handleBookNow = async () => {
    if (selectedOnwardFlight && selectedReturnFlight) {

      console.log('=== PRICE ID DEBUGGING ===');
      console.log('Selected Onward Flight:', selectedOnwardFlight);
      console.log('Selected Return Flight:', selectedReturnFlight);
      console.log('Onward fareOptions:', selectedOnwardFlight.fareOptions);
      console.log('Return fareOptions:', selectedReturnFlight.fareOptions);

      // Disable the button while processing
      const bookNowButton = document.querySelector('button[class*="bg-blue-600"]') as HTMLButtonElement;
      if (bookNowButton) {
        bookNowButton.disabled = true;
        bookNowButton.textContent = 'Checking Prices...';
      }

      try {
        // Extract price IDs from selected flights
        const priceIds: string[] = [];
        let departurePriceId = null;
        let returnPriceId = null;

        // Get price ID from onward flight
        if (selectedOnwardFlight.fareOptions && selectedOnwardFlight.fareOptions.length > 0) {
          departurePriceId = selectedOnwardFlight.fareOptions[0].priceId ||
            selectedOnwardFlight.fareOptions[0].id ||
            selectedOnwardFlight.fareOptions[0].fareId;
          if (departurePriceId) {
            priceIds.push(departurePriceId);
            console.log('Onward Price ID:', departurePriceId);
          }
        }

        // Get price ID from return flight
        if (selectedReturnFlight.fareOptions && selectedReturnFlight.fareOptions.length > 0) {
          returnPriceId = selectedReturnFlight.fareOptions[0].priceId ||
            selectedReturnFlight.fareOptions[0].id ||
            selectedReturnFlight.fareOptions[0].fareId;
          if (returnPriceId) {
            priceIds.push(returnPriceId);
            console.log('Return Price ID:', returnPriceId);
          }
        }

        // Validate priceIds
        if (priceIds.length === 0) {
          error('Unable to find price information for selected flights. Please try selecting the flights again.', 'Missing Information');
          return;
        }

        // Get searchId
        const searchId = selectedOnwardFlight.searchId ||
          selectedReturnFlight.searchId ||
          selectedOnwardFlight.segmentId ||
          selectedReturnFlight.segmentId;

        console.log('Price IDs to check:', priceIds);
        console.log('Search ID:', searchId);

        // Call the price availability API
        const availabilityResponse = await checkPriceAvailability(priceIds, searchId);
        console.log('Availability Response:', availabilityResponse);

        // Check if API call was successful
        const isSuccess = availabilityResponse?.success === true ||
          availabilityResponse?.status === 'success' ||
          availabilityResponse?.data?.success === true;

        if (isSuccess) {
          // ✅ Extract bookingId and price IDs from the response
          let bookingId = null;
          let responseDeparturePriceId = null;
          let responseReturnPriceId = null;

          // Try different response structures
          if (availabilityResponse?.data) {
            bookingId = availabilityResponse.data.bookingId ||
              availabilityResponse.data.booking_id ||
              availabilityResponse.data.id;

            // If the response contains price information for each flight
            if (availabilityResponse.data.flights && Array.isArray(availabilityResponse.data.flights)) {
              responseDeparturePriceId = availabilityResponse.data.flights[0]?.priceId ||
                availabilityResponse.data.flights[0]?.id;
              responseReturnPriceId = availabilityResponse.data.flights[1]?.priceId ||
                availabilityResponse.data.flights[1]?.id;
            }
          } else if (availabilityResponse?.bookingId) {
            bookingId = availabilityResponse.bookingId;
          }

          // If we don't have response price IDs, use the original ones
          const finalDeparturePriceId = responseDeparturePriceId || departurePriceId;
          const finalReturnPriceId = responseReturnPriceId || returnPriceId;

          console.log('Extracted Booking ID:', bookingId);
          console.log('Departure Price ID:', finalDeparturePriceId);
          console.log('Return Price ID:', finalReturnPriceId);

          // ✅ Store IDs in sessionStorage
          if (bookingId) {
            sessionStorage.setItem('bookingId', bookingId);
            sessionStorage.setItem('priceAvailabilityResponse', JSON.stringify({
              data: availabilityResponse.data || availabilityResponse,
              bookingId: bookingId,
              timestamp: new Date().toISOString()
            }));
            console.log('✅ Booking ID stored in sessionStorage:', bookingId);
          } else {
            console.warn('⚠️ No bookingId found in availability response');
          }

          // Store individual price IDs
          if (finalDeparturePriceId) {
            sessionStorage.setItem('selectedDepartureFareId', finalDeparturePriceId);
            console.log('✅ Departure Price ID stored:', finalDeparturePriceId);
          }

          if (finalReturnPriceId) {
            sessionStorage.setItem('selectedReturnFareId', finalReturnPriceId);
            console.log('✅ Return Price ID stored:', finalReturnPriceId);
          }

          // Store complete flight details
          const totalPrice = (selectedOnwardFlight.price || 0) + (selectedReturnFlight.price || 0);
          const flightData = {
            tripType: 'return',
            totalFare: totalPrice,
            currency: selectedOnwardFlight.currency || '₹',
            onwardFlight: selectedOnwardFlight,
            returnFlight: selectedReturnFlight,
            from: fromLocation.code,
            to: toLocation.code,
            departureDate: activeSearchParams.departure,
            returnDate: activeSearchParams.returnDate,
            priceAvailability: availabilityResponse?.data || availabilityResponse,
            priceCheckSuccess: true,
            bookingId: bookingId,
            departurePriceId: finalDeparturePriceId,
            returnPriceId: finalReturnPriceId,
            timestamp: new Date().toISOString()
          };

          sessionStorage.setItem('selectedFlight', JSON.stringify(flightData));

          // ✅ Store round trip booking data separately
          const roundTripData = {
            bookingId: bookingId,
            departureFlight: {
              flight: selectedOnwardFlight,
              priceId: finalDeparturePriceId,
              segmentId: selectedOnwardFlight.segmentId
            },
            returnFlight: {
              flight: selectedReturnFlight,
              priceId: finalReturnPriceId,
              segmentId: selectedReturnFlight.segmentId
            },
            totalPrice: totalPrice,
            currency: selectedOnwardFlight.currency || '₹',
            travelerDetails: {
              adults: lastSearchPayload?.searchQuery?.paxInfo?.ADULT || 1,
              children: lastSearchPayload?.searchQuery?.paxInfo?.CHILD || 0,
              infants: lastSearchPayload?.searchQuery?.paxInfo?.INFANT || 0
            }
          };

          sessionStorage.setItem('roundTripBookingData', JSON.stringify(roundTripData));
          console.log('✅ Round trip booking data stored:', roundTripData);

          success('Price confirmed! Proceeding to traveler information', 'Success');

          // Small delay to show success message before redirect
          setTimeout(() => {
            onBookNow?.();
          }, 500);
        } else {
          // API returned unsuccessful response
          const errorMessage = availabilityResponse?.message ||
            availabilityResponse?.error ||
            'Flight prices have changed or are no longer available. Please search again.';
          error(errorMessage, 'Price Check Failed');

          // Refresh the flight search to get updated prices
          if (lastSearchPayload) {
            setTimeout(() => {
              fetchFlights(lastSearchPayload);
            }, 2000);
          }
        }
      } catch (err: any) {
        console.error('Error checking price availability:', err);

        // Error handling remains the same...
        let errorMsg = 'Unable to confirm flight prices. Please try again.';

        if (err?.response?.data) {
          if (typeof err.response.data === 'string') {
            errorMsg = err.response.data;
          } else if (err.response.data.message) {
            errorMsg = err.response.data.message;
          } else if (err.response.data.error) {
            errorMsg = err.response.data.error;
          }
        } else if (err?.message) {
          errorMsg = err.message;
        }

        error(errorMsg, 'Booking Failed');

        if (lastSearchPayload && (err?.response?.status === 400 || err?.response?.status === 409)) {
          setTimeout(() => {
            error('Refreshing flight results with updated prices...', 'Refreshing');
            fetchFlights(lastSearchPayload);
          }, 2000);
        }
      } finally {
        // Re-enable the button
        if (bookNowButton) {
          bookNowButton.disabled = false;
          bookNowButton.textContent = 'Book Now';
        }
      }
    } else {
      error('Please select both onward and return flights before proceeding', 'Selection Required');
    }
  };

  const handleSelectFlight = async (flight: Flight, type: 'onward' | 'return') => {
    if (type === 'onward') {
      setSelectedOnwardFlight(flight);
    } else {
      setSelectedReturnFlight(flight);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="sticky top-0 z-30 bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-gray-700" />
            </button>
            <h1 className="text-xl font-bold text-gray-900">Search Results</h1>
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
              cabinClass: '',
            }}
          />
        </div>
      </div>

      {/* Date Selector */}
      <div className="border-b border-gray-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <DateSelector
            dates={getDatesWithPrices()}
            selectedDate={selectedDate}
            onSelectDate={handleDateSelect}
          />
        </div>
      </div>

      {/* Main Content - Sidebar + Flight Lists in a Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex gap-6">
          {/* Left Sidebar - Filters */}
          <div className="w-80 flex-shrink-0">
            <div className="sticky top-24 max-h-[calc(100vh-6rem)] overflow-y-auto scrollbar-hide">
              <FlightFilterSidebar
                searchQuery={lastSearchPayload?.searchQuery}
                onFilterChange={handleFilteredFlights}
                onLoadingChange={setIsFilterLoading}
                onError={(errorMsg) => error(errorMsg, 'Filter Error')}
              />
            </div>
          </div>

          {/* Right Content - Flight Lists in a Row with Independent Scroll */}
          <div className="flex-1 min-w-0">
            {/* Filter Applied Indicator */}
            {isFilterApplied && (
              <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-700">
                  Showing filtered results •
                  <button
                    onClick={() => {
                      setIsFilterApplied(false);
                      if (lastSearchPayload) {
                        fetchFlights(lastSearchPayload);
                      }
                    }}
                    className="ml-2 underline hover:text-blue-900 font-medium"
                  >
                    Clear filters
                  </button>
                </p>
              </div>
            )}

            {/* Loading State */}
            {(isFetching || isFilterLoading) && (
              <div className="flex items-center justify-center py-20">
                <div className="text-center">
                  <Loader2 className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900">Searching for flights</h3>
                  <p className="text-gray-500">Finding the best deals for you...</p>
                </div>
              </div>
            )}

            {/* Flight Lists - Displayed in a Row with Independent Scroll */}
            {!isFetching && !isFilterLoading && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Onward Flights Column - Independent Scroll */}
                <div className="flex flex-col" style={{ height: 'calc(100vh - 6rem)' }}>
                  <div className="flex-shrink-0">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <h2 className="text-lg font-bold text-gray-900">Departure Flights</h2>
                        <p className="text-sm text-gray-500">
                          {fromLocation.code} → {toLocation.code}
                        </p>
                        {totalOnwardFlights > 0 && (
                          <p className="text-xs text-gray-400 mt-1">
                            {onwardFlights.length} of {totalOnwardFlights} flights
                          </p>
                        )}
                      </div>
                      <div className="text-sm text-gray-600 bg-gray-100 px-3 py-1.5 rounded-lg">
                        📅 {activeSearchParams.departure ? new Date(activeSearchParams.departure).toLocaleDateString('en-US', {
                          weekday: 'short',
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric'
                        }) : 'Date not set'}
                      </div>
                    </div>
                  </div>
                  <div className="flex-1 overflow-y-auto scrollbar-hide space-y-3 pr-2">
                    <FlightList
                      title="Departure Flights"
                      flights={onwardFlights}
                      selectedFlight={selectedOnwardFlight}
                      onSelectFlight={(flight) => handleSelectFlight(flight, 'onward')}
                      onDeselectFlight={() => setSelectedOnwardFlight(null)}
                      onViewDetails={async (flight) => {
                        try {
                          const segmentId = flight.segmentId?.split(',')[0];
                          if (!segmentId) return;
                          const response = await getFlightDetailsBySegmentId(segmentId);
                          setModalFlight(response);
                          setShowFlightDetailsModal(true);
                        } catch (error) {
                          console.error('Error fetching flight details:', error);
                        }
                      }}
                      fromCode={fromLocation.code}
                      toCode={toLocation.code}
                      date={activeSearchParams.departure}
                      isLoading={false}
                      onFareRuleLoaded={handleFareRuleLoaded}
                      isReturnFlight={true}
                      scrollable={false}
                    />

                    {/* Load More Button for Onward Flights */}
                    {onwardHasMore && !isFilterApplied && (
                      <div className="mt-4 pt-2">
                        <button
                          onClick={() => fetchFlights(lastSearchPayload, true, onwardNextCursor, null)}
                          disabled={isLoadingMoreOnward}
                          className="w-full py-2.5 px-4 bg-white border border-blue-300 text-blue-600 font-medium rounded-lg hover:bg-blue-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isLoadingMoreOnward ? (
                            <div className="flex items-center justify-center gap-2">
                              <Loader2 className="w-4 h-4 animate-spin" />
                              <span>Loading more flights...</span>
                            </div>
                          ) : (
                            'Load More Departure Flights'
                          )}
                        </button>
                      </div>
                    )}

                    {/* Show message when all flights are loaded */}
                    {!onwardHasMore && onwardFlights.length > 0 && totalOnwardFlights > 0 && (
                      <div className="mt-4 pt-2 text-center">
                        <p className="text-xs text-gray-400">
                          Showing all {totalOnwardFlights} departure flights
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Return Flights Column - Independent Scroll */}
                <div className="flex flex-col" style={{ height: 'calc(100vh - 6rem)' }}>
                  <div className="flex-shrink-0">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <h2 className="text-lg font-bold text-gray-900">Return Flights</h2>
                        <p className="text-sm text-gray-500">
                          {toLocation.code} → {fromLocation.code}
                        </p>
                        {totalReturnFlights > 0 && (
                          <p className="text-xs text-gray-400 mt-1">
                            {returnFlights.length} of {totalReturnFlights} flights
                          </p>
                        )}
                      </div>
                      <div className="text-sm text-gray-600 bg-gray-100 px-3 py-1.5 rounded-lg">
                        📅 {activeSearchParams.returnDate ? new Date(activeSearchParams.returnDate).toLocaleDateString('en-US', {
                          weekday: 'short',
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric'
                        }) : 'Date not set'}
                      </div>
                    </div>
                  </div>
                  <div className="flex-1 overflow-y-auto scrollbar-hide space-y-3 pr-2">
                    <FlightList
                      title="Return Flights"
                      flights={returnFlights}
                      selectedFlight={selectedReturnFlight}
                      onSelectFlight={(flight) => handleSelectFlight(flight, 'return')}
                      onDeselectFlight={() => setSelectedReturnFlight(null)}
                      onViewDetails={async (flight) => {
                        try {
                          const segmentId = flight.segmentId?.split(',')[0];
                          if (!segmentId) return;
                          const response = await getFlightDetailsBySegmentId(segmentId);
                          setModalFlight(response);
                          setShowFlightDetailsModal(true);
                        } catch (error) {
                          console.error('Error fetching flight details:', error);
                        }
                      }}
                      fromCode={toLocation.code}
                      toCode={fromLocation.code}
                      date={activeSearchParams.returnDate}
                      isLoading={false}
                      onFareRuleLoaded={handleFareRuleLoaded}
                      isReturnFlight={true}
                      scrollable={false}
                    />

                    {/* Load More Button for Return Flights */}
                    {returnHasMore && !isFilterApplied && (
                      <div className="mt-4 pt-2">
                        <button
                          onClick={() => fetchFlights(lastSearchPayload, true, null, returnNextCursor)}
                          disabled={isLoadingMoreReturn}
                          className="w-full py-2.5 px-4 bg-white border border-blue-300 text-blue-600 font-medium rounded-lg hover:bg-blue-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isLoadingMoreReturn ? (
                            <div className="flex items-center justify-center gap-2">
                              <Loader2 className="w-4 h-4 animate-spin" />
                              <span>Loading more flights...</span>
                            </div>
                          ) : (
                            'Load More Return Flights'
                          )}
                        </button>
                      </div>
                    )}

                    {/* Show message when all flights are loaded */}
                    {!returnHasMore && returnFlights.length > 0 && totalReturnFlights > 0 && (
                      <div className="mt-4 pt-2 text-center">
                        <p className="text-xs text-gray-400">
                          Showing all {totalReturnFlights} return flights
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Error State */}
            {fetchError && !isFetching && !isFilterLoading && (
              <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
                <p>{fetchError}</p>
              </div>
            )}
          </div>
        </div>

        {/* Book Now Button - Fixed at Bottom */}
        {selectedOnwardFlight && selectedReturnFlight && (
          <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg p-4 z-40">
            <div className="max-w-7xl mx-auto flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Price</p>
                <p className="text-2xl font-bold text-gray-900">
                  ₹ {(selectedOnwardFlight.price + selectedReturnFlight.price).toLocaleString()}
                </p>
                <p className="text-xs text-gray-500">Includes taxes and fees</p>
              </div>
              <button
                onClick={handleBookNow}
                className="px-8 py-3 bg-blue-600 text-white font-bold rounded-lg shadow-lg hover:bg-blue-700 transition-all"
              >
                Book Now
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      {showFlightDetailsModal && modalFlight && (
        <FlightDetailsModal
          isOpen={showFlightDetailsModal}
          onClose={() => setShowFlightDetailsModal(false)}
          flightDetails={modalFlight}
          flightType="departure"
        />
      )}

      <ToastContainer toasts={[]} onRemove={() => { }} />
    </div>
  );
}