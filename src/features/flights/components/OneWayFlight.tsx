import React from "react";
import { useState, useEffect, useRef } from 'react';
import { Plane, ArrowUpCircle, ChevronLeft, ChevronRight, ChevronDown, ChevronUp, Loader2, ArrowLeft } from 'lucide-react';
import { searchFlights } from '../../../api/flights.api';
import CommonSearchBar from './Common/CommonSearchBar';
import FareOptionsModal from './modals/FareOptionsModal';
import { parseLocation } from '../utils/utils';
import OneWayFlightList from './OneWayFlights/OnewayFlightlist';

interface OneWayFlightProps {
  onBack?: () => void;
  onBookNow?: () => void;
}

interface FlightData {
  id: string;
  airline: string;
  airlineCode?: string;
  flightNumber: string;
  from: string;
  to: string;
  departureTime: string;
  arrivalTime: string;
  departureDate: string;
  arrivalDate: string;
  duration: string;
  durationMinutes?: number;
  stops: number;
  stopsDisplay?: string;
  viaCity?: string;
  price: number;
  class: string;
  refundable: boolean;
  baggage: string;
  searchId?: string;
  flightId?: string;
  totalPriceList?: any[];
  displayDate?: string;
  departureDisplayDate?: string;
  arrivalDisplayDate?: string;
  fareOptionsCount?: number;
  fareOptions?: {
    id: string;
    totalFare: number;
    fareIdentifier?: string;
    cabinClass?: string;
    refundable?: boolean;
    baggage?: any;
    [key: string]: any;
  }[];
  departure?: {
    airport: string;
    time: string;
    date: string;
    terminal?: string;
    city?: string;
  };
  arrival?: {
    airport: string;
    time: string;
    date: string;
    terminal?: string;
    city?: string;
  };
}

interface SearchParams {
  tripType: string;
  from: string;
  to: string;
  departureDate: string;
  travelers: number;
  class: string;
  fareType: string;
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

