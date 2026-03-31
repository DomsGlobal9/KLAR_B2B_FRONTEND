import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft } from 'lucide-react';
import { searchFlights } from '../../../api/flights.api';
import CommonSearchBar from './Common/CommonSearchBar';
import { parseLocation } from '../utils/utils';
import OneWayFlightList from './OneWayFlights/OnewayFlightlist';
import OneWayFlightDetailsModal from './OneWayFlights/OneWayFlightDetailsModal';
import FareOptionsModal from './modals/FareOptionsModal';
import DateSelector from './Common/DateSelector';
import PaginationControls from './OneWayFlights/PaginationControls';
import { FlightData, SearchParams } from '../types/types.oneWayFlight';
import OneWayFilters from './FlightsFilterBar/OneWayFilters';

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
            ADULT: travelerDetails.adults.toString(),
            CHILD: travelerDetails.children.toString(),
            INFANT: travelerDetails.infants.toString()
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
          setFlights(flightsData);
          setFilteredFlights(flightsData);
        } else {
          setFlights([]);
          setFilteredFlights([]);
        }

        setSearchMetadata({
          searchParams: response.data.searchParams,
          searchType: response.data.searchType,
          totalFlights: response.data.totalFlights || flightsData.length,
          routeCount: response.data.routeCount || 1,
        });
      } else {
        setFetchError('No flights found for the selected route');
        setFlights([]);
        setFilteredFlights([]);
      }
    } catch (err) {
      console.error('Error fetching flights:', err);
      setFetchError('An error occurred while searching for flights');
      setFlights([]);
      setFilteredFlights([]);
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
      ...payload,
      page: currentPage,
      limit: itemsPerPage,
    };

    fetchFlights(payloadWithPagination);
  };

  useEffect(() => {
    if (flights.length > 0) {
      applyFiltersAndSort(true);
    }
  }, [sortBy, earliestSort, filters]);

  const applyFiltersAndSort = (skipPageReset = false) => {
    if (!flights || flights.length === 0) {
      setFilteredFlights([]);
      return;
    }

    let filtered = [...flights];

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
      const cheapestFare = f.fareOptions?.reduce(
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
        if (!f.arrival?.date || !f.arrival?.time) return false;

        const arrivalDateTime = `${f.arrival.date}T${f.arrival.time}`;
        const arrivalHour = new Date(arrivalDateTime).getHours();

        if (filters.arrivalBefore6 && arrivalHour < 6) return true;
        if (filters.arrival6to12 && arrivalHour >= 6 && arrivalHour < 12) return true;
        if (filters.arrival12to6 && arrivalHour >= 12 && arrivalHour < 18) return true;
        if (filters.arrivalAfter6 && arrivalHour >= 18) return true;
        return false;
      });
    }

    if (sortBy === 'cheapest') {
      filtered.sort((a, b) => {
        // Handle potentially undefined fareOptions
        if (
          !a.fareOptions ||
          !b.fareOptions ||
          a.fareOptions.length === 0 ||
          b.fareOptions.length === 0
        ) {
          return 0;
        }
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

          if (totalMinutes === 0 && !isNaN(parseInt(duration))) {
            totalMinutes = parseInt(duration);
          }

          return totalMinutes;
        };

        const aDuration = parseDuration(a.duration);
        const bDuration = parseDuration(b.duration);
        return aDuration - bDuration;
      });
    } else if (sortBy === 'earliest') {
      if (earliestSort === 'departure') {
        filtered.sort((a, b) => {
          if (
            !a.departure?.date ||
            !a.departure?.time ||
            !b.departure?.date ||
            !b.departure?.time
          ) {
            return 0;
          }
          const aDateTime = `${a.departure.date}T${a.departure.time}`;
          const bDateTime = `${b.departure.date}T${b.departure.time}`;
          return new Date(aDateTime).getTime() - new Date(bDateTime).getTime();
        });
      } else {
        filtered.sort((a, b) => {
          if (!a.arrival?.date || !a.arrival?.time || !b.arrival?.date || !b.arrival?.time) {
            return 0;
          }
          const aDateTime = `${a.arrival.date}T${a.arrival.time}`;
          const bDateTime = `${b.arrival.date}T${b.arrival.time}`;
          return new Date(aDateTime).getTime() - new Date(bDateTime).getTime();
        });
      }
    }

    setFilteredFlights((prev) => {
      if (prev.length !== filtered.length) return filtered;
      return filtered;
    });

    if (!skipPageReset) {
      setCurrentPage(1);
    }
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

      if (searchParams && lastSearchPayload) {
        const payload = {
          ...lastSearchPayload,
          page: newPage,
          limit: itemsPerPage,
        };
        fetchFlights(payload);
        scrollToTop();
      }
    }
  };

  const handleItemsPerPageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newLimit = parseInt(e.target.value);
    setItemsPerPage(newLimit);
    setCurrentPage(1);

    if (searchParams && lastSearchPayload) {
      const payload = {
        ...lastSearchPayload,
        page: 1,
        limit: newLimit,
      };
      fetchFlights(payload);
    }
  };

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
    airIndia: false,
    indigo: false,
    indigoAlt: false,
    // Add any other filter fields you have
  });

  // Re-apply filters after reset
  applyFiltersAndSort(true);   // true = skip page reset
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
      <div className="max-w-2xl mx-auto px-4 py-2">
        <div className="flex gap-4">
          {/* Left Sidebar - Filters */}
          <div className="flex gap-6">
            <OneWayFilters
              filters={filters}
              setFilters={setFilters}
              onReset={resetFilters}
            />
            
         

          {/* Flight Results */}
          <div className="flex-1">
            {isFetching ? (
              <div className="flex justify-center items-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              </div>
            ) : (
              <>
                <OneWayFlightList flights={filteredFlights} />

                {/*  Pagination */}
                <PaginationControls
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={handlePageChange}
                  itemsPerPage={itemsPerPage}
                  onItemsPerPageChange={handleItemsPerPageChange}
                />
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
