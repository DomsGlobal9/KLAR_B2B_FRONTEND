import React from 'react';
import { useState, useMemo, useEffect, useCallback } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, ArrowUpCircle } from 'lucide-react';
import { searchFlights } from '../../../api/flights.api';
import { Flight, ReturnFlightProps } from '../types/types.returnFlight';
import { parseLocation } from '../utils/utils';
import CommonSearchBar from './Common/CommonSearchBar';
import FlightList from './ReturnFlight/FlightList';
// import BookingFooter from './ReturnFlight/BookingFooter';
import FareOptionsModal from './modals/FareOptionsModal';
import FlightDetailsModal from './modals/FlightDetailsModal';
import DateStrip from './Common/DateStrip';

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

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalFlights, setTotalFlights] = useState(0);

  /* New state for storing the payload */
  const [lastSearchPayload, setLastSearchPayload] = useState<any>(null);

  const fetchFlights = useCallback(async (payload: any) => {
    setLastSearchPayload(payload);
    setIsFetching(true);
    setFetchError('');
    try {
      const response = await searchFlights(payload);

      if (response.success && response.data && Array.isArray(response.data.flights)) {
        const allFlights = response.data.flights;

        // Get from code from payload
        const fromCode = payload.searchQuery?.routeInfos[0]?.fromCityOrAirport?.code;

        const departure = allFlights.filter((f: any) => f.departure?.airport === fromCode);
        const returns = allFlights.filter((f: any) => f.departure?.airport !== fromCode);

        setDepartureFlights(departure);
        setReturnFlights(returns);
        setTotalFlights(response.data.totalFlights || 0);
      } else {
        setFetchError('No flights found for the selected route');
      }
    } catch (err) {
      console.error('Error fetching flights:', err);
      setFetchError('An error occurred while searching for flights');
    } finally {
      setIsFetching(false);
    }
  }, []);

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

      const payload = {
        searchQuery: {
          cabinClass: 'ECONOMY',
          paxInfo: { ADULT: 1, CHILD: 0, INFANT: 0 },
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

      fetchFlights(payload);
    }
  }, [fetchFlights, currentPage, itemsPerPage]);

  useEffect(() => {
    if (departureFlights.length > 0 && !selectedDepartureFlight) {
      setSelectedDepartureFlight(departureFlights[0]);
    }
    // Automatically select the first return flight if available
    if (returnFlights.length > 0 && !selectedReturnFlight) {
      setSelectedReturnFlight(returnFlights[0]);
    }
  }, [departureFlights, returnFlights]);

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
    setCurrentPage(1); // Reset to page 1 on new search

    // Add page/limit to payload
    fetchFlights({ ...payload, page: 1, limit: itemsPerPage });
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= Math.ceil(totalFlights / itemsPerPage)) {
      setCurrentPage(newPage);
      // useEffect will trigger fetch
    }
  };

  const handleItemsPerPageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setItemsPerPage(parseInt(e.target.value));
    setCurrentPage(1);
  };

  const handleBookNow = () => {
    sessionStorage.setItem(
      'selectedFlight',
      JSON.stringify({
        tripType: 'return',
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
        departureFlight: {
          airline: selectedDepartureFlight?.airline,
          flightNumber: selectedDepartureFlight?.flightNumber,
          departure: selectedDepartureFlight?.departure,
          arrival: selectedDepartureFlight?.arrival,
          price: selectedDepartureFlight?.price,
        },
        returnFlight: {
          airline: selectedReturnFlight?.airline,
          flightNumber: selectedReturnFlight?.flightNumber,
          departure: selectedReturnFlight?.departure,
          arrival: selectedReturnFlight?.arrival,
          price: selectedReturnFlight?.price,
        },
      }),
    );
    onBookNow?.();
  };

  const totalPrice = (selectedDepartureFlight?.price || 0) + (selectedReturnFlight?.price || 0);
  const totalPages = Math.ceil((totalFlights || 0) / itemsPerPage);

  const handleViewFlightDetails = async (flight: Flight) => {
    setModalFlight(flight);
    setActiveModalTab('flight-details');
    setShowFlightDetailsModal(true);

    if (flight.searchId && lastSearchPayload) {
      try {
        const { getFlightSegmentDetails } = await import('../../../api/flights.api');
        const { mapSegmentResponseToFlight } = await import('../utils/flightMapper');

        console.log('Fetching details for segment:', flight.searchId);
        const detailedData = await getFlightSegmentDetails(flight.searchId, lastSearchPayload);
        if (detailedData) {
          const detailedFlight = mapSegmentResponseToFlight(detailedData);
          setModalFlight(detailedFlight);
        }
      } catch (err) {
        console.error('Failed to fetch flight details:', err);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 mt-24">
      <div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 text-white mb-8">
            <button
              onClick={onBack}
              className="p-2 hover:bg-white/10 rounded-full transition-colors"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <h1 className="text-2xl font-bold">Search Results</h1>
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

      <DateStrip />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeSearchParams.returnDate && (
          <div className="space-y-6">
            <FlightList
              departureFlights={departureFlights}
              returnFlights={returnFlights}
              selectedDepartureFlight={selectedDepartureFlight}
              selectedReturnFlight={selectedReturnFlight}
              setSelectedDepartureFlight={setSelectedDepartureFlight}
              setSelectedReturnFlight={setSelectedReturnFlight}
              fromLocation={fromLocation}
              toLocation={toLocation}
              activeSearchParams={activeSearchParams}
              isFetching={isFetching}
              fetchError={fetchError}
              setModalFlight={setModalFlight}
              setShowFareOptionsModal={setShowFareOptionsModal}
              setFareModalType={setFareModalType}
              onViewFlightDetails={handleViewFlightDetails}
              onSelectFlight={async (flight, type) => {
                setModalFlight(flight);
                setFareModalType(type);
                setShowFareOptionsModal(true);

                if (flight.searchId && lastSearchPayload) {
                  try {
                    console.log('Fetching fare options for:', flight.searchId);
                    const { getFlightSegmentDetails } = await import('../../../api/flights.api');
                    const { mapSegmentResponseToFlight } = await import('../utils/flightMapper');
                    const detailedData = await getFlightSegmentDetails(
                      flight.searchId,
                      lastSearchPayload,
                    );

                    if (detailedData) {
                      const detailedFlight = mapSegmentResponseToFlight(detailedData);
                      // Update local state if needed
                      if (type === 'departure') {
                        setSelectedDepartureFlight((prev) =>
                          prev ? { ...prev, ...detailedFlight } : detailedFlight,
                        );
                      } else {
                        setSelectedReturnFlight((prev) =>
                          prev ? { ...prev, ...detailedFlight } : detailedFlight,
                        );
                      }
                      // Update modal flight
                      setModalFlight((prev) =>
                        prev ? { ...prev, ...detailedFlight } : detailedFlight,
                      );
                    }
                  } catch (e) {
                    console.error('Failed to fetch fare details', e);
                  }
                }
              }}
            />

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-4 py-4 bg-white rounded-lg shadow-sm">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600">Items per page:</span>
                  <select
                    value={itemsPerPage}
                    onChange={handleItemsPerPageChange}
                    className="border rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="10">10</option>
                    <option value="20">20</option>
                    <option value="50">50</option>
                  </select>
                </div>

                <div className="text-sm text-gray-600">
                  Page <span className="font-bold">{currentPage}</span> of{' '}
                  <span className="font-bold">{totalPages}</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handlePageChange(1)}
                    disabled={currentPage === 1}
                    className="p-2 hover:bg-gray-100 rounded-full disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    title="First Page"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="p-2 hover:bg-gray-100 rounded-full disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    title="Previous Page"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>

                  <div className="flex items-center gap-1">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      let pageNum;
                      if (totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (currentPage <= 3) {
                        pageNum = i + 1;
                      } else if (currentPage >= totalPages - 2) {
                        pageNum = totalPages - 4 + i;
                      } else {
                        pageNum = currentPage - 2 + i;
                      }

                      return (
                        <button
                          key={pageNum}
                          onClick={() => handlePageChange(pageNum)}
                          className={`w-8 h-8 rounded-full text-sm font-medium transition-all ${
                            currentPage === pageNum
                              ? 'bg-blue-600 text-white shadow-md'
                              : 'hover:bg-gray-100 text-gray-700'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="p-2 hover:bg-gray-100 rounded-full disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    title="Next Page"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => handlePageChange(totalPages)}
                    disabled={currentPage === totalPages}
                    className="p-2 hover:bg-gray-100 rounded-full disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    title="Last Page"
                  >
                    <ArrowUpCircle className="w-4 h-4 rotate-90" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* {selectedDepartureFlight && selectedReturnFlight && (
          <BookingFooter
            selectedDepartureFlight={selectedDepartureFlight}
            selectedReturnFlight={selectedReturnFlight}
            fromLocation={fromLocation}
            toLocation={toLocation}
            activeSearchParams={activeSearchParams}
            totalPrice={totalPrice}
            onBookNow={handleBookNow}
          />
        )} */}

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
            modalFlight={modalFlight}
            activeModalTab={activeModalTab}
            setActiveModalTab={setActiveModalTab}
            setShowFlightDetailsModal={async (show: boolean, flight?: Flight) => {
              setShowFlightDetailsModal(show);
              if (show && flight) {
                setModalFlight(flight);
                setActiveModalTab('flight-details');

                if (flight.searchId) {
                  try {
                    // Reconstruct payload as it might not be fully stored in a single object like OneWayFlight
                    // ReturnFlight has activeSearchParams but strictly standard payload structure is safer.
                    // Ideally we should have stored the last payload used in fetchFlights.
                    // ReturnFlight uses fetchFlights with payload.
                    // I need to store that payload.

                    const { getFlightSegmentDetails } = await import('../../../api/flights.api');
                    const { mapSegmentResponseToFlight } = await import('../utils/flightMapper');

                    // We need the payload here. I'll add state for it.
                    if (lastSearchPayload) {
                      console.log('Fetching details for segment:', flight.searchId);
                      const detailedData = await getFlightSegmentDetails(
                        flight.searchId,
                        lastSearchPayload,
                      );
                      if (detailedData) {
                        const detailedFlight = mapSegmentResponseToFlight(detailedData);
                        setModalFlight(detailedFlight);
                      }
                    }
                  } catch (err) {
                    console.error('Failed to fetch flight details:', err);
                  }
                }
              }
            }}
          />
        )}
      </div>
    </div>
  );
}
