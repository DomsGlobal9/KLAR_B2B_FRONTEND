import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft } from 'lucide-react';
import { searchFlights } from '../../../api/flights.api';
import CommonSearchBar from './Common/CommonSearchBar';
import { parseLocation } from '../utils/utils';
import OneWayFlightList from './OneWayFlights/OnewayFlightlist';
import OneWayFlightDetailsModal from './OneWayFlights/OneWayFlightDetailsModal';
import FareOptionsModal from './modals/FareOptionsModal';
import DateSelector from './OneWayFlights/DateSelector';
import PaginationControls from './OneWayFlights/PaginationControls';
import { FlightData, SearchParams } from '../types/types.oneWayFlight';

interface OneWayFlightProps {
  onBack?: () => void;
  onBookNow?: () => void;
}

export default function OneWayFlight({ onBack, onBookNow }: OneWayFlightProps) {
  const [activeTab, setActiveTab] = useState('flights');
  const [searchParams, setSearchParams] = useState<SearchParams | null>(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [sortBy, setSortBy] = useState('cheapest');
  const [earliestSort, setEarliestSort] = useState('departure');
  const [showStopsFilter, setShowStopsFilter] = useState(true);
  const [showStopsCountFilter, setShowStopsCountFilter] = useState(true);
  const [showPriceFilter, setShowPriceFilter] = useState(true);
  const [showArrivalTimeFilter, setShowArrivalTimeFilter] = useState(true);
  const [showAirlinesFilter, setShowAirlinesFilter] = useState(true);
  const [searchMetadata, setSearchMetadata] = useState({
    searchParams: null,
    searchType: '',
    totalFlights: 0,
    routeCount: 0
  });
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
  const [flights, setFlights] = useState<FlightData[]>([]);
  const [filteredFlights, setFilteredFlights] = useState<FlightData[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const [showFlightDetailsModal, setShowFlightDetailsModal] = useState(false);
  const [selectedFlight, setSelectedFlight] = useState<FlightData | null>(null);
  const [modalFlight, setModalFlight] = useState<FlightData | null>(null);
  const [activeModalTab, setActiveModalTab] = useState('flight-details');
  const [showFareOptionsModal, setShowFareOptionsModal] = useState(false);
  const [selectedFareClass, setSelectedFareClass] = useState('economy');

  const [isFetching, setIsFetching] = useState(false);
  const [fetchError, setFetchError] = useState('');
  const initialFetchDone = useRef(false);

  useEffect(() => {
    // Prevent duplicate API calls on mount
    if (initialFetchDone.current) return;

    const paramsString = sessionStorage.getItem('flightSearchParams');
    if (paramsString) {
      const parsedParams = JSON.parse(paramsString);
      setSearchParams(parsedParams);
      setSelectedDate(parsedParams.departureDate);

      const payload = {
        searchQuery: {
          cabinClass: parsedParams.class?.toUpperCase() || 'ECONOMY',
          paxInfo: { ADULT: "1", CHILD: "0", INFANT: "0" },
          routeInfos: [
            {
              fromCityOrAirport: { code: parseLocation(parsedParams.from).code },
              toCityOrAirport: { code: parseLocation(parsedParams.to).code },
              travelDate: parsedParams.departureDate
            }
          ],
          searchModifiers: { isDirectFlight: false, isConnectingFlight: true }
        }
      };

      // fetchFlights is async and stores data in state via setFlights/setFilteredFlights
      setLastSearchPayload(payload);
      fetchFlights(payload);
      initialFetchDone.current = true;
    }
  }, []);

  const fetchFlights = async (payload: any) => {
    try {
      setIsFetching(true);
      setFetchError('');
      const response = await searchFlights(payload);

      console.log('=== FLIGHT SEARCH DEBUG ===');
      console.log('1. API Response:', response);
      console.log('2. First flight from API:', response.data?.flights?.[0]);

      if (response.success && response.data && Array.isArray(response.data.flights)) {

        // The API service already transforms the data, so we just need to add display fields
        const mappedFlights = response.data.flights.map((flight: any) => {
          const departureDate = payload.searchQuery?.routeInfos?.[0]?.travelDate ||
            response.data.searchParams?.travelDate || '';

          // Format date for display
          const formatDisplayDate = (dateStr: string) => {
            if (!dateStr) return '';
            return new Date(dateStr).toLocaleDateString('en-US', {
              day: '2-digit',
              month: 'short',
              year: 'numeric'
            }).toUpperCase();
          };

          const formatWeekdayDate = (dateStr: string) => {
            if (!dateStr) return '';
            return new Date(dateStr).toLocaleDateString('en-US', {
              weekday: 'short',
              day: '2-digit',
              month: 'short',
              year: 'numeric'
            }).toUpperCase();
          };

          // Format time from "18:00" to "06:00 PM" (if needed)
          const formatTime = (timeStr: string) => {
            if (!timeStr) return '';
            // If time is already in HH:MM format
            if (timeStr.includes(':')) {
              const [hours, minutes] = timeStr.split(':');
              const hour = parseInt(hours);
              const ampm = hour >= 12 ? 'PM' : 'AM';
              const hour12 = hour % 12 || 12;
              return `${hour12.toString().padStart(2, '0')}:${minutes} ${ampm}`;
            }
            return timeStr.toUpperCase();
          };

          return {
            // Use the EXISTING transformed data from flights.api.ts
            id: flight.id || `flight-${Math.random()}`,
            flightId: flight.id,
            searchId: flight.searchId,

            // Airline info
            airline: flight.airline || 'Unknown Airline',
            airlineCode: flight.airlineCode || '',
            flightNumber: flight.flightNumber || '',

            // Route info - ALREADY in correct format
            from: flight.departure?.airport || '',
            to: flight.arrival?.airport || '',

            // Time info - ALREADY formatted
            departureTime: formatTime(flight.departure?.time) || '',
            arrivalTime: formatTime(flight.arrival?.time) || '',
            departureDate: departureDate,
            arrivalDate: flight.arrival?.date ? flight.arrival.date.split('T')[0] : departureDate,

            // Duration - ALREADY formatted
            duration: flight.duration || '0h 0m',
            durationMinutes: flight.durationMinutes || 0,

            // Stops - ALREADY formatted
            stops: flight.stopsCount || 0,
            stopsDisplay: flight.stops || 'Non-stop',
            viaCity: flight.viaCity || '',

            // Pricing - ALREADY has price
            price: Math.round(flight.price || 0),
            fareOptionsCount: flight.fareOptionsCount || 0,
            fareOptions: flight.fareOptions || [],

            // Cabin & fare info
            class: flight.class || payload.searchQuery?.cabinClass || 'ECONOMY',
            refundable: flight.refundable !== false,
            baggage: flight.baggage || '15 Kg',

            // Formatted dates for display
            displayDate: formatDisplayDate(departureDate),
            departureDisplayDate: formatWeekdayDate(departureDate),
            arrivalDisplayDate: flight.arrival?.date
              ? formatWeekdayDate(flight.arrival.date.split('T')[0])
              : formatWeekdayDate(departureDate),

            // Nested structure for OneWayFlightCard
            departure: {
              airport: flight.departure?.airport || '',
              time: formatTime(flight.departure?.time) || '',
              date: formatDisplayDate(departureDate),
              terminal: flight.departure?.terminal || '',
              city: flight.departure?.city || ''
            },
            arrival: {
              airport: flight.arrival?.airport || '',
              time: formatTime(flight.arrival?.time) || '',
              date: flight.arrival?.date
                ? formatDisplayDate(flight.arrival.date.split('T')[0])
                : formatDisplayDate(departureDate),
              terminal: flight.arrival?.terminal || '',
              city: flight.arrival?.city || ''
            }
          };
        });

        // Filter flights to only show the requested route
        const requestedFrom = payload.searchQuery?.routeInfos?.[0]?.fromCityOrAirport?.code;
        const requestedTo = payload.searchQuery?.routeInfos?.[0]?.toCityOrAirport?.code;

        console.log('Requested route:', requestedFrom, '->', requestedTo);
        console.log('Sample mapped flight:', mappedFlights[0]);

        const filteredByRoute = mappedFlights.filter((flight: FlightData) =>
          flight.from === requestedFrom && flight.to === requestedTo
        );

        console.log('Filtered flights by route:', filteredByRoute.length);

        // Use filtered flights if any, otherwise show all with warning
        const finalFlights = filteredByRoute.length > 0 ? filteredByRoute : mappedFlights;

        if (filteredByRoute.length === 0) {
          console.warn('No flights match the requested route. Showing all flights.');
          setFetchError(`Showing flights to all destinations (no direct flights to ${requestedTo} found)`);
        }

        console.log('Setting state with flights:', finalFlights.length);

        setFlights(finalFlights);
        setFilteredFlights(finalFlights);

        // Dynamically update price filter range based on actual data
        if (finalFlights.length > 0) {
          const prices = finalFlights.map((f: FlightData) => f.price).filter((p: number) => p > 0);
          if (prices.length > 0) {
            const minPrice = Math.floor(Math.min(...prices));
            const maxPrice = Math.ceil(Math.max(...prices));
            setFilters(prev => ({
              ...prev,
              priceMin: minPrice,
              priceMax: maxPrice
            }));
          }
        }

        setSearchMetadata({
          searchParams: response.data.searchParams,
          searchType: response.data.searchType,
          totalFlights: response.data.totalFlights,
          routeCount: response.data.routeCount
        });

      } else {
        setFetchError('No flights found for the selected route');
      }
    } catch (err) {
      console.error('Error fetching flights:', err);
      setFetchError('An error occurred while searching for flights');
    } finally {
      setIsFetching(false);
    }
  };

  const parseDurationToMinutes = (durationStr: string) => {
    if (!durationStr) return 0;
    const hMatch = durationStr.match(/(\d+)h/);
    const mMatch = durationStr.match(/(\d+)m/);
    const hours = hMatch ? parseInt(hMatch[1]) : 0;
    const minutes = mMatch ? parseInt(mMatch[1]) : 0;
    return hours * 60 + minutes;
  };

  const handleSearch = async (payload: any) => {
    setLastSearchPayload(payload);
    const sq = payload.searchQuery;
    const firstRoute = sq.routeInfos[0];

    setSearchParams({
      tripType: 'oneway',
      from: firstRoute.fromCityOrAirport.code,
      to: firstRoute.toCityOrAirport.code,
      departureDate: firstRoute.travelDate,
      travelers: sq.paxInfo.ADULT,
      class: sq.cabinClass,
      fareType: 'REGULAR'
    });

    setSelectedDate(firstRoute.travelDate);
    fetchFlights(payload);
  };


  useEffect(() => {
    if (flights.length > 0) {
      applyFiltersAndSort();
    }
  }, [sortBy, earliestSort, filters, flights]);

  const applyFiltersAndSort = () => {
    let filtered = [...flights];

    if (filters.refundable) {
      filtered = filtered.filter(f => f.refundable);
    }
    if (filters.nonRefundable) {
      filtered = filtered.filter(f => !f.refundable);
    }
    if (filters.nonStop) {
      filtered = filtered.filter(f => f.stops === 0);
    }
    if (filters.oneStop) {
      filtered = filtered.filter(f => f.stops === 1);
    }
    if (filters.twoPlus) {
      filtered = filtered.filter(f => f.stops >= 2);
    }

    filtered = filtered.filter(f => f.price >= filters.priceMin && f.price <= filters.priceMax);

    if (filters.arrivalBefore6 || filters.arrival6to12 || filters.arrivalAfter6 || filters.arrival12to6) {
      filtered = filtered.filter(f => {
        if (!f.arrivalTime) return false;
        const hour = parseInt(f.arrivalTime.split(':')[0]);
        if (filters.arrivalBefore6 && hour < 6) return true;
        if (filters.arrival6to12 && hour >= 6 && hour < 12) return true;
        if (filters.arrival12to6 && hour >= 12 && hour < 18) return true;
        if (filters.arrivalAfter6 && hour >= 18) return true;
        return false;
      });
    }

    if (sortBy === 'cheapest') {
      filtered.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'quickest') {
      filtered.sort((a, b) => parseDurationToMinutes(a.duration) - parseDurationToMinutes(b.duration));
    } else if (sortBy === 'earliest') {
      if (earliestSort === 'departure') {
        filtered.sort((a, b) => (a.departureTime || '').localeCompare(b.departureTime || ''));
      } else {
        filtered.sort((a, b) => (a.arrivalTime || '').localeCompare(b.arrivalTime || ''));
      }
    }

    setFilteredFlights(filtered);
    setCurrentPage(1);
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
        dateStr,
        isSelected: dateStr === selectedDate,
      });
    }

    return dates;
  };

  // Calculate total pages based on metadata from API
  const totalPages = Math.ceil((searchMetadata.totalFlights || 0) / itemsPerPage);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
      // Trigger fetch with new page
      // We need to re-construct payload or store it. 
      // Best way is to use the existing `searchMetadata.searchParams` if available, 
      // or re-use the initial payload construction logic.
      // For now, let's rely on the fact that `fetchFlights` will be called if we add `currentPage` 
      // to a useEffect dependency, OR we call it directly here.
      // Given existing structure, let's call it directly with current filters/params.

      // Construct payload similar to initial fetch
      if (searchParams) {
        const payload = {
          searchQuery: {
            cabinClass: searchParams.class?.toUpperCase() || 'ECONOMY',
            paxInfo: { ADULT: String(searchParams.travelers), CHILD: "0", INFANT: "0" },
            routeInfos: [
              {
                fromCityOrAirport: { code: parseLocation(searchParams.from).code },
                toCityOrAirport: { code: parseLocation(searchParams.to).code },
                travelDate: searchParams.departureDate
              }
            ],
            searchModifiers: { isDirectFlight: false, isConnectingFlight: true }
          },
          page: newPage,
          limit: itemsPerPage
        };
        fetchFlights(payload);
        scrollToTop();
      }
    }
  };

  const handleItemsPerPageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newLimit = parseInt(e.target.value);
    setItemsPerPage(newLimit);
    setCurrentPage(1); // Reset to first page
    if (searchParams) {
      const payload = {
        searchQuery: {
          cabinClass: searchParams.class?.toUpperCase() || 'ECONOMY',
          paxInfo: { ADULT: String(searchParams.travelers), CHILD: "0", INFANT: "0" },
          routeInfos: [
            {
              fromCityOrAirport: { code: parseLocation(searchParams.from).code },
              toCityOrAirport: { code: parseLocation(searchParams.to).code },
              travelDate: searchParams.departureDate
            }
          ],
          searchModifiers: { isDirectFlight: false, isConnectingFlight: true }
        },
        page: 1,
        limit: newLimit
      };
      fetchFlights(payload);
    }
  };

  /* New state for storing the payload */
  const [lastSearchPayload, setLastSearchPayload] = useState<any>(null);

  const toggleFlightDetails = async (flight: FlightData) => {
    setSelectedFlight(flight);
    setShowFlightDetailsModal(true);
    setActiveModalTab('flight-details');

    if (flight.searchId && lastSearchPayload) {
      try {
        const { getFlightSegmentDetails } = await import('../../../api/flights.api');
        const { mapSegmentResponseToFlight } = await import('../utils/flightMapper');

        console.log('Fetching details for segment:', flight.searchId);
        const detailedData = await getFlightSegmentDetails(flight.searchId, lastSearchPayload);
        console.log('Detailed data received:', detailedData);

        if (detailedData) {
          const detailedFlight = mapSegmentResponseToFlight(detailedData);
          // Merge relevant details into the existing flight object for the modal
          // The mapper returns a Flight object (from returnFlight types),
          // while SelectedFlight is FlightData (from oneWayFlight types).
          // We need to be careful with types here.
          // For now, let's treat it as extending the current object with more info.
          setSelectedFlight(prev => prev ? { ...prev, ...detailedFlight } : detailedFlight as any);
        }
      } catch (err) {
        console.error('Failed to fetch flight details:', err);
      }
    }
  };

  const handleFlightSelect = async (flight: FlightData) => {
    setSelectedFlight(flight);
    setModalFlight(flight);

    // Optimistically open modal
    setShowFareOptionsModal(true);

    if (flight.searchId && lastSearchPayload) {
      try {
        const { getFlightSegmentDetails } = await import('../../../api/flights.api');
        const { mapSegmentResponseToFlight } = await import('../utils/flightMapper');

        console.log('Fetching fare options for:', flight.searchId);
        const detailedData = await getFlightSegmentDetails(flight.searchId, lastSearchPayload);

        if (detailedData) {
          const detailedFlight = mapSegmentResponseToFlight(detailedData);
          // Update selected flight with detailed info (merged)
          setSelectedFlight(prev => prev ? { ...prev, ...detailedFlight } : detailedFlight as any);
          setModalFlight(prev => prev ? { ...prev, ...detailedFlight } : detailedFlight as any);
        }
      } catch (err) {
        console.error('Failed to fetch fare options:', err);
      }
    }
  };

  if (!searchParams) {
    return <div className="min-h-screen bg-gray-50 flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header & Common Search Bar */}
      <div className="bg-blue-600 pb-20 pt-10">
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
              tripType: 'oneway',
              from: searchParams?.from || '',
              to: searchParams?.to || '',
              departureDate: searchParams?.departureDate || '',
              cabinClass: searchParams?.class || 'ECONOMY'
            }}
          />
          {/* Pagination */}
          <PaginationControls
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
            itemsPerPage={itemsPerPage}
            onItemsPerPageChange={handleItemsPerPageChange}
          />
        </div>
      </div>


      {/* Date Selector */}
      <DateSelector
        dates={getDatesWithPrices()}
        selectedDate={selectedDate}
        onSelectDate={setSelectedDate}
      />

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex gap-6">
          {/* Left Sidebar - Filters */}


          {/* Flight Results */}
          <div className="flex-1">
            <OneWayFlightList
              flights={filteredFlights}
              selectedFlight={selectedFlight}
              setSelectedFlight={setSelectedFlight}
              fromLocation={searchParams?.from || ''}
              toLocation={searchParams?.to || ''}
              departureDate={searchParams?.departureDate || ''}
              isFetching={isFetching}
              fetchError={fetchError}
              setModalFlight={setModalFlight}
              setShowFareOptionsModal={setShowFareOptionsModal}
              onSelect={handleFlightSelect}
              setShowFlightDetailsModal={(show, flight) => {
                if (show && flight) {
                  toggleFlightDetails(flight);
                } else {
                  setShowFlightDetailsModal(show);
                }
              }}
            />


          </div>
        </div>
      </div>

      {/* Flight Details Modal */}
      <OneWayFlightDetailsModal
        show={showFlightDetailsModal}
        onClose={() => setShowFlightDetailsModal(false)}
        selectedFlight={selectedFlight}
        activeTab={activeModalTab}
        setActiveTab={setActiveModalTab}
      />

      {/* Fare Options Modal */}
      {showFareOptionsModal && selectedFlight && (
        <FareOptionsModal
          modalFlight={selectedFlight as any}
          title="Select Fare"
          selectedFareClass={selectedFareClass}
          setSelectedFareClass={setSelectedFareClass}
          onFareSelected={(updatedFlight) => {
            setSelectedFlight(updatedFlight as any);
          }}
          setShowFareOptionsModal={setShowFareOptionsModal}
          onBookNow={onBookNow ?? (() => { })}
        />
      )}
    </div>
  );
}