  const paginatedFlights = filteredFlights.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalPages = Math.ceil(filteredFlights.length / itemsPerPage);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleFlightDetails = (flight: FlightData) => {
    setSelectedFlight(flight);
    setShowFlightDetailsModal(true);
    setActiveModalTab('flight-details');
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
        </div>
      </div>


      {/* Date Selector */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-center gap-2">
            <button className="p-2 hover:bg-gray-100 rounded">
              <ChevronLeft className="w-5 h-5" />
            </button>
            {getDatesWithPrices().map((date) => (
              <button
                key={date.dateStr}
                onClick={() => setSelectedDate(date.dateStr)}
                className={`px-6 py-3 rounded-lg text-center transition-all ${date.isSelected
                  ? 'bg-black text-white'
                  : 'bg-white hover:bg-gray-50 border border-gray-200'
                  }`}
              >
                <div className="text-xs font-medium">{date.dayName}</div>
                <div className="text-base font-bold">{date.monthName} {date.day}</div>
                <div className="text-xs">₹ {date.price.toLocaleString('en-IN')}</div>
              </button>
            ))}
            <button className="p-2 hover:bg-gray-100 rounded">
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex gap-6">
          {/* Left Sidebar - Filters */}
          <div className="w-64 flex-shrink-0">
            <div className="bg-white rounded-lg shadow-sm p-4 sticky top-24">
              {/* Fetching Indicator */}
              <div className="flex items-center gap-2 mb-6 pb-4 border-b">
                {isFetching ? (
                  <Loader2 className="animate-spin h-5 w-5 text-blue-600" />
                ) : (
                  <div className="h-5 w-5 rounded-full bg-green-100 flex items-center justify-center">
                    <div className="h-2 w-2 rounded-full bg-green-500"></div>
                  </div>
                )}
                <span className="text-sm font-medium">
                  {isFetching ? 'Fetching Best price' : 'Best prices found'}
                </span>
              </div>

              {/* Sort By */}
              <div className="mb-6">
                <h3 className="text-base font-bold mb-3">Sort By</h3>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sortBy === 'cheapest'}
                      onChange={() => setSortBy('cheapest')}
                      className="w-4 h-4 accent-blue-600"
                    />
                    <span className="text-sm">Cheapest</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sortBy === 'quickest'}
                      onChange={() => setSortBy('quickest')}
                      className="w-4 h-4 accent-blue-600"
                    />
                    <span className="text-sm">Quickest</span>
                  </label>
                  <div>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={sortBy === 'earliest'}
                        onChange={() => setSortBy('earliest')}
                        className="w-4 h-4 accent-blue-600"
                      />
                      <span className="text-sm font-medium">Earliest</span>
                    </label>
                    {sortBy === 'earliest' && (
                      <div className="ml-6 mt-2 space-y-2">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={earliestSort === 'departure'}
                            onChange={() => setEarliestSort('departure')}
                            className="w-4 h-4 accent-blue-600"
                          />
                          <span className="text-xs">By Departure</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={earliestSort === 'arrival'}
                            onChange={() => setEarliestSort('arrival')}
                            className="w-4 h-4 accent-blue-600"
                          />
                          <span className="text-xs">By Arrival</span>
                        </label>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Filters */}
              <div className="border-t pt-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-bold flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                    </svg>
                    Filters
                  </h3>
                  <button
                    onClick={() => setFilters({
                      refundable: false,
                      nonRefundable: false,
                      holdAvailable: false,
                      nonStop: false,
                      oneStop: false,
                      twoPlus: false,
                      priceMin: 1455,
                      priceMax: 10500,
                      arrivalBefore6: false,
                      arrival6to12: false,
                      arrivalAfter6: false,
                      arrival12to6: false,
                      airIndia: false,
                      indigo: false,
                      indigoAlt: false,
                    })}
                    className="text-xs text-blue-600 uppercase font-medium hover:underline"
                  >
                    RESET
                  </button>
                </div>

                {/* Stops Filter */}
                <div className="mb-4">
                  <button
                    onClick={() => setShowStopsFilter(!showStopsFilter)}
                    className="flex items-center justify-between w-full mb-2"
                  >
                    <span className="text-sm font-medium">Stops</span>
                    {showStopsFilter ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                  {showStopsFilter && (
                    <div className="space-y-2 ml-2">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={filters.refundable}
                          onChange={(e) => setFilters({ ...filters, refundable: e.target.checked })}
                          className="w-4 h-4 accent-blue-600"
                        />
                        <span className="text-sm">Refundable</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={filters.nonRefundable}
                          onChange={(e) => setFilters({ ...filters, nonRefundable: e.target.checked })}
                          className="w-4 h-4 accent-blue-600"
                        />
                        <span className="text-sm">Non-Refundable</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={filters.holdAvailable}
                          onChange={(e) => setFilters({ ...filters, holdAvailable: e.target.checked })}
                          className="w-4 h-4 accent-blue-600"
                        />
                        <span className="text-sm">Hold Available</span>
                      </label>
                    </div>
                  )}
                </div>

                {/* Stops Count */}
                <div className="mb-4">
                  <button
                    onClick={() => setShowStopsCountFilter(!showStopsCountFilter)}
                    className="flex items-center justify-between w-full mb-2"
                  >
                    <span className="text-sm font-medium">Stops</span>
                    {showStopsCountFilter ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                  {showStopsCountFilter && (
                    <div className="space-y-2 ml-2">
                      <label className="flex items-center justify-between cursor-pointer">
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={filters.nonStop}
                            onChange={(e) => setFilters({ ...filters, nonStop: e.target.checked })}
                            className="w-4 h-4 accent-blue-600"
                          />
                          <span className="text-sm">Non-stop</span>
                        </div>
                        <span className="text-xs text-gray-500">₹ 6,299</span>
                      </label>
                      <label className="flex items-center justify-between cursor-pointer">
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={filters.oneStop}
                            onChange={(e) => setFilters({ ...filters, oneStop: e.target.checked })}
                            className="w-4 h-4 accent-blue-600"
                          />
                          <span className="text-sm">1 Stop</span>
                        </div>
                        <span className="text-xs text-gray-500">₹ 4,999</span>
                      </label>
                      <label className="flex items-center justify-between cursor-pointer">
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={filters.twoPlus}
                            onChange={(e) => setFilters({ ...filters, twoPlus: e.target.checked })}
                            className="w-4 h-4 accent-blue-600"
                          />
                          <span className="text-sm">2+ Stops</span>
                        </div>
                        <span className="text-xs text-gray-500">₹ 4,999</span>
                      </label>
                    </div>
                  )}
                </div>

                {/* Price Range */}
                <div className="mb-4">
                  <button
                    onClick={() => setShowPriceFilter(!showPriceFilter)}
                    className="flex items-center justify-between w-full mb-2"
                  >
                    <span className="text-sm font-medium">Price Range</span>
                    {showPriceFilter ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                  {showPriceFilter && (
                    <div className="ml-2">
                      <input
                        type="range"
                        min="1455"
                        max="10500"
                        value={filters.priceMax}
                        onChange={(e) => setFilters({ ...filters, priceMax: parseInt(e.target.value) })}
                        className="w-full accent-blue-600"
                      />
                      <div className="flex justify-between text-xs text-gray-600 mt-1">
                        <span>INR {filters.priceMin.toLocaleString('en-IN')}</span>
                        <span>INR {filters.priceMax.toLocaleString('en-IN')}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Arrival Time */}
                <div className="mb-4">
                  <button
                    onClick={() => setShowArrivalTimeFilter(!showArrivalTimeFilter)}
                    className="flex items-center justify-between w-full mb-2"
                  >
                    <span className="text-sm font-medium">Arrival Time</span>
                    {showArrivalTimeFilter ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                  {showArrivalTimeFilter && (
                    <div className="space-y-2 ml-2">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={filters.arrivalBefore6}
                          onChange={(e) => setFilters({ ...filters, arrivalBefore6: e.target.checked })}
                          className="w-4 h-4 accent-blue-600"
                        />
                        <span className="text-sm">Before 6AM</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={filters.arrival6to12}
                          onChange={(e) => setFilters({ ...filters, arrival6to12: e.target.checked })}
                          className="w-4 h-4 accent-blue-600"
                        />
                        <span className="text-sm">6AM - 12PM</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer bg-black text-white px-2 py-1 rounded">
                        <input
                          type="checkbox"
                          checked={filters.arrivalAfter6}
                          onChange={(e) => setFilters({ ...filters, arrivalAfter6: e.target.checked })}
                          className="w-4 h-4 accent-blue-600"
                        />
                        <span className="text-sm">After 6PM</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={filters.arrival12to6}
                          onChange={(e) => setFilters({ ...filters, arrival12to6: e.target.checked })}
                          className="w-4 h-4 accent-blue-600"
                        />
                        <span className="text-sm">12PM - 6PM</span>
                      </label>
                    </div>
                  )}
                </div>

                {/* Airlines */}
                <div className="mb-4">
                  <button
                    onClick={() => setShowAirlinesFilter(!showAirlinesFilter)}
                    className="flex items-center justify-between w-full mb-2"
                  >
                    <span className="text-sm font-medium">Airlines</span>
                    {showAirlinesFilter ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                  {showAirlinesFilter && (
                    <div className="space-y-2 ml-2">
                      <label className="flex items-center justify-between cursor-pointer">
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={filters.airIndia}
                            onChange={(e) => setFilters({ ...filters, airIndia: e.target.checked })}
                            className="w-4 h-4 accent-blue-600"
                          />
                          <span className="text-sm">Air India</span>
                        </div>
                        <span className="text-xs text-gray-500">₹ 4,999</span>
                      </label>
                      <label className="flex items-center justify-between cursor-pointer">
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={filters.indigo}
                            onChange={(e) => setFilters({ ...filters, indigo: e.target.checked })}
                            className="w-4 h-4 accent-blue-600"
                          />
                          <span className="text-sm">Indigo</span>
                        </div>
                        <span className="text-xs text-gray-500">₹ 7,499</span>
                      </label>
                      <label className="flex items-center justify-between cursor-pointer">
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={filters.indigoAlt}
                            onChange={(e) => setFilters({ ...filters, indigoAlt: e.target.checked })}
                            className="w-4 h-4 accent-blue-600"
                          />
                          <span className="text-sm">Indigo</span>
                        </div>
                        <span className="text-xs text-gray-500">₹ 5,899</span>
                      </label>
                    </div>
                  )}
                </div>
              </div>

              {/* Scroll to Top Button */}
              <button
                onClick={scrollToTop}
                className="w-full mt-6 py-3 border-2 border-gray-300 rounded-lg flex items-center justify-center gap-2 hover:bg-gray-50 transition-colors"
              >
                <span className="text-sm font-medium uppercase">Scroll to Top</span>
                <ArrowUpCircle className="w-5 h-5" />
              </button>
            </div>
          </div>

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
              setShowFlightDetailsModal={setShowFlightDetailsModal}
            />

            {/* Pagination */}
            <div className="mt-8 flex items-center justify-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">Items per page:</span>
                <select
                  value={itemsPerPage}
                  onChange={(e) => setItemsPerPage(parseInt(e.target.value))}
                  className="border rounded px-2 py-1 text-sm"
                >
                  <option value="10">10</option>
                  <option value="20">20</option>
                  <option value="50">50</option>
                </select>
              </div>
              <div className="text-sm text-gray-600">
                {String(currentPage).padStart(2, '0')} of {String(totalPages).padStart(2, '0')}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage(1)}
                  disabled={currentPage === 1}
                  className="p-1 hover:bg-gray-100 rounded disabled:opacity-50"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
                  </svg>
                </button>
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="p-1 hover:bg-gray-100 rounded disabled:opacity-50"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className="p-1 hover:bg-gray-100 rounded disabled:opacity-50"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setCurrentPage(totalPages)}
                  disabled={currentPage === totalPages}
                  className="p-1 hover:bg-gray-100 rounded disabled:opacity-50"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Flight Details Modal */}
      {showFlightDetailsModal && selectedFlight && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden">
            {/* Modal Header with Tabs */}
            <div className="border-b border-gray-200">
              <div className="flex">
                <button
                  onClick={() => setActiveModalTab('flight-details')}
                  className={`flex-1 px-6 py-4 text-sm font-semibold transition-colors ${activeModalTab === 'flight-details'
                    ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                    : 'text-gray-600 hover:bg-gray-50'
                    }`}
                >
                  FLIGHT DETAILS
                </button>
                <button
                  onClick={() => setActiveModalTab('fare-summary')}
                  className={`flex-1 px-6 py-4 text-sm font-semibold transition-colors ${activeModalTab === 'fare-summary'
                    ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                    : 'text-gray-600 hover:bg-gray-50'
                    }`}
                >
                  FARE SUMMARY
                </button>
                <button
                  onClick={() => setActiveModalTab('cancellation')}
                  className={`flex-1 px-6 py-4 text-sm font-semibold transition-colors ${activeModalTab === 'cancellation'
                    ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                    : 'text-gray-600 hover:bg-gray-50'
                    }`}
                >
                  CANCELLATION
                </button>
                <button
                  onClick={() => setActiveModalTab('date-change')}
                  className={`flex-1 px-6 py-4 text-sm font-semibold transition-colors ${activeModalTab === 'date-change'
                    ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                    : 'text-gray-600 hover:bg-gray-50'
                    }`}
                >
                  DATE CHANGE
                </button>
              </div>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
              {activeModalTab === 'flight-details' && (
                <div>
                  {/* Route Title */}
                  <h3 className="text-lg font-semibold text-gray-900 mb-6">
                    {selectedFlight.from === 'BOM' ? 'Mumbai' : selectedFlight.from} to {selectedFlight.to === 'IXC' ? 'Chandigarh' : selectedFlight.to}, {new Date(selectedFlight.departureDate).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })}
                  </h3>

                  {/* Airline Info */}
                  <div className="flex items-center gap-4 mb-6 pb-6 border-b">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                      <Plane className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900">{selectedFlight.airline}</div>
                      <div className="text-sm text-gray-600">{selectedFlight.flightNumber} (Airbus A321)</div>
                    </div>
                  </div>

                  {/* Flight Journey Details */}
                  <div className="mb-6">
                    <div className="flex items-start justify-between mb-8">
                      {/* Departure */}
                      <div className="flex-1">
                        <div className="text-3xl font-bold text-gray-900 mb-1">{selectedFlight.departureTime}</div>
                        <div className="text-sm text-gray-600 mb-1">
                          {new Date(selectedFlight.departureDate).toLocaleDateString('en-US', { weekday: 'short', day: '2-digit', month: 'short', year: '2-digit' })}
                        </div>
                        <div className="text-sm font-medium text-gray-700">Terminal 1T</div>
                        <div className="text-sm text-gray-600">
                          {selectedFlight.from === 'BOM' ? 'Mumbai' : selectedFlight.from}, India
                        </div>
                      </div>

                      {/* Duration */}
                      <div className="flex-1 flex flex-col items-center px-8">
                        <div className="text-sm text-gray-600 mb-2">{selectedFlight.duration}</div>
                        <div className="w-full relative">
                          <div className="h-1 bg-green-500 rounded-full"></div>
                          <div className="absolute top-1/2 left-0 w-2 h-2 bg-green-500 rounded-full transform -translate-y-1/2"></div>
                          <div className="absolute top-1/2 right-0 w-2 h-2 bg-green-500 rounded-full transform -translate-y-1/2"></div>
                        </div>
                        {selectedFlight.stops > 0 && (
                          <div className="text-xs text-red-500 mt-2 font-medium">
                            {selectedFlight.stops} Stop{selectedFlight.stops > 1 ? 's' : ''} via {selectedFlight.viaCity}
                          </div>
                        )}
                      </div>

                      {/* Arrival */}
                      <div className="flex-1 text-right">
                        <div className="text-3xl font-bold text-gray-900 mb-1">{selectedFlight.arrivalTime}</div>
                        <div className="text-sm text-gray-600 mb-1">
                          {new Date(selectedFlight.arrivalDate).toLocaleDateString('en-US', { weekday: 'short', day: '2-digit', month: 'short', year: '2-digit' })}
                        </div>
                        <div className="text-sm font-medium text-gray-700">Terminal 1T</div>
                        <div className="text-sm text-gray-600">
                          {selectedFlight.to === 'IXC' ? 'Chandigarh' : selectedFlight.to}, India
                        </div>
                      </div>
                    </div>

                    {/* Additional Info */}
                    <div className="grid grid-cols-3 gap-4 pt-6 border-t">
                      <div>
                        <div className="text-xs text-gray-500 mb-1">BAGGAGE :</div>
                        <div className="text-sm font-medium text-gray-900">ADULT</div>
                        <div className="text-sm text-gray-600">15 Kgs (1 piece only)</div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-500 mb-1">CHECK-IN</div>
                        <div className="text-sm text-gray-600">7 Kgs (1 piece only)</div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-500 mb-1">CABIN</div>
                        <div className="text-sm text-gray-600">{selectedFlight.class}</div>
                      </div>
                    </div>

                    {/* Amenities */}
                    <div className="flex items-center gap-6 mt-6 pt-6 border-t">
                      <div className="flex items-center gap-2 text-gray-700">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                        </svg>
                        <span className="text-sm">3-3 Layout</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-700">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span className="text-sm">Beverage Available</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeModalTab === 'fare-summary' && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-6">Fare Breakdown</h3>
                  <div className="space-y-4">
                    <div className="flex justify-between py-3 border-b">
                      <span className="text-gray-700">Base Fare (1 Adult)</span>
                      <span className="font-semibold">₹ {Math.floor(selectedFlight.price * 0.75).toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between py-3 border-b">
                      <span className="text-gray-700">Taxes & Fees</span>
                      <span className="font-semibold">₹ {Math.floor(selectedFlight.price * 0.25).toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between py-3 font-bold text-lg">
                      <span>Total Amount</span>
                      <span className="text-blue-600">₹ {selectedFlight.price.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                </div>
              )}

              {activeModalTab === 'cancellation' && (
                <div>
                  <div className="mb-6">
                    <h3 className="text-base font-semibold text-gray-900 mb-2">Cancellation Charges</h3>
                    <p className="text-sm text-gray-600">
                      {selectedFlight.refundable
                        ? 'The following charges will be applicable for cancellation:'
                        : 'This fare is non-refundable. Cancellation will result in 100% loss of fare.'}
                    </p>
                  </div>

                  {selectedFlight.refundable ? (
                    <div className="border border-gray-200 rounded-lg overflow-hidden">
                      <table className="w-full">
                        <thead>
                          <tr className="bg-gray-50">
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b border-gray-200">
                              Time Frame
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b border-gray-200">
                              Airline Charges + MMT Fee
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          <tr className="hover:bg-gray-50">
                            <td className="px-6 py-4 text-sm text-gray-900">
                              <div className="font-medium">0 hours to 2 hours*</div>
                              <div className="text-xs text-gray-500 mt-1">*From the time of departure</div>
                            </td>
                            <td className="px-6 py-4 text-sm">
                              <div className="font-semibold text-red-600">Non Refundable</div>
                            </td>
                          </tr>
                          <tr className="hover:bg-gray-50">
                            <td className="px-6 py-4 text-sm text-gray-900">
                              <div className="font-medium">2 hours to 3 days*</div>
                              <div className="text-xs text-gray-500 mt-1">*From the time of departure</div>
                            </td>
                            <td className="px-6 py-4 text-sm">
                              <div className="font-semibold text-gray-900">₹ 3,500 + ₹ 300</div>
                              <div className="text-xs text-gray-500 mt-1">per passenger</div>
                            </td>
                          </tr>
                          <tr className="hover:bg-gray-50">
                            <td className="px-6 py-4 text-sm text-gray-900">
                              <div className="font-medium">3 days to 365 days*</div>
                              <div className="text-xs text-gray-500 mt-1">*From the time of departure</div>
                            </td>
                            <td className="px-6 py-4 text-sm">
                              <div className="font-semibold text-gray-900">₹ 3,000 + ₹ 300</div>
                              <div className="text-xs text-gray-500 mt-1">per passenger</div>
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-6">
                      <div className="flex items-start gap-3">
                        <svg className="w-6 h-6 text-red-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                        <div>
                          <div className="font-semibold text-red-900 mb-2">Non-Refundable Fare</div>
                          <p className="text-sm text-red-800">
                            This ticket cannot be cancelled or refunded. In case of cancellation, the entire ticket amount will be forfeited. Please review your travel plans carefully before booking.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex gap-2">
                      <svg className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <div className="text-sm text-blue-900">
                        <div className="font-semibold mb-1">Important Information</div>
                        <ul className="space-y-1 text-blue-800">
                          <li>• Airline cancellation charges are indicative and may vary</li>
                          <li>• Convenience fee is non-refundable</li>
                          <li>• Refund will be processed within 7-10 business days</li>
                          <li>• All refunds will be credited to the original payment method</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeModalTab === 'date-change' && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-6">Date Change Policy</h3>
                  <div className="space-y-4">
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <p className="text-sm text-gray-700">Date changes are subject to availability and fare difference. Additional charges may apply.</p>
                    </div>
                    <div className="space-y-3">
                      <div className="flex justify-between py-2">
                        <span className="text-gray-700">0-2 hours before departure</span>
                        <span className="font-semibold text-red-600">Not allowed</span>
                      </div>
                      <div className="flex justify-between py-2">
                        <span className="text-gray-700">2-24 hours before departure</span>
                        <span className="font-semibold">₹ 3,500 + fare difference</span>
                      </div>
                      <div className="flex justify-between py-2">
                        <span className="text-gray-700">More than 24 hours before departure</span>
                        <span className="font-semibold">₹ 2,500 + fare difference</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="border-t border-gray-200 px-6 py-4 flex justify-end">
              <button
                onClick={() => setShowFlightDetailsModal(false)}
                className="px-6 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg font-medium transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fare Options Modal */}
      {showFareOptionsModal && selectedFlight && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
            {/* Modal Header */}
            <div className="border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Flight Details and Fare Options available for you!</h2>
                <div className="flex items-center gap-2 mt-2 text-sm text-gray-600">
                  <span className="font-medium">{selectedFlight.from === 'BOM' ? 'New Delhi' : selectedFlight.from} → {selectedFlight.to === 'IXC' ? 'Bengaluru' : selectedFlight.to}</span>
                  <span className="px-2 py-0.5 bg-red-500 text-white text-xs rounded">AI</span>
                  <span>Air India • Thu, 25 Dec 25 • Departure at 21:30 - Arrival at 00:30 (+1 day)</span>
                </div>
              </div>
              <button
                onClick={() => setShowFareOptionsModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Fare Class Tabs */}
            <div className="border-b border-gray-200">
              <div className="flex">
                <button
                  onClick={() => setSelectedFareClass('economy')}
                  className={`flex-1 px-6 py-4 text-left transition-colors ${selectedFareClass === 'economy'
                    ? 'border-b-4 border-blue-600 bg-blue-50'
                    : 'border-b-4 border-transparent hover:bg-gray-50'
                    }`}
                >
                  <div className="font-semibold text-gray-900">Economy</div>
                  <div className="text-sm text-gray-600">Starting at ₹ 7,221</div>
                  <div className="text-xs text-gray-500 mt-1">Affordable fares & value for money</div>
                </button>
                <button
                  onClick={() => setSelectedFareClass('premium')}
                  className={`flex-1 px-6 py-4 text-left transition-colors ${selectedFareClass === 'premium'
                    ? 'border-b-4 border-blue-600 bg-blue-50'
                    : 'border-b-4 border-transparent hover:bg-gray-50'
                    }`}
                >
                  <div className="font-semibold text-gray-900">Premium Economy</div>
                  <div className="text-sm text-gray-600">Starting at ₹ 9,787</div>
                  <div className="text-xs text-gray-500 mt-1">Comfortable seating & priority check-in</div>
                </button>
                <button
                  onClick={() => setSelectedFareClass('business')}
                  className={`flex-1 px-6 py-4 text-left transition-colors ${selectedFareClass === 'business'
                    ? 'border-b-4 border-blue-600 bg-blue-50'
                    : 'border-b-4 border-transparent hover:bg-gray-50'
                    }`}
                >
                  <div className="font-semibold text-gray-900">Business Class</div>
                  <div className="text-sm text-gray-600">Starting at ₹ 35,583</div>
                  <div className="text-xs text-gray-500 mt-1">Luxury experience with premium services</div>
                </button>
              </div>
            </div>

            {/* Fare Options Content */}
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-240px)]">
              {selectedFareClass === 'economy' && (
                <div className="grid grid-cols-3 gap-4">
                  {/* ECO VALUE */}
                  <div className="border-2 border-gray-200 rounded-lg p-4 hover:border-blue-500 transition-colors">
                    <div className="mb-4">
                      <div className="text-2xl font-bold text-gray-900">₹ 7,221</div>
                      <div className="text-xs text-gray-500">per adult</div>
                      <div className="text-sm font-semibold text-gray-700 mt-1">ECO VALUE</div>
                    </div>

                    <div className="space-y-3 text-sm mb-6">
                      <div>
                        <div className="font-semibold text-gray-700 mb-1">Baggage</div>
                        <div className="flex items-center gap-1 text-green-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>7 Kgs Cabin Baggage</span>
                        </div>
                        <div className="flex items-center gap-1 text-green-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>15 Kgs Check-in Baggage</span>
                        </div>
                      </div>

                      <div>
                        <div className="font-semibold text-gray-700 mb-1">Flexibility</div>
                        <div className="flex items-center gap-1 text-green-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Lower Cancellation fee ₹ 3,000 onwards</span>
                        </div>
                        <div className="flex items-center gap-1 text-yellow-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                          </svg>
                          <span>Date Change fee starts at ₹ 3,100 up to 2 hrs before departure</span>
                        </div>
                      </div>

                      <div>
                        <div className="font-semibold text-gray-700 mb-1">Seats, Meals & More</div>
                        <div className="flex items-center gap-1 text-green-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Free Seats</span>
                        </div>
                        <div className="flex items-center gap-1 text-green-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Complimentary Meals</span>
                        </div>
                      </div>

                      <div className="pt-2 border-t">
                        <div className="flex items-center gap-1 text-yellow-600 text-xs font-medium">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                          </svg>
                          <span>FLAT ₹ 150 OFF using MMTSUPER</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button className="flex-1 px-4 py-2 border-2 border-blue-600 text-blue-600 rounded-lg font-semibold hover:bg-blue-50 transition-colors">
                        LOCK PRICE
                      </button>
                      <button
                        onClick={() => {
                          if (selectedFlight) {
                            sessionStorage.setItem('selectedFlight', JSON.stringify({
                              tripType: 'oneway',
                              airline: selectedFlight.airline,
                              flightNumber: selectedFlight.flightNumber,
                              from: selectedFlight.from,
                              to: selectedFlight.to,
                              departureDate: selectedFlight.departureDate,
                              departureTime: selectedFlight.departureTime,
                              arrivalDate: selectedFlight.arrivalDate,
                              arrivalTime: selectedFlight.arrivalTime,
                              duration: selectedFlight.duration,
                              stops: `${selectedFlight.stops} Stop${selectedFlight.stops !== 1 ? 's' : ''}`,
                              basefare: selectedFlight.price,
                              taxes: 1503,
                              insurance: 0,
                            }));
                            onBookNow?.();
                          }
                        }}
                        className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                      >
                        BOOK NOW
                      </button>
                    </div>
                  </div>

                  {/* ECO VALUE PLUS */}
                  <div className="border-2 border-gray-200 rounded-lg p-4 hover:border-blue-500 transition-colors relative">
                    <div className="absolute top-2 right-2 bg-black text-white text-xs px-2 py-1 rounded">
                      ✨ ECO VALUE PLUS
                    </div>
                    <div className="mb-4">
                      <div className="flex items-baseline gap-2">
                        <span className="text-gray-400 line-through text-sm">₹ 7,620</span>
                        <span className="text-2xl font-bold text-gray-900">₹ 7,340</span>
                      </div>
                      <div className="text-xs text-gray-500">per adult</div>
                      <div className="text-sm font-semibold text-gray-700 mt-1">ECO VALUE PLUS</div>
                    </div>

                    <div className="space-y-3 text-sm mb-6">
                      <div>
                        <div className="font-semibold text-gray-700 mb-1">Baggage</div>
                        <div className="flex items-center gap-1 text-green-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>7 Kgs Cabin Baggage</span>
                        </div>
                        <div className="flex items-center gap-1 text-green-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>15 Kgs Check-in Baggage</span>
                        </div>
                      </div>

                      <div>
                        <div className="font-semibold text-gray-700 mb-1">Flexibility</div>
                        <div className="flex items-center gap-1 text-green-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Lower Cancellation fee ₹ 3,000 onwards</span>
                        </div>
                        <div className="flex items-center gap-1 text-green-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Date Change fee starts at ₹ 3,000</span>
                        </div>
                      </div>

                      <div>
                        <div className="font-semibold text-gray-700 mb-1">Seats, Meals & More</div>
                        <div className="flex items-center gap-1 text-green-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Free Seats</span>
                        </div>
                        <div className="flex items-center gap-1 text-green-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Complimentary Meals</span>
                        </div>
                      </div>

                      <div className="pt-2 border-t">
                        <div className="flex items-center gap-1 text-yellow-600 text-xs font-medium">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                          </svg>
                          <span>FLAT ₹ 150 OFF using MMTSUPER</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button className="flex-1 px-4 py-2 border-2 border-blue-600 text-blue-600 rounded-lg font-semibold hover:bg-blue-50 transition-colors">
                        LOCK PRICE
                      </button>
                      <button
                        onClick={() => {
                          if (selectedFlight) {
                            sessionStorage.setItem('selectedFlight', JSON.stringify({
                              tripType: 'oneway',
                              airline: selectedFlight.airline,
                              flightNumber: selectedFlight.flightNumber,
                              from: selectedFlight.from,
                              to: selectedFlight.to,
                              departureDate: selectedFlight.departureDate,
                              departureTime: selectedFlight.departureTime,
                              arrivalDate: selectedFlight.arrivalDate,
                              arrivalTime: selectedFlight.arrivalTime,
                              duration: selectedFlight.duration,
                              stops: `${selectedFlight.stops} Stop${selectedFlight.stops !== 1 ? 's' : ''}`,
                              basefare: selectedFlight.price,
                              taxes: 1503,
                              insurance: 0,
                            }));
                            onBookNow?.();
                          }
                        }}
                        className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                      >
                        BOOK NOW
                      </button>
                    </div>
                  </div>

                  {/* ECO CLASSIC */}
                  <div className="border-2 border-gray-200 rounded-lg p-4 hover:border-blue-500 transition-colors">
                    <div className="mb-4">
                      <div className="text-2xl font-bold text-gray-900">₹ 7,749</div>
                      <div className="text-xs text-gray-500">per adult</div>
                      <div className="text-sm font-semibold text-gray-700 mt-1">ECO CLASSIC</div>
                    </div>

                    <div className="space-y-3 text-sm mb-6">
                      <div>
                        <div className="font-semibold text-gray-700 mb-1">Baggage</div>
                        <div className="flex items-center gap-1 text-green-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>7 Kgs Cabin Baggage</span>
                        </div>
                        <div className="flex items-center gap-1 text-green-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>15 Kgs Check-in Baggage</span>
                        </div>
                      </div>

                      <div>
                        <div className="font-semibold text-gray-700 mb-1">Flexibility</div>
                        <div className="flex items-center gap-1 text-green-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Lower Cancellation fee ₹ 3,000 onwards</span>
                        </div>
                        <div className="flex items-center gap-1 text-green-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Lower Date Change fee ₹ 1,000 up to 2 hrs before departure</span>
                        </div>
                      </div>

                      <div>
                        <div className="font-semibold text-gray-700 mb-1">Seats, Meals & More</div>
                        <div className="flex items-center gap-1 text-green-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Free Seats</span>
                        </div>
                        <div className="flex items-center gap-1 text-green-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Complimentary Meals</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button className="flex-1 px-4 py-2 border-2 border-blue-600 text-blue-600 rounded-lg font-semibold hover:bg-blue-50 transition-colors">
                        LOCK PRICE
                      </button>
                      <button
                        onClick={() => {
                          if (selectedFlight) {
                            sessionStorage.setItem('selectedFlight', JSON.stringify({
                              tripType: 'oneway',
                              airline: selectedFlight.airline,
                              flightNumber: selectedFlight.flightNumber,
                              from: selectedFlight.from,
                              to: selectedFlight.to,
                              departureDate: selectedFlight.departureDate,
                              departureTime: selectedFlight.departureTime,
                              arrivalDate: selectedFlight.arrivalDate,
                              arrivalTime: selectedFlight.arrivalTime,
                              duration: selectedFlight.duration,
                              stops: `${selectedFlight.stops} Stop${selectedFlight.stops !== 1 ? 's' : ''}`,
                              basefare: selectedFlight.price,
                              taxes: 1503,
                              insurance: 0,
                            }));
                            onBookNow?.();
                          }
                        }}
                        className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                      >
                        BOOK NOW
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {selectedFareClass === 'premium' && (
                <div className="grid grid-cols-2 gap-4">
                  {/* PREMIUM VALUE */}
                  <div className="border-2 border-gray-200 rounded-lg p-4 hover:border-blue-500 transition-colors">
                    <div className="mb-4">
                      <div className="text-2xl font-bold text-gray-900">₹ 9,787</div>
                      <div className="text-xs text-gray-500">per adult</div>
                      <div className="text-sm font-semibold text-gray-700 mt-1">PREMIUM VALUE</div>
                    </div>

                    <div className="bg-gray-50 rounded p-3 mb-4">
                      <div className="text-xs font-semibold text-gray-700 mb-2">ALL FARES INCLUDE</div>
                      <div className="flex items-center gap-2 text-sm text-gray-900">
                        <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        <span>Complimentary meal</span>
                      </div>
                    </div>

                    <div className="space-y-3 text-sm mb-6">
                      <div>
                        <div className="font-semibold text-gray-700 mb-1">Baggage</div>
                        <div className="flex items-center gap-1 text-green-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>7 Kgs Cabin Baggage</span>
                        </div>
                        <div className="flex items-center gap-1 text-green-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>15 Kgs Check-in Baggage</span>
                        </div>
                      </div>

                      <div>
                        <div className="font-semibold text-gray-700 mb-1">Flexibility</div>
                        <div className="flex items-center gap-1 text-green-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Lower Cancellation fee ₹ 5,000 onwards</span>
                        </div>
                        <div className="flex items-center gap-1 text-green-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Date Change fee starts at ₹ 3,000</span>
                        </div>
                      </div>

                      <div>
                        <div className="font-semibold text-gray-700 mb-1">Seats, Meals & More</div>
                        <div className="flex items-center gap-1 text-green-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Free seats</span>
                        </div>
                      </div>

                      <div className="pt-2 border-t">
                        <div className="text-xs text-gray-600">FLAT ₹ 152 OFF using MMTSUPER</div>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button className="flex-1 px-4 py-2 border-2 border-blue-600 text-blue-600 rounded-lg font-semibold hover:bg-blue-50 transition-colors">
                        LOCK PRICE
                      </button>
                      <button
                        onClick={() => {
                          if (selectedFlight) {
                            sessionStorage.setItem('selectedFlight', JSON.stringify({
                              tripType: 'oneway',
                              airline: selectedFlight.airline,
                              flightNumber: selectedFlight.flightNumber,
                              from: selectedFlight.from,
                              to: selectedFlight.to,
                              departureDate: selectedFlight.departureDate,
                              departureTime: selectedFlight.departureTime,
                              arrivalDate: selectedFlight.arrivalDate,
                              arrivalTime: selectedFlight.arrivalTime,
                              duration: selectedFlight.duration,
                              stops: `${selectedFlight.stops} Stop${selectedFlight.stops !== 1 ? 's' : ''}`,
                              basefare: selectedFlight.price,
                              taxes: 1503,
                              insurance: 0,
                            }));
                            onBookNow?.();
                          }
                        }}
                        className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                      >
                        BOOK NOW
                      </button>
                    </div>
                  </div>

                  {/* PREMIUM FLEX */}
                  <div className="border-2 border-gray-200 rounded-lg p-4 hover:border-blue-500 transition-colors">
                    <div className="mb-4">
                      <div className="text-2xl font-bold text-gray-900">₹ 11,557</div>
                      <div className="text-xs text-gray-500">per adult</div>
                      <div className="text-sm font-semibold text-gray-700 mt-1">PREMIUM FLEX</div>
                    </div>

                    <div className="bg-gray-50 rounded p-3 mb-4">
                      <div className="text-xs font-semibold text-gray-700 mb-2">ALL FARES INCLUDE</div>
                      <div className="flex items-center gap-2 text-sm text-gray-900">
                        <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        <span>Complimentary meal</span>
                      </div>
                    </div>

                    <div className="space-y-3 text-sm mb-6">
                      <div>
                        <div className="font-semibold text-gray-700 mb-1">Baggage</div>
                        <div className="flex items-center gap-1 text-green-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>7 Kgs Cabin Baggage</span>
                        </div>
                        <div className="flex items-center gap-1 text-green-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>25 Kgs Check-in Baggage</span>
                        </div>
                      </div>

                      <div>
                        <div className="font-semibold text-gray-700 mb-1">Flexibility</div>
                        <div className="flex items-center gap-1 text-green-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Lower Cancellation fee ₹ 999 onwards</span>
                        </div>
                        <div className="flex items-center gap-1 text-green-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Free Date Change up to 2 hrs before departure</span>
                        </div>
                      </div>

                      <div>
                        <div className="font-semibold text-gray-700 mb-1">Seats, Meals & More</div>
                        <div className="flex items-center gap-1 text-green-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Free seats</span>
                        </div>
                      </div>

                      <div className="pt-2 border-t">
                        <div className="text-xs text-gray-600">FLAT ₹ 20 OFF using MMTSUPER | FLAT 12% OFF on KOTA...</div>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button className="flex-1 px-4 py-2 border-2 border-blue-600 text-blue-600 rounded-lg font-semibold hover:bg-blue-50 transition-colors">
                        LOCK PRICE
                      </button>
                      <button
                        onClick={() => {
                          if (selectedFlight) {
                            sessionStorage.setItem('selectedFlight', JSON.stringify({
                              tripType: 'oneway',
                              airline: selectedFlight.airline,
                              flightNumber: selectedFlight.flightNumber,
                              from: selectedFlight.from,
                              to: selectedFlight.to,
                              departureDate: selectedFlight.departureDate,
                              departureTime: selectedFlight.departureTime,
                              arrivalDate: selectedFlight.arrivalDate,
                              arrivalTime: selectedFlight.arrivalTime,
                              duration: selectedFlight.duration,
                              stops: `${selectedFlight.stops} Stop${selectedFlight.stops !== 1 ? 's' : ''}`,
                              basefare: selectedFlight.price,
                              taxes: 1503,
                              insurance: 0,
                            }));
                            onBookNow?.();
                          }
                        }}
                        className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                      >
                        BOOK NOW
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {selectedFareClass === 'business' && (
                <div className="grid grid-cols-2 gap-4">
                  {/* BUSINESS VALUE */}
                  <div className="border-2 border-gray-200 rounded-lg p-4 hover:border-blue-500 transition-colors">
                    <div className="mb-4">
                      <div className="flex items-baseline gap-2">
                        <span className="text-gray-400 line-through text-sm">₹ 36,083</span>
                        <span className="text-2xl font-bold text-gray-900">₹ 35,583</span>
                      </div>
                      <div className="text-xs text-gray-500">per adult</div>
                      <div className="text-sm font-semibold text-gray-700 mt-1">BUSINESS VALUE</div>
                    </div>

                    <div className="bg-gray-50 rounded p-3 mb-4">
                      <div className="text-xs font-semibold text-gray-700 mb-2">ALL FARES INCLUDE</div>
                      <div className="flex items-center gap-2 text-sm text-gray-900">
                        <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        <span>Complimentary meal</span>
                      </div>
                    </div>

                    <div className="space-y-3 text-sm mb-6">
                      <div>
                        <div className="font-semibold text-gray-700 mb-1">Baggage</div>
                        <div className="flex items-center gap-1 text-green-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>7 Kgs Cabin Baggage</span>
                        </div>
                        <div className="flex items-center gap-1 text-green-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>30 Kgs Check-in Baggage</span>
                        </div>
                      </div>

                      <div>
                        <div className="font-semibold text-gray-700 mb-1">Flexibility</div>
                        <div className="flex items-center gap-1 text-yellow-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                          </svg>
                          <span>Cancellation fee starts at ₹ 7,100</span>
                        </div>
                        <div className="flex items-center gap-1 text-yellow-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                          </svg>
                          <span>Date Change fee starts at ₹ 3,000</span>
                        </div>
                      </div>

                      <div>
                        <div className="font-semibold text-gray-700 mb-1">Seats, Meals & More</div>
                        <div className="flex items-center gap-1 text-green-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Free seats</span>
                        </div>
                      </div>

                      <div className="pt-2 border-t">
                        <div className="text-xs text-gray-600">FLAT ₹ 152 OFF using MMTSUPER</div>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button className="flex-1 px-4 py-2 border-2 border-blue-600 text-blue-600 rounded-lg font-semibold hover:bg-blue-50 transition-colors">
                        LOCK PRICE
                      </button>
                      <button
                        onClick={() => {
                          if (selectedFlight) {
                            sessionStorage.setItem('selectedFlight', JSON.stringify({
                              tripType: 'oneway',
                              airline: selectedFlight.airline,
                              flightNumber: selectedFlight.flightNumber,
                              from: selectedFlight.from,
                              to: selectedFlight.to,
                              departureDate: selectedFlight.departureDate,
                              departureTime: selectedFlight.departureTime,
                              arrivalDate: selectedFlight.arrivalDate,
                              arrivalTime: selectedFlight.arrivalTime,
                              duration: selectedFlight.duration,
                              stops: `${selectedFlight.stops} Stop${selectedFlight.stops !== 1 ? 's' : ''}`,
                              basefare: selectedFlight.price,
                              taxes: 1503,
                              insurance: 0,
                            }));
                            onBookNow?.();
                          }
                        }}
                        className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                      >
                        BOOK NOW
                      </button>
                    </div>
                  </div>

                  {/* BUSINESS FLEX */}
                  <div className="border-2 border-gray-200 rounded-lg p-4 hover:border-blue-500 transition-colors">
                    <div className="mb-4">
                      <div className="flex items-baseline gap-2">
                        <span className="text-gray-400 line-through text-sm">₹ 37,883</span>
                        <span className="text-2xl font-bold text-gray-900">₹ 37,353</span>
                      </div>
                      <div className="text-xs text-gray-500">per adult</div>
                      <div className="text-sm font-semibold text-gray-700 mt-1">BUSINESS FLEX</div>
                    </div>

                    <div className="bg-gray-50 rounded p-3 mb-4">
                      <div className="text-xs font-semibold text-gray-700 mb-2">ALL FARES INCLUDE</div>
                      <div className="flex items-center gap-2 text-sm text-gray-900">
                        <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        <span>Complimentary meal</span>
                      </div>
                    </div>

                    <div className="space-y-3 text-sm mb-6">
                      <div>
                        <div className="font-semibold text-gray-700 mb-1">Baggage</div>
                        <div className="flex items-center gap-1 text-green-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>7 Kgs Cabin Baggage</span>
                        </div>
                        <div className="flex items-center gap-1 text-green-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>40 Kgs Check-in Baggage</span>
                        </div>
                      </div>

                      <div>
                        <div className="font-semibold text-gray-700 mb-1">Flexibility</div>
                        <div className="flex items-center gap-1 text-green-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Lower Cancellation fee ₹ 999 onwards</span>
                        </div>
                        <div className="flex items-center gap-1 text-green-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Free Date Change up to 2 hrs before departure</span>
                        </div>
                      </div>

                      <div>
                        <div className="font-semibold text-gray-700 mb-1">Seats, Meals & More</div>
                        <div className="flex items-center gap-1 text-green-600 text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Free seats</span>
                        </div>
                      </div>

                      <div className="pt-2 border-t">
                        <div className="text-xs text-gray-600">FLAT ₹ 20 OFF using MMTSUPER | FLAT 12% OFF on KOTA...</div>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button className="flex-1 px-4 py-2 border-2 border-blue-600 text-blue-600 rounded-lg font-semibold hover:bg-blue-50 transition-colors">
                        LOCK PRICE
                      </button>
                      <button
                        onClick={() => {
                          if (selectedFlight) {
                            sessionStorage.setItem('selectedFlight', JSON.stringify({
                              tripType: 'oneway',
                              airline: selectedFlight.airline,
                              flightNumber: selectedFlight.flightNumber,
                              from: selectedFlight.from,
                              to: selectedFlight.to,
                              departureDate: selectedFlight.departureDate,
                              departureTime: selectedFlight.departureTime,
                              arrivalDate: selectedFlight.arrivalDate,
                              arrivalTime: selectedFlight.arrivalTime,
                              duration: selectedFlight.duration,
                              stops: `${selectedFlight.stops} Stop${selectedFlight.stops !== 1 ? 's' : ''}`,
                              basefare: selectedFlight.price,
                              taxes: 1503,
                              insurance: 0,
                            }));
                            onBookNow?.();
                          }
                        }}
                        className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                      >
                        BOOK NOW
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
