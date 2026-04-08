import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { ArrowLeft } from 'lucide-react';
import { searchFlights } from '../../../api/flights.api';
import CommonSearchBar from './Common/CommonSearchBar';
import { parseLocation } from '../utils/utils';
import { FlightOption, FlightSegment } from '../types/types.multiCityFlight';
// import SegmentTabs from './MultiCity/SegmentTabs';
import FlightList from './MultiCity/FlightList';
import FareOptionsModal from './modals/FareOptionsModal';
import SelectedFlightsBottomBar from './MultiCity/SelectedFlightsBottomBar';
import DateSelector from './Common/DateSelector';
import MultiCityFilters from './FlightsFilterBar/MultiCityFilters';
import { searchFlightsWithFilters } from '../../../api/filteredFlights.api';
import FlightLoader from './Common/FlightLoader';
import ErrorState from './Common/ErrorState';

interface MultiCityFlightProps {
  onBack: () => void;
  onBookNow?: () => void;
}

export default function MultiCityFlight({ onBack, onBookNow }: MultiCityFlightProps) {

  const [segments, setSegments] = useState<FlightSegment[]>([]);
  const [currentSegment, setCurrentSegment] = useState(0);
  const [selectedFlights, setSelectedFlights] = useState<Map<number, FlightOption>>(new Map());
  const [legFlights, setLegFlights] = useState<Map<number, FlightOption[]>>(new Map());
  const [searchPayload, setSearchPayload] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  // fliters 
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

  // Modal State
  const [showFlightDetailsModal, setShowFlightDetailsModal] = useState(false);
  const [modalFlight, setModalFlight] = useState<any>(null);
  const [showFareOptionsModal, setShowFareOptionsModal] = useState(false);
  const [selectedFareClass, setSelectedFareClass] = useState('economy');
  const FlightDetailsModal = React.lazy(() => import('./modals/FlightDetailsModal'));

  // Pagination State (Leg-specific)
  const [legPagination, setLegPagination] = useState<Map<number, { page: number, hasMore: boolean }>>(new Map());
  const LIMIT = 20;
  const [selectedDate, setSelectedDate] = useState('');

  useEffect(() => {
    if (segments[currentSegment]) {
      setSelectedDate(segments[currentSegment].date);
    }
  }, [currentSegment, segments]);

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

    // Update the specific segment date
    const currentSeg = segments[currentSegment];
    if (!currentSeg) return;

    const updatedSegments = [...segments];
    updatedSegments[currentSegment] = {
      ...currentSeg,
      date: dateStr,
      from: currentSeg.from || '',
      to: currentSeg.to || ''
    };
    setSegments(updatedSegments);

    // Update the search payload and trigger new search
    if (searchPayload) {
      const updatedRouteInfos = [...searchPayload.searchQuery.routeInfos];
      updatedRouteInfos[currentSegment] = {
        ...updatedRouteInfos[currentSegment],
        travelDate: dateStr
      };

      const updatedPayload = {
        ...searchPayload,
        searchQuery: {
          ...searchPayload.searchQuery,
          routeInfos: updatedRouteInfos
        }
      };

      setSearchPayload(updatedPayload);
    }
  };

  const handleSegmentClick = (index: number) => {
    setCurrentSegment(index);
  };


  const extractCodeFromLocation = (locationString: string): string => {
    if (!locationString) return '';
    const match = locationString.match(/\(([^)]+)\)/);
    return match && match[1] ? match[1] : locationString;
  };

  const loadStoredFares = useCallback(() => {
    const storedFares = sessionStorage.getItem('selectedMultiCityFares');
    if (storedFares && legFlights.size > 0) {
      try {
        const parsedFares = JSON.parse(storedFares);
        console.log("Loading stored fares into selected flights:", parsedFares);

        const newSelectedFlights = new Map<number, FlightOption>();

        parsedFares.forEach((storedFare: any) => {
          const segmentIndex = segments.findIndex(seg => {
            const fromCode = extractCodeFromLocation(seg.from || '');
            const toCode = extractCodeFromLocation(seg.to || '');
            return fromCode === storedFare.fromLocation?.code &&
              toCode === storedFare.toLocation?.code;
          });

          if (segmentIndex !== -1) {
            // Use stored flight object if available, even if legFlights for this segment aren't loaded
            if (storedFare.flight) {
              newSelectedFlights.set(segmentIndex, storedFare.flight);
            } else {
              const segmentFlights = legFlights.get(segmentIndex) || [];
              const matchingFlight = segmentFlights.find(
                flight => flight.id === storedFare.selectedFareId
              );

              if (matchingFlight) {
                newSelectedFlights.set(segmentIndex, matchingFlight);
              }
            }
          }
        });

        setSelectedFlights(newSelectedFlights);
      } catch (error) {
        console.error('Error loading stored fares:', error);
      }
    }
  }, [legFlights, segments]);

  useEffect(() => {
    loadStoredFares();
    window.addEventListener('selectedFaresUpdated', loadStoredFares);
    return () => {
      window.removeEventListener('selectedFaresUpdated', loadStoredFares);
    };
  }, [loadStoredFares]);

  const loadFlights = useCallback(async (payload: any, activeFilters?: any, targetPage = 1, _specificLegIndex?: number) => {
    setIsLoading(true);
    try {
      console.log("The multicity search payload we get", payload);
      
      const searchParams = {
        ...payload,
        searchQuery: { ...payload.searchQuery, searchType: 'MULTICITY' },
        page: targetPage,
        limit: LIMIT
      };

      const response = await searchFlights(searchParams);

      if (response.success && response.data && Array.isArray(response.data.flights)) {
        const legs = response.data.flights;
        const paginationMetadata = response.data.pagination;

        setLegFlights(prevMap => {
          const newMap = new Map(prevMap);
          legs.forEach((leg: any, index: number) => {
            const legIndex = leg.legNumber ? leg.legNumber - 1 : index;
            const flightOptions = leg.flights || [];
            
            if (targetPage > 1) {
              const existing = newMap.get(legIndex) || [];
              newMap.set(legIndex, [...existing, ...flightOptions]);
            } else {
              newMap.set(legIndex, flightOptions);
            }
          });
          return newMap;
        });

        // Update leg-specific pagination
        setLegPagination(prevMap => {
          const newMap = new Map(prevMap);
          legs.forEach((leg: any, index: number) => {
            const legIndex = leg.legNumber ? leg.legNumber - 1 : index;
            newMap.set(legIndex, {
              page: targetPage,
              hasMore: paginationMetadata ? paginationMetadata.hasNextPage : leg.flights?.length === LIMIT
            });
          });
          return newMap;
        });
      }
    } catch (err) {
      console.error('Error fetching flights:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const paramsString = sessionStorage.getItem('multiCitySearchParams');
    if (paramsString) {
      const parsedParams = JSON.parse(paramsString);
      setSegments(parsedParams.segments || []);

      const travelerDetails = parsedParams.travelerDetails || {
        adults: 1,
        children: 0,
        infants: 0
      };

      if (parsedParams.segments && parsedParams.segments.length > 0) {
        const payload = {
          searchQuery: {
            cabinClass: parsedParams.class?.toUpperCase() || 'ECONOMY',
            paxInfo: {
              ADULT: travelerDetails.adults,
              CHILD: travelerDetails.children,
              INFANT: travelerDetails.infants
            },
            routeInfos: parsedParams.segments.map((s: any) => ({
              fromCityOrAirport: { code: parseLocation(s.from).code },
              toCityOrAirport: { code: parseLocation(s.to).code },
              travelDate: s.date,
            })),
            searchModifiers: { isDirectFlight: false, isConnectingFlight: true },
          },
        };
        setSearchPayload(payload);
      }
    }
  }, []);

  useEffect(() => {
    if (searchPayload) {
      loadFlights(searchPayload, undefined, 1);
    }
  }, [searchPayload, loadFlights]);

  const loadMoreForLeg = useCallback(() => {
    const currentLegPag = legPagination.get(currentSegment);
    if (!isLoading && currentLegPag?.hasMore && searchPayload) {
      loadFlights(searchPayload, filters, currentLegPag.page + 1, currentSegment);
    }
  }, [isLoading, legPagination, currentSegment, searchPayload, filters, loadFlights]);

  const handleSearch = async (payload: any) => {
    const sq = payload.searchQuery;
    const newSegments = sq.routeInfos.map((r: any) => ({
      from: r.fromCityOrAirport.code,
      to: r.toCityOrAirport.code,
      date: r.travelDate,
    }));

    setSegments(newSegments);
    setCurrentSegment(0);
    setSelectedFlights(new Map());
    setLegFlights(new Map());
    setLegPagination(new Map());

    const adults = parseInt(sq.paxInfo.ADULT) || 1;
    const children = parseInt(sq.paxInfo.CHILD) || 0;
    const infants = parseInt(sq.paxInfo.INFANT) || 0;

    const travelerDetails = {
      adults,
      children,
      infants,
      total: adults + children + infants
    };

    sessionStorage.setItem(
      'multiCitySearchParams',
      JSON.stringify({
        segments: newSegments,
        travelers: `${travelerDetails.total} Traveler${travelerDetails.total > 1 ? 's' : ''}, ${sq.cabinClass}`,
        class: sq.cabinClass,
        travelerDetails: travelerDetails
      }),
    );

    setSearchPayload(payload);
  };

  const handleSelectFlight = async (flight: FlightOption) => {
    setModalFlight(flight);
    setShowFareOptionsModal(true);

    if (flight.searchId && searchPayload) {
      try {
        const { getFlightSegmentDetails } = await import('../../../api/flights.api');
        const { mapSegmentResponseToFlight } = await import('../utils/flightMapper');


        const detailedData = await getFlightSegmentDetails(flight.searchId, searchPayload);

        if (detailedData) {
          const detailedFlight = mapSegmentResponseToFlight(detailedData);
          setModalFlight((prev: any) => (prev ? { ...prev, ...detailedFlight } : detailedFlight));
        }
      } catch (err) {
        console.error('MultiCityFlight: Failed to fetch fare details', err);
      }
    }
  };

  const onFareSelected = (updatedFlight: FlightOption) => {
    const newSelected = new Map(selectedFlights);
    newSelected.set(currentSegment, updatedFlight);
    setSelectedFlights(newSelected);
    // Also update sessionStorage when a fare is selected through modal
    const segment = segments[currentSegment];
    if (segment) {
      const fromCode = extractCodeFromLocation(segment.from);
      const toCode = extractCodeFromLocation(segment.to);

      const newSelection = {
        fromLocation: { code: fromCode, city: segment.from.split(' (')[0] },
        toLocation: { code: toCode, city: segment.to.split(' (')[0] },
        selectedFareId: updatedFlight.id,
        fareType: updatedFlight.fareOptions?.[0]?.fareIdentifier || 'STANDARD',
        totalFare: getFlightPrice(updatedFlight),
        currency: 'INR',
        flight: updatedFlight // Store the full flight object
      };

      // Get existing selections
      const existingSelections = sessionStorage.getItem('selectedMultiCityFares');
      let selections = [];

      if (existingSelections) {
        selections = JSON.parse(existingSelections);
        // Remove any existing selection for this route
        selections = selections.filter((s: any) =>
          !(s.fromLocation?.code === fromCode && s.toLocation?.code === toCode)
        );
      }

      // Add new selection
      selections.push(newSelection);

      // Store back in sessionStorage
      sessionStorage.setItem('selectedMultiCityFares', JSON.stringify(selections));
      console.log("Updated stored fares:", selections);

      // Dispatch custom event to notify bottom bar
      window.dispatchEvent(new Event('selectedFaresUpdated'));
    }
  };

  const handleViewDetails = async (flight: FlightOption) => {
    setModalFlight(flight);
    setShowFlightDetailsModal(true);

    if (flight.searchId && searchPayload) {
      try {
        const { getFlightSegmentDetails } = await import('../../../api/flights.api');
        const { mapSegmentResponseToFlight } = await import('../utils/flightMapper');


        const detailedData = await getFlightSegmentDetails(flight.searchId, searchPayload);

        if (detailedData) {
          const detailedFlight = mapSegmentResponseToFlight(detailedData);
          setModalFlight(detailedFlight);
        }
      } catch (err) {
        console.error('MultiCityFlight: Failed to fetch details', err);
      }
    }
  };

  const handleNextFlight = () => {
    if (currentSegment < segments.length - 1) {
      setCurrentSegment(currentSegment + 1);
    }
  };

  const getFlightPrice = (flight: FlightOption): number => {
    if (flight.fareOptions && flight.fareOptions.length > 0) {
      return flight.fareOptions[0]?.totalFare || 0;
    }
    return 0;
  };

  const totalPrice = Array.from(selectedFlights.values()).reduce(
    (sum, flight) => sum + getFlightPrice(flight),
    0,
  );

  const handleBookNow = () => {
    if (selectedFlights.size !== segments.length) {
      alert('Please select a flight for all segments before booking.');
      return;
    }

    const firstSegment = segments[0];
    const lastSegment = segments[segments.length - 1] || segments[0];

    const firstFlight = Array.from(selectedFlights.values())[0];
    const lastFlight = Array.from(selectedFlights.values())[selectedFlights.size - 1];

    const flightLegs = Array.from(selectedFlights.entries()).map(([index, flight]) => ({
      legIndex: index,
      airline: flight.airline.name,
      flightNumber: flight.flightNumber,
      departure: flight.departure,
      arrival: flight.arrival,
      duration: flight.duration,
      price: getFlightPrice(flight),
    }));

    sessionStorage.setItem(
      'selectedFlight',
      JSON.stringify({
        tripType: 'multicity',
        airline: firstFlight?.airline.name,
        flightNumber: firstFlight?.flightNumber,
        from: firstSegment?.from,
        to: lastSegment?.to,
        departureDate: firstSegment?.date,
        departureTime: firstFlight?.departure.time,
        arrivalDate: lastSegment?.date,
        arrivalTime: lastFlight?.arrival.time,
        duration: firstFlight?.duration,
        stops: `Multi-City (${segments.length} segments)`,
        basefare: totalPrice,
        taxes: 0,
        insurance: 0,
        flightLegs: flightLegs,
      }),
    );

    // Clear stored selections after booking
    // sessionStorage.removeItem('selectedMultiCityFares');

    onBookNow?.();
  };

  const priceSummaries = useMemo(() => {
    const flights = legFlights.get(currentSegment) || [];
    const airlines: Record<string, number> = {};
    const stops: Record<string, number> = {};

    flights.forEach(f => {
      if (!f.fareOptions || f.fareOptions.length === 0) return;
      const price = Math.min(...f.fareOptions.map(fare => fare.totalFare));
      const airlineName = f.airline?.name;
      const stopCount = f.stops;

      if (airlineName) {
        if (!airlines[airlineName] || price < airlines[airlineName]) airlines[airlineName] = price;
      }

      const stopKey = stopCount === 0 ? 'NON_STOP' : stopCount === 1 ? 'ONE_STOP' : 'TWO_PLUS_STOPS';
      if (!stops[stopKey] || price < stops[stopKey]) stops[stopKey] = price;
    });

    return { airlines, stops };
  }, [legFlights, currentSegment]);

  const filteredFlights = useMemo(() => {
    const flights = legFlights.get(currentSegment) || [];
    if (flights.length === 0) return [];

    let filtered = [...flights];

    if (filters.refundable) filtered = filtered.filter(f => f.fareOptions?.some(fare => fare.refundable));
    if (filters.nonRefundable) filtered = filtered.filter(f => f.fareOptions?.every(fare => !fare.refundable));
    if (filters.holdAvailable) filtered = filtered.filter(f => f.fareOptions?.some(fare => fare.holdAvailable));
    if (filters.nonStop) filtered = filtered.filter(f => f.stops === 0);
    if (filters.oneStop) filtered = filtered.filter(f => f.stops === 1);
    if (filters.twoPlus) filtered = filtered.filter(f => f.stops >= 2);

    filtered = filtered.filter(f => {
      if (!f.fareOptions || f.fareOptions.length === 0) return false;
      const minPrice = Math.min(...f.fareOptions.map(fare => fare.totalFare));
      return minPrice >= filters.priceMin && minPrice <= filters.priceMax;
    });

    if (filters.arrivalBefore6 || filters.arrival6to12 || filters.arrival12to6 || filters.arrivalAfter6) {
      filtered = filtered.filter(f => {
        if (!f.arrival?.time) return false;
        const timeStr = f.arrival.time;
        const hour = parseInt(timeStr.split(':')[0]);
        if (filters.arrivalBefore6 && hour < 6) return true;
        if (filters.arrival6to12 && hour >= 6 && hour < 12) return true;
        if (filters.arrival12to6 && hour >= 12 && hour < 18) return true;
        if (filters.arrivalAfter6 && hour >= 18) return true;
        return false;
      });
    }

    if (filters.airIndia || filters.indigo || filters.indigoAlt) {
      filtered = filtered.filter(f => {
        const name = f.airline?.name?.toLowerCase() || '';
        const code = f.airline?.code?.toUpperCase() || '';
        if (filters.airIndia && (name.includes('air india') || code === 'AI')) return true;
        if (filters.indigo && (name.includes('indigo') || code === '6E' || code === 'IGO')) return true;
        if (filters.indigoAlt && (name.includes('indigo') || code === '6E' || code === 'IGO')) return true;
        return false;
      });
    }

    return filtered;
  }, [legFlights, currentSegment, filters]);

  //  filters 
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
    });

    // Trigger refresh
    if (searchPayload) {
      setLegFlights(new Map());
      setLegPagination(new Map());
      loadFlights(searchPayload, filters, 1);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">

      {/* Header & Common Search Bar */}
      <div className="bg-white pb-20 pt-35">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 text-white mb-8">
            <button
              onClick={onBack}
              className="p-2 hover:bg-white/10 rounded-full transition-colors"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <h1 className="text-2xl font-bold text-black">Search Results</h1>
          </div>
          <CommonSearchBar
            onSearch={handleSearch}
            isLoading={isLoading}
            initialParams={{
              tripType: 'multicity',
              segments: segments,                   
              cabinClass: 'ECONOMY',
            }}
          />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 mb-10 w-full">

        {/* Segment Tabs */}
        {/* <SegmentTabs
          segments={segments}
          currentSegment={currentSegment}
          setCurrentSegment={setCurrentSegment}
          selectedFlights={selectedFlights}
        /> */}

        <DateSelector
          dates={getDatesWithPrices()}
          selectedDate={selectedDate}
          onSelectDate={handleDateSelect}
        />

        {/* Main Content - Flight Results */}

        <div className='flex gap-4'>
          <MultiCityFilters
            currentSegment={currentSegment}
            segments={segments}
            filters={filters}
            setFilters={setFilters}
            onReset={resetFilters}
            priceSummaries={priceSummaries}
          />
          <div className="flex-1">
            {/* Sticky Bottom Summary Bar */}
            <SelectedFlightsBottomBar
              segments={segments}
              selectedFlights={selectedFlights}
              onBookNow={handleBookNow}
              getFlightPrice={getFlightPrice}
              currentSegment={currentSegment}
              onSegmentClick={handleSegmentClick}
            />
            <FlightList
              currentSegment={currentSegment}
              flights={filteredFlights}
              isLoading={isLoading}
              selectedFlightId={selectedFlights.get(currentSegment)?.flightId || ''}
              onSelectFlight={handleSelectFlight}
              onViewDetails={handleViewDetails}
              getFlightPrice={getFlightPrice}
              onLoadMore={loadMoreForLeg}
              hasMore={legPagination.get(currentSegment)?.hasMore || false}
            />
            {isLoading && legFlights.get(currentSegment)?.length === 0 && (
              <div className="mt-8">
                <FlightLoader />
              </div>
            )}
            {!isLoading && legFlights.get(currentSegment)?.length === 0 && (
              <div className="mt-8">
                <ErrorState 
                  type="no-results"
                  message="No flights found for this leg with current filters. Try adjusting your dates or filters."
                  onModifySearch={() => resetFilters()}
                />
              </div>
            )}
            {/* legFlights.get(currentSegment) exists and has items, but legPagination shows hasMore, then FlightList handles loading more? 
                Actually FlightList has isLoading prop which it might use for loading more indicator.
            */}
          </div>


        </div>

      </div>


      {/* <FlightSummaryFooter
        selectedFlights={selectedFlights}
        totalPrice={totalPrice}
        currentSegment={currentSegment}
        totalSegments={segments.length}
        onNext={handleNextFlight}
        onBook={handleBookNow}
        getFlightPrice={getFlightPrice}
      /> */}

      {/* Fare Options Modal */}
      {showFareOptionsModal && modalFlight && (
        <FareOptionsModal
          modalFlight={modalFlight as any}
          title={`Select Fare for Segment ${currentSegment + 1}`}
          selectedFareClass={selectedFareClass}
          setSelectedFareClass={setSelectedFareClass}
          onFareSelected={(updatedFlight) => onFareSelected(updatedFlight as any)}
          setShowFareOptionsModal={setShowFareOptionsModal}
          onBookNow={() => {
            // Optional: maybe auto-advance to next segment?
            handleNextFlight();
          }}
        />
      )}

      {/* Flight Details Modal */}
      {showFlightDetailsModal && modalFlight && (
        <React.Suspense fallback={null}>
          <FlightDetailsModal
            isOpen={showFlightDetailsModal}
            onClose={() => setShowFlightDetailsModal(false)}
            flightDetails={modalFlight}
            flightType={currentSegment === 0 ? 'departure' : 'return'}
          />
        </React.Suspense>
      )}
    </div>
  );
}
