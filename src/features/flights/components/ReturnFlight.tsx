import React from 'react';
import { useState, useMemo, useEffect, useCallback } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, ArrowUpCircle, Plane, Loader2 } from 'lucide-react';
import { searchFlights } from '../../../api/flights.api';
import { Flight, ReturnFlightProps } from '../types/types.returnFlight';
import { parseLocation } from '../utils/utils';
import CommonSearchBar from './Common/CommonSearchBar';
import FareOptionsModal from './modals/FareOptionsModal';
import FlightDetailsModal from './modals/FlightDetailsModal';
import FlightCard from './ReturnFlight/FlightCard';
import { getFlightDetailsBySegmentId } from '../../../api/flights.api';
import ReturnFareDetailsCard from './ReturnFlight/returnFareDetailsCardProps';
import DateSelector from './Common/DateSelector';
import FlightFilterSidebar from './Common/filterSidebar';
import { useToast } from '../components/useToast';
import ToastContainer from '../components/ToastContainer';

export default function ReturnFlight({ searchParams, onBack, onBookNow }: ReturnFlightProps) {
  const { success, error, warning } = useToast();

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
  const [selectedFareClass, setSelectedFareClass] = useState('economy');
  const [showFlightDetailsModal, setShowFlightDetailsModal] = useState(false);
  const [modalFlight, setModalFlight] = useState<Flight | null>(null);
  const [activeModalTab, setActiveModalTab] = useState('flight-details');
  const [fareModalType, setFareModalType] = useState<'onward' | 'return'>('onward');
  const [isFetching, setIsFetching] = useState(false);
  const [fetchError, setFetchError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalOnwardFlights, setTotalOnwardFlights] = useState(0);
  const [totalReturnFlights, setTotalReturnFlights] = useState(0);
  const [showReturnFareModal, setShowReturnFareModal] = useState(false);
  const [returnFareModalData, setReturnFareModalData] = useState<{
    onwardDetails: any;
    returnDetails: any;
    onwardFlight: Flight;
    returnFlight: Flight;
  } | null>(null);
  const [selectedDate, setSelectedDate] = useState(activeSearchParams.departure);
  const [isSelectingFare, setIsSelectingFare] = useState(false);

  // State for filter sidebar
  const [lastSearchPayload, setLastSearchPayload] = useState<any>(null);
  const [isFilterLoading, setIsFilterLoading] = useState(false);
  const [isFilterApplied, setIsFilterApplied] = useState(false);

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

  const fetchFlights = useCallback(async (payload: any, isFilteredResult = false) => {
    setIsFetching(true);
    setFetchError('');
    try {
      console.log("The return payload", payload);
      const response = await searchFlights(payload);
      console.log("The return flight data we are getting", response);

      if (response.success && response.data) {
        const onwardFlightsList: Flight[] = response.data.onwardFlights?.map((flight: any) => ({
          id: flight.flightId,
          airline: flight.airline.name,
          airlineCode: flight.airline.code,
          flightNumber: flight.flightNumber,
          departure: {
            airport: flight.departure.airportCode,
            time: flight.departure.time,
            date: flight.departure.date,
            terminal: flight.departure.terminal,
          },
          arrival: {
            airport: flight.arrival.airportCode,
            time: flight.arrival.time,
            date: flight.arrival.date,
            terminal: flight.arrival.terminal,
          },
          duration: flight.duration,
          stops: flight.stops,
          price: flight.fareOptions?.[0]?.totalFare || 0,
          currency: '₹',
          class: flight.fareOptions?.[0]?.cabinClass || 'ECONOMY',
          searchId: flight.segmentId,
          isRefundable: flight.fareOptions?.[0]?.refundable || false,
          baggage: flight.fareOptions?.[0]?.baggage,
          fareOptions: flight.fareOptions,
        })) || [];

        const returnFlightsList: Flight[] = response.data.returnFlights?.map((flight: any) => ({
          id: flight.flightId,
          airline: flight.airline.name,
          airlineCode: flight.airline.code,
          flightNumber: flight.flightNumber,
          departure: {
            airport: flight.departure.airportCode,
            time: flight.departure.time,
            date: flight.departure.date,
            terminal: flight.departure.terminal,
          },
          arrival: {
            airport: flight.arrival.airportCode,
            time: flight.arrival.time,
            date: flight.arrival.date,
            terminal: flight.arrival.terminal,
          },
          duration: flight.duration,
          stops: flight.stops,
          price: flight.fareOptions?.[0]?.totalFare || 0,
          currency: '₹',
          class: flight.fareOptions?.[0]?.cabinClass || 'ECONOMY',
          searchId: flight.segmentId,
          isRefundable: flight.fareOptions?.[0]?.refundable || false,
          baggage: flight.fareOptions?.[0]?.baggage,
          fareOptions: flight.fareOptions,
        })) || [];

        setOnwardFlights(onwardFlightsList);
        setReturnFlights(returnFlightsList);
        setTotalOnwardFlights(response.data.totalOnwardFlights || 0);
        setTotalReturnFlights(response.data.totalReturnFlights || 0);

        if (!isFilteredResult) {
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
    }
  }, [error]);

  // Handler for filter sidebar
  const handleFilteredFlights = (filteredFlightsData: any) => {
    // The filter API returns flights in a different structure
    // Adjust based on your actual API response
    if (filteredFlightsData.onwardFlights) {
      setOnwardFlights(filteredFlightsData.onwardFlights);
      setReturnFlights(filteredFlightsData.returnFlights || []);
      setIsFilterApplied(true);
      success('Filters applied successfully', 'Success');
    } else if (Array.isArray(filteredFlightsData)) {
      // If it returns a flat array, we need to separate onward and return
      // This is a fallback - adjust based on your API
      const midPoint = Math.ceil(filteredFlightsData.length / 2);
      setOnwardFlights(filteredFlightsData.slice(0, midPoint));
      setReturnFlights(filteredFlightsData.slice(midPoint));
      setIsFilterApplied(true);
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
      fetchFlights(payload);
    }
  }, [fetchFlights, currentPage, itemsPerPage]);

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
    setCurrentPage(1);
    setIsFilterApplied(false);
    setLastSearchPayload(payload);

    fetchFlights({ ...payload, page: 1, limit: itemsPerPage });
  };

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
  };

  const handleItemsPerPageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setItemsPerPage(parseInt(e.target.value));
    setCurrentPage(1);
  };

  const handleBookNow = () => {
    if (selectedOnwardFlight && selectedReturnFlight) {
      const totalPrice = (selectedOnwardFlight.price || 0) + (selectedReturnFlight.price || 0);

      sessionStorage.setItem(
        'selectedFlight',
        JSON.stringify({
          tripType: 'return',
          totalFare: totalPrice,
          currency: selectedOnwardFlight.currency,
          onwardFlight: selectedOnwardFlight,
          returnFlight: selectedReturnFlight,
          from: fromLocation.code,
          to: toLocation.code,
          departureDate: activeSearchParams.departure,
          returnDate: activeSearchParams.returnDate,
        }),
      );
      onBookNow?.();
    }
  };

  const handleFareConfirm = (onwardFareId: string, returnFareId: string) => {
    console.log('Selected fares:', { onwardFareId, returnFareId });
    setShowReturnFareModal(false);
  };

  const handleSelectFlight = async (flight: Flight, type: 'onward' | 'return') => {
    console.log(`Selecting ${type} flight:`, flight);

    try {
      const segmentId = flight.searchId?.toString().split(',')[0];
      console.log("Segment ID:", segmentId);

      if (segmentId) {
        const flightDetails = await getFlightDetailsBySegmentId(segmentId);
        console.log('Flight details fetched successfully:', flightDetails);

        const updatedFlight = { ...flight, ...flightDetails };

        if (type === 'onward') {
          setSelectedOnwardFlight(updatedFlight);
        } else {
          setSelectedReturnFlight(updatedFlight);
        }
      } else {
        if (type === 'onward') {
          setSelectedOnwardFlight(flight);
        } else {
          setSelectedReturnFlight(flight);
        }
      }
    } catch (error) {
      console.error('Error fetching flight details:', error);
      if (type === 'onward') {
        setSelectedOnwardFlight(flight);
      } else {
        setSelectedReturnFlight(flight);
      }
    }
  };

  const totalPrice = (selectedOnwardFlight?.price || 0) + (selectedReturnFlight?.price || 0);
  const totalPages = Math.max(
    Math.ceil((totalOnwardFlights || 0) / itemsPerPage),
    Math.ceil((totalReturnFlights || 0) / itemsPerPage)
  );

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 mb-4">
            <button
              onClick={onBack}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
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

      <div className="px-4 sm:px-6 lg:px-0 py-6">
        <div className="flex gap-8 items-start">
          {/* Left Sidebar - Filters */}
          <div className="w-80 flex-shrink-0 sticky top-24 max-h-[calc(100vh-6rem)] overflow-y-auto scrollbar-hide">
            <FlightFilterSidebar
              searchQuery={lastSearchPayload?.searchQuery}
              onFilterChange={handleFilteredFlights}
              onLoadingChange={setIsFilterLoading}
              onError={(errorMsg) => error(errorMsg, 'Filter Error')}
            />
          </div>

          {/* Flight Results */}
          <div className="flex-1 min-w-0">
            {/* Filter applied indicator */}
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
                    className="ml-2 underline hover:text-blue-900"
                  >
                    Clear filters
                  </button>
                </p>
              </div>
            )}

            {(isFetching || isFilterLoading) ? (
              <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                <div className="bg-white rounded-xl p-8 flex flex-col items-center">
                  <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
                  <h3 className="text-xl font-bold text-gray-900 mb-2">Searching for flights</h3>
                  <p className="text-gray-500">Finding the best deals for you...</p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Onward Flights Column */}
                <div>
                  <div className="flex items-baseline justify-between mb-3">
                    <h2 className="text-lg font-semibold text-gray-900">
                      Departure Flights
                      <span className="text-sm font-normal text-gray-500 ml-2">
                        {fromLocation.city} ({fromLocation.code}) → {toLocation.city} ({toLocation.code})
                      </span>
                    </h2>
                    <div className="text-sm text-gray-600 bg-gray-100 px-3 py-1 rounded-lg">
                      📅 {activeSearchParams.departure && new Date(activeSearchParams.departure).toLocaleDateString('en-US', {
                        weekday: 'short',
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric'
                      })}
                    </div>
                  </div>

                  <div className="space-y-3 max-h-[calc(100vh-280px)] overflow-y-auto pr-2 scrollbar-hide">
                    {onwardFlights.map((flight) => (
                      <FlightCard
                        key={flight.id}
                        flight={flight}
                        type="onward"
                        isSelected={selectedOnwardFlight?.id === flight.id}
                        onSelect={() => handleSelectFlight(flight, 'onward')}
                        onViewDetails={async (flight: { searchId: { toString: () => string; }; }) => {
                          try {
                            const segmentId = flight.searchId?.toString().split(',')[0];
                            if (!segmentId) return;
                            const response = await getFlightDetailsBySegmentId(segmentId);
                            setModalFlight(response);
                            setShowFlightDetailsModal(true);
                          } catch (error) {
                            console.error('Error fetching flight details:', error);
                          }
                        }}
                        fromLocation={fromLocation}
                        toLocation={toLocation}
                        departureDate={activeSearchParams.departure}
                        returnDate={activeSearchParams.returnDate}
                        onSelectFlight={handleSelectFlight}
                      />
                    ))}

                    {!isFetching && !isFilterLoading && onwardFlights.length === 0 && (
                      <div className="p-8 text-center bg-white rounded-lg border border-gray-200">
                        <Plane className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-500">No departure flights found</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Return Flights Column */}
                <div>
                  <div className="flex items-baseline justify-between mb-3">
                    <h2 className="text-lg font-semibold text-gray-900">
                      Return Flights
                      <span className="text-sm font-normal text-gray-500 ml-2">
                        {toLocation.city} ({toLocation.code}) → {fromLocation.city} ({fromLocation.code})
                      </span>
                    </h2>
                    <div className="text-sm text-gray-600 bg-gray-100 px-3 py-1 rounded-lg">
                      📅 {activeSearchParams.returnDate && new Date(activeSearchParams.returnDate).toLocaleDateString('en-US', {
                        weekday: 'short',
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric'
                      })}
                    </div>
                  </div>

                  <div className="space-y-3 max-h-[calc(100vh-280px)] overflow-y-auto pr-2 scrollbar-hide">
                    {returnFlights.map((flight) => (
                      <FlightCard
                        key={flight.id}
                        flight={flight}
                        type="return"
                        isSelected={selectedReturnFlight?.id === flight.id}
                        onSelect={() => handleSelectFlight(flight, 'return')}
                        onViewDetails={async (flight) => {
                          try {
                            const segmentId = flight.searchId?.toString().split(',')[0];
                            if (!segmentId) return;
                            const response = await getFlightDetailsBySegmentId(segmentId);
                            setModalFlight(response);
                            setShowFlightDetailsModal(true);
                          } catch (error) {
                            console.error('Error fetching flight details:', error);
                          }
                        }}
                        fromLocation={toLocation}
                        toLocation={fromLocation}
                        departureDate={activeSearchParams.departure}
                        returnDate={activeSearchParams.returnDate}
                        onSelectFlight={handleSelectFlight}
                      />
                    ))}

                    {!isFetching && !isFilterLoading && returnFlights.length === 0 && (
                      <div className="p-8 text-center bg-white rounded-lg border border-gray-200">
                        <Plane className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-500">No return flights found</p>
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

        {/* Book Now Button */}
        {selectedOnwardFlight && selectedReturnFlight && (
          <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg p-4 z-40">
            <div className="max-w-7xl mx-auto flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Price</p>
                <p className="text-2xl font-bold text-gray-900">
                  ₹ {totalPrice.toLocaleString()}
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

      {showFlightDetailsModal && modalFlight && (
        <FlightDetailsModal
          isOpen={showFlightDetailsModal}
          onClose={() => setShowFlightDetailsModal(false)}
          flightDetails={modalFlight}
          flightType="departure"
        />
      )}

      {/* Toast Container */}
      <ToastContainer toasts={[]} onRemove={() => { }} />
    </div>
  );
}