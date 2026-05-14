import { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { Flight, ReturnFlightProps, PairedFlight } from '../types/types.returnFlight';
import { parseLocation } from '../utils/utils';
import CommonSearchBar from './Common/CommonSearchBar';
import FlightDetailsModal from './modals/FlightDetailsModal';
import { getFlightDetailsBySegmentId } from '../../../api/flights.api';
import FlightFilterSidebar from './Common/filterSidebar';
import { useToast } from '../components/useToast';
import ToastContainer from '../components/ToastContainer';
import FlightList from './ReturnFlight/FlightList';
import InternationalReturnFlightComboList from './ReturnFlight/InternationalReturnFlightComboList';
import { getReviewDetails, searchReturnFlights } from '../../../api/flightService.api';

export default function ReturnFlight({ searchParams, onBack, onBookNow }: ReturnFlightProps) {
  const { success, error } = useToast();
  const hasFetched = useRef(false);

  const [activeSearchParams, setActiveSearchParams] = useState({
    from: searchParams.from,
    to: searchParams.to,
    departure: searchParams.departureDate || searchParams.departure,
    returnDate: searchParams.returnDate || (() => {
      const departureDateStr = searchParams.departure || searchParams.departureDate;
      if (!departureDateStr) return '';
      const date = new Date(departureDateStr);
      date.setDate(date.getDate() + 3);
      return date.toISOString().split('T')[0];
    })(),
    travelers: searchParams.travelers,
  });

  const fromLocation = useMemo(() => parseLocation(activeSearchParams.from), [activeSearchParams.from]);
  const toLocation = useMemo(() => parseLocation(activeSearchParams.to), [activeSearchParams.to]);

  /**
   * Domestic flight states
   */
  const [onwardFlights, setOnwardFlights] = useState<Flight[]>([]);
  const [returnFlights, setReturnFlights] = useState<Flight[]>([]);
  const [selectedOnwardFlight, setSelectedOnwardFlight] = useState<Flight | null>(null);
  const [selectedReturnFlight, setSelectedReturnFlight] = useState<Flight | null>(null);

  /**
   * International flight states
   */
  const [roundTrips, setRoundTrips] = useState<PairedFlight[]>([]);
  const [selectedRoundTrip, setSelectedRoundTrip] = useState<PairedFlight | null>(null);
  const [flightType, setFlightType] = useState<'domestic' | 'international'>('domestic');

  const [showFlightDetailsModal, setShowFlightDetailsModal] = useState(false);
  const [modalFlight, setModalFlight] = useState<Flight | null>(null);
  const [isFetching, setIsFetching] = useState(false);
  const [fetchError, setFetchError] = useState('');
  const [totalOnwardFlights, setTotalOnwardFlights] = useState(0);
  const [totalReturnFlights, setTotalReturnFlights] = useState(0);
  const [isBooking, setIsBooking] = useState(false);
  const [lastSearchPayload, setLastSearchPayload] = useState<any>(null);
  const [isFilterLoading, setIsFilterLoading] = useState(false);
  const [isFilterApplied, setIsFilterApplied] = useState(false);
  const [onwardNextCursor, setOnwardNextCursor] = useState<string | null>(null);
  const [returnNextCursor, setReturnNextCursor] = useState<string | null>(null);
  const [onwardHasMore, setOnwardHasMore] = useState(true);
  const [returnHasMore, setReturnHasMore] = useState(true);
  const [isLoadingMoreOnward, setIsLoadingMoreOnward] = useState(false);
  const [isLoadingMoreReturn, setIsLoadingMoreReturn] = useState(false);
  const [departureFareRuleData, setDepartureFareRuleData] = useState<any>(null);
  const [returnFareRuleData, setReturnFareRuleData] = useState<any>(null);

  const handleFareRuleLoaded = (fareRuleData: any, flightType: string, fareId?: string) => {
    if (flightType === 'departure') {
      setDepartureFareRuleData(fareRuleData);
      if (fareId) {
        sessionStorage.setItem('selectedDepartureFareId', fareId);
      }
    } else if (flightType === 'return') {
      setReturnFareRuleData(fareRuleData);
      if (fareId) {
        sessionStorage.setItem('selectedReturnFareId', fareId);
      }
    }
    success('Fare details loaded successfully', 'Success');
  };

  const extractDateParts = (dateTimeStr: string) => {
    if (!dateTimeStr) return { date: '', day: '', time: '' };
    try {
      const date = new Date(dateTimeStr);
      const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      const day = dayNames[date.getDay()];
      const dateStr = dateTimeStr.split('T')[0];
      const timeStr = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
      return { date: dateStr, day, time: timeStr };
    } catch (error) {
      return { date: '', day: '', time: '' };
    }
  };

  const mapFlightData = (flight: any): Flight => {
    const departureDateTime = flight.departure?.datetime || flight.departure?.dateTime || flight.datetime;
    const arrivalDateTime = flight.arrival?.datetime || flight.arrival?.dateTime;

    const departureParts = extractDateParts(departureDateTime);
    const arrivalParts = extractDateParts(arrivalDateTime);

    return {
      flightId: flight.flightKey || flight.id,
      id: flight.flightKey || flight.id,
      airline: flight.airline,
      airlineCode: flight.airlineCode,
      flightNumber: flight.flightNumber,
      departure: {
        airportCode: flight.from?.airportCode || flight.departure?.airportCode,
        airport: flight.from?.city || flight.departure?.airport,
        time: departureParts.time || flight.departure?.time || flight.from?.time,
        date: departureParts.date || flight.departure?.date || flight.from?.date,
        day: departureParts.day || flight.departure?.day,
        datetime: departureDateTime,
        terminal: flight.from?.terminal || flight.departure?.terminal,
      },
      arrival: {
        airportCode: flight.to?.airportCode || flight.arrival?.airportCode,
        airport: flight.to?.city || flight.arrival?.airport,
        time: arrivalParts.time || flight.arrival?.time || flight.to?.time,
        date: arrivalParts.date || flight.arrival?.date || flight.to?.date,
        day: arrivalParts.day || flight.arrival?.day,
        datetime: arrivalDateTime,
        terminal: flight.to?.terminal || flight.arrival?.terminal,
      },
      duration: flight.duration,
      stops: flight.stops || 0,
      price: flight.price || 0,
      currency: '₹',
      class: flight.cabinClass || '',
      searchId: flight.searchId,
      segmentId: flight.flightKey,
      isRefundable: false,
      baggage: null,
      fareOptions: flight.fareOptions || [{
        totalFare: flight.price,
        cabinClass: flight.cabinClass,
        priceId: flight.priceId
      }],
    };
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
        setRoundTrips([]);
        setOnwardNextCursor(null);
        setReturnNextCursor(null);
        setOnwardHasMore(true);
        setReturnHasMore(true);
        setIsFilterApplied(false);
      }

      setFetchError('');

      const response = await searchReturnFlights(payload);
      sessionStorage.setItem('returnFlightSessionId', response.data.sessionId);

      console.log('API Response:', JSON.stringify(response, null, 2));

      if (response && response.success !== false) {

        if (response?.data?.flights?.roundTrips && response.data.flights.roundTrips.length > 0) {

          const roundTripsData = response.data.flights.roundTrips;
          const mappedRoundTrips: PairedFlight[] = roundTripsData.map((trip: any) => ({
            onward: mapFlightData(trip.onward),
            return: mapFlightData(trip.return),
            totalPrice: trip.totalPrice
          }));

          setRoundTrips(mappedRoundTrips);
          setFlightType('international');

          if (!isLoadMore && mappedRoundTrips.length === 0) {
            setFetchError('No flight combinations found for the selected route');
            error('No flight combinations found for the selected route', 'Search Failed');
          }
        } else {

          let onwardFlightsList: Flight[] = [];
          let returnFlightsList: Flight[] = [];

          const onwardData = response?.data?.flights?.onward || [];
          const returnData = response?.data?.flights?.return || [];

          if (Array.isArray(onwardData) && onwardData.length > 0) {
            onwardFlightsList = onwardData.map(mapFlightData);
          }

          if (Array.isArray(returnData) && returnData.length > 0) {
            returnFlightsList = returnData.map(mapFlightData);
          }

          console.log('Mapped Onward Flights:', onwardFlightsList.length);
          console.log('Mapped Return Flights:', returnFlightsList.length);

          if (isLoadMore) {
            setOnwardFlights(prev => [...prev, ...onwardFlightsList]);
            setReturnFlights(prev => [...prev, ...returnFlightsList]);
            if (onwardFlightsList.length > 0 || returnFlightsList.length > 0) {
              success(`Loaded ${onwardFlightsList.length} onward and ${returnFlightsList.length} return flights`, 'Success');
            }
          } else {
            setOnwardFlights(onwardFlightsList);
            setReturnFlights(returnFlightsList);
            setFlightType('domestic');
            console.log('Setting onward flights:', onwardFlightsList.length);
            console.log('Setting return flights:', returnFlightsList.length);
          }

          setTotalOnwardFlights(onwardFlightsList.length);
          setTotalReturnFlights(returnFlightsList.length);

          if (!isLoadMore && onwardFlightsList.length === 0 && returnFlightsList.length === 0) {
            setFetchError('No flights found for the selected route');
            error('No flights found for the selected route', 'Search Failed');
          }
        }

        setOnwardNextCursor(response.data?.onwardNextCursor || null);
        setReturnNextCursor(response.data?.returnNextCursor || null);
        setOnwardHasMore(response.data?.onwardHasMore || false);
        setReturnHasMore(response.data?.returnHasMore || false);

        if (!isLoadMore) {
          setSelectedOnwardFlight(null);
          setSelectedReturnFlight(null);
          setSelectedRoundTrip(null);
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


  const handleFilteredFlights = (filteredFlightsData: any) => {
    console.log('Filtered flights data received:', filteredFlightsData);

    if (filteredFlightsData?.type === 'international' || filteredFlightsData?.data?.roundTrips) {
      const roundTripsData = filteredFlightsData.data?.roundTrips || filteredFlightsData?.roundTrips;

      if (roundTripsData && Array.isArray(roundTripsData)) {
        const mappedRoundTrips = roundTripsData.map((trip: any) => ({
          onward: mapFlightData(trip.onward),
          return: mapFlightData(trip.return),
          totalPrice: trip.totalPrice
        }));
        setRoundTrips(mappedRoundTrips);
        setFlightType('international');
        setIsFilterApplied(true);
        success('Filters applied successfully', 'Success');
        return;
      }
    }

    if (filteredFlightsData?.roundTrips && Array.isArray(filteredFlightsData.roundTrips)) {
      const mappedRoundTrips = filteredFlightsData.roundTrips.map((trip: any) => ({
        onward: mapFlightData(trip.onward),
        return: mapFlightData(trip.return),
        totalPrice: trip.totalPrice
      }));
      setRoundTrips(mappedRoundTrips);
      setFlightType('international');
      setIsFilterApplied(true);
      success('Filters applied successfully', 'Success');
      return;
    }

    let onwardData = [];
    let returnData = [];

    if (filteredFlightsData?.type === 'domestic') {
      onwardData = filteredFlightsData.data?.onwardFlights || [];
      returnData = filteredFlightsData.data?.returnFlights || [];
    } else if (filteredFlightsData?.data?.flights) {
      onwardData = filteredFlightsData.data.flights.onward || [];
      returnData = filteredFlightsData.data.flights.return || [];
    } else if (filteredFlightsData?.flights) {
      onwardData = filteredFlightsData.flights.onward || [];
      returnData = filteredFlightsData.flights.return || [];
    } else if (filteredFlightsData?.onwardFlights || filteredFlightsData?.returnFlights) {
      onwardData = filteredFlightsData.onwardFlights || [];
      returnData = filteredFlightsData.returnFlights || [];
    } else {
      console.error('Unexpected filter response structure:', filteredFlightsData);
      return;
    }

    const mappedOnward = onwardData.map(mapFlightData);
    const mappedReturn = returnData.map(mapFlightData);

    setOnwardFlights(mappedOnward);
    setReturnFlights(mappedReturn);
    setFlightType('domestic');
    setIsFilterApplied(true);
    setOnwardHasMore(false);
    setReturnHasMore(false);
    success('Filters applied successfully', 'Success');
  };

  useEffect(() => {
    if (hasFetched.current) return;
    hasFetched.current = true;

    const paramsString = sessionStorage.getItem('flightSearchParams');
    if (!paramsString) return;

    const parsedParams = JSON.parse(paramsString);
    const departureDate = parsedParams.departureDate || parsedParams.departure;
    const initialReturnDate = parsedParams.returnDate || (departureDate ? (() => {
      const date = new Date(departureDate);
      date.setDate(date.getDate() + 3);
      return date.toISOString().split('T')[0];
    })() : '');

    const travelerDetails = parsedParams.travelerDetails || { adults: 1, children: 0, infants: 0 };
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

    console.log("FINAL PAYLOAD:", payload);
    setLastSearchPayload(payload);
    fetchFlights(payload);
  }, []);

  const handleSearch = async (payload: any) => {
    const searchQuery = payload.searchQuery || payload;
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
    setSelectedRoundTrip(null);
    setIsFilterApplied(false);
    setLastSearchPayload(searchQuery);
    await fetchFlights(searchQuery);
  };

  const handleBookNow = async (): Promise<void> => {
    // Handle international combo booking
    if (flightType === 'international' && selectedRoundTrip) {
      let departurePriceId: string | null = sessionStorage.getItem('selectedDepartureFareId');
      let returnPriceId: string | null = sessionStorage.getItem('selectedReturnFareId');

      if (!departurePriceId && selectedRoundTrip.onward.fareOptions && selectedRoundTrip.onward.fareOptions.length > 0) {
        const firstFareOption = selectedRoundTrip.onward.fareOptions[0];
        departurePriceId = firstFareOption?.priceId || firstFareOption?.id || firstFareOption?.fareId || null;
      }

      if (!returnPriceId && selectedRoundTrip.return.fareOptions && selectedRoundTrip.return.fareOptions.length > 0) {
        const firstFareOption = selectedRoundTrip.return.fareOptions[0];
        returnPriceId = firstFareOption?.priceId || firstFareOption?.id || firstFareOption?.fareId || null;
      }

      if (!departurePriceId || !returnPriceId) {
        alert('Missing fare information. Please select the flights again.');
        return;
      }

      setIsBooking(true);

      try {
        const reviewResponse = await getReviewDetails({ priceIds: [departurePriceId, returnPriceId] });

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
        sessionStorage.setItem("ancillarySessionId", reviewResponse.sessionId);

        const isSuccess = reviewResponse?.success === true || reviewResponse?.status === 'success' || reviewResponse?.data?.success === true;

        if (isSuccess) {
          if (reviewResponse?.data) {
            sessionStorage.setItem('reviewDetails', JSON.stringify(reviewResponse.data));
          }

          const flightData = {
            tripType: 'return',
            totalFare: selectedRoundTrip.totalPrice,
            currency: selectedRoundTrip.onward.currency || '₹',
            onwardFlight: selectedRoundTrip.onward,
            returnFlight: selectedRoundTrip.return,
            from: fromLocation.code,
            to: toLocation.code,
            departureDate: activeSearchParams.departure,
            returnDate: activeSearchParams.returnDate,
            departurePriceId: departurePriceId,
            returnPriceId: returnPriceId,
            reviewData: reviewResponse.data,
            flightType: 'international'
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
          setSelectedRoundTrip(null);
        }
      } catch (err: unknown) {
        console.error('Error getting review details:', err);
        alert('Unable to confirm flight details. Please try again.');
      } finally {
        setIsBooking(false);
      }
    }
    // Handle domestic booking
    else if (flightType === 'domestic' && selectedOnwardFlight && selectedReturnFlight) {
      let departurePriceId: string | null = sessionStorage.getItem('selectedDepartureFareId');
      let returnPriceId: string | null = sessionStorage.getItem('selectedReturnFareId');

      console.log('Retrieved departure fare ID:', departurePriceId);
      console.log('Retrieved return fare ID:', returnPriceId);

      if (!departurePriceId && selectedOnwardFlight.fareOptions && selectedOnwardFlight.fareOptions.length > 0) {
        const firstFareOption = selectedOnwardFlight.fareOptions[0];
        departurePriceId = firstFareOption?.priceId || firstFareOption?.id || firstFareOption?.fareId || null;
      }

      if (!returnPriceId && selectedReturnFlight.fareOptions && selectedReturnFlight.fareOptions.length > 0) {
        const firstFareOption = selectedReturnFlight.fareOptions[0];
        returnPriceId = firstFareOption?.priceId || firstFareOption?.id || firstFareOption?.fareId || null;
      }

      if (!departurePriceId || !returnPriceId) {
        alert('Missing fare information. Please select the flights again.');
        return;
      }

      setIsBooking(true);

      try {
        const reviewResponse = await getReviewDetails({ priceIds: [departurePriceId, returnPriceId] });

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
        sessionStorage.setItem("ancillarySessionId", reviewResponse.sessionId);

        const isSuccess = reviewResponse?.success === true || reviewResponse?.status === 'success' || reviewResponse?.data?.success === true;

        if (isSuccess) {
          if (reviewResponse?.data) {
            sessionStorage.setItem('reviewDetails', JSON.stringify(reviewResponse.data));
          }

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
            reviewData: reviewResponse.data,
            flightType: 'domestic'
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
      } catch (err: unknown) {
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

  const handleSelectRoundTrip = (combo: PairedFlight) => {
    setSelectedRoundTrip(combo);
    setSelectedOnwardFlight(null);
    setSelectedReturnFlight(null);
  };

  // Calculate if booking button should be shown
  const shouldShowBookingButton =
    (flightType === 'domestic' && selectedOnwardFlight && selectedReturnFlight) ||
    (flightType === 'international' && selectedRoundTrip);

  // Calculate total price for booking bar
  const getTotalPrice = () => {
    if (flightType === 'international' && selectedRoundTrip) {
      return selectedRoundTrip.totalPrice;
    } else if (flightType === 'domestic' && selectedOnwardFlight && selectedReturnFlight) {
      return selectedOnwardFlight.price + selectedReturnFlight.price;
    }
    return 0;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="sticky top-0 z-30 bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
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
                  const paramsString = sessionStorage.getItem('flightSearchParams');
                  if (paramsString) {
                    const parsedParams = JSON.parse(paramsString);
                    const cabinClass = parsedParams.class || parsedParams.cabinClass;
                    return cabinClass?.toUpperCase() || 'ECONOMY';
                  }
                  return 'ECONOMY';
                })(),
                paxInfo: (() => {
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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex gap-6">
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

          <div className="flex-1 min-w-0">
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

            {(isFetching || isFilterLoading) && (
              <div className="flex items-center justify-center py-20">
                <div className="text-center">
                  <Loader2 className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900">Searching for flights</h3>
                  <p className="text-gray-500">Finding the best deals for you...</p>
                </div>
              </div>
            )}

            {!isFetching && !isFilterLoading && (
              <>
                {flightType === 'international' ? (
                  // International combo flights display
                  <InternationalReturnFlightComboList
                    combos={roundTrips}
                    selectedCombo={selectedRoundTrip}
                    onSelectCombo={handleSelectRoundTrip}
                    onDeselectCombo={() => setSelectedRoundTrip(null)}
                    onOnwardFareRuleLoaded={handleFareRuleLoaded}
                    onReturnFareRuleLoaded={handleFareRuleLoaded}
                    isLoading={isFetching}
                    isReturnFlightSearch={true}
                  />
                ) : (
                  // Domestic flights display
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" style={{ height: 'calc(100vh - 6rem)' }}>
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
              </>
            )}

            {fetchError && !isFetching && !isFilterLoading && (
              <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
                <p>{fetchError}</p>
              </div>
            )}
          </div>
        </div>

        {shouldShowBookingButton && (
          <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg p-4 z-40">
            <div className="max-w-7xl mx-auto flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Price</p>
                <p className="text-2xl font-bold text-gray-900">
                  ₹ {getTotalPrice().toLocaleString()}
                </p>
                <p className="text-xs text-gray-500">Includes taxes and fees</p>
              </div>
              <button
                onClick={handleBookNow}
                disabled={isBooking}
                className={`px-8 py-3 bg-blue-600 text-white font-bold rounded-lg shadow-lg hover:bg-blue-700 transition-all ${isBooking ? 'opacity-75 cursor-not-allowed' : ''}`}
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

      {isBooking && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
          <div className="bg-white rounded-lg p-6 flex items-center gap-3 shadow-xl">
            <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
            <p className="text-gray-700 font-medium">Confirming your booking...</p>
          </div>
        </div>
      )}

      {showFlightDetailsModal && modalFlight && (
        <FlightDetailsModal
          isOpen={showFlightDetailsModal}
          onClose={() => setShowFlightDetailsModal(false)}
          flightDetails={modalFlight}
          flightType="departure"
        />
      )}

      <ToastContainer toasts={[]} onClose={() => { }} />
    </div>
  );
}