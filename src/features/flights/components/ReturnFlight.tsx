import { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { ArrowLeft, Loader2 } from 'lucide-react';
// import { searchFlights } from '../../../api/flights.api';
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
import { getReviewDetails, searchReturnFlights } from '../../../api/flightService.api';

export default function ReturnFlight({ searchParams, onBack, onBookNow }: ReturnFlightProps) {
  const { success, error } = useToast();
  const hasFetched = useRef(false);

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
  const [isBooking, setIsBooking] = useState(false);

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

  // Replace the fetchFlights function in ReturnFlight.tsx with this updated version:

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

      // Call the new searchReturnFlights API
      const response = await searchReturnFlights(payload);
      sessionStorage.setItem('returnFlightSessionId', response.data.sessionId);


      console.log('API Response:', JSON.stringify(response, null, 2)); // Debug log

      if (response && response.success !== false) {
        let onwardFlightsList: Flight[] = [];
        let returnFlightsList: Flight[] = [];

        // Extract flights from the correct nested structure: data.flights.onward and data.flights.return
        const onwardData = response?.data?.flights?.onward || [];
        const returnData = response?.data?.flights?.return || [];

        // Map onward flights
        if (Array.isArray(onwardData) && onwardData.length > 0) {
          onwardFlightsList = onwardData.map((flight: any) => ({
            flightId: flight.flightKey || flight.id,
            id: flight.flightKey || flight.id,
            airline: flight.airline,
            airlineCode: flight.airlineCode,
            flightNumber: flight.flightNumber,
            departure: {
              airportCode: flight.from?.airportCode,
              airport: flight.from?.city,
              time: flight.from?.time,
              date: flight.from?.date,
              datetime: flight.from?.date ? `${flight.from.date} ${flight.from.time}` : null,
              terminal: flight.from?.terminal,
            },
            arrival: {
              airportCode: flight.to?.airportCode,
              airport: flight.to?.city,
              time: flight.to?.time,
              date: flight.to?.date,
              datetime: flight.to?.date ? `${flight.to.date} ${flight.to.time}` : null,
              terminal: flight.to?.terminal,
            },
            duration: flight.duration,
            stops: flight.stops || 0,
            price: flight.price || 0,
            currency: '₹',
            class: flight.cabinClass || '',
            searchId: response.sessionId || flight.flightKey,
            segmentId: flight.flightKey,
            isRefundable: false,
            baggage: null,
            fareOptions: flight.fareOptions || [{
              totalFare: flight.price,
              cabinClass: flight.cabinClass,
              priceId: flight.priceId
            }],
          }));
        }

        // Map return flights
        if (Array.isArray(returnData) && returnData.length > 0) {
          returnFlightsList = returnData.map((flight: any) => ({
            flightId: flight.flightKey || flight.id,
            id: flight.flightKey || flight.id,
            airline: flight.airline,
            airlineCode: flight.airlineCode,
            flightNumber: flight.flightNumber,
            departure: {
              airportCode: flight.from?.airportCode,
              airport: flight.from?.city,
              time: flight.from?.time,
              date: flight.from?.date,
              datetime: flight.from?.date ? `${flight.from.date} ${flight.from.time}` : null,
              terminal: flight.from?.terminal,
            },
            arrival: {
              airportCode: flight.to?.airportCode,
              airport: flight.to?.city,
              time: flight.to?.time,
              date: flight.to?.date,
              datetime: flight.to?.date ? `${flight.to.date} ${flight.to.time}` : null,
              terminal: flight.to?.terminal,
            },
            duration: flight.duration,
            stops: flight.stops || 0,
            price: flight.price || 0,
            currency: '₹',
            class: flight.cabinClass || '',
            searchId: response.sessionId || flight.flightKey,
            segmentId: flight.flightKey,
            isRefundable: false,
            baggage: null,
            fareOptions: flight.fareOptions || [{
              totalFare: flight.price,
              cabinClass: flight.cabinClass,
              priceId: flight.priceId
            }],
          }));
        }

        console.log('Mapped Onward Flights:', onwardFlightsList);
        console.log('Mapped Return Flights:', returnFlightsList);

        if (isLoadMore) {
          setOnwardFlights(prev => [...prev, ...onwardFlightsList]);
          setReturnFlights(prev => [...prev, ...returnFlightsList]);
          if (onwardFlightsList.length > 0 || returnFlightsList.length > 0) {
            success(`Loaded ${onwardFlightsList.length} onward and ${returnFlightsList.length} return flights`, 'Success');
          }
        } else {
          setOnwardFlights(onwardFlightsList);
          setReturnFlights(returnFlightsList);

          // Debug: Check if state is being set
          console.log('Setting onward flights:', onwardFlightsList.length);
          console.log('Setting return flights:', returnFlightsList.length);
        }

        // Update cursor/pagination info if available
        setOnwardNextCursor(response.data?.onwardNextCursor || null);
        setReturnNextCursor(response.data?.returnNextCursor || null);
        setOnwardHasMore(response.data?.onwardHasMore || false);
        setReturnHasMore(response.data?.returnHasMore || false);
        setTotalOnwardFlights(onwardFlightsList.length);
        setTotalReturnFlights(returnFlightsList.length);

        if (!isLoadMore) {
          setSelectedOnwardFlight(null);
          setSelectedReturnFlight(null);
        }

        // Show message if no flights found
        if (!isLoadMore && onwardFlightsList.length === 0 && returnFlightsList.length === 0) {
          setFetchError('No flights found for the selected route');
          error('No flights found for the selected route', 'Search Failed');
        }
      } else {
        setFetchError(response?.message || 'No flights found for the selected route');
        error(response?.message || 'No flights found for the selected route', 'Search Failed');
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
  }, [error, success]);


  // Handler for filter sidebar
  const handleFilteredFlights = (filteredFlightsData: any) => {
    // Check if the response has onward and return flights structure
    if (filteredFlightsData.onwardFlights || filteredFlightsData.returnFlights) {
      setOnwardFlights(filteredFlightsData.onwardFlights || []);
      setReturnFlights(filteredFlightsData.returnFlights || []);
      setIsFilterApplied(true);
      setOnwardHasMore(false);
      setReturnHasMore(false);
      success('Filters applied successfully', 'Success');
    }
    // If it's a one-way style response (single array of flights)
    else if (Array.isArray(filteredFlightsData)) {
      // For return flights, we need to split the response
      // You might need to adjust this based on your API response structure
      console.warn('Received one-way style response for return flight:', filteredFlightsData);
    }
  };

  useEffect(() => {
    if (hasFetched.current) return; // ✅ prevent double call
    hasFetched.current = true;

    const paramsString = sessionStorage.getItem('flightSearchParams');
    if (!paramsString) return;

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

    const fromCode = parseLocation(parsedParams.from).code;
    const toCode = parseLocation(parsedParams.to).code;

    const payload = {
      cabinClass: parsedParams.class?.toUpperCase() || 'ECONOMY',
      paxInfo: {
        ADULT: travelerDetails.adults,
        CHILD: travelerDetails.children,
        INFANT: travelerDetails.infants
      },
      routeInfos: [
        {
          fromCityOrAirport: { code: fromCode },
          toCityOrAirport: { code: toCode },
          travelDate: departureDate,
        },
        {
          fromCityOrAirport: { code: toCode },
          toCityOrAirport: { code: fromCode },
          travelDate: initialReturnDate,
        },
      ],
      searchModifiers: {
        isDirectFlight: true,
        isConnectingFlight: true,
        pft: "REGULAR"
      },
    };

    console.log("✅ FINAL PAYLOAD:", payload);

    setLastSearchPayload(payload);
    fetchFlights(payload);

  }, []); // ✅ EMPTY dependency



  const handleSearch = async (payload: any) => {
    // Extract the searchQuery from the payload (if wrapped)
    const searchQuery = payload.searchQuery || payload;

    // Extract route information
    const firstRoute = searchQuery.routeInfos?.[0];
    const secondRoute = searchQuery.routeInfos?.[1];

    if (firstRoute && secondRoute) {
      setActiveSearchParams({
        from: firstRoute.fromCityOrAirport.code,
        to: firstRoute.toCityOrAirport.code,
        departure: firstRoute.travelDate,
        returnDate: secondRoute.travelDate,
        travelers: `${searchQuery.paxInfo?.ADULT || 1} Adult, ${searchQuery.cabinClass || 'Economy'}`,
      });
    }

    setSelectedOnwardFlight(null);
    setSelectedReturnFlight(null);
    setIsFilterApplied(false);

    // Store the search payload for later use (e.g., when clearing filters)
    setLastSearchPayload(searchQuery);

    // Call fetchFlights with the search query
    await fetchFlights(searchQuery);
  };

  const handleBookNow = async () => {
    if (selectedOnwardFlight && selectedReturnFlight) {
      // Retrieve stored fare IDs from sessionStorage
      let departurePriceId = sessionStorage.getItem('selectedDepartureFareId');
      let returnPriceId = sessionStorage.getItem('selectedReturnFareId');

      console.log('Retrieved departure fare ID:', departurePriceId);
      console.log('Retrieved return fare ID:', returnPriceId);

      // Fallback to fareOptions if sessionStorage is empty
      if (!departurePriceId && selectedOnwardFlight.fareOptions && selectedOnwardFlight.fareOptions.length > 0) {
        departurePriceId = selectedOnwardFlight.fareOptions[0].priceId ||
          selectedOnwardFlight.fareOptions[0].id ||
          selectedOnwardFlight.fareOptions[0].fareId;
      }

      if (!returnPriceId && selectedReturnFlight.fareOptions && selectedReturnFlight.fareOptions.length > 0) {
        returnPriceId = selectedReturnFlight.fareOptions[0].priceId ||
          selectedReturnFlight.fareOptions[0].id ||
          selectedReturnFlight.fareOptions[0].fareId;
      }

      // Validate both IDs exist
      if (!departurePriceId || !returnPriceId) {
        alert('Missing fare information. Please select the flights again.');
        return;
      }

      setIsBooking(true);

      try {
        // Call getReviewDetails API
        const reviewResponse = await getReviewDetails({
          priceIds: [departurePriceId, returnPriceId]
        });

        if (reviewResponse.data.mappedData.status.success === false) {
          console.log("ERROR: Not get review data");
          alert("ERROR: Not get review data");
          setIsBooking(false);
          return;
        }

        const bookingId = reviewResponse.data?.mappedData?.bookingId;
        const keysToCheck = ['bookingId', 'onewayReviewData', 'ancillarySessionId'];
        keysToCheck.forEach(key => {
          if (sessionStorage.getItem(key)) {
            console.log(`Clearing existing ${key} from session storage`);
            sessionStorage.removeItem(key);
          }
        });
        sessionStorage.setItem('bookingId', bookingId);
        sessionStorage.setItem("onewayReviewData", JSON.stringify(reviewResponse.data));
        sessionStorage.setItem("ancillarySessionId", reviewResponse.data.sessionId);

        console.log('Review Details Response:', reviewResponse);

        // Check if the response is successful
        const isSuccess = reviewResponse?.success === true ||
          reviewResponse?.status === 'success' ||
          reviewResponse?.data?.success === true;

        if (isSuccess) {
          // Store review details in sessionStorage if needed
          if (reviewResponse?.data) {
            sessionStorage.setItem('reviewDetails', JSON.stringify(reviewResponse.data));
          }

          // Store the price IDs for the next step
          sessionStorage.setItem('selectedDepartureFareId', departurePriceId);
          sessionStorage.setItem('selectedReturnFareId', returnPriceId);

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
            departurePriceId: departurePriceId,
            returnPriceId: returnPriceId,
            reviewData: reviewResponse.data // Store review data
          };

          sessionStorage.setItem('selectedFlight', JSON.stringify(flightData));

          alert('Flight details confirmed! Proceeding to traveler information');

          setTimeout(() => {
            onBookNow?.();
          }, 500);
        } else {
          let errorMessage = 'Unable to get flight review details. Please try again.';

          if (reviewResponse?.message) errorMessage = reviewResponse.message;
          else if (reviewResponse?.error) errorMessage = reviewResponse.error;

          alert(errorMessage);
          setSelectedOnwardFlight(null);
          setSelectedReturnFlight(null);
        }
      } catch (err: any) {
        console.error('Error getting review details:', err);
        alert('Unable to confirm flight details. Please try again.');
      } finally {
        setIsBooking(false);
      }
    } else {
      alert('Please select both onward and return flights before proceeding');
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
              <ArrowLeft className="w-5 h-5 mt-24 text-gray-700" />
            </button>
            <h1 className="text-xl font-bold mt-22 text-gray-900">Search Results</h1>
          </div>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4 pb-2">
            <CommonSearchBar
              onSearch={handleSearch}
              isLoading={isFetching}
              initialParams={{
                tripType: 'return',
                from: activeSearchParams.from,
                to: activeSearchParams.to,
                departureDate: activeSearchParams.departure,
                returnDate: activeSearchParams.returnDate,
                cabinClass: (() => {
                  // Get cabin class from sessionStorage
                  const paramsString = sessionStorage.getItem('flightSearchParams');
                  if (paramsString) {
                    const parsedParams = JSON.parse(paramsString);
                    const cabinClass = parsedParams.class || parsedParams.cabinClass;
                    console.log('Loaded cabin class from sessionStorage:', cabinClass);
                    return cabinClass?.toUpperCase() || 'ECONOMY';
                  }
                  return 'ECONOMY';
                })(),
                paxInfo: (() => {
                  // Get pax info from sessionStorage
                  const paramsString = sessionStorage.getItem('flightSearchParams');
                  if (paramsString) {
                    const parsedParams = JSON.parse(paramsString);
                    const travelerDetails = parsedParams.travelerDetails || parsedParams.paxInfo;
                    return {
                      ADULT: travelerDetails?.adults || travelerDetails?.ADULT || 1,
                      CHILD: travelerDetails?.children || travelerDetails?.CHILD || 0,
                      INFANT: travelerDetails?.infants || travelerDetails?.INFANT || 0,
                    };
                  }
                  return { ADULT: 1, CHILD: 0, INFANT: 0 };
                })(),
              }}
            />
          </div>
        </div>
      </div>

      {/* Date Selector */}
      {/* <div className="border-b border-gray-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <DateSelector
            dates={getDatesWithPrices()}
            selectedDate={selectedDate}
            onSelectDate={handleDateSelect}
          />
        </div>
      </div> */}

      {/* Main Content - Sidebar + Flight Lists in a Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex gap-6">
          {/* Left Sidebar - Filters */}
          <div className="w-80 flex-shrink-0">
            <div className="sticky top-24 max-h-[calc(100vh-6rem)] overflow-y-auto scrollbar-hide">
              <FlightFilterSidebar
                searchQuery={lastSearchPayload}
                onFilterChange={handleFilteredFlights}
                onLoadingChange={setIsFilterLoading}
                onError={(errorMsg) => error(errorMsg, 'Filter Error')}
                flightType="return"
              />
            </div>
          </div>

          {/* Right Content - Flight Lists with Independent Scrolling */}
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

            {/* Flight Lists - Displayed in a Row with Independent Scrolling */}
            {!isFetching && !isFilterLoading && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" style={{ height: 'calc(100vh - 6rem)' }}>
                {/* Onward Flights Column with Independent Scroll - Hidden Scrollbar */}
                <div className="overflow-y-auto pr-2 scrollbar-hide">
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
                  />
                </div>

                {/* Return Flights Column with Independent Scroll - Hidden Scrollbar */}
                <div className="overflow-y-auto pr-2 scrollbar-hide">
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
                  />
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
                disabled={isBooking}
                className={`px-8 py-3 bg-blue-600 text-white font-bold rounded-lg shadow-lg hover:bg-blue-700 transition-all ${isBooking ? 'opacity-75 cursor-not-allowed' : ''
                  }`}
              >
                {isBooking ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-5 h-5 text-white animate-spin" />
                    <span>Processing...</span>
                  </div>
                ) : (
                  'Book Now'
                )}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Loading Overlay for API Call */}
      {isBooking && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
          <div className="bg-white rounded-lg p-6 flex items-center gap-3 shadow-xl">
            <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
            <p className="text-gray-700 font-medium">Confirming your booking...</p>
          </div>
        </div>
      )}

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