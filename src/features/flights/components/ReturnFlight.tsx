import React from 'react';
import { useState, useMemo, useEffect, useCallback } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, ArrowUpCircle, Plane, Loader2 } from 'lucide-react';
import { useSearchParams } from 'react-router-dom'; // Add this import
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

export default function ReturnFlight({ searchParams: propSearchParams, onBack, onBookNow }: ReturnFlightProps) {
  const [urlSearchParams] = useSearchParams(); // Get URL parameters
  //  const hasInitialized = useRef(false);
  
  // Parse search parameters from URL or props
  const getInitialSearchParams = useCallback(() => {
    // Priority 1: URL parameters
    const hasUrlParams = Array.from(urlSearchParams.keys()).length > 0;
    const fromParam = urlSearchParams.get('from');
    
    if (hasUrlParams && fromParam) {
      console.log('📡 ReturnFlight: Reading from URL parameters');
      const from = urlSearchParams.get('from');
      const to = urlSearchParams.get('to');
      const departureDate = urlSearchParams.get('departureDate');
      const returnDate = urlSearchParams.get('returnDate');
      const paxType = urlSearchParams.get('paxType');
      const cabinClass = urlSearchParams.get('cabinClass');
      
      // Parse pax type: A-1_C-0_I-0
      let adults = 1, children = 0, infants = 0;
      if (paxType) {
        const match = paxType.match(/A-(\d+)_C-(\d+)_I-(\d+)/);
        if (match) {
          adults = parseInt(match[1]);
          children = parseInt(match[2]);
          infants = parseInt(match[3]);
        }
      }
      
      const total = adults + children + infants;
      const travelers = `${total} Traveler${total > 1 ? 's' : ''}, ${cabinClass || 'ECONOMY'}`;
      
      return {
        from: from || '',
        to: to || '',
        departure: departureDate || '',
        returnDate: returnDate || (departureDate ? (() => {
          const date = new Date(departureDate);
          date.setDate(date.getDate() + 3);
          return date.toISOString().split('T')[0];
        })() : ''),
        travelers: travelers,
        adults,
        children,
        infants,
        cabinClass: cabinClass || 'ECONOMY'
      };
    }
    
    // Priority 2: Props from parent
    if (propSearchParams && Object.keys(propSearchParams).length > 0 && propSearchParams.from) {
      console.log('📡 ReturnFlight: Reading from props');
      return {
        from: propSearchParams.from || '',
        to: propSearchParams.to || '',
        departure: propSearchParams.departureDate || propSearchParams.departure || '',
        returnDate: propSearchParams.returnDate || (propSearchParams.departureDate ? (() => {
          const date = new Date(propSearchParams.departureDate);
          date.setDate(date.getDate() + 3);
          return date.toISOString().split('T')[0];
        })() : ''),
        travelers: propSearchParams.travelers || '1 Traveler, ECONOMY',
        adults: propSearchParams.adults || propSearchParams.travelerDetails?.adults || 1,
        children: propSearchParams.children || propSearchParams.travelerDetails?.children || 0,
        infants: propSearchParams.infants || propSearchParams.travelerDetails?.infants || 0,
        cabinClass: propSearchParams.class || propSearchParams.travelClass || 'ECONOMY'
      };
    }
    
    // Priority 3: Session storage
    console.log('📡 ReturnFlight: Reading from sessionStorage');
    const paramsString = sessionStorage.getItem('flightSearchParams');
    if (paramsString) {
      const parsedParams = JSON.parse(paramsString);
      return {
        from: parsedParams.from || '',
        to: parsedParams.to || '',
        departure: parsedParams.departureDate || parsedParams.departure || '',
        returnDate: parsedParams.returnDate || (parsedParams.departureDate ? (() => {
          const date = new Date(parsedParams.departureDate);
          date.setDate(date.getDate() + 3);
          return date.toISOString().split('T')[0];
        })() : ''),
        travelers: parsedParams.travelers || '1 Traveler, ECONOMY',
        adults: parsedParams.adults || parsedParams.travelerDetails?.adults || 1,
        children: parsedParams.children || parsedParams.travelerDetails?.children || 0,
        infants: parsedParams.infants || parsedParams.travelerDetails?.infants || 0,
        cabinClass: parsedParams.class || parsedParams.travelClass || 'ECONOMY'
      };
    }
    
    // Default fallback
    return {
      from: '',
      to: '',
      departure: '',
      returnDate: '',
      travelers: '1 Traveler, ECONOMY',
      adults: 1,
      children: 0,
      infants: 0,
      cabinClass: 'ECONOMY'
    };
  }, [urlSearchParams, propSearchParams]);
  
  const initialParams = getInitialSearchParams();
  
  const [activeSearchParams, setActiveSearchParams] = useState({
    from: initialParams.from,
    to: initialParams.to,
    departure: initialParams.departure,
    returnDate: initialParams.returnDate,
    travelers: initialParams.travelers,
    adults: initialParams.adults,
    children: initialParams.children,
    infants: initialParams.infants,
    cabinClass: initialParams.cabinClass,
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
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalFlights, setTotalFlights] = useState(0);
  const [pairedFlights, setPairedFlights] = useState<any[]>([]);
  const [showReturnFareModal, setShowReturnFareModal] = useState(false);
  const [returnFareModalData, setReturnFareModalData] = useState<{
    departureDetails: any;
    returnDetails: any;
    pairData: any;
  } | null>(null);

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

      fetchFlights(updatedPayload);
    }
  };

  const fetchFlights = useCallback(async (payload: any) => {
    setLastSearchPayload(payload);
    setIsFetching(true);
    setFetchError('');
    try {
      console.log("The return payload", payload);
      const response = await searchFlights(payload);
      console.log("The return flight data we are getting", response);

      if (response.success && response.data && Array.isArray(response.data.flights)) {
        const pairedFlights = response.data.flights.map((combinedFlight: any) => {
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

        setPairedFlights(pairedFlights);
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

  // Initialize search when component mounts
  useEffect(() => {
    const departureDate = activeSearchParams.departure;
    const returnDate = activeSearchParams.returnDate;
    
    if (departureDate && activeSearchParams.from && activeSearchParams.to) {
      const payload = {
        searchQuery: {
          cabinClass: activeSearchParams.cabinClass?.toUpperCase() || 'ECONOMY',
          paxInfo: {
            ADULT: activeSearchParams.adults || 1,
            CHILD: activeSearchParams.children || 0,
            INFANT: activeSearchParams.infants || 0
          },
          routeInfos: [
            {
              fromCityOrAirport: { code: parseLocation(activeSearchParams.from).code },
              toCityOrAirport: { code: parseLocation(activeSearchParams.to).code },
              travelDate: departureDate,
            },
            {
              fromCityOrAirport: { code: parseLocation(activeSearchParams.to).code },
              toCityOrAirport: { code: parseLocation(activeSearchParams.from).code },
              travelDate: returnDate || (() => {
                const date = new Date(departureDate);
                date.setDate(date.getDate() + 3);
                return date.toISOString().split('T')[0];
              })(),
            },
          ],
          searchModifiers: { isDirectFlight: false, isConnectingFlight: true },
        },
        page: currentPage,
        limit: itemsPerPage,
      };

      fetchFlights(payload);
    }
  }, []); 

  useEffect(() => {
    if (departureFlights.length > 0 && !selectedDepartureFlight) {
      setSelectedDepartureFlight(departureFlights[0]);
    }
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
      adults: sq.paxInfo.ADULT,
      children: sq.paxInfo.CHILD,
      infants: sq.paxInfo.INFANT,
      cabinClass: sq.cabinClass,
    });

    setSelectedDepartureFlight(null);
    setSelectedReturnFlight(null);
    setCurrentPage(1);

    fetchFlights({ ...payload, page: 1, limit: itemsPerPage });
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= Math.ceil(totalFlights / itemsPerPage)) {
      setCurrentPage(newPage);
    }
  };

  const handleItemsPerPageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setItemsPerPage(parseInt(e.target.value));
    setCurrentPage(1);
  };

  const handleBookNow = () => {
    if (selectedDepartureFlight && selectedReturnFlight) {
      const selectedPair = pairedFlights.find(
        (pair) =>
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

  const totalPrice = (selectedDepartureFlight?.price || 0) + (selectedReturnFlight?.price || 0);
  const totalPages = Math.ceil((totalFlights || 0) / itemsPerPage);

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
              cabinClass: activeSearchParams.cabinClass,
              paxInfo: {
                ADULT: activeSearchParams.adults,
                CHILD: activeSearchParams.children,
                INFANT: activeSearchParams.infants,
              }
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
            <div className="space-y-4">
              {pairedFlights.map((pair) => (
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
                  activeSearchParams={activeSearchParams}
                />
              ))}
            </div>

            {isFetching && (
              <div className="flex flex-col items-center justify-center py-20 bg-white rounded-xl shadow-sm border border-gray-100">
                <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
                <h3 className="text-xl font-bold text-gray-900 mb-2">Searching for the best fares</h3>
                <p className="text-gray-500">Comparing hundreds of flights to find you the best deals...</p>
              </div>
            )}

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

            {!isFetching && !fetchError && pairedFlights.length === 0 && (
              <div className="p-12 text-center bg-white rounded-lg border border-gray-200">
                <Plane className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600 font-medium text-lg">No flights found</p>
                <p className="text-gray-400 text-sm mt-1">Try adjusting your search criteria</p>
              </div>
            )}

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
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="p-2 hover:bg-gray-100 rounded-full disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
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
                          className={`w-8 h-8 rounded-full text-sm font-medium transition-all ${currentPage === pageNum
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
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => handlePageChange(totalPages)}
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
            departureFareId={returnFareModalData.pairData.departure.searchId?.toString().split(',')[0] || returnFareModalData.pairData.departure.fareId || returnFareModalData.pairData.departure.id}
            returnFareId={returnFareModalData.pairData.return.fareId || returnFareModalData.pairData.return.id}
          />
        )}
      </div>
    </div>
  );
}