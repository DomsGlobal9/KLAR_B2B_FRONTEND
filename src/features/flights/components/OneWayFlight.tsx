import React, { useState, useEffect, useRef, useMemo } from 'react';
import { ArrowLeft } from 'lucide-react';
import { searchFlights } from '../../../api/flights.api';
import CommonSearchBar from './Common/CommonSearchBar';
import { parseLocation } from '../utils/utils';
import OneWayFlightList from './OneWayFlights/OnewayFlightlist';
import OneWayFlightDetailsModal from './OneWayFlights/OneWayFlightDetailsModal';
import FareOptionsModal from './modals/FareOptionsModal';
import DateSelector from './Common/DateSelector';

import { FlightData, SearchParams } from '../types/types.oneWayFlight';
import OneWayFilters from './FlightsFilterBar/OneWayFilters';
import FlightLoader from './Common/FlightLoader';

interface OneWayFlightProps {
  onBack?: () => void;
  onBookNow?: () => void;
}

export default function OneWayFlight({ onBack, onBookNow }: OneWayFlightProps) {
  const [searchParams, setSearchParams] = useState<SearchParams | null>(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [sortBy, setSortBy] = useState('cheapest');
  const [earliestSort, setEarliestSort] = useState('departure');
  const [searchMetadata, setSearchMetadata] = useState({
    searchParams: null,
    searchType: '',
    totalFlights: 0,
    routeCount: 0,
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
    departure6to12: false,
    departure12to6: false,
    departureAfter6: false,
    airlines: [] as string[],
  });
  const [flights, setFlights] = useState<FlightData[]>([]);
  const [displayLimit, setDisplayLimit] = useState(10);
  const observerRef = useRef<HTMLDivElement | null>(null);

  const [showFlightDetailsModal, setShowFlightDetailsModal] = useState(false);
  const [selectedFlight, setSelectedFlight] = useState<FlightData | null>(null);

  const [activeModalTab, setActiveModalTab] = useState('flight-details');
  const [showFareOptionsModal, setShowFareOptionsModal] = useState(false);
  const [selectedFareClass, setSelectedFareClass] = useState('economy');
  const [lastSearchPayload, setLastSearchPayload] = useState<any>(null);

  const [isFetching, setIsFetching] = useState(false);
  const [fetchError, setFetchError] = useState('');
  const initialFetchDone = useRef(false);



  useEffect(() => {
    if (initialFetchDone.current) return;

    const paramsString = sessionStorage.getItem('flightSearchParams');
    if (paramsString) {
      const parsedParams = JSON.parse(paramsString);
      setSearchParams(parsedParams);
      setSelectedDate(parsedParams.departureDate);

      // Use the actual traveler counts from parsedParams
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
              travelDate: parsedParams.departureDate,
            },
          ],
          searchModifiers: { isDirectFlight: false, isConnectingFlight: true },
        },
      };

      setLastSearchPayload(payload);
      fetchFlights(payload);
      initialFetchDone.current = true;
    }
  }, []);

  /**
   * Fetch flight from API
   * @param payload
   */
  const fetchFlights = async (payload: any) => {
    try {
      setIsFetching(true);
      setFetchError('');

      const response = await searchFlights(payload);

      if (response.success === true) {
        const flightsData = response.data.flights || [];

        if (flightsData.length > 0) {
          setFlights(prev => (payload.cursor ? [...prev, ...flightsData] : flightsData));
        } else if (!payload.cursor) {
          setFlights([]);
        }

        setSearchMetadata({
          searchParams: response.data.searchParams,
          searchType: response.data.searchType,
          totalFlights: response.data.totalFlights || (flightsData.length + (payload.cursor ? flights.length : 0)),
          routeCount: response.data.routeCount || 1,
        });
      } else {
        setFetchError('No flights found for the selected route');
        if (!payload.cursor) setFlights([]);
      }
    } catch (err) {
      console.error('Error fetching flights:', err);
      setFetchError('An error occurred while searching for flights');
      if (!payload.cursor) setFlights([]);
    } finally {
      setIsFetching(false);
    }
  };

  /**
   * Function for handle search
   * @param payload
   */
  const handleSearch = async (payload: any) => {
    setLastSearchPayload(payload);
    const sq = payload.searchQuery;
    const firstRoute = sq.routeInfos[0];

    // Get traveler counts from the payload
    const adults = parseInt(sq.paxInfo.ADULT) || 1;
    const children = parseInt(sq.paxInfo.CHILD) || 0;
    const infants = parseInt(sq.paxInfo.INFANT) || 0;

    setSearchParams({
      tripType: 'oneway',
      from: firstRoute.fromCityOrAirport.code,
      to: firstRoute.toCityOrAirport.code,
      departureDate: firstRoute.travelDate,
      travelers: `${adults + children + infants} Traveler${adults + children + infants > 1 ? 's' : ''}, ${sq.cabinClass}`,
      class: sq.cabinClass,
      fareType: 'REGULAR',
      travelerDetails: {
        adults,
        children,
        infants,
        total: adults + children + infants
      }
    });

    setSelectedDate(firstRoute.travelDate);
    const payloadWithPagination = {
      ...payload
    };

    fetchFlights(payloadWithPagination);
  };

  /**
   * Effect to trigger a fresh search when the primary sort changes
   * This ensures we get the global 'cheapest' or 'quickest' from the backend.
   */
  useEffect(() => {
    if (lastSearchPayload) {
      const sortMap: Record<string, string> = {
        cheapest: 'CHEAPEST',
        quickest: 'QUICKEST',
        earliest: earliestSort === 'departure' ? 'EARLY_DEPARTURE' : 'EARLY_ARRIVAL'
      };

      const updatedPayload = {
        ...lastSearchPayload,
        searchQuery: {
          ...lastSearchPayload.searchQuery,
          sort: sortMap[sortBy] || 'CHEAPEST'
        },
        cursor: undefined // Reset cursor for fresh sort
      };

      fetchFlights(updatedPayload);
    }
  }, [sortBy, earliestSort]);

  const dynamicFilters = useMemo(() => {
    let minPrice: number | null = null;
    let maxPrice: number | null = null;
    const airlinesPrice: Record<string, number> = {};
    const stopsPrice: Record<string, number> = {
      '0': 0,
      '1': 0,
      '2+': 0,
    };
    const departurePrice: Record<string, number> = {
      '6to12': 0,
      '12to6': 0,
      'after6': 0,
    };

    flights.forEach((f) => {
      if (!f.fareOptions || f.fareOptions.length === 0) return;
      
      const cheapest = Math.min(...f.fareOptions.map(fare => fare.totalFare));

      // Min/Max overall
      if (minPrice === null || cheapest < minPrice) minPrice = cheapest;
      if (maxPrice === null || cheapest > maxPrice) maxPrice = cheapest;

      // Per Airline
      if (f.airline?.name) {
        const airlineName = f.airline.name;
        if (!airlinesPrice[airlineName] || cheapest < airlinesPrice[airlineName]) {
          airlinesPrice[airlineName] = cheapest;
        }
      }

      // Per Stop
      const stopKey = f.stops === 0 ? '0' : f.stops === 1 ? '1' : '2+';
      if (!stopsPrice[stopKey] || cheapest < stopsPrice[stopKey]) {
        stopsPrice[stopKey] = cheapest;
      }

      const departure = f.departure;
      if (departure && typeof departure.time === 'string') {
        const timeStr: string = departure.time;
        const parts = timeStr.split(':');
        if (parts.length > 0 && parts[0]) {
          const hour = parseInt(parts[0]);
          if (!isNaN(hour)) {
            let depKey = '';
            if (hour >= 6 && hour < 12) depKey = '6to12';
            else if (hour >= 12 && hour < 18) depKey = '12to6';
            else if (hour >= 18) depKey = 'after6';

            if (depKey && (!departurePrice[depKey] || cheapest < departurePrice[depKey])) {
              departurePrice[depKey] = cheapest;
            }
          }
        }
      }
    });

    return {
      minPrice: minPrice ?? 0,
      maxPrice: maxPrice ?? 100000,
      airlines: airlinesPrice,
      stops: stopsPrice,
      departure: departurePrice
    };
  }, [flights]);

  const filteredFlights = useMemo(() => {
    if (!flights || flights.length === 0) {
      return [];
    }

    let filtered = [...flights];

    // Same-day travel filter: hide past flights
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    const isToday = selectedDate === todayStr;

    if (isToday) {
      filtered = filtered.filter((f) => {
        if (!f.departure || !f.departure.date || !f.departure.time) return true;
        const departureDateTime = new Date(`${f.departure.date}T${f.departure.time}`);
        return departureDateTime > now;
      });
    }

    if (filters.refundable) {
      filtered = filtered.filter((f) => f.refundable);
    }
    if (filters.nonRefundable) {
      filtered = filtered.filter((f) => !f.refundable);
    }
    if (filters.nonStop) {
      filtered = filtered.filter((f) => f.stops === 0);
    }
    if (filters.oneStop) {
      filtered = filtered.filter((f) => f.stops === 1);
    }
    if (filters.twoPlus) {
      filtered = filtered.filter((f) => f.stops >= 2);
    }

    filtered = filtered.filter((f) => {
      if (!f.fareOptions || f.fareOptions.length === 0) return false;
      const cheapestFare = f.fareOptions.reduce(
        (min, fare) => (fare.totalFare < min.totalFare ? fare : min),
        f.fareOptions[0],
      );

      return cheapestFare
        ? cheapestFare.totalFare >= filters.priceMin && cheapestFare.totalFare <= filters.priceMax
        : false;
    });

    if (
      filters.arrivalBefore6 ||
      filters.arrival6to12 ||
      filters.arrivalAfter6 ||
      filters.arrival12to6
    ) {
      filtered = filtered.filter((f) => {
        if (!f.arrival || !f.arrival.date || !f.arrival.time) return false;

        const arrivalDateTime = `${f.arrival.date}T${f.arrival.time}`;
        const arrivalHour = new Date(arrivalDateTime).getHours();

        if (filters.arrivalBefore6 && arrivalHour < 6) return true;
        if (filters.arrival6to12 && arrivalHour >= 6 && arrivalHour < 12) return true;
        if (filters.arrival12to6 && arrivalHour >= 12 && arrivalHour < 18) return true;
        if (filters.arrivalAfter6 && arrivalHour >= 18) return true;
        return false;
      });
    }
    
    if (filters.airlines && filters.airlines.length > 0) {
      filtered = filtered.filter(f => f.airline?.name && filters.airlines.includes(f.airline.name));
    }

    if (sortBy === 'cheapest') {
      filtered.sort((a, b) => {
        if (!a.fareOptions || !b.fareOptions || a.fareOptions.length === 0 || b.fareOptions.length === 0) return 0;
        const aPrice = Math.min(...a.fareOptions.map((f) => f.totalFare));
        const bPrice = Math.min(...b.fareOptions.map((f) => f.totalFare));
        return aPrice - bPrice;
      });
    } else if (sortBy === 'quickest') {
      filtered.sort((a, b) => {
        const parseDuration = (duration: string): number => {
          if (!duration) return 0;
          const hours = duration.match(/(\d+)h/);
          const minutes = duration.match(/(\d+)m/);
          let totalMinutes = 0;
          if (hours) totalMinutes += parseInt(hours[1]) * 60;
          if (minutes) totalMinutes += parseInt(minutes[1]);
          if (totalMinutes === 0 && !isNaN(parseInt(duration))) totalMinutes = parseInt(duration);
          return totalMinutes;
        };
        return parseDuration(a.duration) - parseDuration(b.duration);
      });
    } else if (sortBy === 'earliest') {
      if (earliestSort === 'departure') {
        filtered.sort((a, b) => {
          if (!a.departure?.date || !a.departure?.time || !b.departure?.date || !b.departure?.time) return 0;
          return new Date(`${a.departure.date}T${a.departure.time}`).getTime() - new Date(`${b.departure.date}T${b.departure.time}`).getTime();
        });
      } else {
        filtered.sort((a, b) => {
          if (!a.arrival?.date || !a.arrival?.time || !b.arrival?.date || !b.arrival?.time) return 0;
          return new Date(`${a.arrival.date}T${a.arrival.time}`).getTime() - new Date(`${b.arrival.date}T${b.arrival.time}`).getTime();
        });
      }
    }

    // Reset pagination to 10 when filters change functionally
    setDisplayLimit(prev => Math.max(10, prev)); // Safely limits to minimum 10 without infinite loop since we don't depend on displayLimit

    return filtered;
  }, [flights, filters, sortBy, earliestSort]);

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



  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && filteredFlights.length > displayLimit) {
        setDisplayLimit((prev) => prev + 10);
      }
    }, { threshold: 0.1 });

    if (observerRef.current) {
      observer.observe(observerRef.current);
    }

    return () => observer.disconnect();
  }, [filteredFlights.length, displayLimit]);

  /* New state for storing the payload */

  if (!searchParams) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">Loading...</div>
    );
  }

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
      departure6to12: false,
      departure12to6: false,
      departureAfter6: false,
      airlines: [],
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header & Common Search Bar */}
      <div className="mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 text-white mb-2">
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
              tripType: 'oneway',
              from: searchParams?.from || '',
              to: searchParams?.to || '',
              departureDate: searchParams?.departureDate || '',
              cabinClass: searchParams?.class || 'ECONOMY',
            }}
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
      <div className=" flex justify-center mx-auto px-4 py-2">
        <div className="flex gap-2">
          {/* Filter Sidebar & Flight Results */}
          <div className="flex gap-4 w-full">
            <OneWayFilters
              filters={filters}
              setFilters={setFilters}
              onReset={resetFilters}
              dynamicParams={dynamicFilters}
            />

            {/* Flight Results */}
            <div className="flex-1">
              {(isFetching && flights.length === 0) ? (
                <FlightLoader />
              ) : (
                <>
                  <OneWayFlightList 
                    flights={filteredFlights.slice(0, displayLimit)} 
                    sortBy={sortBy}
                    setSortBy={setSortBy}
                    earliestSort={earliestSort}
                    setEarliestSort={setEarliestSort}
                  />
                  
                  {/* Infinite Scroll Loader */}
                  {(isFetching && flights.length > 0) && (
                    <div className="py-6 flex flex-col items-center justify-center bg-gray-50 rounded-xl border border-dashed border-gray-200 mt-4">
                      <div className="flex gap-1 mb-2">
                        <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce delay-150"></div>
                        <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce delay-300"></div>
                      </div>
                      <p className="text-sm font-medium text-gray-500">Fetching more flights...</p>
                    </div>
                  )}
                  
                  {filteredFlights.length > displayLimit && (
                    <div ref={observerRef} className="h-10" />
                  )}
                </>
              )}
            </div>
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
