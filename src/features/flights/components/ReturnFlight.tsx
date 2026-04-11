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
    // Trigger new search with updated date
    // You'll need to implement the search logic here
  };

  const fetchFlights = useCallback(async (payload: any) => {
    setIsFetching(true);
    setFetchError('');
    try {
      console.log("The return payload", payload);
      const response = await searchFlights(payload);
      console.log("The return flight data we are getting", response);

      if (response.success && response.data) {
        // Process onward flights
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
          currency: response.data.searchParams?.currency || 'INR',
          class: flight.fareOptions?.[0]?.cabinClass || 'ECONOMY',
          searchId: flight.segmentId,
          isRefundable: flight.fareOptions?.[0]?.refundable || false,
          baggage: flight.fareOptions?.[0]?.baggage,
          fareOptions: flight.fareOptions,
        })) || [];

        // Process return flights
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
          currency: response.data.searchParams?.currency || 'INR',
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
        
        // Reset selections
        setSelectedOnwardFlight(null);
        setSelectedReturnFlight(null);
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

    fetchFlights({ ...payload, page: 1, limit: itemsPerPage });
  };

  const handlePageChange = (newPage: number, type: 'onward' | 'return') => {
    setCurrentPage(newPage);
    // You'll need to implement separate pagination for onward and return flights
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
    onBookNow?.();
  };

  const handleSelectFlight = async (flight: Flight, type: 'onward' | 'return') => {
    if (isSelectingFare) return;
    
    setIsSelectingFare(true);
    try {
      const segmentId = flight.searchId?.toString().split(',')[0];
      if (!segmentId) {
        console.error("Segment ID not found");
        return;
      }
      
      const flightDetails = await getFlightDetailsBySegmentId(segmentId);
      
      if (type === 'onward') {
        setReturnFareModalData({
          onwardDetails: flightDetails,
          returnDetails: selectedReturnFlight ? await getFlightDetailsBySegmentId(selectedReturnFlight.searchId?.toString().split(',')[0] || '') : null,
          onwardFlight: flight,
          returnFlight: selectedReturnFlight!,
        });
      } else {
        setReturnFareModalData({
          onwardDetails: selectedOnwardFlight ? await getFlightDetailsBySegmentId(selectedOnwardFlight.searchId?.toString().split(',')[0] || '') : null,
          returnDetails: flightDetails,
          onwardFlight: selectedOnwardFlight!,
          returnFlight: flight,
        });
      }
      
      setShowReturnFareModal(true);
    } catch (error) {
      console.error('Failed to fetch flight details for fare selection:', error);
    } finally {
      setIsSelectingFare(false);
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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeSearchParams.returnDate && (
          <div className="space-y-6">
            {/* Two Column Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Onward Flights Column */}
              <div>
                <div className="sticky top-24">
                  <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-t-xl p-4">
                    <h2 className="text-white text-xl font-bold flex items-center gap-2">
                      <Plane className="w-5 h-5" />
                      Departure Flights
                    </h2>
                    <p className="text-blue-100 text-sm mt-1">
                      {fromLocation.city} ({fromLocation.code}) → {toLocation.city} ({toLocation.code})
                    </p>
                    <p className="text-blue-100 text-xs">
                      {new Date(activeSearchParams.departure).toLocaleDateString('en-US', { 
                        weekday: 'long', 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })}
                    </p>
                  </div>
                  
                  <div className="space-y-3 mt-3 max-h-[calc(100vh-280px)] overflow-y-auto pr-2">
                    {onwardFlights.map((flight) => (
                      <FlightCard
                        key={flight.id}
                        flight={flight}
                        type="onward"
                        isSelected={selectedOnwardFlight?.id === flight.id}
                        onSelect={() => handleSelectFlight(flight, 'onward')}
                        onViewDetails={async (flight) => {
                          try {
                            const segmentId = flight.searchId?.toString().split(',')[0];
                            if (!segmentId) return;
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
                      />
                    ))}
                    
                    {!isFetching && onwardFlights.length === 0 && (
                      <div className="p-8 text-center bg-white rounded-lg border border-gray-200">
                        <Plane className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-500">No departure flights found</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Return Flights Column */}
              <div>
                <div className="sticky top-24">
                  <div className="bg-gradient-to-r from-green-600 to-green-700 rounded-t-xl p-4">
                    <h2 className="text-white text-xl font-bold flex items-center gap-2">
                      <Plane className="w-5 h-5 transform rotate-180" />
                      Return Flights
                    </h2>
                    <p className="text-green-100 text-sm mt-1">
                      {toLocation.city} ({toLocation.code}) → {fromLocation.city} ({fromLocation.code})
                    </p>
                    <p className="text-green-100 text-xs">
                      {new Date(activeSearchParams.returnDate).toLocaleDateString('en-US', { 
                        weekday: 'long', 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })}
                    </p>
                  </div>
                  
                  <div className="space-y-3 mt-3 max-h-[calc(100vh-280px)] overflow-y-auto pr-2">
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
                            setActiveModalTab('flight-details');
                          } catch (error) {
                            console.error('Error fetching flight details:', error);
                          }
                        }}
                        fromLocation={toLocation}
                        toLocation={fromLocation}
                      />
                    ))}
                    
                    {!isFetching && returnFlights.length === 0 && (
                      <div className="p-8 text-center bg-white rounded-lg border border-gray-200">
                        <Plane className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-500">No return flights found</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Loading State */}
            {isFetching && (
              <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                <div className="bg-white rounded-xl p-8 flex flex-col items-center">
                  <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
                  <h3 className="text-xl font-bold text-gray-900 mb-2">Searching for the best fares</h3>
                  <p className="text-gray-500">Comparing hundreds of flights to find you the best deals...</p>
                </div>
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

            {/* Book Now Button */}
            {selectedOnwardFlight && selectedReturnFlight && (
              <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg p-4 z-40">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Total Price</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {selectedOnwardFlight.currency || '₹'} {totalPrice.toLocaleString()}
                    </p>
                    <p className="text-xs text-gray-500">Includes taxes and fees</p>
                  </div>
                  <button
                    onClick={handleBookNow}
                    className="px-8 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-bold rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
                  >
                    Book Now
                  </button>
                </div>
              </div>
            )}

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
                    onClick={() => handlePageChange(1, 'onward')}
                    disabled={currentPage === 1}
                    className="p-2 hover:bg-gray-100 rounded-full disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handlePageChange(currentPage - 1, 'onward')}
                    disabled={currentPage === 1}
                    className="p-2 hover:bg-gray-100 rounded-full disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>

                  <button
                    onClick={() => handlePageChange(currentPage + 1, 'onward')}
                    disabled={currentPage === totalPages}
                    className="p-2 hover:bg-gray-100 rounded-full disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => handlePageChange(totalPages, 'onward')}
                    disabled={currentPage === totalPages}
                    className="p-2 hover:bg-gray-100 rounded-full disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <ArrowUpCircle className="w-4 h-4 rotate-90" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {showFareOptionsModal && modalFlight && (
          <FareOptionsModal
            modalFlight={modalFlight}
            title={fareModalType === 'onward' ? 'Select Departure Fare' : 'Select Return Fare'}
            selectedFareClass={selectedFareClass}
            setSelectedFareClass={setSelectedFareClass}
            onFareSelected={(updatedFlight) => {
              if (fareModalType === 'onward') {
                setSelectedOnwardFlight(updatedFlight);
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
            flightType={activeModalTab === 'onward' ? 'departure' : 'return'}
          />
        )}

        {/* Return Fare Selection Modal */}
        {showReturnFareModal && returnFareModalData && (
          <ReturnFareDetailsCard
            isOpen={showReturnFareModal}
            onClose={() => setShowReturnFareModal(false)}
            departureFlight={returnFareModalData.onwardDetails}
            returnFlight={returnFareModalData.returnDetails}
            totalFare={(returnFareModalData.onwardFlight.price || 0) + (returnFareModalData.returnFlight.price || 0)}
            currency={returnFareModalData.onwardFlight.currency}
            onConfirm={handleFareConfirm}
            fromLocation={fromLocation}
            toLocation={toLocation}
            travelDates={{
              departure: activeSearchParams.departure,
              return: activeSearchParams.returnDate
            }}
            departureFareId={returnFareModalData.onwardFlight.searchId?.toString().split(',')[0] || returnFareModalData.onwardFlight.id}
            returnFareId={returnFareModalData.returnFlight.searchId?.toString().split(',')[0] || returnFareModalData.returnFlight.id}
          />
        )}
      </div>
    </div>
  );
}